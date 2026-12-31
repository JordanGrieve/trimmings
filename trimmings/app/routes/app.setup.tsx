import { useEffect, useRef, useState } from "react";
import type {
  ActionFunctionArgs,
  ClientActionFunctionArgs,
  HeadersFunction,
  LoaderFunctionArgs,
  ShouldRevalidateFunction,
} from "react-router";
import {
  data as withStatus,
  isRouteErrorResponse,
  redirect,
  useFetcher,
  useLoaderData,
} from "react-router";
import { SaveBar, useAppBridge } from "@shopify/app-bridge-react";
import { boundary } from "@shopify/shopify-app-react-router/server";
import { authenticate } from "../shopify.server";
import {
  ensureShop,
  saveConfig,
  StaleConfigError,
  UserFacingError,
} from "../models/shop.server";
import { FREE_ORDER_LIMIT, overFreeLimit, TIERS } from "../lib/pricing";
import { planSummary } from "../models/billing.server";
import {
  assessDraft,
  checkBase,
  classifySaveFailure,
  clearDraft,
  draftKey,
  probeStore,
  readDraft,
  saveFailureMessage,
  settingsFingerprint,
  titlesFor,
  writeDraft,
  type DraftStore,
  type SaveFailureKind,
  type SetupDraft,
} from "../lib/setup-draft";
import {
  MAX_PICKED_PRODUCTS,
  usesBestSellers,
  validateConfig,
  type CardStyle,
  type DrawerMode,
  type SourceMode,
  type UpsellConfig,
} from "../lib/upsell-config";
import { CardPreview } from "../components/CardPreview";
import {
  themeEditorLinks,
  usePlacement,
  type Placement,
} from "../lib/use-placement";
import { useThemeCheck } from "../lib/use-theme-check";
import type { clientLoader as previewLoader } from "./app.preview-products";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { admin, session } = await authenticate.admin(request);
  const ctx = await ensureShop(admin);

  // Titles for whatever is already picked, so the form can show them.
  const ids = [
    ...(ctx.config.source.collectionId ? [ctx.config.source.collectionId] : []),
    ...ctx.config.source.productIds,
  ];
  let titles: Record<string, string> = {};
  if (ids.length) {
    const res = await admin.graphql(
      `#graphql
      query TrimmingsTitles($ids: [ID!]!) {
        nodes(ids: $ids) { id ... on Collection { title } ... on Product { title } }
      }`,
      { variables: { ids } },
    );
    const json = (await res.json()) as {
      data?: { nodes: ({ id: string; title?: string } | null)[] };
    };
    titles = Object.fromEntries(
      (json.data?.nodes ?? [])
        .filter(Boolean)
        .map((n) => [n!.id, n!.title ?? ""]),
    );
  }

  return {
    config: ctx.config,
    isNew: ctx.isNew,
    titles,
    shop: session.shop,
    apiKey: process.env.SHOPIFY_API_KEY || "",
  };
};

export const meta = () => [{ title: "Upsell · Bespoke" }];

interface SaveResult {
  ok: boolean;
  errors: Record<string, string>;
  /** Someone else saved different settings since this page loaded them. */
  conflict?: { config: UpsellConfig; base: string };
  /** Set by clientAction: the save never got an answer from us. */
  failure?: SaveFailureKind;
}

export const action = async ({ request }: ActionFunctionArgs) => {
  const { admin, sessionToken } = await authenticate.admin(request);
  const body = (await request.json()) as {
    config: unknown;
    goLive: boolean;
    base?: unknown;
  };

  const { config, errors } = validateConfig(body.config);
  if (!config) return { ok: false, errors } satisfies SaveResult;
  const staff = sessionToken?.sub ? BigInt(sessionToken.sub) : null;
  const base = typeof body.base === "string" ? body.base : null;

  // Two tries: Shopify's compare-and-set refuses the write if the config changed
  // after ensureShop read it. If only `enabled` changed (Home's pause/resume, the
  // Free plan limit), the second read passes checkBase and the save goes through.
  let overLimit: boolean;
  for (let attempt = 1; ; attempt++) {
    const ctx = await ensureShop(admin);
    if (checkBase(base, ctx.config, config) === "conflict") {
      return withStatus(
        {
          ok: false,
          errors: {},
          conflict: {
            config: ctx.config,
            base: settingsFingerprint(ctx.config),
          },
        } satisfies SaveResult,
        { status: 409 },
      );
    }
    try {
      // Going live needs no approval: every store starts on the Free plan, and paid
      // plans are chosen on the Plan page.
      // But a store past the Free limit (no pay-as-you-go) can't switch the card back on
      // here: save the edits, keep it as it is, and send them to the Plan page, as
      // Home's resume does. Otherwise Go live would run the card free past the limit.
      overLimit =
        body.goLive &&
        overFreeLimit(await planSummary(ctx.shopId, ctx.timeZone));
      const enabled = body.goLive && !overLimit ? true : ctx.config.enabled;
      await saveConfig(admin, ctx, { ...config, enabled }, staff);
      break;
    } catch (e) {
      if (e instanceof StaleConfigError && attempt < 2) continue;
      if (e instanceof UserFacingError)
        return { ok: false, errors: { form: e.message } } satisfies SaveResult;
      throw e;
    }
  }

  if (overLimit) throw redirect("/app/plans");
  if (body.goLive) throw redirect("/app?live=1");
  return { ok: true, errors: {} } satisfies SaveResult;
};

/**
 * Runs in the browser around the server action. Without it, a save that can't
 * reach us (offline, Railway down or mid-deploy, a 5xx) throws into the error
 * boundary, which replaces the whole form and loses the merchant's edits. Here it
 * becomes a result the page can show while keeping the form and the local draft.
 * Server errors are already reported to Sentry by the server; network failures
 * are the merchant's connection, so neither is reported again here.
 */
export const clientAction = async ({
  serverAction,
}: ClientActionFunctionArgs): Promise<SaveResult> => {
  if (!navigator.onLine) return { ok: false, errors: {}, failure: "offline" };
  try {
    return await serverAction<typeof action>();
  } catch (e) {
    // The redirect after going live, and Shopify's auth responses.
    if (e instanceof Response) throw e;
    const status = isRouteErrorResponse(e)
      ? e.status
      : e instanceof TypeError
        ? undefined
        : 500;
    return {
      ok: false,
      errors: {},
      failure: classifySaveFailure({ online: navigator.onLine, status }),
    };
  }
};

/**
 * A save that failed or was refused changed nothing, so don't reload the page's
 * data: offline that reload would fail too and land on the error page.
 */
export const shouldRevalidate: ShouldRevalidateFunction = ({
  actionResult,
  defaultShouldRevalidate,
}) =>
  (actionResult as SaveResult | undefined)?.ok === false
    ? false
    : defaultShouldRevalidate;

type Step = 1 | 2 | 3;
const STEPS: Record<Step, { name: string; heading: string; intro: string }> = {
  1: {
    name: "Products",
    heading: "Pick what to suggest",
    intro:
      "Choose which products appear in your cart. You can change this any time.",
  },
  2: {
    name: "Style",
    heading: "Make it look right",
    intro:
      "Fonts and colours come from your theme, so the card matches your store.",
  },
  3: {
    name: "Go live",
    heading: "Show it to shoppers",
    intro: "Switch Bespoke on in your theme, then go live.",
  },
};

// Where each validation error is fixed, so the error list can take the merchant there.
const ERROR_STEP: Record<string, Step> = {
  source: 1,
  style: 2,
  heading: 2,
  buttonText: 2,
  selector: 3,
};

const STEP_CSS = `
.trm-steps ol{display:flex;gap:8px;list-style:none;margin:0;padding:0}
.trm-steps li{flex:1 1 0}
.trm-step{all:unset;box-sizing:border-box;display:block;width:100%;min-height:24px;padding:4px 0;cursor:pointer;border-radius:6px}
.trm-step:disabled{cursor:default}
.trm-step:focus-visible{outline:2px solid #005bd3;outline-offset:2px}
.trm-step__bar{display:block;height:6px;border-radius:3px;background:#e3e3e3}
.trm-step[data-state="done"] .trm-step__bar,.trm-step[data-state="current"] .trm-step__bar{background:#303030}
.trm-step__label{display:block;margin-top:6px;font-size:12px;color:#616161}
.trm-step[data-state="current"] .trm-step__label{color:#303030;font-weight:600}
.trm-step:not(:disabled):not([data-state="current"]):hover .trm-step__label{text-decoration:underline}
.trm-steps__count{margin:16px 0 2px;font-size:13px;color:#616161}
.trm-steps__heading{margin:0;font-size:20px;line-height:28px;font-weight:650;color:#303030}
.trm-steps__heading:focus-visible{outline:2px solid #005bd3;outline-offset:2px;border-radius:4px}
.trm-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap}
@media (forced-colors: active){.trm-step__bar{forced-color-adjust:none;background:GrayText}.trm-step[data-state="done"] .trm-step__bar,.trm-step[data-state="current"] .trm-step__bar{background:CanvasText}}
`;

/**
 * Three bars that fill as the merchant moves through setup. The bars are only a
 * picture: the step names, "Step 2 of 3" and aria-current carry the same meaning.
 */
function StepBar({
  step,
  reached,
  onGo,
}: {
  step: Step;
  reached: Step;
  onGo: (s: Step) => void;
}) {
  return (
    <nav aria-label="Setup steps" className="trm-steps">
      {/* Raw: React would HTML-escape quotes in style text on the server (hydration mismatch). */}
      <style dangerouslySetInnerHTML={{ __html: STEP_CSS }} />
      <ol>
        {([1, 2, 3] as Step[]).map((s) => {
          const state = s < step ? "done" : s === step ? "current" : "todo";
          return (
            <li key={s}>
              <button
                type="button"
                className="trm-step"
                data-state={state}
                aria-current={s === step ? "step" : undefined}
                disabled={s > reached}
                onClick={() => s !== step && onGo(s)}
              >
                <span className="trm-step__bar" aria-hidden="true" />
                <span className="trm-step__label">
                  <span className="trm-sr">{`Step ${s}: `}</span>
                  {STEPS[s].name}
                  {state === "done" && <span className="trm-sr"> (done)</span>}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/** Single-select radio group (real radios: keyboard, screen reader and voice friendly). */
function Choices({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: [value: string, label: string, details?: string][];
  onChange: (value: string) => void;
}) {
  return (
    <s-choice-list
      label={label}
      name={label}
      values={[value]}
      onChange={(e) => {
        const v = e.currentTarget.values?.[0];
        if (v && v !== value) onChange(v);
      }}
    >
      {options.map(([v, text, details]) => (
        <s-choice key={v} value={v} selected={v === value}>
          {text}
          {details && <s-text slot="details">{details}</s-text>}
        </s-choice>
      ))}
    </s-choice-list>
  );
}

type Problem =
  | { kind: "failure"; failure: SaveFailureKind }
  | { kind: "conflict"; config: UpsellConfig; base: string };

const draftTime = (ms: number) =>
  new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(ms);

export default function Setup() {
  const data = useLoaderData<typeof loader>();
  const shopify = useAppBridge();
  const fetcher = useFetcher<typeof clientAction>();

  const [step, setStep] = useState<Step>(1);
  // New shops go step by step; returning merchants can jump anywhere.
  const [reached, setReached] = useState<Step>(data.isNew ? 1 : 3);
  const stepHeading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  const goTo = (s: Step) => {
    moved.current = true;
    setStep(s);
    setReached((r) => (s > r ? s : r));
  };
  useEffect(() => {
    // Focus the new step's heading so screen readers announce it.
    if (moved.current) stepHeading.current?.focus();
  }, [step]);

  const [config, setConfig] = useState<UpsellConfig>(data.config);
  const [saved, setSaved] = useState<UpsellConfig>(data.config);
  const submitted = useRef<UpsellConfig>(data.config);
  const lastGoLive = useRef(false);
  const [titles, setTitles] = useState<Record<string, string>>(data.titles);
  const preview = useFetcher<typeof previewLoader>();
  const [device, setDevice] = useState<"mobile" | "desktop">("mobile");
  const errors = fetcher.data?.errors ?? {};
  const saving = fetcher.state !== "idle";
  const dirty = JSON.stringify(config) !== JSON.stringify(saved);
  const [problem, setProblem] = useState<Problem | null>(null);
  // Discarding (or a save landing) makes the form clean again: a "not saved yet" banner
  // must go with it, or the offline retry would re-save unchanged settings. Only on the
  // dirty → clean change, so a failed Go live on an untouched new shop keeps its banner.
  const wasDirty = useRef(dirty);
  useEffect(() => {
    if (wasDirty.current && !dirty) setProblem(null);
    wasDirty.current = dirty;
  }, [dirty]);
  // Hidden polite live region for things that happen without a click (a restored
  // draft on load, an automatic retry when the connection comes back).
  const [announcement, setAnnouncement] = useState("");

  // ── Local draft ──────────────────────────────────────────────────────────
  // Unsaved edits are copied to this browser's storage as the merchant works, so a
  // dropped connection, a server error or a closed tab doesn't lose them.
  const key = draftKey(data.shop);
  const store = useRef<DraftStore | null>(null);
  const [storeChecked, setStoreChecked] = useState(false);
  const [offer, setOffer] = useState<{
    draft: SetupDraft;
    stale: boolean;
  } | null>(null);
  // Whether the current edits really are in storage, so messages never over-promise.
  const [kept, setKept] = useState(false);

  useEffect(() => {
    // Client only (no storage during server render). Blocked storage (Safari's
    // third-party iframe rules, private modes) just means no drafts.
    store.current = probeStore(() => window.localStorage);
    const found = assessDraft(
      readDraft(store.current, key),
      data.config,
      Date.now(),
    );
    if (found.kind === "discard") clearDraft(store.current, key);
    if (found.kind === "offer") {
      setOffer({ draft: found.draft, stale: found.stale });
      setAnnouncement(
        `You have unsaved changes from ${draftTime(found.draft.savedAt)}. Restore or discard them at the top of the page.`,
      );
    }
    setStoreChecked(true);
    // Once per page load: later loader revalidations must not re-offer the draft.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    // Leave the stored draft alone until the merchant has answered the offer.
    if (!storeChecked || offer) return;
    if (dirty) {
      setKept(
        writeDraft(store.current, key, {
          savedAt: Date.now(),
          base: settingsFingerprint(saved),
          config,
          titles: titlesFor(config, titles),
        }),
      );
    } else {
      clearDraft(store.current, key);
      setKept(false);
    }
  }, [storeChecked, offer, dirty, config, saved, titles, key]);

  const focusStepHeading = () =>
    requestAnimationFrame(() => stepHeading.current?.focus());

  const restoreDraft = () => {
    if (!offer) return;
    // `enabled` and `offerId` belong to the server, never to an old draft.
    setConfig({
      ...offer.draft.config,
      enabled: saved.enabled,
      offerId: saved.offerId,
    });
    setTitles((t) => ({ ...t, ...offer.draft.titles }));
    setOffer(null);
    setAnnouncement("Unsaved changes restored.");
    focusStepHeading();
  };

  const discardDraft = () => {
    clearDraft(store.current, key);
    setOffer(null);
    setAnnouncement("Unsaved changes discarded.");
    focusStepHeading();
  };

  // Browser close or reload with unsaved edits. Shopify's save bar only blocks
  // navigation inside the admin, and new shops don't show it at all.
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  // Load the merchant's real products into the preview whenever the source changes.
  // Offline, wait for the connection rather than go straight to sample products.
  const sourceKey = JSON.stringify(config.source);
  useEffect(() => {
    const q = new URLSearchParams();
    if (usesBestSellers(config.source.mode)) {
      q.set("source", "bestsellers");
    } else if (config.source.mode === "collection") {
      if (config.source.collectionId)
        q.set("collectionId", config.source.collectionId);
    } else {
      config.source.productIds.forEach((id) => q.append("productId", id));
    }
    if (![...q.keys()].length) return;
    const load = () => preview.load(`/app/preview-products?${q}`);
    if (navigator.onLine) {
      load();
      return;
    }
    window.addEventListener("online", load, { once: true });
    return () => window.removeEventListener("online", load);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sourceKey]);

  // After a save: on errors, move focus to the error list (it is also announced as an
  // alert); on success the button keeps focus, because it never disables itself.
  const errorSummary = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const result = fetcher.data;
    if (!result) return;
    if (result.ok) {
      // Saved from a button in a problem banner, which is about to go: move focus to
      // the step heading rather than the page body. Not otherwise: a save from
      // Shopify's save bar keeps focus in the admin.
      const focusInBanner = !!errorSummary.current?.contains(
        document.activeElement,
      );
      setSaved(submitted.current);
      setProblem(null);
      shopify.toast.show("Saved");
      if (focusInBanner) focusStepHeading();
      return;
    }
    setProblem(
      result.failure
        ? { kind: "failure", failure: result.failure }
        : result.conflict
          ? { kind: "conflict", ...result.conflict }
          : null,
    );
    // Next frame: on the first error the list has only just been inserted into
    // Polaris's page layout and can't take focus in the same tick.
    const id = requestAnimationFrame(() => errorSummary.current?.focus());
    return () => cancelAnimationFrame(id);
  }, [fetcher.data, shopify]);

  const { placement } = usePlacement(step === 3);
  const links = themeEditorLinks(data.apiKey);

  const { theme, turnedOn } = useThemeCheck(step === 3);
  // Only for automatic placement: a developer's own selector may point at a drawer
  // that isn't the theme's.
  const drawerOff = !!theme?.drawerOff && config.drawer.mode === "auto";
  // The warning's button goes with it: keep focus where it was.
  const themeMessage = useRef<HTMLDivElement>(null);
  const drawerWasOff = useRef(false);
  useEffect(() => {
    if (
      drawerWasOff.current &&
      !drawerOff &&
      document.activeElement === document.body
    )
      themeMessage.current?.focus();
    drawerWasOff.current = drawerOff;
  }, [drawerOff]);

  const update = (patch: Partial<UpsellConfig>) =>
    setConfig((c) => ({ ...c, ...patch }));

  const pickCollection = async () => {
    const picked = await shopify.resourcePicker({
      type: "collection",
      multiple: false,
    });
    const c = picked?.[0];
    if (!c) return;
    setTitles((t) => ({ ...t, [c.id]: c.title }));
    update({
      source: {
        mode: "collection",
        collectionId: c.id,
        productIds: config.source.productIds,
      },
    });
  };

  const pickProducts = async () => {
    const picked = await shopify.resourcePicker({
      type: "product",
      multiple: MAX_PICKED_PRODUCTS,
      selectionIds: config.source.productIds.map((id) => ({ id })),
    });
    if (!picked) return;
    setTitles((t) => ({
      ...t,
      ...Object.fromEntries(picked.map((p) => [p.id, p.title])),
    }));
    update({
      source: {
        mode: "products",
        collectionId: config.source.collectionId,
        productIds: picked.map((p) => p.id),
      },
    });
  };

  // `base` tells the server which live settings these edits started from, so it
  // can refuse to overwrite someone else's newer save.
  const submit = (goLive: boolean, base = settingsFingerprint(saved)) => {
    if (saving) return;
    submitted.current = config;
    lastGoLive.current = goLive;
    fetcher.submit({ config, goLive, base } as never, {
      method: "POST",
      encType: "application/json",
    });
  };
  // The latest submit, for listeners added in an earlier render.
  const retry = useRef(() => {});
  useEffect(() => {
    retry.current = () => submit(lastGoLive.current);
  });

  // Offline: try once more as soon as the browser says the connection is back.
  useEffect(() => {
    if (problem?.kind !== "failure" || problem.failure !== "offline") return;
    const onOnline = () => {
      setAnnouncement("You're back online. Saving your changes…");
      retry.current();
    };
    window.addEventListener("online", onOnline, { once: true });
    return () => window.removeEventListener("online", onOnline);
  }, [problem]);

  // Conflict: keep the merchant's edits and save them over the newer settings.
  const keepMine = (latest: { config: UpsellConfig; base: string }) => {
    setSaved(latest.config);
    submit(lastGoLive.current, latest.base);
  };
  // Conflict: drop the edits and load what's live now.
  const loadLatest = (latest: UpsellConfig) => {
    setSaved(latest);
    setConfig(latest);
    setProblem(null);
    setAnnouncement("Loaded the latest settings. Your changes were discarded.");
    focusStepHeading();
  };

  // Only show products that belong to the current choice (not a stale response).
  const previewProducts =
    preview.state === "idle" ? (preview.data?.products ?? []) : [];
  const sourceSummary = usesBestSellers(config.source.mode)
    ? previewProducts.length
      ? `${previewProducts
          .slice(0, 3)
          .map((p) => p.title)
          .join(", ")}${previewProducts.length > 3 ? ", and more" : ""}`
      : preview.data?.failed
        ? "Your best sellers (preview unavailable)"
        : "Loading your products…"
    : config.source.mode === "collection"
      ? config.source.collectionId
        ? (titles[config.source.collectionId] ?? "Selected collection")
        : "No collection picked yet"
      : config.source.productIds.length
        ? config.source.productIds
            .map((id) => titles[id] ?? "Product")
            .join(", ")
        : "No products picked yet";

  const live = data.config.enabled;
  // Not Polaris `loading`: that disables the focused button, which drops keyboard focus
  // to the top of the page. The label says it's working instead.
  const saveLabel = (label: string) => (saving ? "Saving…" : label);

  const nav = (
    <s-stack direction="inline" gap="base" justifyContent="space-between">
      {step > 1 ? (
        <s-button onClick={() => goTo((step - 1) as Step)}>Back</s-button>
      ) : (
        <span />
      )}
      {step < 3 && (
        <s-button variant="primary" onClick={() => goTo((step + 1) as Step)}>
          {`Next: ${STEPS[(step + 1) as Step].name}`}
        </s-button>
      )}
      {step === 3 &&
        (live ? (
          <s-button variant="primary" onClick={() => submit(false)}>
            {saveLabel("Save")}
          </s-button>
        ) : (
          <s-stack direction="inline" gap="base">
            <s-button onClick={() => submit(false)}>
              {saveLabel("Save without going live")}
            </s-button>
            <s-button variant="primary" onClick={() => submit(true)}>
              {saveLabel("Go live")}
            </s-button>
          </s-stack>
        ))}
    </s-stack>
  );

  return (
    <s-page heading={data.isNew ? "Set up your cart upsell" : "Upsell"}>
      {/* Returning merchants: Shopify's own save bar, which also warns before leaving. */}
      {!data.isNew && (
        <SaveBar id="trimmings-save" open={dirty}>
          <button
            {...{ variant: "primary" }}
            {...(saving ? { loading: "" } : {})}
            onClick={() => submit(false)}
          />
          <button onClick={() => setConfig(saved)} />
        </SaveBar>
      )}

      <p className="trm-sr" aria-live="polite">
        {announcement}
      </p>

      {offer && (
        <s-banner tone="warning" heading="You have unsaved changes">
          <s-paragraph>
            {offer.stale
              ? `From ${draftTime(offer.draft.savedAt)}. Since then, these settings were changed in another tab or by another staff member. If you restore and save, your changes replace theirs.`
              : `From ${draftTime(offer.draft.savedAt)}. They weren't saved, so we kept them on this device.`}
          </s-paragraph>
          <s-button slot="secondary-actions" onClick={restoreDraft}>
            Restore unsaved changes
          </s-button>
          <s-button
            slot="secondary-actions"
            onClick={discardDraft}
            accessibilityLabel="Discard unsaved changes"
          >
            Discard
          </s-button>
        </s-banner>
      )}

      {problem && (
        <div ref={errorSummary} tabIndex={-1} style={{ outline: "none" }}>
          {problem.kind === "failure" ? (
            <s-banner tone="critical" heading="Your changes aren't saved yet">
              <s-paragraph>
                {saveFailureMessage(problem.failure, kept)}
              </s-paragraph>
              <s-button
                slot="secondary-actions"
                onClick={() => retry.current()}
              >
                {saveLabel("Try again")}
              </s-button>
            </s-banner>
          ) : (
            <s-banner
              tone="warning"
              heading="These settings were changed somewhere else"
            >
              <s-paragraph>
                Someone saved different settings in another tab or staff account
                after you opened this page. Save yours to replace them, or load
                theirs and lose your changes.
              </s-paragraph>
              <s-button
                slot="secondary-actions"
                onClick={() => keepMine(problem)}
              >
                {saveLabel("Save my changes")}
              </s-button>
              <s-button
                slot="secondary-actions"
                onClick={() => loadLatest(problem.config)}
              >
                Load the latest settings
              </s-button>
            </s-banner>
          )}
        </div>
      )}

      {!problem && Object.keys(errors).length > 0 && (
        <div ref={errorSummary} tabIndex={-1} style={{ outline: "none" }}>
          <s-banner
            tone="critical"
            heading={errors.form ?? "Some settings need fixing"}
          >
            <s-unordered-list>
              {Object.entries(errors)
                .filter(([k]) => k !== "form")
                .map(([k, msg]) => {
                  const where = ERROR_STEP[k];
                  return (
                    <s-list-item key={k}>
                      {where ? `${msg} (${STEPS[where].name} step) ` : msg}
                      {where && where !== step && (
                        <s-button
                          variant="tertiary"
                          onClick={() => goTo(where)}
                        >
                          {`Go to ${STEPS[where].name}`}
                        </s-button>
                      )}
                    </s-list-item>
                  );
                })}
            </s-unordered-list>
          </s-banner>
        </div>
      )}

      <s-query-container>
        <s-grid
          gridTemplateColumns="@container (inline-size > 760px) 1fr 1fr, 1fr"
          gap="base"
        >
          <s-section>
            <s-stack direction="block" gap="large">
              <div>
                <StepBar step={step} reached={reached} onGo={goTo} />
                <p className="trm-steps__count">{`Step ${step} of 3`}</p>
                <h2
                  ref={stepHeading}
                  tabIndex={-1}
                  className="trm-steps__heading"
                >
                  {STEPS[step].heading}
                </h2>
                <s-text color="subdued">{STEPS[step].intro}</s-text>
              </div>

              {step === 1 && (
                <s-stack direction="block" gap="base">
                  <Choices
                    label="Suggest products from"
                    value={config.source.mode}
                    options={[
                      [
                        "bestsellers",
                        "Your best sellers",
                        "No setup. Ranked by your recent sales and updated daily.",
                      ],
                      [
                        "matched",
                        "Matches the cart",
                        "Shopify's recommendations for the product in the cart. Best sellers fill any gaps.",
                      ],
                      ["collection", "A collection", "Its best sellers first."],
                      [
                        "products",
                        `Products I pick (up to ${MAX_PICKED_PRODUCTS})`,
                        "Shown in the order you pick them.",
                      ],
                    ]}
                    onChange={(mode) =>
                      update({
                        source: { ...config.source, mode: mode as SourceMode },
                      })
                    }
                  />
                  {!usesBestSellers(config.source.mode) && (
                    <s-stack direction="inline" gap="base">
                      {config.source.mode === "collection" ? (
                        <s-button onClick={pickCollection}>
                          {config.source.collectionId
                            ? "Change collection"
                            : "Choose collection"}
                        </s-button>
                      ) : (
                        <s-button onClick={pickProducts}>
                          {config.source.productIds.length
                            ? "Change products"
                            : "Choose products"}
                        </s-button>
                      )}
                    </s-stack>
                  )}
                  <s-paragraph>
                    <s-text type="strong">
                      {config.source.mode === "bestsellers"
                        ? "Showing now: "
                        : config.source.mode === "matched"
                          ? "Best sellers that fill gaps: "
                          : "Selected: "}
                    </s-text>
                    {sourceSummary}
                  </s-paragraph>
                  {config.source.mode === "matched" && (
                    <s-banner tone="info">
                      The preview shows your best sellers, because the match
                      depends on each shopper&apos;s cart. To choose the pairs
                      yourself, add complementary products in Shopify&apos;s
                      free Search &amp; Discovery app.
                    </s-banner>
                  )}
                  {preview.data?.failed && (
                    <s-banner tone="warning">
                      We couldn&apos;t load your products for the preview just
                      now, so it shows samples. This doesn&apos;t change what
                      your store shows.
                    </s-banner>
                  )}
                  {usesBestSellers(config.source.mode) &&
                    preview.data?.fallback === "newest" && (
                      <s-banner tone="info">
                        Not enough recent sales to rank yet, so the card shows
                        your newest products for now. It switches to best
                        sellers by itself as orders come in.
                      </s-banner>
                    )}
                  <s-text color="subdued">
                    Sold-out products and products already in the cart are
                    always hidden.
                  </s-text>
                  {errors.source && (
                    <s-banner tone="critical" heading={errors.source} />
                  )}
                </s-stack>
              )}

              {step === 2 && (
                <s-stack direction="block" gap="base">
                  <Choices
                    label="Card style"
                    value={config.style}
                    options={[
                      [
                        "row",
                        "Compact row",
                        "Up to 3 products. On short phone screens the drawer shows fewer, so checkout stays visible.",
                      ],
                      [
                        "carousel",
                        "Carousel",
                        "Bigger images; shoppers scroll sideways.",
                      ],
                      [
                        "grid",
                        "Two-up grid",
                        "Best on the cart page. Two products in the drawer.",
                      ],
                    ]}
                    onChange={(st) =>
                      update({
                        style: st as CardStyle,
                        maxItems: st === "row" ? 3 : 6,
                      })
                    }
                  />
                  <s-text-field
                    label="Heading"
                    value={config.heading}
                    maxLength={60}
                    error={errors.heading}
                    onInput={(e) => update({ heading: e.currentTarget.value })}
                  />
                  <s-text-field
                    label="Button text"
                    value={config.buttonText}
                    maxLength={20}
                    error={errors.buttonText}
                    onInput={(e) =>
                      update({ buttonText: e.currentTarget.value })
                    }
                  />
                  <Choices
                    label="Button style"
                    value={config.buttonStyle}
                    options={[
                      ["outline", "Outline"],
                      ["filled", "Filled (uses your theme's colours)"],
                    ]}
                    onChange={(b) =>
                      update({ buttonStyle: b as "outline" | "filled" })
                    }
                  />
                  <s-checkbox
                    label="Show compare-at price"
                    checked={config.showCompareAt}
                    onChange={(e) =>
                      update({ showCompareAt: e.currentTarget.checked })
                    }
                  />
                </s-stack>
              )}

              {step === 3 && (
                <s-stack direction="block" gap="base">
                  <s-stack direction="block" gap="small-200">
                    <s-heading>Switch Bespoke on in your theme</s-heading>
                    <s-paragraph>
                      Each button opens your theme editor in a new tab. Click{" "}
                      <s-text type="strong">Save</s-text> there, then come back.
                    </s-paragraph>
                    {config.drawer.mode !== "off" && (
                      <s-stack
                        direction="inline"
                        gap="base"
                        alignItems="center"
                      >
                        <s-button href={links.embed} target="_blank">
                          Turn on in cart drawer
                        </s-button>
                        <PlacementBadge placement={placement} part="embed" />
                      </s-stack>
                    )}
                    <s-stack direction="inline" gap="base" alignItems="center">
                      <s-button href={links.block} target="_blank">
                        Add to cart page
                      </s-button>
                      <PlacementBadge placement={placement} part="block" />
                    </s-stack>
                    <p className="trm-sr" aria-live="polite">
                      {placement.state === "ready"
                        ? `${config.drawer.mode !== "off" ? `Cart drawer: ${placement.embed ? "on" : "not on yet"}. ` : ""}Cart page: ${placement.block ? "added" : "not added yet"}.`
                        : placement.state === "error"
                          ? "We couldn't check your theme."
                          : ""}
                    </p>
                  </s-stack>

                  <div
                    ref={themeMessage}
                    role="group"
                    // Says the news itself when it takes focus: a focus move can
                    // cut off the live message below.
                    aria-label={
                      turnedOn
                        ? "Your theme's cart drawer is turned on."
                        : "Your theme"
                    }
                    tabIndex={-1}
                    style={{ outline: "none" }}
                  >
                    {theme && drawerOff && (
                      <s-banner
                        tone="warning"
                        heading={`Your theme (${theme.name}) has its cart drawer turned off`}
                      >
                        <s-paragraph>
                          Shoppers won&apos;t see the upsell in a drawer. To
                          turn the drawer on, open your theme settings, go to
                          Cart, set Type (or Cart type) to Drawer and save. Or
                          choose &ldquo;Cart page only&rdquo; below and add the
                          upsell to your cart page.
                        </s-paragraph>
                        <s-button
                          slot="secondary-actions"
                          href={links.settings}
                          target="_blank"
                        >
                          Open theme settings
                        </s-button>
                      </s-banner>
                    )}
                    {theme && !drawerOff && (
                      <s-banner
                        tone={theme.supported ? "success" : "warning"}
                        heading={
                          theme.supported
                            ? `Your theme (${theme.name}) is supported`
                            : `We haven't tested your theme (${theme.name}) yet`
                        }
                      >
                        {!theme.supported && (
                          <s-paragraph>
                            We&apos;ll still try to find your cart drawer
                            automatically. Use &ldquo;Open my store to
                            check&rdquo; below. If we can&apos;t find it, the
                            upsell still shows on your cart page.
                          </s-paragraph>
                        )}
                      </s-banner>
                    )}
                  </div>
                  <p className="trm-sr" aria-live="polite">
                    {drawerOff
                      ? "Your theme's cart drawer is turned off, so shoppers won't see the upsell in it."
                      : turnedOn
                        ? "Your theme's cart drawer is turned on."
                        : ""}
                  </p>

                  <Choices
                    label="Where in the cart drawer?"
                    value={config.drawer.mode}
                    options={[
                      [
                        "auto",
                        "Automatic (recommended)",
                        "We find your theme's cart drawer and add it above checkout.",
                      ],
                      [
                        "selector",
                        "Advanced: CSS selector",
                        "For developers, if automatic placement misses your drawer.",
                      ],
                      ["off", "Cart page only", "Don't show it in the drawer."],
                    ]}
                    onChange={(m) =>
                      update({
                        drawer: { ...config.drawer, mode: m as DrawerMode },
                      })
                    }
                  />
                  {config.drawer.mode === "selector" && (
                    <s-text-field
                      label="Insert the upsell before this element"
                      details="For developers. Example: cart-drawer .drawer__footer"
                      value={config.drawer.selector}
                      error={errors.selector}
                      onInput={(e) =>
                        update({
                          drawer: {
                            ...config.drawer,
                            selector: e.currentTarget.value,
                          },
                        })
                      }
                    />
                  )}

                  <s-banner tone="info" heading="Check it on your store">
                    <s-paragraph>
                      Opens your store with a small badge that says whether we
                      found your cart drawer.
                    </s-paragraph>
                    <s-button
                      slot="secondary-actions"
                      href={`https://${data.shop}/?trimmings_debug=1`}
                      target="_blank"
                    >
                      Open my store to check
                    </s-button>
                  </s-banner>

                  {!live && (
                    <s-paragraph>
                      <s-text type="strong">Pricing: </s-text>
                      {`free for up to ${FREE_ORDER_LIMIT} orders a month that include a product from the card. Unlimited from $${(TIERS.basic.priceCents / 100).toFixed(2)} a month, priced by your store's Shopify plan. `}
                      <s-link href="/app/plans">See plans</s-link>
                    </s-paragraph>
                  )}
                </s-stack>
              )}

              <s-divider />
              {nav}
            </s-stack>
          </s-section>

          <s-section heading="Preview">
            <s-stack direction="block" gap="base">
              <div role="group" aria-labelledby="trm-preview-size">
                <s-stack direction="inline" gap="small-200" alignItems="center">
                  <span id="trm-preview-size" style={{ color: "#616161" }}>
                    Preview size:
                  </span>
                  <s-press-button
                    pressed={device === "mobile"}
                    onClick={() => setDevice("mobile")}
                  >
                    Mobile
                  </s-press-button>
                  <s-press-button
                    pressed={device === "desktop"}
                    onClick={() => setDevice("desktop")}
                  >
                    Desktop
                  </s-press-button>
                </s-stack>
              </div>
              <s-box padding="base" background="subdued" borderRadius="base">
                <CardPreview
                  config={config}
                  products={previewProducts}
                  device={device}
                />
              </s-box>
              <s-text color="subdued">
                {previewProducts.length
                  ? "Your real products, drawn by the same code as your store. Your theme's fonts and colours apply on the live store."
                  : "Sample products until yours load. Drawn by the same code as your store."}
              </s-text>
            </s-stack>
          </s-section>
        </s-grid>
      </s-query-container>
    </s-page>
  );
}

export const headers: HeadersFunction = (headersArgs) => {
  return boundary.headers(headersArgs);
};

function PlacementBadge({
  placement,
  part,
}: {
  placement: Placement;
  part: "embed" | "block";
}) {
  if (placement.state === "checking")
    return <s-text color="subdued">Checking…</s-text>;
  if (placement.state === "error")
    return <s-text color="subdued">Couldn&apos;t check</s-text>;
  return placement[part] ? (
    <s-badge tone="success" icon="check">
      Done
    </s-badge>
  ) : (
    <s-badge tone="warning">Not done yet</s-badge>
  );
}
