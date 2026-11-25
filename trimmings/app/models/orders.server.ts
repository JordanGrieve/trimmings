import type { Tx } from "../db.server";
import type { Admin } from "./shop.server";
import { summariseOrder, type ShopifyOrder } from "../lib/order-summary";
import { recordOrderSales, usdPerUnit } from "./billing.server";

export { UPSELL_PROPERTY } from "../lib/order-summary";

/**
 * Re-fetch an order from Shopify (the webhook body is only a hint) and upsert our
 * record of its upsell lines. Idempotent: safe to run for every webhook and retry.
 */
export async function syncOrder(
  admin: Admin,
  tx: Tx,
  shopId: bigint,
  orderGid: string,
): Promise<{ result: "recorded" | "not-upsell"; billableChanged: boolean }> {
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
  const { data } = (await res.json()) as { data?: { order: ShopifyOrder | null } };
  const summary = data?.order ? summariseOrder(data.order) : null;
  if (!summary) return { result: "not-upsell", billableChanged: false };
  const rate = await usdPerUnit(summary.currency);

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
  const billableChanged = await recordOrderSales(tx, shopId, summary, rate);
  return { result: "recorded", billableChanged };
}
