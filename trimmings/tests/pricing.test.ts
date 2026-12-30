import { test } from "node:test";
import assert from "node:assert/strict";
import {
  FREE_ORDER_LIMIT,
  PAYG,
  TIERS,
  countedSubscriptions,
  isPaygName,
  paygTierForName,
  isTestCharge,
  overageFeeCents,
  limitAction,
  overFreeLimit,
  monthBounds,
  planChangeVerb,
  planForSubscriptionName,
  tierForShopPlan,
} from "../app/lib/pricing.ts";

const plan = (
  publicDisplayName: string,
  shopifyPlus = false,
  partnerDevelopment = false,
) => ({
  publicDisplayName,
  shopifyPlus,
  partnerDevelopment,
});

test("prices are $9.99 / $19.99 / $39.99", () => {
  assert.deepEqual(
    [TIERS.basic.priceCents, TIERS.grow.priceCents, TIERS.advanced.priceCents],
    [999, 1999, 3999],
  );
});

test("the paid tier follows the store's Shopify plan", () => {
  assert.equal(tierForShopPlan(plan("Basic")), "basic");
  assert.equal(tierForShopPlan(plan("Starter")), "basic");
  assert.equal(tierForShopPlan(plan("Grow")), "grow");
  assert.equal(tierForShopPlan(plan("Shopify")), "grow");
  assert.equal(tierForShopPlan(plan("Advanced")), "advanced");
  assert.equal(tierForShopPlan(plan("Shopify Plus", true)), "advanced");
  assert.equal(tierForShopPlan(plan("Plus Trial", true)), "advanced");
  // Development, trial and unknown plans get the lowest price.
  assert.equal(tierForShopPlan(plan("Development", false, true)), "basic");
  assert.equal(tierForShopPlan(plan("Something new")), "basic");
  assert.equal(tierForShopPlan(null), "basic");
});

test("development stores always get test charges, even when production says real ones", () => {
  const prodReal = { NODE_ENV: "production", BILLING_TEST: "false" };
  assert.equal(isTestCharge(prodReal, plan("Development", false, true)), true);
  assert.equal(
    isTestCharge(
      { NODE_ENV: "production", BILLING_TEST: "true" },
      plan("Development", false, true),
    ),
    true,
  );
});

test("other stores follow BILLING_TEST: a real store in production with false gets a real charge", () => {
  const prodReal = { NODE_ENV: "production", BILLING_TEST: "false" };
  assert.equal(isTestCharge(prodReal, plan("Basic")), false);
  assert.equal(isTestCharge(prodReal, plan("Shopify Plus", true)), false);
  // The plan couldn't be read: the environment decides.
  assert.equal(isTestCharge(prodReal, null), false);
  assert.equal(isTestCharge(prodReal, undefined), false);
  assert.equal(
    isTestCharge(
      { NODE_ENV: "production", BILLING_TEST: "true" },
      plan("Basic"),
    ),
    true,
  );
  // Outside production, test unless told otherwise.
  assert.equal(isTestCharge({ NODE_ENV: "development" }, plan("Basic")), true);
  assert.equal(isTestCharge({}, plan("Basic")), true);
  assert.equal(
    isTestCharge(
      { NODE_ENV: "development", BILLING_TEST: "false" },
      plan("Basic"),
    ),
    false,
  );
});

test("a test subscription stops counting once the development store is a real store", () => {
  const prodReal = { NODE_ENV: "production", BILLING_TEST: "false" };
  const testGrow = { name: TIERS.grow.name, test: true };
  const realBasic = { name: TIERS.basic.name, test: false };
  const counted = (
    shopPlan: ReturnType<typeof plan>,
    subs: { name: string; test: boolean }[],
  ) =>
    countedSubscriptions(subs, isTestCharge(prodReal, shopPlan)).map(
      (s) => s.name,
    );

  // Still a development store: its test subscription is its plan.
  assert.deepEqual(counted(plan("Development", false, true), [testGrow]), [
    TIERS.grow.name,
  ]);
  // Handed to a merchant on a paid Shopify plan: Free until a real plan is approved.
  assert.deepEqual(counted(plan("Grow"), [testGrow]), []);
  // A real subscription always counts.
  assert.deepEqual(counted(plan("Grow"), [testGrow, realBasic]), [
    TIERS.basic.name,
  ]);
  // A real pay-as-you-go subscription next to a leftover test plan: Free with pay-as-you-go.
  const realPayg = { name: PAYG.grow.name, test: false };
  const subs = countedSubscriptions(
    [testGrow, realPayg],
    isTestCharge(prodReal, plan("Grow")),
  );
  assert.equal(
    subs.find((s) => planForSubscriptionName(s.name) !== "free"),
    undefined,
  );
  assert.equal(subs.find((s) => isPaygName(s.name))?.name, PAYG.grow.name);
  // Staging bills in test mode, so its test subscriptions count on any store.
  assert.deepEqual(
    countedSubscriptions(
      [testGrow],
      isTestCharge(
        { NODE_ENV: "production", BILLING_TEST: "true" },
        plan("Grow"),
      ),
    ),
    [testGrow],
  );
});

test("moving to a cheaper tier is a switch, not an upgrade", () => {
  assert.equal(planChangeVerb("free", "basic"), "Upgrade");
  assert.equal(planChangeVerb("basic", "grow"), "Upgrade");
  assert.equal(planChangeVerb("grow", "advanced"), "Upgrade");
  assert.equal(planChangeVerb("advanced", "basic"), "Switch");
  assert.equal(planChangeVerb("grow", "basic"), "Switch");
  assert.equal(planChangeVerb("advanced", "grow"), "Switch");
});

test("subscription names map back to plans; anything else is Free", () => {
  assert.equal(planForSubscriptionName("Bespoke Grow"), "grow");
  assert.equal(planForSubscriptionName("Trimmings Pay As You Grow"), "free");
  assert.equal(planForSubscriptionName(null), "free");
});

// Shopify keeps the name a subscription was approved under, so a store that approved
// "Trimmings Grow" or "Tack Grow" before the renames (2026-12-07, 2026-12-30) must not
// drop to Free or lose its cap.
test("a subscription approved under one of the app's old names is still the same plan", () => {
  assert.equal(TIERS.grow.name, "Bespoke Grow");
  for (const brand of ["Tack", "Trimmings"]) {
    assert.equal(planForSubscriptionName(`${brand} Basic`), "basic");
    assert.equal(planForSubscriptionName(`${brand} Grow`), "grow");
    assert.equal(planForSubscriptionName(`${brand} Advanced`), "advanced");
  }
  assert.equal(PAYG.grow.name, "Bespoke Free pay-as-you-go (Grow)");
  for (const brand of ["Bespoke", "Tack", "Trimmings"]) {
    const name = `${brand} Free pay-as-you-go (Grow)`;
    assert.ok(isPaygName(name));
    assert.equal(paygTierForName(name), "grow");
    assert.equal(planForSubscriptionName(name), "free");
  }
  assert.equal(paygTierForName("Bespoke Grow"), undefined);
  assert.equal(
    paygTierForName("Someone Else's Free pay-as-you-go (Grow)"),
    undefined,
  );
  assert.equal(isPaygName(null), false);
});

test("the Free limit pauses the card after the limit, only once, and never a merchant's pause", () => {
  const free = {
    plan: "free" as const,
    payg: false,
    enabled: true,
    limitPaused: false,
  };
  assert.equal(
    limitAction({ ...free, ordersThisMonth: FREE_ORDER_LIMIT - 1 }),
    null,
  );
  assert.equal(
    limitAction({ ...free, ordersThisMonth: FREE_ORDER_LIMIT }),
    "pause",
  );
  assert.equal(
    limitAction({
      ...free,
      ordersThisMonth: FREE_ORDER_LIMIT,
      enabled: false,
      limitPaused: true,
    }),
    null,
  );
  // The merchant paused it themselves: the limit leaves it alone.
  assert.equal(
    limitAction({ ...free, ordersThisMonth: 50, enabled: false }),
    null,
  );
});

test("a limit pause lifts on a new month or an upgrade", () => {
  assert.equal(
    limitAction({
      plan: "free",
      payg: false,
      ordersThisMonth: 0,
      enabled: false,
      limitPaused: true,
    }),
    "resume",
  );
  assert.equal(
    limitAction({
      plan: "grow",
      payg: false,
      ordersThisMonth: 99,
      enabled: false,
      limitPaused: true,
    }),
    "resume",
  );
  assert.equal(
    limitAction({
      plan: "grow",
      payg: false,
      ordersThisMonth: 99,
      enabled: true,
      limitPaused: false,
    }),
    null,
  );
});

test("with pay-as-you-go on, the Free limit never pauses the card, and lifts an earlier pause", () => {
  assert.equal(
    limitAction({
      plan: "free",
      payg: true,
      ordersThisMonth: 500,
      enabled: true,
      limitPaused: false,
    }),
    null,
  );
  assert.equal(
    limitAction({
      plan: "free",
      payg: true,
      ordersThisMonth: 500,
      enabled: false,
      limitPaused: true,
    }),
    "resume",
  );
});

test("a Free store past the limit can switch the card back on only with pay-as-you-go", () => {
  // Regression: the Home page's "Switch on" sent pay-as-you-go stores to the plans page.
  const free = { plan: "free" as const, payg: false };
  assert.equal(
    overFreeLimit({ ...free, ordersThisMonth: FREE_ORDER_LIMIT - 1 }),
    false,
  );
  assert.equal(
    overFreeLimit({ ...free, ordersThisMonth: FREE_ORDER_LIMIT }),
    true,
  );
  assert.equal(
    overFreeLimit({ ...free, payg: true, ordersThisMonth: 500 }),
    false,
  );
  assert.equal(
    overFreeLimit({ plan: "grow", payg: false, ordersThisMonth: 500 }),
    false,
  );
});

test("pay-as-you-go: 2% of card sales, capped at the store's unlimited price", () => {
  assert.equal(overageFeeCents(3_000n), 60n); // $30 → 60¢
  assert.equal(overageFeeCents(25n), 1n); // 0.5¢ rounds up
  assert.equal(overageFeeCents(0n), 0n);
  assert.equal(overageFeeCents(-500n), 0n);
  assert.deepEqual(
    [PAYG.basic.capCents, PAYG.grow.capCents, PAYG.advanced.capCents],
    [999, 1999, 3999],
  );
  assert.ok(isPaygName(PAYG.grow.name));
  assert.equal(planForSubscriptionName(PAYG.grow.name), "free");
  assert.match(PAYG.basic.terms, /2%.*\$9\.99 per 30 days/);
});

test("month bounds", () => {
  assert.deepEqual(monthBounds("2026-11-28"), {
    start: "2026-11-01",
    next: "2026-12-01",
  });
  assert.deepEqual(monthBounds("2026-12-05"), {
    start: "2026-12-01",
    next: "2027-01-01",
  });
});
