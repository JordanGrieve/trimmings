/* eslint-disable @typescript-eslint/no-explicit-any -- in-memory test doubles for Prisma and Shopify */
import { test } from "node:test";
import assert from "node:assert/strict";
import { sendUsageCharge } from "../app/lib/usage-charge.ts";
import { cycleFor, feeForSales } from "../app/lib/pricing.ts";

const SHOP = 7n;
const NOW = new Date("2026-12-10T12:00:00Z");
const PERIOD_END = new Date("2026-12-28T00:00:00Z");

/** A fake shop-scoped database and a fake Shopify that honours idempotency keys. */
function world(opts: { netCents: bigint; capUsed?: string }) {
  const { start } = cycleFor(NOW, PERIOD_END);
  const cycle = { shopId: SHOP, cycleStart: start, netSalesUsdCents: opts.netCents, feesSentCents: 0n };
  const charges = new Map<string, any>();
  let created = 0;
  const tx: any = {
    shop: {
      findUnique: async () => ({ subscriptionLineItemId: "line-1" }),
      findUniqueOrThrow: async () => ({ subscriptionLineItemId: "line-1", periodEnd: PERIOD_END, installedAt: new Date("2026-11-01") }),
    },
    $queryRaw: async () => [{ net: cycle.netSalesUsdCents, sent: cycle.feesSentCents }],
    usageCharge: {
      findFirst: async ({ where }: any) =>
        [...charges.values()].filter((c) => c.status === where.status).sort((a, b) => a.n - b.n)[0] ?? null,
      findUnique: async ({ where }: any) => charges.get(where.idempotencyKey) ?? null,
      findUniqueOrThrow: async ({ where }: any) => charges.get(where.idempotencyKey),
      upsert: async ({ where, create }: any) => {
        if (!charges.has(where.idempotencyKey)) charges.set(where.idempotencyKey, { ...create, status: "pending", n: created++ });
      },
      updateMany: async ({ where, data }: any) => {
        const c = charges.get(where.idempotencyKey);
        if (!c || c.status !== where.status) return { count: 0 };
        Object.assign(c, data);
        return { count: 1 };
      },
    },
    billingCycle: {
      update: async ({ data }: any) => { cycle.feesSentCents += data.feesSentCents.increment; },
    },
  };

  // Shopify: records each idempotency key once, like the real Billing API.
  const billed = new Map<string, number>();
  const calls: { key: string; amount: string }[] = [];
  let mode: "ok" | "lose-response" | "reject" = "ok";
  const graphql = async (query: string, o?: { variables?: any }) => {
    if (query.includes("TrimmingsCapLeft")) {
      const used = opts.capUsed ?? [...billed.values()].reduce((s, a) => s + a, 0).toFixed(2);
      return { json: async () => ({ data: { currentAppInstallation: { activeSubscriptions: [{ lineItems: [
        { id: "line-1", plan: { pricingDetails: { cappedAmount: { amount: "79.0" }, balanceUsed: { amount: used } } } },
      ] }] } } }) };
    }
    const v = o!.variables;
    calls.push({ key: v.key, amount: v.price.amount });
    if (mode === "reject") {
      return { json: async () => ({ data: { appUsageRecordCreate: { userErrors: [{ message: "Exceeds the capped amount" }] } } }) };
    }
    if (!billed.has(v.key)) billed.set(v.key, Number(v.price.amount));
    if (mode === "lose-response") throw new Error("socket hang up"); // Shopify took it; we never heard
    return { json: async () => ({ data: { appUsageRecordCreate: { userErrors: [] } } }) };
  };

  const deps = { run: async (fn: any) => fn(tx), graphql };
  const totalBilledCents = () => Math.round([...billed.values()].reduce((s, a) => s + a, 0) * 100);
  return { deps, cycle, charges, calls, billed, totalBilledCents, setMode: (m: typeof mode) => { mode = m; } };
}

test("a lost response is resent with the same key, so the merchant is never charged twice", async () => {
  const w = world({ netCents: 20_000n }); // $200 → fee $0.75

  w.setMode("lose-response");
  await assert.rejects(sendUsageCharge(w.deps, SHOP, NOW), /socket hang up/);
  assert.equal(w.totalBilledCents(), 75); // Shopify did take it…
  assert.equal(w.cycle.feesSentCents, 0n); // …but we don't know yet

  w.cycle.netSalesUsdCents = 35_000n; // another upsell sale arrives before the retry
  w.setMode("ok");
  assert.equal(await sendUsageCharge(w.deps, SHOP, NOW), "sent"); // resends the pending $0.75
  assert.equal(w.calls[1].key, w.calls[0].key);
  assert.equal(w.calls[1].amount, "0.75");
  assert.equal(w.cycle.feesSentCents, 75n);

  assert.equal(await sendUsageCharge(w.deps, SHOP, NOW), "sent"); // then the rest
  assert.equal(await sendUsageCharge(w.deps, SHOP, NOW), "nothing-due");

  assert.equal(w.totalBilledCents(), Number(feeForSales(35_000n))); // $3.00, not $3.75
  assert.equal(w.cycle.feesSentCents, feeForSales(35_000n));
  assert.equal(w.billed.size, 2);
});

test("a charge Shopify rejects is marked failed and not hammered with the same key", async () => {
  const w = world({ netCents: 20_000n });
  w.setMode("reject");
  assert.equal(await sendUsageCharge(w.deps, SHOP, NOW), "failed");
  assert.equal(await sendUsageCharge(w.deps, SHOP, NOW), "failed");
  assert.equal(w.calls.length, 1);
  assert.equal(w.cycle.feesSentCents, 0n);
  assert.equal([...w.charges.values()][0].status, "failed");
});

test("never asks for more than what's left under Shopify's cap", async () => {
  const w = world({ netCents: 900_000n, capUsed: "78.50" }); // fee would be $79, only $0.50 left
  assert.equal(await sendUsageCharge(w.deps, SHOP, NOW), "sent");
  assert.equal(w.calls[0].amount, "0.50");
  assert.equal(w.cycle.feesSentCents, 50n);
});
