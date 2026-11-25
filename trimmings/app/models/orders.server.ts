import type { Tx } from "../db.server";
import { gidToId, type Admin } from "./shop.server";
import { toMinor } from "../lib/money";

export const UPSELL_PROPERTY = "_upsell";

interface Money { shopMoney: { amount: string } }
interface OrderQuery {
  order: {
    id: string;
    name: string;
    createdAt: string;
    cancelledAt: string | null;
    displayFinancialStatus: string | null;
    taxesIncluded: boolean;
    currencyCode: string;
    lineItems: {
      nodes: {
        id: string;
        title: string;
        quantity: number;
        customAttributes: { key: string; value: string | null }[];
        product: { id: string } | null;
        variant: { id: string } | null;
        priceAfterAllDiscountsBeforeTaxesSet: Money;
      }[];
    };
    refunds: {
      refundLineItems: {
        nodes: { quantity: number; lineItem: { id: string }; subtotalSet: Money; totalTaxSet: Money }[];
      };
    }[];
  } | null;
}

const PAID = new Set(["PAID", "PARTIALLY_REFUNDED", "REFUNDED"]);


/**
 * Re-fetch an order from Shopify (the webhook body is only a hint) and upsert our
 * record of its upsell lines. Idempotent: safe to run for every webhook and retry.
 *
 * Net upsell sale = Σ upsell lines (price after all discounts, before tax),
 * minus refunded amounts on those lines (before tax). Shipping is excluded.
 */
export async function syncOrder(
  admin: Admin,
  tx: Tx,
  shopId: bigint,
  orderGid: string,
): Promise<"recorded" | "not-upsell"> {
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
  const { data } = (await res.json()) as { data?: OrderQuery };
  const order = data?.order;
  if (!order) return "not-upsell";

  const cur = order.currencyCode;
  const upsellLines = order.lineItems.nodes
    .map((li) => ({
      li,
      offerId: li.customAttributes.find((a) => a.key === UPSELL_PROPERTY)?.value ?? null,
    }))
    .filter((x) => x.offerId);
  if (upsellLines.length === 0) return "not-upsell";

  const refundsByLine = new Map<string, { qty: number; minor: bigint }>();
  for (const r of order.refunds) {
    for (const rli of r.refundLineItems.nodes) {
      const prev = refundsByLine.get(rli.lineItem.id) ?? { qty: 0, minor: 0n };
      refundsByLine.set(rli.lineItem.id, {
        qty: prev.qty + rli.quantity,
        // Spike: confirm subtotalSet includes tax on tax-inclusive shops.
        minor:
          prev.minor +
          toMinor(rli.subtotalSet.shopMoney.amount, cur) -
          (order.taxesIncluded ? toMinor(rli.totalTaxSet.shopMoney.amount, cur) : 0n),
      });
    }
  }

  let gross = 0n;
  let refunded = 0n;
  const lines = upsellLines.map(({ li }) => {
    // After line and order-level discounts, excluding tax.
    const amount = toMinor(li.priceAfterAllDiscountsBeforeTaxesSet.shopMoney.amount, cur);
    const refund = refundsByLine.get(li.id);
    gross += amount;
    refunded += refund?.minor ?? 0n;
    return {
      lineId: String(gidToId(li.id)),
      productId: li.product ? String(gidToId(li.product.id)) : null,
      variantId: li.variant ? String(gidToId(li.variant.id)) : null,
      title: li.title,
      qty: li.quantity,
      amountMinor: amount.toString(),
      refundedQty: refund?.qty ?? 0,
    };
  });

  const orderId = gidToId(order.id);
  const isPaid = PAID.has(order.displayFinancialStatus ?? "");
  const existing = await tx.upsellOrder.findUnique({
    where: { shopId_orderId: { shopId, orderId } },
    select: { paidAt: true },
  });

  const record = {
    orderName: order.name,
    offerId: upsellLines[0].offerId!,
    currency: cur,
    createdAt: new Date(order.createdAt),
    paidAt: existing?.paidAt ?? (isPaid ? new Date() : null),
    cancelledAt: order.cancelledAt ? new Date(order.cancelledAt) : null,
    grossMinor: gross,
    refundedMinor: refunded,
    lines,
  };
  await tx.upsellOrder.upsert({
    where: { shopId_orderId: { shopId, orderId } },
    create: { shopId, orderId, ...record },
    update: record,
  });
  // TODO(billing): append usage_ledger rows (charge / reversal) once the billing path is chosen.
  return "recorded";
}
