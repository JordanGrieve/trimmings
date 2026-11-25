import type { HeadersFunction, LoaderFunctionArgs } from "react-router";
import { redirect, useLoaderData } from "react-router";
import { boundary } from "@shopify/shopify-app-react-router/server";
import { authenticate } from "../shopify.server";
import { ensureShop } from "../models/shop.server";
import { homeStats } from "../models/stats.server";
import { formatMinor } from "../lib/money";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { admin } = await authenticate.admin(request);
  const ctx = await ensureShop(admin);
  if (ctx.isNew) throw redirect("/app/setup");

  const stats = await homeStats(admin, ctx.shopId, ctx.currency);
  return { enabled: ctx.config.enabled, stats };
};

export default function Home() {
  const { enabled, stats } = useLoaderData<typeof loader>();
  const money = (m: string) => formatMinor(m, stats.currency);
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
        <s-banner tone="success" heading="Your cart upsell is live" />
      ) : (
        <s-banner tone="warning" heading="Your cart upsell is switched off">
          <s-paragraph>Shoppers won&apos;t see it until you go live.</s-paragraph>
          <s-button slot="secondary-actions" href="/app/setup">
            Finish setup
          </s-button>
        </s-banner>
      )}

      <s-section heading="Last 30 days">
        <s-grid gridTemplateColumns="2fr 1fr 1fr" gap="base">
          <s-box padding="base" borderWidth="base" borderRadius="base">
            <s-text>Sales from your cart upsell</s-text>
            <s-heading>{money(stats.salesMinor)}</s-heading>
            <s-text color="subdued">{stats.upsellOrders} paid orders</s-text>
          </s-box>
          <s-box padding="base" borderWidth="base" borderRadius="base">
            <s-text>Orders with an upsell</s-text>
            <s-heading>{pct}</s-heading>
            {stats.totalOrders !== null && (
              <s-text color="subdued">
                {stats.upsellOrders} of {stats.totalOrders} orders
              </s-text>
            )}
          </s-box>
          <s-box padding="base" borderWidth="base" borderRadius="base">
            <s-text>Average upsell order</s-text>
            <s-heading>{money(stats.avgMinor)}</s-heading>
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
                    <s-link href={`shopify://admin/orders/${o.orderId}`} target="_top">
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
