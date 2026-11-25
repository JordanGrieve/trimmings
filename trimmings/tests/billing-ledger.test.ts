/* eslint-disable @typescript-eslint/no-explicit-any -- in-memory test double for Prisma */
import { test } from "node:test";
import assert from "node:assert/strict";
import { feeForSales } from "../app/lib/pricing.ts";
import type { OrderSummary } from "../app/lib/order-summary.ts";

import { recordOrderSales } from "../app/lib/ledger.ts";

function fakeTx() {
  const ledger: any[] = [];
  const cycles = new Map<number, any>();
  const tx: any = {
    shop: { findUniqueOrThrow: async () => ({ periodEnd: new Date("2026-12-01T00:00:00Z"), installedAt: new Date("2026-11-01T00:00:00Z") }) },
    usageLedger: {
      aggregate: async ({ where }: any) => {
        const rows = ledger.filter((r) => r.orderId === where.orderId);
        const sum = (k: string) => rows.reduce((s, r) => s + r[k], 0n);
        return { _sum: { salesDeltaUsdCents: rows.length ? sum("salesDeltaUsdCents") : null, amountDeltaMinor: rows.length ? sum("amountDeltaMinor") : null } };
      },
      create: async ({ data }: any) => ledger.push(data),
    },
    billingCycle: {
      upsert: async ({ where, create, update }: any) => {
        const k = where.shopId_cycleStart.cycleStart.getTime();
        const c = cycles.get(k);
        if (c) c.netSalesUsdCents += update.netSalesUsdCents.increment;
        else cycles.set(k, { ...create });
      },
    },
  };
  const net = () => [...cycles.values()].reduce((s, c) => s + c.netSalesUsdCents, 0n);
  return { tx, ledger, net };
}

const order = (over: Partial<OrderSummary> = {}): OrderSummary => ({
  orderId: 1n, orderName: "#1", offerId: "x", currency: "GBP",
  createdAt: new Date(), cancelledAt: null, isPaid: true,
  grossMinor: 20_000n, refundedMinor: 0n, lines: [], ...over,
});

const now = new Date("2026-12-10T00:00:00Z");
const RATE = 1.25; // USD per GBP

test("a paid order adds its sales once, however often it syncs", async () => {
  const { tx, ledger, net } = fakeTx();
  assert.equal(await recordOrderSales(tx, 1n, order(), RATE, now), true);
  assert.equal(await recordOrderSales(tx, 1n, order(), RATE, now), false);
  assert.equal(ledger.length, 1);
  assert.equal(net(), 25_000n); // £200 → $250
  assert.equal(feeForSales(net()), 150n);
});

test("unpaid orders don't count until paid", async () => {
  const { tx, net } = fakeTx();
  assert.equal(await recordOrderSales(tx, 1n, order({ isPaid: false }), RATE, now), false);
  assert.equal(net(), 0n);
  await recordOrderSales(tx, 1n, order(), RATE, now);
  assert.equal(net(), 25_000n);
});

test("a partial refund appends a negative row; the ledger is never edited", async () => {
  const { tx, ledger, net } = fakeTx();
  await recordOrderSales(tx, 1n, order(), RATE, now);
  await recordOrderSales(tx, 1n, order({ refundedMinor: 8_000n }), RATE, now);
  assert.equal(ledger.length, 2);
  assert.equal(ledger[1].salesDeltaUsdCents, -10_000n);
  assert.equal(net(), 15_000n);
  assert.equal(feeForSales(net()), 0n); // back inside the free $150
});

test("cancelling removes the order's sales entirely", async () => {
  const { tx, net } = fakeTx();
  await recordOrderSales(tx, 1n, order(), RATE, now);
  await recordOrderSales(tx, 1n, order({ cancelledAt: new Date() }), RATE, now);
  assert.equal(net(), 0n);
});

test("orders are tracked separately", async () => {
  const { tx, net } = fakeTx();
  await recordOrderSales(tx, 1n, order({ orderId: 1n }), RATE, now);
  await recordOrderSales(tx, 1n, order({ orderId: 2n, grossMinor: 4_000n }), RATE, now);
  assert.equal(net(), 30_000n);
});
