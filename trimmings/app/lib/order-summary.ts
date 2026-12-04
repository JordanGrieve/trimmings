// Pure money logic for counting upsell sales. No I/O, so it is unit-tested directly.
import { toMinor } from "./money.ts";

export const UPSELL_PROPERTY = "_upsell";

interface Money {
  shopMoney: { amount: string };
}

/** The order shape we fetch from the Admin API (see TrimmingsOrder query). */
export interface ShopifyOrder {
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
      nodes: {
        quantity: number;
        lineItem: { id: string };
        subtotalSet: Money;
        totalTaxSet: Money;
      }[];
    };
  }[];
}

export interface UpsellLine {
  lineId: string;
  productId: string | null;
  variantId: string | null;
  title: string;
  qty: number;
  amountMinor: string;
  refundedQty: number;
}

export interface OrderSummary {
  orderId: bigint;
  orderName: string;
  offerId: string;
  currency: string;
  createdAt: Date;
  cancelledAt: Date | null;
  isPaid: boolean;
  grossMinor: bigint;
  refundedMinor: bigint;
  lines: UpsellLine[];
}

const PAID = new Set(["PAID", "PARTIALLY_REFUNDED", "REFUNDED"]);

export const gidToId = (gid: string): bigint => BigInt(gid.split("/").pop()!);

/**
 * Net upsell sale = Σ upsell lines' `priceAfterAllDiscountsBeforeTaxesSet`, which
 * Shopify already reports *excluding refunded and removed quantities* (and before
 * tax). Refunds are therefore NOT subtracted again: we only add them back to show
 * the original sale (gross) and what was refunded, so gross − refunded = net.
 * Shipping and order-level refunds not tied to an upsell line are excluded.
 *
 * `offerId`: count only lines tagged with this shop's own value, so another app or
 * theme that happens to use a `_upsell` property isn't billed. Returns null if no
 * line matches.
 */
export function summariseOrder(
  order: ShopifyOrder,
  offerId?: string,
): OrderSummary | null {
  const cur = order.currencyCode;
  const upsell = order.lineItems.nodes
    .map((li) => ({
      li,
      offerId:
        li.customAttributes.find((a) => a.key === UPSELL_PROPERTY)?.value ||
        null,
    }))
    .filter((x) => x.offerId && (!offerId || x.offerId === offerId));
  if (upsell.length === 0) return null;

  const refunds = new Map<string, { qty: number; minor: bigint }>();
  for (const r of order.refunds) {
    for (const rli of r.refundLineItems.nodes) {
      const prev = refunds.get(rli.lineItem.id) ?? { qty: 0, minor: 0n };
      // Display only (net comes from Shopify): tax-inclusive refund subtotals include tax.
      const tax = order.taxesIncluded
        ? toMinor(rli.totalTaxSet.shopMoney.amount, cur)
        : 0n;
      refunds.set(rli.lineItem.id, {
        qty: prev.qty + rli.quantity,
        minor:
          prev.minor + toMinor(rli.subtotalSet.shopMoney.amount, cur) - tax,
      });
    }
  }

  let gross = 0n;
  let refunded = 0n;
  const lines = upsell.map(({ li }) => {
    const net = toMinor(
      li.priceAfterAllDiscountsBeforeTaxesSet.shopMoney.amount,
      cur,
    );
    const amount = net < 0n ? 0n : net;
    const refund = refunds.get(li.id);
    const refundMinor = refund && refund.minor > 0n ? refund.minor : 0n;
    gross += amount + refundMinor;
    refunded += refundMinor;
    return {
      lineId: gidToId(li.id).toString(),
      productId: li.product ? gidToId(li.product.id).toString() : null,
      variantId: li.variant ? gidToId(li.variant.id).toString() : null,
      title: li.title,
      qty: li.quantity,
      amountMinor: amount.toString(),
      refundedQty: refund?.qty ?? 0,
    };
  });

  return {
    orderId: gidToId(order.id),
    orderName: order.name,
    offerId: upsell[0].offerId!,
    currency: cur,
    createdAt: new Date(order.createdAt),
    cancelledAt: order.cancelledAt ? new Date(order.cancelledAt) : null,
    isPaid: PAID.has(order.displayFinancialStatus ?? ""),
    grossMinor: gross,
    refundedMinor: refunded,
    lines,
  };
}
