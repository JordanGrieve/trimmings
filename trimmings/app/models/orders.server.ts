import { withShop, type Tx } from "../db.server";
import type { Admin } from "./shop.server";
import { summariseOrder, type OrderSummary, type ShopifyOrder } from "../lib/order-summary";
import { recordOrderSales, usdPerUnit } from "./billing.server";

export { UPSELL_PROPERTY } from "../lib/order-summary";

/**
 * Re-fetch an order from Shopify (the webhook body is only a hint) and upsert our
 * record of its upsell lines. Idempotent: safe to run for every webhook and retry.
 *
 * Network calls (Shopify, exchange rates) happen BEFORE the database transaction,
 * which only does quick writes; long transactions hit Prisma's 5 s limit and hold
 * row locks.
 */
export async function syncOrder(
  admin: Admin,
  shopId: bigint,
  orderGid: string,
): Promise<{ result: "recorded" | "not-upsell"; billableChanged: boolean }> {
  // Only lines tagged with this shop's own offer id count (see summariseOrder).
  const shop = await withShop(shopId, (tx) =>
    tx.shop.findUnique({ where: { shopId }, select: { offerId: true } }),
  );
  const summary = await fetchOrderSummary(admin, orderGid, shop?.offerId);
  if (!summary) return { result: "not-upsell", billableChanged: false };
  const rate = await usdPerUnit(summary.currency);
  const billableChanged = await withShop(shopId, (tx) => persistOrder(tx, shopId, summary, rate));
  return { result: "recorded", billableChanged };
}

export async function fetchOrderSummary(
  admin: Admin,
  orderGid: string,
  offerId?: string,
): Promise<OrderSummary | null> {
  const res = await admin.graphql(
    `#graphql
    query TrimmingsOrder($id: ID!) {
      order(id: $id) {
        id name createdAt cancelledAt displayFinancialStatus taxesIncluded currencyCode
        lineItems(first: 100) {
          nodes {
            id title quantity
            customAttributes { key value }
            product { id }
            variant { id }
            priceAfterAllDiscountsBeforeTaxesSet { shopMoney { amount } }
          }
        }
        refunds(first: 50) {
          refundLineItems(first: 100) {
            nodes {
              quantity lineItem { id }
              subtotalSet { shopMoney { amount } }
              totalTaxSet { shopMoney { amount } }
            }
          }
        }
      }
    }`,
    { variables: { id: orderGid } },
  );
  const { data, errors } = (await res.json()) as {
    data?: { order: ShopifyOrder | null } | null;
    errors?: unknown;
  };
  // An API error (e.g. ACCESS_DENIED without protected customer data access) must
  // fail the job, not look like "order not found", or the sale silently goes uncounted.
  if (!data?.order && errors) {
    throw new Error(`fetchOrderSummary ${orderGid}: ${JSON.stringify(errors).slice(0, 500)}`);
  }
  return data?.order ? summariseOrder(data.order, offerId) : null;
}

/** Database part of a sync: upsert the order and bring the billing ledger in line. */
export async function persistOrder(
  tx: Tx,
  shopId: bigint,
  summary: OrderSummary,
  rate: number,
): Promise<boolean> {
  const { orderId, isPaid, ...rest } = summary;
  const existing = await tx.upsellOrder.findUnique({
    where: { shopId_orderId: { shopId, orderId } },
    select: { paidAt: true },
  });
  const record = {
    ...rest,
    lines: rest.lines as unknown as object,
    paidAt: existing?.paidAt ?? (isPaid ? new Date() : null),
  };
  await tx.upsellOrder.upsert({
    where: { shopId_orderId: { shopId, orderId } },
    create: { shopId, orderId, ...record },
    update: record,
  });
  return recordOrderSales(tx, shopId, summary, rate);
}
