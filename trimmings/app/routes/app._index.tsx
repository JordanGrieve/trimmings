import { useEffect } from "react";
import type { ActionFunctionArgs, HeadersFunction, LoaderFunctionArgs } from "react-router";
import { redirect, useFetcher, useLoaderData, useSearchParams } from "react-router";
import { useAppBridge } from "@shopify/app-bridge-react";
import { boundary } from "@shopify/shopify-app-react-router/server";
import { authenticate } from "../shopify.server";
import { ensureShop, setEnabled } from "../models/shop.server";
import { currentCycleSummary, syncSubscription } from "../models/billing.server";
import { homeStats } from "../models/stats.server";
import { formatMinor } from "../lib/money";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  // authenticate's own redirect keeps the embedded params (id_token, host, shop).
  // A plain redirect drops them, and the page then hangs on App Bridge's token
  // bounce instead of loading.
  const { admin, redirect: appRedirect } = await authenticate.admin(request);
  const ctx = await ensureShop(admin);
  if (ctx.isNew) throw appRedirect("/app/setup");

  const [stats, cycle] = await Promise.all([
    homeStats(admin, ctx.shopId, ctx.currency),
    currentCycleSummary(ctx.shopId),
  ]);
  return { enabled: ctx.config.enabled, stats, cycle };
};

export const action = async ({ request }: ActionFunctionArgs) => {
  const { admin } = await authenticate.admin(request);
  const ctx = await ensureShop(admin);
  const intent = (await request.formData()).get("intent");
  if (intent === "pause") await setEnabled(admin, false);
  if (intent === "resume") {
    // Resuming needs an approved plan; otherwise finish setup (which asks for approval).
    if (!(await syncSubscription(admin, ctx.shopId))) throw redirect("/app/setup");
    await setEnabled(admin, true);
  }
  return { ok: true };
};

export default function Home() {
  const { enabled, stats, cycle } = useLoaderData<typeof loader>();
  const money = (m: string) => formatMinor(m, stats.currency);
  const usd = (c: string) => formatMinor(c, "USD", "en-US");
  const fetcher = useFetcher<typeof action>();
  const shopify = useAppBridge();
  const [params] = useSearchParams();
  useEffect(() => {
    if (params.get("live") === "1") shopify.toast.show("Your cart upsell is live");
  }, [params, shopify]);
  const toggle = (intent: "pause" | "resume") =>
    fetcher.submit({ intent }, { method: "POST" });
  const pct =
    stats.totalOrders && stats.totalOrders > 0
      ? `${((stats.upsellOrders / stats.totalOrders) * 100).toFixed(1)}%`
      : "—";

  return (
    <s-page heading="Home">
      <s-button slot="primary-action" href="/app/setup">
        Edit upsell
      </s-button>

      {enabled ? (
        <s-banner tone="success" heading="Your cart upsell is live">
          <s-button slot="secondary-actions" onClick={() => toggle("pause")}>
            Pause upsell
          </s-button>
        </s-banner>
      ) : (
        <s-banner tone="warning" heading="Your cart upsell is switched off">
          <s-paragraph>Shoppers won&apos;t see it until you go live.</s-paragraph>
          {cycle.subscribed ? (
            <s-button slot="secondary-actions" onClick={() => toggle("resume")}>
              Switch back on
            </s-button>
          ) : (
            <s-button slot="secondary-actions" href="/app/setup">
              Finish setup
            </s-button>
          )}
        </s-banner>
      )}

      <s-section heading="Last 30 days">
        <s-grid gridTemplateColumns="2fr 1fr 1fr" gap="base">
          <s-box padding="base" borderWidth="base" borderRadius="base">
            <s-heading>Sales from your cart upsell</s-heading>
            <s-paragraph><s-text type="strong">{money(stats.salesMinor)}</s-text></s-paragraph>
            <s-text color="subdued">{stats.upsellOrders} paid orders</s-text>
          </s-box>
          <s-box padding="base" borderWidth="base" borderRadius="base">
            <s-heading>Orders with an upsell</s-heading>
            <s-paragraph><s-text type="strong">{pct}</s-text></s-paragraph>
            {stats.totalOrders !== null && (
              <s-text color="subdued">
                {stats.upsellOrders} of {stats.totalOrders} orders
              </s-text>
            )}
          </s-box>
          <s-box padding="base" borderWidth="base" borderRadius="base">
            <s-heading>Average upsell order</s-heading>
            <s-paragraph><s-text type="strong">{money(stats.avgMinor)}</s-text></s-paragraph>
          </s-box>
        </s-grid>
      </s-section>

      <s-section heading="Recent upsell sales">
        {stats.recent.length === 0 ? (
          <s-paragraph>
            No upsell sales yet. They appear here when a paid order includes a
            product added from your cart upsell.
          </s-paragraph>
        ) : (
          <s-table>
            <s-table-header-row>
              <s-table-header>Order</s-table-header>
              <s-table-header>Upsell items</s-table-header>
              <s-table-header>Amount</s-table-header>
              <s-table-header>Status</s-table-header>
            </s-table-header-row>
            <s-table-body>
              {stats.recent.map((o) => (
                <s-table-row key={o.orderId}>
                  <s-table-cell>
                    <s-link
                      href={`shopify://admin/orders/${o.orderId}`}
                      target="_top"
                      accessibilityLabel={`Order ${o.orderName} in Shopify`}
                    >
                      {o.orderName}
                    </s-link>
                  </s-table-cell>
                  <s-table-cell>{o.items}</s-table-cell>
                  <s-table-cell>{money(o.amountMinor)}</s-table-cell>
                  <s-table-cell>
                    <s-badge tone={o.status === "Paid" ? "success" : "warning"}>
                      {o.status}
                    </s-badge>
                  </s-table-cell>
                </s-table-row>
              ))}
            </s-table-body>
          </s-table>
        )}
      </s-section>

      {stats.topProducts.length > 0 && (
        <s-section slot="aside" heading="Top upsell products">
          <s-unordered-list>
            {stats.topProducts.map((p) => (
              <s-list-item key={p.title}>
                {p.title}: {p.orders} orders, {money(p.salesMinor)}
              </s-list-item>
            ))}
          </s-unordered-list>
        </s-section>
      )}

      <s-section slot="aside" heading="Your bill this cycle">
        <s-paragraph>
          Upsell sales: <s-text type="strong">{usd(cycle.netSalesUsdCents)}</s-text>
        </s-paragraph>
        <s-paragraph>
          Fee so far: <s-text type="strong">{usd(cycle.feeUsdCents)}</s-text>
        </s-paragraph>
        {cycle.freeLeftUsdCents !== "0" && (
          <s-paragraph>
            Free allowance left: {usd(cycle.freeLeftUsdCents)}
          </s-paragraph>
        )}
        <s-text color="subdued">
          First $150 of upsell sales free every 30 days, then 1.5%, never more
          than $79. Resets {new Date(cycle.cycleEnd).toLocaleDateString("en-GB")}.
          Shown in USD, which is how Shopify bills apps.
        </s-text>
      </s-section>

      <s-section slot="aside" heading="How we count this">
        <s-paragraph>
          Only paid orders that contain a product added from your cart upsell.
          Refunds are subtracted, and cancelled orders are left out. Each sale
          links to the real order in Shopify, so you can check every number.
        </s-paragraph>
      </s-section>
    </s-page>
  );
}

export const headers: HeadersFunction = (headersArgs) => {
  return boundary.headers(headersArgs);
};
