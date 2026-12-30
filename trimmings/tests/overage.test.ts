import { test } from "node:test";
import assert from "node:assert/strict";
import { chargeOverage, type OverageDeps } from "../app/lib/overage.ts";

// In-memory stand-ins for the Prisma transaction and Shopify's GraphQL API.
interface Order {
  orderId: bigint;
  orderName: string;
  currency: string;
  createdAt: Date;
  paidAt: Date | null;
  cancelledAt: Date | null;
  grossMinor: bigint;
  refundedMinor: bigint;
}
interface Charge {
  idempotencyKey: string;
  feeCents: bigint;
  status: string;
  error?: string | null;
}

function world(opts: {
  orders: number;
  payg?: boolean;
  plan?: string;
  /** Shopify's spending limit and what's been charged this period, in cents. */
  limitCents?: number;
  usedCents?: number;
  subName?: string;
  /** When the merchant asked for pay-as-you-go. Default: before every order. */
  paygSince?: string | null;
  /** Default: the day after the last order. */
  now?: string;
  drop?: number;
  reject?: boolean;
}) {
  const shopId = 1n;
  const start = new Date("2026-11-02T10:00:00Z").getTime();
  const orders: Order[] = Array.from({ length: opts.orders }, (_, i) => ({
    orderId: BigInt(i + 1),
    orderName: `#${1001 + i}`,
    currency: "GBP",
    createdAt: new Date(start + i * 3_600_000),
    paidAt: new Date(),
    cancelledAt: null,
    grossMinor: 3_000n, // £30.00
    refundedMinor: 0n,
  }));
  const charges = new Map<string, Charge>();
  const sent: { key: string; amount: string }[] = [];
  let toDrop = opts.drop ?? 0;

  const tx = {
    shop: {
      findUnique: async () => ({
        plan: opts.plan ?? "free",
        subscriptionLineItemId: opts.payg === false ? null : "gid://L/1",
      }),
    },
    upsellOrder: {
      findUnique: async ({
        where,
      }: {
        where: { shopId_orderId: { orderId: bigint } };
      }) =>
        orders.find((o) => o.orderId === where.shopId_orderId.orderId) ?? null,
      findMany: async ({
        where,
      }: {
        where: {
          createdAt: { gte: Date; lte: Date };
          NOT: { orderId: bigint };
        };
      }) =>
        orders.filter(
          (o) =>
            o.paidAt &&
            !o.cancelledAt &&
            o.createdAt >= where.createdAt.gte &&
            o.createdAt <= where.createdAt.lte &&
            o.orderId !== where.NOT.orderId,
        ),
    },
    usageCharge: {
      findUnique: async ({ where }: { where: { idempotencyKey: string } }) =>
        charges.get(where.idempotencyKey) ?? null,
      create: async ({ data }: { data: Charge }) =>
        void charges.set(data.idempotencyKey, { ...data }),
      update: async ({
        where,
        data,
      }: {
        where: { idempotencyKey: string };
        data: Partial<Charge>;
      }) => void Object.assign(charges.get(where.idempotencyKey)!, data),
    },
  };

  const json = (body: unknown) => ({ json: async () => body }) as Response;
  const deps: OverageDeps = {
    run: (fn) => fn(tx as never),
    usdPerUnit: async () => 1.25, // £1 = $1.25
    now: () => new Date(opts.now ?? "2026-11-04T00:00:00Z"),
    graphql: async (query, o) => {
      if (query.includes("TrimmingsCapLeft")) {
        const limit = String((opts.limitCents ?? 999) / 100);
        const used = String((opts.usedCents ?? 0) / 100);
        return json({
          data: {
            currentAppInstallation: {
              activeSubscriptions: [
                {
                  name: opts.subName ?? "Bespoke Free pay-as-you-go (Basic)",
                  ...(opts.paygSince === null
                    ? {}
                    : { createdAt: opts.paygSince ?? "2026-11-01T00:00:00Z" }),
                  lineItems: [
                    {
                      id: "gid://L/1",
                      plan: {
                        pricingDetails: {
                          balanceUsed: { amount: used },
                          cappedAmount: { amount: limit },
                        },
                      },
                    },
                  ],
                },
              ],
            },
          },
        });
      }
      const v = o!.variables as { key: string; price: { amount: string } };
      if (toDrop > 0) {
        toDrop--;
        sent.push({ key: v.key, amount: v.price.amount }); // Shopify got it, but we never hear back
        throw new Error("network");
      }
      if (opts.reject)
        return json({
          data: {
            appUsageRecordCreate: {
              appUsageRecord: null,
              userErrors: [{ message: "over cap" }],
            },
          },
        });
      sent.push({ key: v.key, amount: v.price.amount });
      return json({
        data: {
          appUsageRecordCreate: { appUsageRecord: { id: "r" }, userErrors: [] },
        },
      });
    },
  };
  return { deps, shopId, charges, sent };
}

test("the first 20 orders of the month are free; the 21st is charged 2% of its card sales in USD", async () => {
  const w = world({ orders: 21 });
  assert.equal(
    await chargeOverage(w.deps, w.shopId, 20n, "UTC"),
    "within-free",
  );
  assert.equal(await chargeOverage(w.deps, w.shopId, 21n, "UTC"), "sent");
  // £30 × 1.25 = $37.50 → 2% = 75¢
  assert.deepEqual(w.sent, [{ key: "trm:1:o:21", amount: "0.75" }]);
  // Charged once only, however often the order is synced again.
  assert.equal(await chargeOverage(w.deps, w.shopId, 21n, "UTC"), "already");
  assert.equal(w.sent.length, 1);
});

test("no pay-as-you-go, or a paid plan: never charged", async () => {
  assert.equal(
    await chargeOverage(
      world({ orders: 25, payg: false }).deps,
      1n,
      25n,
      "UTC",
    ),
    "not-payg",
  );
  assert.equal(
    await chargeOverage(
      world({ orders: 25, plan: "grow" }).deps,
      1n,
      25n,
      "UTC",
    ),
    "not-payg",
  );
});

test("a lost response is resent with the same key and amount (no double charge)", async () => {
  const w = world({ orders: 21, drop: 1 });
  await assert.rejects(chargeOverage(w.deps, w.shopId, 21n, "UTC"));
  assert.equal(w.charges.get("trm:1:o:21")!.status, "pending");
  assert.equal(await chargeOverage(w.deps, w.shopId, 21n, "UTC"), "sent");
  assert.deepEqual(
    w.sent.map((s) => s.key),
    ["trm:1:o:21", "trm:1:o:21"],
  ); // Shopify dedupes on the key
  assert.equal(w.sent[1].amount, "0.75");
});

test("the charge is clamped to what's left under the cap, and skipped once the cap is used", async () => {
  const w = world({ orders: 21, usedCents: 959 }); // 40¢ left of $9.99
  assert.equal(await chargeOverage(w.deps, w.shopId, 21n, "UTC"), "sent");
  assert.equal(w.sent[0].amount, "0.40");
  const full = world({ orders: 21, usedCents: 999 });
  assert.equal(
    await chargeOverage(full.deps, full.shopId, 21n, "UTC"),
    "capped",
  );
  assert.equal(full.sent.length, 0);
});

test("a rejected charge is recorded as failed and not retried", async () => {
  const w = world({ orders: 21, reject: true });
  assert.equal(await chargeOverage(w.deps, w.shopId, 21n, "UTC"), "failed");
  assert.equal(w.charges.get("trm:1:o:21")!.status, "failed");
  assert.equal(await chargeOverage(w.deps, w.shopId, 21n, "UTC"), "already");
});

test("raising Shopify's spending limit never lets fees pass the store's unlimited price", async () => {
  // The merchant raised the limit to $100, but Basic's promise is $9.99 a period.
  const w = world({ orders: 21, limitCents: 10_000, usedCents: 959 });
  assert.equal(await chargeOverage(w.deps, w.shopId, 21n, "UTC"), "sent");
  assert.equal(w.sent[0].amount, "0.40");
  const done = world({ orders: 21, limitCents: 10_000, usedCents: 999 });
  assert.equal(
    await chargeOverage(done.deps, done.shopId, 21n, "UTC"),
    "capped",
  );
  // A Grow store's own cap is $19.99.
  const grow = world({
    orders: 21,
    limitCents: 10_000,
    usedCents: 1_990,
    subName: "Bespoke Free pay-as-you-go (Grow)",
  });
  assert.equal(await chargeOverage(grow.deps, grow.shopId, 21n, "UTC"), "sent");
  assert.equal(grow.sent[0].amount, "0.09");
  // One approved before the rename keeps its name on Shopify, and its Grow cap here.
  const old = world({
    orders: 21,
    limitCents: 10_000,
    usedCents: 1_990,
    subName: "Trimmings Free pay-as-you-go (Grow)",
  });
  assert.equal(await chargeOverage(old.deps, old.shopId, 21n, "UTC"), "sent");
  assert.equal(old.sent[0].amount, "0.09");
});

// The nightly reconcile looks back 48 hours, so it meets orders from before the
// merchant turned pay-as-you-go on. Those were never agreed to.
test("an order placed before pay-as-you-go was turned on is never charged", async () => {
  // Orders are hourly from 2 Nov 10:00 UTC: the 21st is at 3 Nov 06:00, the 22nd at 07:00.
  const w = world({ orders: 22, paygSince: "2026-11-03T06:30:00Z" });
  assert.equal(
    await chargeOverage(w.deps, w.shopId, 21n, "UTC"),
    "before-payg",
  );
  assert.equal(w.charges.size, 0);
  assert.deepEqual(w.sent, []);
  // Looking again (the next night) changes nothing.
  assert.equal(
    await chargeOverage(w.deps, w.shopId, 21n, "UTC"),
    "before-payg",
  );
  // The next order, placed after approval, is charged as usual.
  assert.equal(await chargeOverage(w.deps, w.shopId, 22n, "UTC"), "sent");
  assert.deepEqual(w.sent, [{ key: "trm:1:o:22", amount: "0.75" }]);
});

test("an order at the moment pay-as-you-go was turned on counts as after it", async () => {
  const w = world({ orders: 21, paygSince: "2026-11-03T06:00:00Z" });
  assert.equal(await chargeOverage(w.deps, w.shopId, 21n, "UTC"), "sent");
});

test("no start date from Shopify: throw and retry rather than charge blind", async () => {
  const w = world({ orders: 21, paygSince: null });
  await assert.rejects(
    chargeOverage(w.deps, w.shopId, 21n, "UTC"),
    /can't read the subscription/,
  );
  assert.equal(w.charges.size, 0);
  assert.deepEqual(w.sent, []);
});

// Webhooks and the nightly reconcile both charge, so every order is looked at twice.
test("charging the same order again from a second path sends nothing more", async () => {
  const w = world({ orders: 21 });
  assert.equal(await chargeOverage(w.deps, w.shopId, 21n, "UTC"), "sent");
  assert.equal(await chargeOverage(w.deps, w.shopId, 21n, "UTC"), "already");
  assert.equal(w.sent.length, 1);
});

// Reconcile picks orders by when they last changed: an old order that is refunded or
// fulfilled today comes round again, and must not be billed weeks late.
test("an order older than a week is never charged for the first time", async () => {
  // The 21st order is at 3 Nov 06:00 UTC.
  const late = world({ orders: 21, now: "2026-11-10T06:00:01Z" });
  assert.equal(
    await chargeOverage(late.deps, late.shopId, 21n, "UTC"),
    "too-old",
  );
  assert.equal(late.charges.size, 0);
  assert.deepEqual(late.sent, []);
  const inTime = world({ orders: 21, now: "2026-11-10T06:00:00Z" });
  assert.equal(
    await chargeOverage(inTime.deps, inTime.shopId, 21n, "UTC"),
    "sent",
  );
});

test("a charge whose response was lost is still resent after a week, with the same key", async () => {
  const w = world({ orders: 21, drop: 1 });
  await assert.rejects(chargeOverage(w.deps, w.shopId, 21n, "UTC"));
  const later = { ...w.deps, now: () => new Date("2026-12-01T00:00:00Z") };
  assert.equal(await chargeOverage(later, w.shopId, 21n, "UTC"), "sent");
  assert.deepEqual(
    w.sent.map((s) => s.key),
    ["trm:1:o:21", "trm:1:o:21"],
  );
});
