import { useEffect } from "react";
import type {
  ActionFunctionArgs,
  HeadersFunction,
  LoaderFunctionArgs,
} from "react-router";
import { useFetcher, useLoaderData, useSearchParams } from "react-router";
import { useAppBridge } from "@shopify/app-bridge-react";
import { boundary } from "@shopify/shopify-app-react-router/server";
import { authenticate } from "../shopify.server";
import { reportError } from "../lib/monitoring.server";
import { ensureShop } from "../models/shop.server";
import {
  billingIsTest,
  enforceFreeLimit,
  planSummary,
  syncSubscription,
} from "../models/billing.server";
import {
  FREE_ORDER_LIMIT,
  PAYG,
  TIER_KEYS,
  TIERS,
  planChangeVerb,
  tierForShopPlan,
  type ShopifyPlan,
} from "../lib/pricing";
import { requestLocale } from "../lib/money";

// The pricing page: Free, or one unlimited plan priced by the store's Shopify plan.

export const meta = () => [{ title: "Plan · Bespoke" }];

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { admin } = await authenticate.admin(request);
  const ctx = await ensureShop(admin);

  // Always mirror Shopify's view of the subscription (e.g. just back from approving it),
  // then apply the Free limit straight away. Not only for paid plans: turning on
  // pay-as-you-go keeps the plan "free", and must lift a limit pause now, not at the
  // next order sync. limitAction() decides; it's a no-op when nothing needs changing.
  await syncSubscription(admin, ctx.shopId);
  await enforceFreeLimit(admin, ctx.shopId, ctx.timeZone, ctx.config.enabled);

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

  try {
    if (intent === "upgrade" || intent === "payg") {
      // The tier comes from the store's Shopify plan, never from the form.
      const res = await admin.graphql(
        `#graphql
        query TrimmingsShopPlanForUpgrade { shop { plan { publicDisplayName shopifyPlus partnerDevelopment } } }`,
      );
      const json = (await res.json()) as {
        data?: { shop: { plan: ShopifyPlan } };
      };
      const shopPlan = json.data?.shop.plan;
      const tier = tierForShopPlan(shopPlan);
      // Throws a redirect to Shopify's approval page; the merchant comes back here.
      // Pay-as-you-go usage charges go on this subscription's line item, so they are
      // test charges exactly when it is (appUsageRecordCreate has no test flag).
      await billing.request({
        plan: intent === "upgrade" ? TIERS[tier].name : PAYG[tier].name,
        isTest: billingIsTest(shopPlan),
        returnUrl: `https://${session.shop}/admin/apps/${process.env.SHOPIFY_API_KEY}/app/plans?upgraded=1`,
      });
    }
    if (intent === "downgrade") {
      // isTest: true finds test subscriptions as well as real ones (false skips test
      // ones), so Free cancels everything syncSubscription counts, whichever way it
      // was charged. Cancelling doesn't depend on the flag. No plan filter: every
      // subscription this app has is one of ours, under its name now or before the
      // rename (app/lib/pricing.ts).
      const { appSubscriptions } = await billing.check({ isTest: true });
      for (const sub of appSubscriptions) {
        await billing.cancel({ subscriptionId: sub.id, prorate: true });
      }
      await syncSubscription(admin, ctx.shopId);
      await enforceFreeLimit(
        admin,
        ctx.shopId,
        ctx.timeZone,
        ctx.config.enabled,
      );
      return {
        ok: true,
        message: "You're on the Free plan, without pay-as-you-go",
      };
    }
  } catch (e) {
    if (e instanceof Response) throw e;
    const detail =
      (e as { errorData?: { message?: string }[] })?.errorData
        ?.map((d) => d.message)
        .join(" ") || (e instanceof Error ? e.message : String(e));
    reportError(new Error(`plan change failed: ${detail}`), "plan change", {
      shop: session.shop,
    });
    return {
      ok: false,
      message: "Shopify couldn't change your plan just now. Please try again.",
    };
  }
  return { ok: false, message: "Unknown request" };
};

export default function Plans() {
  const { summary, yourTier, shopifyPlanName, locale } =
    useLoaderData<typeof loader>();
  const fetcher = useFetcher<typeof action>();
  const shopify = useAppBridge();
  const [params] = useSearchParams();
  const busy = fetcher.state !== "idle";

  const usd = (cents: number) =>
    new Intl.NumberFormat(locale, {
      style: "currency",
      currency: "USD",
    }).format(cents / 100);
  const resets = new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  }).format(new Date(`${summary.resetsOn}T00:00:00Z`));
  const onFree = summary.plan === "free";
  const yours = TIERS[yourTier];

  useEffect(() => {
    if (params.get("upgraded") !== "1") return;
    if (!onFree)
      shopify.toast.show(
        `You're on ${TIERS[summary.plan as keyof typeof TIERS].label}`,
      );
    else if (summary.payg) shopify.toast.show("Pay-as-you-go is on");
  }, [params, onFree, summary.plan, summary.payg, shopify]);
  const cap = PAYG[yourTier].capCents;
  useEffect(() => {
    if (fetcher.data?.message)
      shopify.toast.show(fetcher.data.message, { isError: !fetcher.data.ok });
  }, [fetcher.data, shopify]);

  const submit = (intent: "upgrade" | "downgrade" | "payg") => {
    if (!busy) fetcher.submit({ intent }, { method: "POST" });
  };

  return (
    <s-page heading="Plan">
      <s-stack direction="block" gap="base">
        {/* Errors stay on the page (a toast disappears after a few seconds). */}
        {fetcher.state === "idle" && fetcher.data && !fetcher.data.ok && (
          <s-banner tone="critical" heading="Your plan wasn't changed">
            <s-paragraph>{fetcher.data.message}</s-paragraph>
          </s-banner>
        )}
        {summary.limitPaused && onFree && (
          <s-banner
            tone="warning"
            heading={`Your card is paused until ${resets}`}
          >
            <s-paragraph>
              {`You've had ${FREE_ORDER_LIMIT} orders with a product from the card this month, the Free plan's limit. Turn on pay-as-you-go or upgrade to switch it back on now.`}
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
                tone={
                  summary.ordersThisMonth >= FREE_ORDER_LIMIT
                    ? "warning"
                    : "auto"
                }
                accessibilityLabel={`${summary.ordersThisMonth} of ${FREE_ORDER_LIMIT} orders used this month`}
              />
              <s-text color="subdued">
                {summary.payg
                  ? `Resets ${resets}. Pay-as-you-go is on: after ${FREE_ORDER_LIMIT} orders the card stays on and each order costs 2% of its card sales. So far this month: ${usd(summary.feesThisMonthCents)} (never more than ${usd(cap)}).`
                  : `Resets ${resets}. After ${FREE_ORDER_LIMIT} orders the card pauses until then, unless you turn on pay-as-you-go or upgrade.`}
              </s-text>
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
              Every plan has every feature. Paid plans are unlimited, and the
              price is set by your store&apos;s Shopify plan, so it stays the
              same however many sales the card brings in. You can choose only
              the plan for your store&apos;s Shopify plan; the others are for
              stores on other Shopify plans.
            </s-paragraph>
            <s-query-container>
              {/* Four across on wide screens, one per row on narrow ones (two-up squeezed
                  the buttons out of their cards at 320px). */}
              <s-grid
                gridTemplateColumns="@container (inline-size > 720px) 1fr 1fr 1fr 1fr, 1fr"
                gap="base"
              >
                <PlanCard
                  title="Free"
                  price={usd(0)}
                  detail={`Up to ${FREE_ORDER_LIMIT} orders a month with a product from the card. Then the card pauses until next month, or with pay-as-you-go it stays on for 2% of each order's card sales, never more than ${usd(cap)} a month.`}
                  current={onFree}
                  action={
                    !onFree ? (
                      <s-button onClick={() => submit("downgrade")}>
                        {busy ? "Switching…" : "Switch to Free"}
                      </s-button>
                    ) : summary.payg ? (
                      <s-button onClick={() => submit("downgrade")}>
                        {busy ? "Turning off…" : "Turn off pay-as-you-go"}
                      </s-button>
                    ) : (
                      <s-button onClick={() => submit("payg")}>
                        {busy ? "Opening Shopify…" : "Turn on pay-as-you-go"}
                      </s-button>
                    )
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
                          <s-button
                            variant="primary"
                            onClick={() => submit("upgrade")}
                          >
                            {busy
                              ? "Opening Shopify…"
                              : `${planChangeVerb(summary.plan, k)} to ${t.label}`}
                          </s-button>
                        ) : null
                      }
                    />
                  );
                })}
              </s-grid>
            </s-query-container>
            <s-text color="subdued">
              {`Your store is on ${shopifyPlanName ? `the ${shopifyPlanName} plan` : "Shopify"}, so unlimited is ${usd(yours.priceCents)} a month, and pay-as-you-go never costs more than that. Shopify asks you to approve either one, then adds it to your Shopify bill every 30 days in US dollars. Pay-as-you-go fees aren't refunded if an order is refunded later. Switch back to Free or uninstall at any time.`}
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
    <s-box
      padding="base"
      borderWidth="base"
      borderRadius="base"
      background={yours || current ? "subdued" : "base"}
    >
      <s-stack direction="block" gap="small-200">
        <s-stack direction="inline" gap="small-200" alignItems="center">
          {/* h3: each plan sits under the "Plans" section heading (h2). */}
          <h3
            style={{
              margin: 0,
              fontSize: 14,
              lineHeight: "20px",
              fontWeight: 650,
              color: "#303030",
            }}
          >
            {title}
          </h3>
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
