import { useEffect, useRef, useState } from "react";
import type {
  ActionFunctionArgs,
  HeadersFunction,
  LoaderFunctionArgs,
} from "react-router";
import { redirect, useFetcher, useLoaderData } from "react-router";
import { SaveBar, useAppBridge } from "@shopify/app-bridge-react";
import { boundary } from "@shopify/shopify-app-react-router/server";
import { authenticate } from "../shopify.server";
import { ensureShop, saveConfig, setEnabled, UserFacingError } from "../models/shop.server";
import { syncSubscription } from "../models/billing.server";
import { PLAN } from "../lib/pricing";
import {
  MAX_PICKED_PRODUCTS,
  validateConfig,
  type CardStyle,
  type DrawerMode,
  type SourceMode,
  type UpsellConfig,
} from "../lib/upsell-config";
import { CardPreview } from "../components/CardPreview";
import { isKnownDrawerTheme } from "../lib/theme-support";
import { themeEditorLinks, usePlacement, type Placement } from "../lib/use-placement";
import type { loader as previewLoader } from "./app.preview-products";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { admin, session, redirect: appRedirect } = await authenticate.admin(request);
  const ctx = await ensureShop(admin);

  // Back from Shopify's charge approval page: switch the upsell on.
  // (appRedirect keeps the embedded params; see app._index.tsx.)
  if (new URL(request.url).searchParams.get("activate") === "1") {
    if (await syncSubscription(admin, ctx.shopId)) {
      await setEnabled(admin, true);
      throw appRedirect("/app?live=1");
    }
  }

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
    const json = (await res.json()) as { data?: { nodes: ({ id: string; title?: string } | null)[] } };
    titles = Object.fromEntries(
      (json.data?.nodes ?? []).filter(Boolean).map((n) => [n!.id, n!.title ?? ""]),
    );
  }

  // Published theme, for the placement step.
  let theme: { name: string; supported: boolean } | null = null;
  try {
    const res = await admin.graphql(
      `#graphql
      query TrimmingsMainTheme { themes(first: 1, roles: [MAIN]) { nodes { name } } }`,
    );
    const json = (await res.json()) as { data?: { themes: { nodes: { name: string }[] } } };
    const name = json.data?.themes.nodes[0]?.name;
    if (name) theme = { name, supported: isKnownDrawerTheme(name) };
  } catch {
    theme = null;
  }

  return {
    theme,
    config: ctx.config,
    isNew: ctx.isNew,
    titles,
    shop: session.shop,
    apiKey: process.env.SHOPIFY_API_KEY || "",
  };
};

export const meta = () => [{ title: "Upsell · Trimmings" }];

export const action = async ({ request }: ActionFunctionArgs) => {
  const { admin, sessionToken, billing, session } = await authenticate.admin(request);
  const ctx = await ensureShop(admin);
  const body = (await request.json()) as { config: unknown; goLive: boolean };

  const { config, errors } = validateConfig(body.config);
  if (!config) return { ok: false, errors };

  // Production must say so explicitly (startup check enforces it); development
  // defaults to test charges.
  const isTest =
    process.env.BILLING_TEST === "true" ||
    (process.env.NODE_ENV !== "production" && process.env.BILLING_TEST !== "false");
  let subscribed = false;
  try {
    if (body.goLive) subscribed = (await billing.check({ plans: [PLAN.name], isTest })).hasActivePayment;
  } catch (e) {
    return billingFailure(e);
  }

  try {
    const staff = sessionToken?.sub ? BigInt(sessionToken.sub) : null;
    // Only live once the merchant has approved the plan.
    const enabled = body.goLive ? subscribed : ctx.config.enabled;
    await saveConfig(admin, ctx, { ...config, enabled }, staff);
  } catch (e) {
    if (e instanceof UserFacingError) return { ok: false, errors: { form: e.message } };
    throw e;
  }

  if (body.goLive) {
    if (!subscribed) {
      // Sends the merchant to Shopify's approval page (thrown as a redirect Response);
      // they come back to ?activate=1.
      try {
        await billing.request({
          plan: PLAN.name,
          isTest,
          returnUrl: `https://${session.shop}/admin/apps/${process.env.SHOPIFY_API_KEY}/app/setup?activate=1`,
        });
      } catch (e) {
        if (e instanceof Response) throw e;
        return billingFailure(e);
      }
    }
    await syncSubscription(admin, ctx.shopId);
    throw redirect("/app?live=1");
  }
  return { ok: true, errors: {} as Record<string, string> };
};

/** Shopify refused to start billing: keep the merchant on the page with a clear message. */
function billingFailure(e: unknown) {
  const detail =
    (e as { errorData?: { message?: string }[] })?.errorData?.map((d) => d.message).join(" ") ||
    (e instanceof Error ? e.message : String(e));
  console.error("[trimmings] billing request failed", detail);
  return {
    ok: false,
    errors: {
      form: "Shopify couldn't start the plan approval, so your upsell isn't live yet. Please try again, or contact us if it keeps happening.",
    } as Record<string, string>,
  };
}

type Step = 1 | 2 | 3;
const STEPS: Record<Step, { name: string; heading: string; intro: string }> = {
  1: {
    name: "Products",
    heading: "Pick what to suggest",
    intro: "Choose which products appear in your cart. You can change this any time.",
  },
  2: {
    name: "Style",
    heading: "Make it look right",
    intro: "Fonts and colours come from your theme, so the card matches your store.",
  },
  3: {
    name: "Go live",
    heading: "Show it to shoppers",
    intro: "Switch Trimmings on in your theme, then go live.",
  },
};

// Where each validation error is fixed, so the error list can take the merchant there.
const ERROR_STEP: Record<string, Step> = { source: 1, style: 2, heading: 2, buttonText: 2, selector: 3 };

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
function StepBar({ step, reached, onGo }: { step: Step; reached: Step; onGo: (s: Step) => void }) {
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

export default function Setup() {
  const data = useLoaderData<typeof loader>();
  const shopify = useAppBridge();
  const fetcher = useFetcher<typeof action>();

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
  const [titles, setTitles] = useState<Record<string, string>>(data.titles);
  const preview = useFetcher<typeof previewLoader>();
  const [device, setDevice] = useState<"mobile" | "desktop">("mobile");
  const errors = fetcher.data?.errors ?? {};
  const saving = fetcher.state !== "idle";
  const dirty = JSON.stringify(config) !== JSON.stringify(saved);

  // Load the merchant's real products into the preview whenever the source changes.
  const sourceKey = JSON.stringify(config.source);
  useEffect(() => {
    const q = new URLSearchParams();
    if (config.source.mode === "bestsellers") {
      q.set("source", "bestsellers");
    } else if (config.source.mode === "collection") {
      if (config.source.collectionId) q.set("collectionId", config.source.collectionId);
    } else {
      config.source.productIds.forEach((id) => q.append("productId", id));
    }
    if ([...q.keys()].length) preview.load(`/app/preview-products?${q}`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sourceKey]);

  // After a save: on errors, move focus to the error list (it is also announced as an
  // alert); on success the button keeps focus, because it never disables itself.
  const errorSummary = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!fetcher.data) return;
    if (fetcher.data.ok) {
      setSaved(submitted.current);
      shopify.toast.show("Saved");
    } else {
      // Next frame: on the first error the list has only just been inserted into
      // Polaris's page layout and can't take focus in the same tick.
      const id = requestAnimationFrame(() => errorSummary.current?.focus());
      return () => cancelAnimationFrame(id);
    }
  }, [fetcher.data, shopify]);

  const { placement } = usePlacement(step === 3);
  const links = themeEditorLinks(data.apiKey);

  const update = (patch: Partial<UpsellConfig>) => setConfig((c) => ({ ...c, ...patch }));

  const pickCollection = async () => {
    const picked = await shopify.resourcePicker({ type: "collection", multiple: false });
    const c = picked?.[0];
    if (!c) return;
    setTitles((t) => ({ ...t, [c.id]: c.title }));
    update({ source: { mode: "collection", collectionId: c.id, productIds: config.source.productIds } });
  };

  const pickProducts = async () => {
    const picked = await shopify.resourcePicker({
      type: "product",
      multiple: MAX_PICKED_PRODUCTS,
      selectionIds: config.source.productIds.map((id) => ({ id })),
    });
    if (!picked) return;
    setTitles((t) => ({ ...t, ...Object.fromEntries(picked.map((p) => [p.id, p.title])) }));
    update({
      source: { mode: "products", collectionId: config.source.collectionId, productIds: picked.map((p) => p.id) },
    });
  };

  const submit = (goLive: boolean) => {
    if (saving) return;
    submitted.current = config;
    fetcher.submit({ config, goLive } as never, { method: "POST", encType: "application/json" });
  };

  // Only show products that belong to the current choice (not a stale response).
  const previewProducts = preview.state === "idle" ? preview.data?.products ?? [] : [];
  const sourceSummary =
    config.source.mode === "bestsellers"
      ? previewProducts.length
        ? `${previewProducts.slice(0, 3).map((p) => p.title).join(", ")}${previewProducts.length > 3 ? ", and more" : ""}`
        : preview.data?.failed
          ? "Your best sellers (preview unavailable)"
          : "Loading your products…"
      : config.source.mode === "collection"
        ? config.source.collectionId
          ? titles[config.source.collectionId] ?? "Selected collection"
          : "No collection picked yet"
        : config.source.productIds.length
          ? config.source.productIds.map((id) => titles[id] ?? "Product").join(", ")
          : "No products picked yet";

  const live = data.config.enabled;
  // Not Polaris `loading`: that disables the focused button, which drops keyboard focus
  // to the top of the page. The label says it's working instead.
  const saveLabel = (label: string) => (saving ? "Saving…" : label);

  const nav = (
    <s-stack direction="inline" gap="base" justifyContent="space-between">
      {step > 1 ? <s-button onClick={() => goTo((step - 1) as Step)}>Back</s-button> : <span />}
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
            <s-button onClick={() => submit(false)}>{saveLabel("Save without going live")}</s-button>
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
          <button {...{ variant: "primary" }} {...(saving ? { loading: "" } : {})} onClick={() => submit(false)} />
          <button onClick={() => setConfig(saved)} />
        </SaveBar>
      )}

      {Object.keys(errors).length > 0 && (
        <div ref={errorSummary} tabIndex={-1} style={{ outline: "none" }}>
          <s-banner tone="critical" heading={errors.form ?? "Some settings need fixing"}>
            <s-unordered-list>
              {Object.entries(errors)
                .filter(([k]) => k !== "form")
                .map(([k, msg]) => {
                  const where = ERROR_STEP[k];
                  return (
                    <s-list-item key={k}>
                      {where ? `${msg} (${STEPS[where].name} step) ` : msg}
                      {where && where !== step && (
                        <s-button variant="tertiary" onClick={() => goTo(where)}>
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
                <h2 ref={stepHeading} tabIndex={-1} className="trm-steps__heading">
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
                      ["bestsellers", "Your best sellers", "No setup. Ranked by your recent sales and updated daily."],
                      ["collection", "A collection", "Its best sellers first."],
                      ["products", `Products I pick (up to ${MAX_PICKED_PRODUCTS})`, "Shown in the order you pick them."],
                    ]}
                    onChange={(mode) => update({ source: { ...config.source, mode: mode as SourceMode } })}
                  />
                  {config.source.mode !== "bestsellers" && (
                    <s-stack direction="inline" gap="base">
                      {config.source.mode === "collection" ? (
                        <s-button onClick={pickCollection}>
                          {config.source.collectionId ? "Change collection" : "Choose collection"}
                        </s-button>
                      ) : (
                        <s-button onClick={pickProducts}>
                          {config.source.productIds.length ? "Change products" : "Choose products"}
                        </s-button>
                      )}
                    </s-stack>
                  )}
                  <s-paragraph>
                    <s-text type="strong">
                      {config.source.mode === "bestsellers" ? "Showing now: " : "Selected: "}
                    </s-text>
                    {sourceSummary}
                  </s-paragraph>
                  {preview.data?.failed && (
                    <s-banner tone="warning">
                      We couldn&apos;t load your products for the preview just now, so it
                      shows samples. Your settings still save as normal.
                    </s-banner>
                  )}
                  {config.source.mode === "bestsellers" && preview.data?.fallback === "newest" && (
                    <s-banner tone="info">
                      Not enough recent sales to rank yet, so the card shows your newest
                      products for now. It switches to best sellers by itself as orders
                      come in.
                    </s-banner>
                  )}
                  <s-text color="subdued">
                    Sold-out products and products already in the cart are always hidden.
                  </s-text>
                  {errors.source && <s-banner tone="critical" heading={errors.source} />}
                </s-stack>
              )}

              {step === 2 && (
                <s-stack direction="block" gap="base">
                  <Choices
                    label="Card style"
                    value={config.style}
                    options={[
                      ["row", "Compact row", "Up to 3 products. Keeps checkout visible on small phones."],
                      ["carousel", "Carousel", "Bigger images; shoppers scroll sideways."],
                      ["grid", "Two-up grid", "Best on the cart page. Two products in the drawer."],
                    ]}
                    onChange={(st) => update({ style: st as CardStyle, maxItems: st === "row" ? 3 : 6 })}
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
                    onInput={(e) => update({ buttonText: e.currentTarget.value })}
                  />
                  <Choices
                    label="Button style"
                    value={config.buttonStyle}
                    options={[
                      ["outline", "Outline"],
                      ["filled", "Filled (uses your theme's colours)"],
                    ]}
                    onChange={(b) => update({ buttonStyle: b as "outline" | "filled" })}
                  />
                  <s-checkbox
                    label="Show compare-at price"
                    checked={config.showCompareAt}
                    onChange={(e) => update({ showCompareAt: e.currentTarget.checked })}
                  />
                </s-stack>
              )}

              {step === 3 && (
                <s-stack direction="block" gap="base">
                  <s-stack direction="block" gap="small-200">
                    <s-heading>Switch Trimmings on in your theme</s-heading>
                    <s-paragraph>
                      Each button opens your theme editor in a new tab. Click{" "}
                      <s-text type="strong">Save</s-text> there, then come back.
                    </s-paragraph>
                    {config.drawer.mode !== "off" && (
                      <s-stack direction="inline" gap="base" alignItems="center">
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

                  {data.theme && (
                    <s-banner
                      tone={data.theme.supported ? "success" : "warning"}
                      heading={
                        data.theme.supported
                          ? `Your theme (${data.theme.name}) is supported`
                          : `We haven't tested your theme (${data.theme.name}) yet`
                      }
                    >
                      {!data.theme.supported && (
                        <s-paragraph>
                          We&apos;ll still try to find your cart drawer automatically.
                          Use &ldquo;Open my store to check&rdquo; below. If we
                          can&apos;t find it, the upsell still shows on your cart page.
                        </s-paragraph>
                      )}
                    </s-banner>
                  )}

                  <Choices
                    label="Where in the cart drawer?"
                    value={config.drawer.mode}
                    options={[
                      ["auto", "Automatic (recommended)", "We find your theme's cart drawer and add it above checkout."],
                      ["selector", "Advanced: CSS selector", "For developers, if automatic placement misses your drawer."],
                      ["off", "Cart page only", "Don't show it in the drawer."],
                    ]}
                    onChange={(m) => update({ drawer: { ...config.drawer, mode: m as DrawerMode } })}
                  />
                  {config.drawer.mode === "selector" && (
                    <s-text-field
                      label="Insert the upsell before this element"
                      details="For developers. Example: cart-drawer .drawer__footer"
                      value={config.drawer.selector}
                      error={errors.selector}
                      onInput={(e) =>
                        update({ drawer: { ...config.drawer, selector: e.currentTarget.value } })
                      }
                    />
                  )}

                  <s-banner tone="info" heading="Check it on your store">
                    <s-paragraph>
                      Opens your store with a small badge that says whether we found
                      your cart drawer.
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
                      free for your first $150 of upsell sales every 30 days, then 1.5%
                      of upsell sales, never more than $79 per 30 days. Shopify asks you
                      to approve this when you go live.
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
                <s-press-button pressed={device === "mobile"} onClick={() => setDevice("mobile")}>
                  Mobile
                </s-press-button>
                <s-press-button pressed={device === "desktop"} onClick={() => setDevice("desktop")}>
                  Desktop
                </s-press-button>
              </s-stack>
              </div>
              <s-box padding="base" background="subdued" borderRadius="base">
                <CardPreview config={config} products={previewProducts} device={device} />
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

function PlacementBadge({ placement, part }: { placement: Placement; part: "embed" | "block" }) {
  if (placement.state === "checking") return <s-text color="subdued">Checking…</s-text>;
  if (placement.state === "error") return <s-text color="subdued">Couldn&apos;t check</s-text>;
  return placement[part] ? (
    <s-badge tone="success" icon="check">
      Done
    </s-badge>
  ) : (
    <s-badge tone="warning">Not done yet</s-badge>
  );
}
