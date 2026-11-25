import { test } from "node:test";
import assert from "node:assert/strict";
import { summariseOrder, type ShopifyOrder } from "../app/lib/order-summary.ts";

const m = (amount: string) => ({ shopMoney: { amount } });

function line(id: number, title: string, net: string, upsell?: string) {
  return {
    id: `gid://shopify/LineItem/${id}`,
    title,
    quantity: 1,
    customAttributes: upsell ? [{ key: "_upsell", value: upsell }] : [],
    product: { id: `gid://shopify/Product/${id}0` },
    variant: { id: `gid://shopify/ProductVariant/${id}00` },
    priceAfterAllDiscountsBeforeTaxesSet: m(net),
  };
}

function order(over: Partial<ShopifyOrder> = {}): ShopifyOrder {
  return {
    id: "gid://shopify/Order/555",
    name: "#1042",
    createdAt: "2026-11-20T10:00:00Z",
    cancelledAt: null,
    displayFinancialStatus: "PAID",
    taxesIncluded: true,
    currencyCode: "GBP",
    lineItems: { nodes: [line(1, "Linen shirt", "40.00"), line(2, "Canvas tote", "18.33", "abc")] },
    refunds: [],
    ...over,
  };
}

test("orders without an _upsell line are ignored", () => {
  assert.equal(summariseOrder(order({ lineItems: { nodes: [line(1, "Shirt", "40.00")] } })), null);
});

test("counts only upsell lines, net of discounts and tax", () => {
  const s = summariseOrder(order())!;
  assert.equal(s.grossMinor, 1833n);
  assert.equal(s.refundedMinor, 0n);
  assert.equal(s.offerId, "abc");
  assert.equal(s.orderId, 555n);
  assert.equal(s.lines.length, 1);
  assert.equal(s.lines[0].title, "Canvas tote");
  assert.ok(s.isPaid);
});

test("refunds on the upsell line are subtracted, tax removed on tax-inclusive shops", () => {
  const s = summariseOrder(
    order({
      displayFinancialStatus: "PARTIALLY_REFUNDED",
      refunds: [
        {
          refundLineItems: {
            nodes: [
              { quantity: 1, lineItem: { id: "gid://shopify/LineItem/2" }, subtotalSet: m("22.00"), totalTaxSet: m("3.67") },
              // refund on the non-upsell line must not count
              { quantity: 1, lineItem: { id: "gid://shopify/LineItem/1" }, subtotalSet: m("48.00"), totalTaxSet: m("8.00") },
            ],
          },
        },
      ],
    }),
  )!;
  assert.equal(s.refundedMinor, 1833n);
  assert.equal(s.grossMinor - s.refundedMinor, 0n);
  assert.equal(s.lines[0].refundedQty, 1);
});

test("refund never exceeds the line amount", () => {
  const s = summariseOrder(
    order({
      refunds: [
        { refundLineItems: { nodes: [{ quantity: 1, lineItem: { id: "gid://shopify/LineItem/2" }, subtotalSet: m("99.00"), totalTaxSet: m("0") }] } },
      ],
    }),
  )!;
  assert.equal(s.refundedMinor, 1833n);
});

test("unpaid and cancelled orders are flagged", () => {
  const s = summariseOrder(order({ displayFinancialStatus: "PENDING", cancelledAt: "2026-11-21T00:00:00Z" }))!;
  assert.equal(s.isPaid, false);
  assert.ok(s.cancelledAt);
});

test("an empty _upsell value doesn't count as an upsell", () => {
  const o = order();
  o.lineItems.nodes[1].customAttributes = [{ key: "_upsell", value: "" }];
  assert.equal(summariseOrder(o), null);
});
