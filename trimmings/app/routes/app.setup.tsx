import { useCallback, useEffect, useRef, useState } from "react";
import type {
  ActionFunctionArgs,
  HeadersFunction,
  LoaderFunctionArgs,
} from "react-router";
import { redirect, useFetcher, useLoaderData } from "react-router";
import { useAppBridge } from "@shopify/app-bridge-react";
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
  type UpsellConfig,
} from "../lib/upsell-config";
import { CardPreview } from "../components/CardPreview";
import { isKnownDrawerTheme } from "../lib/theme-support";
import type { loader as previewLoader } from "./app.preview-products";

// Extension handles, from extensions/trimmings-cart/blocks/<handle>.liquid
const EMBED_HANDLE = "trimmings-embed";
const CART_BLOCK_HANDLE = "trimmings-cart-block";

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
const STEP_NAMES: Record<Step, string> = { 1: "Pick products", 2: "Choose a style", 3: "Go live" };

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
  const stepHeading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  const goTo = (s: Step) => {
    moved.current = true;
    setStep(s);
  };
  useEffect(() => {
    if (moved.current) stepHeading.current?.focus();
  }, [step]);
  const [config, setConfig] = useState<UpsellConfig>(data.config);
  const [titles, setTitles] = useState<Record<string, string>>(data.titles);
  const preview = useFetcher<typeof previewLoader>();
  const [device, setDevice] = useState<"mobile" | "desktop">("mobile");
  const errors = fetcher.data?.errors ?? {};

  // Load the merchant's real products into the preview whenever the source changes.
  const sourceKey = JSON.stringify(config.source);
  useEffect(() => {
    const q = new URLSearchParams();
    if (config.source.mode === "collection" && config.source.collectionId) {
      q.set("collectionId", config.source.collectionId);
    } else {
      config.source.productIds.forEach((id) => q.append("productId", id));
    }
    if ([...q.keys()].length) preview.load(`/app/preview-products?${q}`);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sourceKey]);
  const saving = fetcher.state !== "idle";

  useEffect(() => {
    if (fetcher.data?.ok) shopify.toast.show("Saved");
  }, [fetcher.data, shopify]);

  // Is the drawer embed switched on and the cart-page block added? Re-checked when the
  // merchant comes back from the theme editor tab.
  const [placement, setPlacement] = useState<{ embed: boolean; block: boolean } | null>(null);
  const checkPlacement = useCallback(async () => {
    try {
      const exts = await shopify.app.extensions();
      const acts = exts
        .filter((e) => e.type === "theme_app_extension")
        .flatMap((e) => (e.activations ?? []) as { handle?: string; status?: string }[]);
      const on = (h: string) => acts.some((a) => a.handle === h && a.status === "active");
      setPlacement({ embed: on(EMBED_HANDLE), block: on(CART_BLOCK_HANDLE) });
    } catch {
      setPlacement(null);
    }
  }, [shopify]);
  useEffect(() => {
    if (step !== 3) return;
    const first = setTimeout(checkPlacement, 0);
    window.addEventListener("focus", checkPlacement);
    return () => {
      clearTimeout(first);
      window.removeEventListener("focus", checkPlacement);
    };
  }, [step, checkPlacement]);

  const update = (patch: Partial<UpsellConfig>) => setConfig((c) => ({ ...c, ...patch }));

  const pickCollection = async () => {
    const picked = await shopify.resourcePicker({ type: "collection", multiple: false });
    const c = picked?.[0];
    if (!c) return;
    setTitles((t) => ({ ...t, [c.id]: c.title }));
    update({ source: { mode: "collection", collectionId: c.id, productIds: [] } });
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
      source: { mode: "products", collectionId: null, productIds: picked.map((p) => p.id) },
    });
  };

  const submit = (goLive: boolean) =>
    fetcher.submit(
      { config, goLive } as never,
      { method: "POST", encType: "application/json" },
    );

  const editor = `shopify://admin/themes/current/editor`;
  const embedLink = `${editor}?context=apps&template=index&activateAppId=${data.apiKey}/${EMBED_HANDLE}`;
  const blockLink = `${editor}?template=cart&addAppBlockId=${data.apiKey}/${CART_BLOCK_HANDLE}&target=newAppsSection`;

  const sourceLabel =
    config.source.mode === "collection"
      ? config.source.collectionId
        ? titles[config.source.collectionId] ?? "Selected collection"
        : "No collection picked yet"
      : config.source.productIds.length
        ? config.source.productIds.map((id) => titles[id] ?? "Product").join(", ")
        : "No products picked yet";

  return (
    <s-page heading={data.isNew ? "Set up your cart upsell" : "Upsell"}>
      <nav aria-label="Setup steps">
        <s-stack direction="inline" gap="small-200">
          {([1, 2, 3] as Step[]).map((s) => (
            <s-button
              key={s}
              variant={step === s ? "primary" : "secondary"}
              accessibilityLabel={`Step ${s} of 3: ${STEP_NAMES[s]}${step === s ? ", current step" : ""}`}
              onClick={() => goTo(s)}
            >
              {`${s} · ${STEP_NAMES[s]}`}
            </s-button>
          ))}
        </s-stack>
      </nav>
      {/* Not colour alone: the current step is also written out, and focus moves
          here on every step change so screen readers announce it. */}
      <h2 ref={stepHeading} tabIndex={-1} style={{ margin: "12px 0 0", fontSize: "13px", fontWeight: 600, outlineOffset: 2 }}>
        {`Step ${step} of 3: ${STEP_NAMES[step]}`}
      </h2>

      {Object.keys(errors).length > 0 && (
        <s-banner tone="critical" heading={errors.form ?? "Some settings need fixing"}>
          <s-unordered-list>
            {Object.entries(errors)
              .filter(([k]) => k !== "form")
              .map(([k, msg]) => (
                <s-list-item key={k}>{msg}</s-list-item>
              ))}
          </s-unordered-list>
        </s-banner>
      )}

      {step === 1 && (
        <s-section heading="Which products should we suggest in the cart?">
          <s-stack direction="block" gap="base">
            <Choices
              label="Suggest products from"
              value={config.source.mode}
              options={[
                ["collection", "A collection", "Best sellers first."],
                ["products", `Products I pick (up to ${MAX_PICKED_PRODUCTS})`, "Shown in the order you pick them."],
              ]}
              onChange={(mode) =>
                update({ source: { ...config.source, mode: mode as "collection" | "products" } })
              }
            />
            <s-stack direction="inline" gap="base">
              {config.source.mode === "collection" ? (
                <s-button onClick={pickCollection}>Choose collection</s-button>
              ) : (
                <s-button onClick={pickProducts}>Choose products</s-button>
              )}
            </s-stack>
            <s-paragraph>
              <s-text type="strong">Selected: </s-text>
              {sourceLabel}
            </s-paragraph>
            <s-text color="subdued">
              From a collection we show best sellers first. Sold-out products and
              products already in the cart are always hidden.
            </s-text>
            {errors.source && <s-banner tone="critical" heading={errors.source} />}
            <s-stack direction="inline" gap="base">
              <s-button variant="primary" onClick={() => goTo(2)}>
                Next
              </s-button>
            </s-stack>
          </s-stack>
        </s-section>
      )}

      {step === 2 && (
        <s-section heading="Choose a style">
          <s-grid gridTemplateColumns="1fr 1fr" gap="large">
            <s-stack direction="block" gap="base">
              <Choices
                label="Card style"
                value={config.style}
                options={[
                  ["row", "Compact row", "Up to 3 products. Keeps checkout visible on small phones."],
                  ["carousel", "Carousel", "Bigger images; shoppers scroll sideways."],
                  ["grid", "Two-up grid", "Best on the cart page. Two products in the drawer."],
                ]}
                onChange={(s) => update({ style: s as CardStyle, maxItems: s === "row" ? 3 : 6 })}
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
                onChange={(e) =>
                  update({ showCompareAt: e.currentTarget.checked })
                }
              />
              <s-text color="subdued">
                Fonts and colours come from your theme, so the card matches your store.
              </s-text>
              <s-stack direction="inline" gap="base">
                <s-button variant="primary" onClick={() => goTo(3)}>
                  Next
                </s-button>
              </s-stack>
            </s-stack>
            <s-box padding="base" background="subdued" borderRadius="base">
              <s-stack direction="block" gap="small-200">
                <Choices
                  label="Preview size"
                  value={device}
                  options={[
                    ["mobile", "Mobile drawer"],
                    ["desktop", "Desktop drawer"],
                  ]}
                  onChange={(d) => setDevice(d as "mobile" | "desktop")}
                />
                <CardPreview
                  config={config}
                  products={preview.data?.products ?? []}
                  device={device}
                />
                <s-text color="subdued">
                  Runs the same code as your store. Your theme&apos;s fonts and
                  colours are applied on the live store.
                </s-text>
              </s-stack>
            </s-box>
          </s-grid>
        </s-section>
      )}

      {step === 3 && (
        <s-section heading="Go live">
          <s-stack direction="block" gap="base">
            <s-paragraph>
              Two one-click steps in your theme editor. Each opens in a new tab;
              click <s-text type="strong">Save</s-text> there, then come back.
            </s-paragraph>
            <s-stack direction="block" gap="small-200">
              <s-stack direction="inline" gap="base">
                <s-button href={embedLink} target="_blank">
                  1. Turn on Trimmings (cart drawer)
                </s-button>
                <PlacementBadge on={placement?.embed} />
              </s-stack>
              <s-stack direction="inline" gap="base">
                <s-button href={blockLink} target="_blank">
                  2. Add to cart page
                </s-button>
                <PlacementBadge on={placement?.block} />
              </s-stack>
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
              label="How should we place it in your cart drawer?"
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
                  update({
                    drawer: { ...config.drawer, selector: e.currentTarget.value },
                  })
                }
              />
            )}

            <s-banner tone="info" heading="Check it on your store">
              <s-paragraph>
                Open your store with a debug badge that says whether we found your
                cart drawer. If we can&apos;t, the upsell still shows on your cart
                page, and you can send us your theme name so we add support.
              </s-paragraph>
              <s-button
                slot="secondary-actions"
                href={`https://${data.shop}/?trimmings_debug=1`}
                target="_blank"
              >
                Open my store to check
              </s-button>
            </s-banner>

            <s-paragraph>
              <s-text type="strong">Pricing: </s-text>
              free for your first $150 of upsell sales every 30 days, then 1.5%
              of upsell sales, never more than $79 per 30 days. Shopify asks you
              to approve this when you go live.
            </s-paragraph>

            <s-stack direction="inline" gap="base">
              <s-button
                variant="primary"
                onClick={() => submit(true)}
                {...(saving ? { loading: true } : {})}
              >
                Go live
              </s-button>
              <s-button onClick={() => submit(false)} {...(saving ? { loading: true } : {})}>
                Save without going live
              </s-button>
            </s-stack>
          </s-stack>
        </s-section>
      )}
    </s-page>
  );
}

export const headers: HeadersFunction = (headersArgs) => {
  return boundary.headers(headersArgs);
};

function PlacementBadge({ on }: { on: boolean | undefined }) {
  if (on === undefined) return <s-text color="subdued">Checking…</s-text>;
  return on ? (
    <s-badge tone="success">✓ Done</s-badge>
  ) : (
    <s-badge tone="warning">Not done yet</s-badge>
  );
}
