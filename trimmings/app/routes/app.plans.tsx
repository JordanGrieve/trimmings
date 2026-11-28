import { useEffect } from "react";
import type { ActionFunctionArgs, HeadersFunction, LoaderFunctionArgs } from "react-router";
import { useFetcher, useLoaderData, useSearchParams } from "react-router";
import { useAppBridge } from "@shopify/app-bridge-react";
import { boundary } from "@shopify/shopify-app-react-router/server";
import { authenticate } from "../shopify.server";
import { ensureShop } from "../models/shop.server";
import { billingIsTest, enforceFreeLimit, planSummary, syncSubscription } from "../models/billing.server";
import { FREE_ORDER_LIMIT, TIER_KEYS, TIER_NAMES, TIERS, tierForShopPlan, type ShopifyPlan } from "../lib/pricing";
import { requestLocale } from "../lib/money";

// The pricing page: Free, or one unlimited plan priced by the store's Shopify plan.

export const meta = () => [{ title: "Plan · Trimmings" }];

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { admin } = await authenticate.admin(request);
  const ctx = await ensureShop(admin);

  // Always mirror Shopify's view of the subscription (e.g. just back from approving it).
  const plan = await syncSubscription(admin, ctx.shopId);
  if (plan !== "free") await enforceFreeLimit(admin, ctx.shopId, ctx.timeZone, ctx.config.enabled);

  const res = await admin.graphql(
    `#graphql
    query TrimmingsShopPlan { shop { plan { publicDisplayName shopifyPlus partnerDevelopment } } }`,
  );
  const json = (await res.json()) as { data?: { shop: { plan: ShopifyPlan } } };
  const shopifyPlan = json.data?.shop.plan ?? null;

  return {
    summary: await planSummary(ctx.shopId, ctx.timeZone),
    yourTier: tierForShopPlan(shopifyPlan),
    shopifyPlanName: shopifyPlan?.publicDisplayName ?? null,
    locale: requestLocale(request),
  };
};

export const action = async ({ request }: ActionFunctionArgs) => {
  const { admin, billing, session } = await authenticate.admin(request);
  const ctx = await ensureShop(admin);
  const intent = (await request.formData()).get("intent");
  const isTest = billingIsTest();

  try {
    if (intent === "upgrade") {
      // The tier comes from the store's Shopify plan, never from the form.
      const res = await admin.graphql(
        `#graphql
        query TrimmingsShopPlanForUpgrade { shop { plan { publicDisplayName shopifyPlus partnerDevelopment } } }`,
      );
      const json = (await res.json()) as { data?: { shop: { plan: ShopifyPlan } } };
      const tier = tierForShopPlan(json.data?.shop.plan);
      // Throws a redirect to Shopify's approval page; the merchant comes back here.
      await billing.request({
        plan: TIERS[tier].name,
        isTest,
        returnUrl: `https://${session.shop}/admin/apps/${process.env.SHOPIFY_API_KEY}/app/plans?upgraded=1`,
      });
    }
    if (intent === "downgrade") {
      const { appSubscriptions } = await billing.check({ plans: TIER_NAMES, isTest });
      for (const sub of appSubscriptions) {
        await billing.cancel({ subscriptionId: sub.id, isTest, prorate: true });
      }
      await syncSubscription(admin, ctx.shopId);
      await enforceFreeLimit(admin, ctx.shopId, ctx.timeZone, ctx.config.enabled);
      return { ok: true, message: "You're on the Free plan" };
    }
  } catch (e) {
    if (e instanceof Response) throw e;
    const detail =
      (e as { errorData?: { message?: string }[] })?.errorData?.map((d) => d.message).join(" ") ||
      (e instanceof Error ? e.message : String(e));
    console.error("[trimmings] plan change failed", detail);
    return { ok: false, message: "Shopify couldn't change your plan just now. Please try again." };
  }
  return { ok: false, message: "Unknown request" };
};

export default function Plans() {
  const { summary, yourTier, shopifyPlanName, locale } = useLoaderData<typeof loader>();
  const fetcher = useFetcher<typeof action>();
  const shopify = useAppBridge();
  const [params] = useSearchParams();
  const busy = fetcher.state !== "idle";

  const usd = (cents: number) =>
    new Intl.NumberFormat(locale, { style: "currency", currency: "USD" }).format(cents / 100);
  const resets = new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", timeZone: "UTC" }).format(
    new Date(`${summary.resetsOn}T00:00:00Z`),
  );
  const onFree = summary.plan === "free";
  const yours = TIERS[yourTier];

  useEffect(() => {
    if (params.get("upgraded") === "1" && !onFree) shopify.toast.show(`You're on ${TIERS[summary.plan as keyof typeof TIERS].label}`);
  }, [params, onFree, summary.plan, shopify]);
  useEffect(() => {
    if (fetcher.data?.message) shopify.toast.show(fetcher.data.message, { isError: !fetcher.data.ok });
  }, [fetcher.data, shopify]);

  const submit = (intent: "upgrade" | "downgrade") => {
    if (!busy) fetcher.submit({ intent }, { method: "POST" });
  };

  return (
    <s-page heading="Plan">
      <s-stack direction="block" gap="base">
        {summary.limitPaused && onFree && (
          <s-banner tone="warning" heading={`Your card is paused until ${resets}`}>
            <s-paragraph>
              {`You've had ${FREE_ORDER_LIMIT} orders with a product from the card this month, the Free plan's limit. Upgrade to switch it back on now.`}
            </s-paragraph>
          </s-banner>
        )}

        <s-section heading="Your plan">
          {onFree ? (
            <s-stack direction="block" gap="small-200">
              <s-paragraph>
                <s-text type="strong">Free</s-text>
                {` · ${summary.ordersThisMonth} of ${FREE_ORDER_LIMIT} orders with a card item this month`}
              </s-paragraph>
              <s-progress
                value={Math.min(summary.ordersThisMonth, FREE_ORDER_LIMIT)}
                max={FREE_ORDER_LIMIT}
                tone={summary.ordersThisMonth >= FREE_ORDER_LIMIT ? "warning" : "auto"}
                accessibilityLabel={`${summary.ordersThisMonth} of ${FREE_ORDER_LIMIT} orders used this month`}
              />
              <s-text color="subdued">{`Resets ${resets}.`}</s-text>
            </s-stack>
          ) : (
            <s-paragraph>
              <s-text type="strong">{summary.label}</s-text>
              {` · ${usd(summary.priceCents)} every 30 days · unlimited orders`}
              {summary.billingTest ? " (test charges)" : ""}
            </s-paragraph>
          )}
        </s-section>

        <s-section heading="Plans">
          <s-stack direction="block" gap="base">
            <s-paragraph>
              Every plan has every feature. Paid plans are unlimited, and the price is set by
              your store&apos;s Shopify plan, so it stays the same however many sales the card
              brings in.
            </s-paragraph>
            <s-query-container>
              <s-grid gridTemplateColumns="@container (inline-size > 720px) 1fr 1fr 1fr 1fr, 1fr 1fr" gap="base">
                <PlanCard
                  title="Free"
                  price="$0"
                  detail={`Up to ${FREE_ORDER_LIMIT} orders a month with a product from the card`}
                  current={onFree}
                  action={
                    !onFree ? (
                      <s-button onClick={() => submit("downgrade")}>{busy ? "Switching…" : "Switch to Free"}</s-button>
                    ) : null
                  }
                />
                {TIER_KEYS.map((k) => {
                  const t = TIERS[k];
                  const isYours = k === yourTier;
                  return (
                    <PlanCard
                      key={k}
                      title={t.label}
                      price={`${usd(t.priceCents)}`}
                      detail={`Unlimited. For ${t.forStores}.`}
                      current={summary.plan === k}
                      yours={isYours}
                      action={
                        isYours && summary.plan !== k ? (
                          <s-button variant="primary" onClick={() => submit("upgrade")}>
                            {busy ? "Opening Shopify…" : `Upgrade to ${t.label}`}
                          </s-button>
                        ) : null
                      }
                    />
                  );
                })}
              </s-grid>
            </s-query-container>
            <s-text color="subdued">
              {`Your store is on ${shopifyPlanName ? `the ${shopifyPlanName} plan` : "Shopify"}, so unlimited is ${usd(yours.priceCents)} a month. Shopify asks you to approve it, then adds it to your Shopify bill every 30 days in US dollars. Switch back to Free or uninstall at any time.`}
            </s-text>
          </s-stack>
        </s-section>
      </s-stack>
    </s-page>
  );
}

function PlanCard({
  title,
  price,
  detail,
  current,
  yours,
  action,
}: {
  title: string;
  price: string;
  detail: string;
  current: boolean;
  yours?: boolean;
  action: React.ReactNode;
}) {
  return (
    <s-box padding="base" borderWidth="base" borderRadius="base" background={yours || current ? "subdued" : "base"}>
      <s-stack direction="block" gap="small-200">
        <s-stack direction="inline" gap="small-200" alignItems="center">
          <s-heading>{title}</s-heading>
          {current && <s-badge tone="success">Current plan</s-badge>}
          {yours && !current && <s-badge tone="info">Your store</s-badge>}
        </s-stack>
        <s-paragraph>
          <s-text type="strong" fontSize="large-100">
            {price}
          </s-text>
          <s-text color="subdued"> / month</s-text>
        </s-paragraph>
        <s-text color="subdued">{detail}</s-text>
        {action}
      </s-stack>
    </s-box>
  );
}

export const headers: HeadersFunction = (headersArgs) => {
  return boundary.headers(headersArgs);
};
