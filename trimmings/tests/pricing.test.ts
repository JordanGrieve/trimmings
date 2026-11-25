import { test } from "node:test";
import assert from "node:assert/strict";
import { chargeDue, cycleFor, feeForSales, toUsdCents, CYCLE_MS } from "../app/lib/pricing.ts";

test("first $150 of sales is free", () => {
  assert.equal(feeForSales(0n), 0n);
  assert.equal(feeForSales(15_000n), 0n);
  assert.equal(feeForSales(-5_000n), 0n);
});

test("1.5% above $150, rounded to the cent", () => {
  assert.equal(feeForSales(25_000n), 150n); // $250 → $100 billable → $1.50
  assert.equal(feeForSales(15_100n), 2n); // $1 billable → 1.5¢ → 2¢
  assert.equal(feeForSales(341_200n), 4_893n); // $3,412 → $3,262 × 1.5% = $48.93
});

test("capped at $79 per cycle", () => {
  assert.equal(feeForSales(10_000_000n), 7_900n);
});

test("charges are incremental and never negative", () => {
  assert.equal(chargeDue(25_000n, 0n), 150n);
  assert.equal(chargeDue(25_000n, 150n), 0n);
  assert.equal(chargeDue(35_000n, 150n), 150n);
  // A refund drops sales below what was billed: nothing more until it's earned back.
  assert.equal(chargeDue(15_000n, 150n), 0n);
});

test("billing cycles align to the subscription anchor", () => {
  const anchor = new Date("2026-12-01T00:00:00Z");
  const c = cycleFor(new Date("2026-12-15T00:00:00Z"), anchor);
  assert.equal(c.start.toISOString(), "2026-12-01T00:00:00.000Z");
  assert.equal(c.end.getTime() - c.start.getTime(), CYCLE_MS);
  // Before the anchor (period end in the future) → previous 30 days.
  const before = cycleFor(new Date("2026-11-20T00:00:00Z"), anchor);
  assert.equal(before.end.toISOString(), "2026-12-01T00:00:00.000Z");
});

test("currency conversion to USD cents", () => {
  assert.equal(toUsdCents(2250n, 2, 1.27), 2858n); // £22.50 at 1.27
  assert.equal(toUsdCents(1500n, 0, 0.0066), 990n); // ¥1500
  assert.equal(toUsdCents(-2250n, 2, 1.27), -2858n);
});
