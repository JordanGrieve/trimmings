// Pricing (decided 2026-11-28).
//  - Free: every feature, up to FREE_ORDER_LIMIT orders a month that include a
//    product added from the card. After that, either the card pauses until the next
//    month, or, if the merchant turned on pay-as-you-go, each further order is
//    charged OVERAGE_BASIS_POINTS of its card sales, capped per 30 days at the
//    store's unlimited price (so pay-as-you-go never costs more than upgrading).
//  - Paid: unlimited, one price set by the store's Shopify plan (so it never
//    changes with sales): Basic $9.99, Grow $19.99, Advanced $39.99.
// Shopify bills everything every 30 days, in USD, on the merchant's Shopify bill.

export type TierKey = "basic" | "grow" | "advanced";
export type PlanKey = "free" | TierKey;

// The name merchants see on their Shopify bill. The app was renamed from Trimmings to
// Tack on 2026-12-07, then to Bespoke on 2026-12-30. Shopify keeps a subscription's
// name as it was approved, so one approved before a rename still carries the old name:
// it is the same plan (`named`), and switching to Free cancels it like any other.
const BRAND = "Bespoke";
const FORMER_BRANDS = ["Tack", "Trimmings"];

export const FREE_ORDER_LIMIT = 20;
export const OVERAGE_BASIS_POINTS = 200; // 2%

export const TIERS: Record<
  TierKey,
  { name: string; label: string; priceCents: number; forStores: string }
> = {
  basic: {
    name: `${BRAND} Basic`,
    label: "Basic",
    priceCents: 999,
    forStores: "Starter and Basic Shopify stores",
  },
  grow: {
    name: `${BRAND} Grow`,
    label: "Grow",
    priceCents: 1999,
    forStores: "Grow (Shopify plan) stores",
  },
  advanced: {
    name: `${BRAND} Advanced`,
    label: "Advanced",
    priceCents: 3999,
    forStores: "Advanced and Shopify Plus stores",
  },
};

export const TIER_KEYS = Object.keys(TIERS) as TierKey[];

const dollars = (cents: number) => `$${(cents / 100).toFixed(2)}`;

/** The Free plan's pay-as-you-go: a capped usage subscription, one per store size. */
export const PAYG = Object.fromEntries(
  TIER_KEYS.map((k) => [
    k,
    {
      name: `${BRAND} Free pay-as-you-go (${TIERS[k].label})`,
      capCents: TIERS[k].priceCents,
      terms:
        `Free for ${FREE_ORDER_LIMIT} orders a month that include a product added from the ${BRAND} card. ` +
        `After that, 2% of those orders' card sales (after discounts, before tax), ` +
        `never more than ${dollars(TIERS[k].priceCents)} per 30 days.`,
    },
  ]),
) as Record<TierKey, { name: string; capCents: number; terms: string }>;

/** A subscription carries this plan's name, as it is now or as it was before a rename. */
const named = (planName: string, subscriptionName: string | null | undefined) =>
  subscriptionName === planName ||
  FORMER_BRANDS.some((b) => subscriptionName === planName.replace(BRAND, b));

/** The usage plan this replaced; active ones are cancelled when seen. */
export const LEGACY_PLAN_NAMES = ["Trimmings Pay As You Grow"];

export interface ShopifyPlan {
  publicDisplayName: string;
  shopifyPlus: boolean;
  partnerDevelopment: boolean;
}

/**
 * Which paid tier a store pays for, from its Shopify plan. Unknown, trial and
 * development plans get the lowest price; Plus and Advanced the highest.
 */
export function tierForShopPlan(plan: ShopifyPlan | null | undefined): TierKey {
  if (!plan) return "basic";
  if (plan.shopifyPlus) return "advanced";
  const name = plan.publicDisplayName.trim().toLowerCase();
  if (name.includes("plus") || name.includes("advanced")) return "advanced";
  // Shopify renamed its middle plan "Grow"; older stores still show "Shopify".
  if (name.includes("grow") || name === "shopify") return "grow";
  return "basic";
}

/**
 * Whether a new subscription is a Billing API test charge. Development stores always
 * get one: they can't process real transactions, and apps with manual pricing test
 * on them with test charges (https://shopify.dev/docs/apps/build/stores/development-stores,
 * "Limitations"; ShopPlan.partnerDevelopment identifies them, per
 * https://shopify.dev/docs/apps/launch/billing/manual-pricing/subscription-billing/offer-free-trials).
 * App Store reviewers install on development stores (requirement 1.2.2). Other stores
 * follow BILLING_TEST, which production must set (startup check); outside production
 * an unset BILLING_TEST means test charges.
 */
export function isTestCharge(
  env: { BILLING_TEST?: string; NODE_ENV?: string },
  shopPlan: Pick<ShopifyPlan, "partnerDevelopment"> | null | undefined,
): boolean {
  if (shopPlan?.partnerDevelopment) return true;
  return (
    env.BILLING_TEST === "true" ||
    (env.NODE_ENV !== "production" && env.BILLING_TEST !== "false")
  );
}

/**
 * The subscriptions that decide a store's plan. A test subscription counts only where
 * a new charge would be a test charge too (`testChargesAllowed`, from isTestCharge):
 * on a development store, or where the environment bills in test mode. Anywhere else
 * it was approved while the store was a development store, which has since been
 * handed to a merchant on a paid Shopify plan: Shopify says to charge for real from
 * then on (https://shopify.dev/docs/apps/launch/billing/manual-pricing/subscription-billing/offer-free-trials,
 * "Set up free testing"), so the store is on Free until it approves a real plan.
 */
export function countedSubscriptions<S extends { test: boolean }>(
  subs: S[],
  testChargesAllowed: boolean,
): S[] {
  return testChargesAllowed ? subs : subs.filter((s) => !s.test);
}

/**
 * The verb on the button that moves a store to its tier. A store's tier follows its
 * Shopify plan, so it can be cheaper than the plan it pays for now (after moving to a
 * smaller Shopify plan): that is a switch, not an upgrade (requirement 1.2.3).
 */
export function planChangeVerb(
  current: PlanKey,
  target: TierKey,
): "Upgrade" | "Switch" {
  const price = (k: PlanKey) => (k === "free" ? 0 : TIERS[k].priceCents);
  return price(target) > price(current) ? "Upgrade" : "Switch";
}

export function planForSubscriptionName(
  name: string | null | undefined,
): PlanKey {
  return TIER_KEYS.find((k) => named(TIERS[k].name, name)) ?? "free";
}

/** The store size a Free pay-as-you-go subscription was approved for, from its name. */
export function paygTierForName(
  name: string | null | undefined,
): TierKey | undefined {
  return TIER_KEYS.find((k) => named(PAYG[k].name, name));
}

export function isPaygName(name: string | null | undefined): boolean {
  return paygTierForName(name) !== undefined;
}

/** 2% of an order's card sales (USD cents), rounded half up. */
export function overageFeeCents(netUsdCents: bigint): bigint {
  if (netUsdCents <= 0n) return 0n;
  return (netUsdCents * BigInt(OVERAGE_BASIS_POINTS) + 5_000n) / 10_000n;
}

/** Convert shop-currency minor units to USD cents with a USD-per-unit rate. */
export function toUsdCents(
  minor: bigint,
  currencyDigits: number,
  usdPerUnit: number,
): bigint {
  const scaled = (Number(minor) / 10 ** currencyDigits) * usdPerUnit * 100;
  return BigInt(Math.sign(scaled) * Math.round(Math.abs(scaled)));
}

/**
 * The Free plan's limit is reached and the card must stay off. With pay-as-you-go on,
 * orders past the limit are charged instead, so the limit never applies.
 */
export function overFreeLimit(s: {
  plan: PlanKey;
  /** Pay-as-you-go is on: past the limit, orders are charged instead of pausing. */
  payg: boolean;
  ordersThisMonth: number;
}): boolean {
  return s.plan === "free" && !s.payg && s.ordersThisMonth >= FREE_ORDER_LIMIT;
}

/**
 * What the Free plan's limit means for the card right now. Only touches a card the
 * limit itself paused (never one the merchant paused), and lifts the pause as soon
 * as the store upgrades, turns on pay-as-you-go, or a new month starts.
 */
export function limitAction(s: {
  plan: PlanKey;
  payg: boolean;
  ordersThisMonth: number;
  enabled: boolean;
  limitPaused: boolean;
}): "pause" | "resume" | null {
  const overLimit = overFreeLimit(s);
  if (overLimit && s.enabled && !s.limitPaused) return "pause";
  if (!overLimit && s.limitPaused) return "resume";
  return null;
}

/** The first day of the month containing a YYYY-MM-DD date, and of the next month. */
export function monthBounds(localDateKey: string): {
  start: string;
  next: string;
} {
  const [y, m] = localDateKey.split("-").map(Number);
  const pad = (n: number) => String(n).padStart(2, "0");
  const nextY = m === 12 ? y + 1 : y;
  const nextM = m === 12 ? 1 : m + 1;
  return { start: `${y}-${pad(m)}-01`, next: `${nextY}-${pad(nextM)}-01` };
}
