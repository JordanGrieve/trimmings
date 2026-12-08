import { test } from "node:test";
import assert from "node:assert/strict";
import {
  buildStats,
  clampIndex,
  lastDays,
  localDateKey,
  parseRange,
  percentChange,
  saleStatus,
  type StatsOrder,
} from "../app/lib/stats.ts";
import { rankBestSellers } from "../app/lib/best-sellers.ts";

const NOW = new Date("2026-11-28T12:00:00Z");

function order(
  id: number,
  createdAt: string,
  lines: [
    title: string,
    amount: number,
    qty?: number,
    refundedQty?: number,
    productId?: string,
  ][],
  refunded = 0,
): StatsOrder {
  const ls = lines.map(
    ([title, amount, qty = 1, refundedQty = 0, productId], i) => ({
      lineId: `${id}${i}`,
      productId: productId ?? title.toLowerCase(),
      variantId: null,
      title,
      qty,
      amountMinor: String(amount),
      refundedQty,
    }),
  );
  const net = ls.reduce((s, l) => s + BigInt(l.amountMinor), 0n);
  return {
    orderId: BigInt(id),
    orderName: `#${id}`,
    createdAt: new Date(createdAt),
    grossMinor: net + BigInt(refunded),
    refundedMinor: BigInt(refunded),
    lines: ls,
  };
}

test("parseRange accepts 7/30/90 and defaults to 30", () => {
  assert.equal(parseRange("7"), 7);
  assert.equal(parseRange("90"), 90);
  assert.equal(parseRange("365"), 30);
  assert.equal(parseRange(null), 30);
});

test("days are calendar days in the shop's time zone", () => {
  // 23:30 UTC on the 27th is already the 28th in Auckland, still the 27th in LA.
  const t = new Date("2026-11-27T23:30:00Z");
  assert.equal(localDateKey(t, "Pacific/Auckland"), "2026-11-28");
  assert.equal(localDateKey(t, "America/Los_Angeles"), "2026-11-27");
  assert.deepEqual(lastDays(NOW, 3, "UTC"), [
    "2026-11-26",
    "2026-11-27",
    "2026-11-28",
  ]);
});

test("totals are after refunds; the previous period is kept separate", () => {
  const stats = buildStats(
    [
      order(1, "2026-11-28T09:00:00Z", [["Tote", 2200]]),
      order(2, "2026-11-20T09:00:00Z", [["Scarf", 1500]], 1500), // half refunded: 15.00 net of 30.00
      order(3, "2026-11-15T09:00:00Z", [["Tote", 2200]]), // previous 7 days
      order(4, "2026-10-01T09:00:00Z", [["Tote", 2200]]), // outside both
    ],
    NOW,
    7,
    "UTC",
  );
  assert.deepEqual(stats.current, {
    salesMinor: "2200",
    orders: 1,
    avgMinor: "2200",
  });
  // Order 2 (20 Nov) falls 8 days back: previous period for a 7-day range.
  assert.deepEqual(stats.previous, { salesMinor: "3700", orders: 2 });
  assert.equal(stats.series.length, 7);
  assert.equal(stats.series.at(-1)!.start, "2026-11-28");
  assert.equal(stats.series.at(-1)!.salesMinor, "2200");
  assert.equal(stats.firstDay, "2026-11-22");
});

test("30-day range: per-product rows count units net of refunds and orders once", () => {
  const stats = buildStats(
    [
      order(1, "2026-11-28T09:00:00Z", [
        ["Tote", 4400, 2],
        ["Tote", 2200, 1],
      ]),
      order(2, "2026-11-27T09:00:00Z", [["Belt", 0, 1, 1]], 2800), // fully refunded
      order(3, "2026-11-26T09:00:00Z", [["Tote", 2200, 1]]),
    ],
    NOW,
    30,
    "UTC",
  );
  const tote = stats.products.find((p) => p.title === "Tote")!;
  assert.deepEqual(tote, {
    productId: "tote",
    title: "Tote",
    orders: 2,
    units: 4,
    salesMinor: "8800",
  });
  const belt = stats.products.find((p) => p.title === "Belt")!;
  assert.equal(belt.units, 0);
  assert.equal(belt.salesMinor, "0");
  assert.equal(stats.products[0].title, "Tote");
  assert.equal(stats.recent[0].orderName, "#1");
  assert.equal(stats.recent[1].status, "Refunded");
  assert.equal(stats.recent[0].items, "Tote × 2, Tote");
});

test("90-day range uses weekly bars that end today", () => {
  const stats = buildStats(
    [order(1, "2026-11-28T09:00:00Z", [["Tote", 100]])],
    NOW,
    90,
    "UTC",
  );
  assert.equal(stats.bucket, "week");
  assert.equal(stats.series.length, 13); // 6-day first week + 12 full weeks
  assert.equal(stats.series[0].start, "2026-08-31");
  assert.equal(stats.series[0].end, "2026-09-05");
  assert.equal(stats.series.at(-1)!.end, "2026-11-28");
  assert.equal(stats.series.at(-1)!.start, "2026-11-22");
  assert.equal(stats.series.at(-1)!.salesMinor, "100");
});

test("sale status labels", () => {
  assert.equal(saleStatus(3000n, 0n), "Paid");
  assert.equal(saleStatus(3000n, 1500n), "Partly refunded");
  assert.equal(saleStatus(3000n, 3000n), "Refunded");
});

test("percentChange", () => {
  assert.equal(percentChange(150, 100), 50);
  assert.equal(percentChange(5, 0), null);
});

test("best sellers rank by units, ignore cancelled orders and removed units", () => {
  const li = (id: string, qty: number) => ({
    currentQuantity: qty,
    product: { id },
  });
  const ranked = rankBestSellers([
    { cancelledAt: null, lineItems: { nodes: [li("A", 1), li("B", 2)] } },
    {
      cancelledAt: "2026-11-01T00:00:00Z",
      lineItems: { nodes: [li("C", 50)] },
    },
    {
      cancelledAt: null,
      lineItems: {
        nodes: [li("A", 1), li("D", 0), { currentQuantity: 3, product: null }],
      },
    },
    { cancelledAt: null, lineItems: { nodes: [li("E", 2)] } },
  ]);
  // A and B tie on 2 units; A was seen first (most recent order). E also has 2.
  assert.deepEqual(ranked, ["A", "B", "E"]);
});

test("recent sales are paged 10 at a time, newest first, and an out-of-range page clamps", () => {
  const orders = Array.from({ length: 23 }, (_, i) =>
    order(i + 1, new Date(NOW.getTime() - i * 3_600_000).toISOString(), [
      ["Tote", 100],
    ]),
  );
  const p1 = buildStats(orders, NOW, 30, "UTC");
  assert.equal(p1.recentPages, 3);
  assert.equal(p1.recentTotal, 23);
  assert.deepEqual(p1.recent.map((r) => r.orderName).slice(0, 2), ["#1", "#2"]);
  const p3 = buildStats(orders, NOW, 30, "UTC", 3);
  assert.equal(p3.recent.length, 3);
  assert.equal(p3.recent[0].orderName, "#21");
  assert.equal(buildStats(orders, NOW, 30, "UTC", 99).recentPage, 3);
  assert.equal(buildStats([], NOW, 30, "UTC", 2).recentPage, 1);
});

// The chart remembered bar 29 of 30; switching to 7 days left no bar with tabindex 0,
// so the chart dropped out of the Tab order (accessibility review, 2026-12-08).
test("the chart's Tab stop stays on a bar when the range gets shorter", () => {
  assert.equal(clampIndex(29, 30), 29);
  assert.equal(clampIndex(29, 7), 6);
  assert.equal(clampIndex(6, 30), 6);
  assert.equal(clampIndex(-3, 7), 0);
  assert.equal(clampIndex(0, 0), 0);
});
