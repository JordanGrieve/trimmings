// Trimmings pricing (decided 2026-11-28): fixed monthly plans.
//  - Free: every feature, up to FREE_ORDER_LIMIT orders a month that include a
//    product added from the card. After that the card pauses until the next month.
//  - Paid: unlimited, one price set by the store's Shopify plan (so it never
//    changes with sales): Basic $9.99, Grow $19.99, Advanced $39.99.
// Shopify bills the paid plans every 30 days, in USD, on the merchant's Shopify bill.

export type TierKey = "basic" | "grow" | "advanced";
export type PlanKey = "free" | TierKey;

export const FREE_ORDER_LIMIT = 20;

export const TIERS: Record<TierKey, { name: string; label: string; priceCents: number; forStores: string }> = {
  basic: { name: "Trimmings Basic", label: "Basic", priceCents: 999, forStores: "Starter and Basic Shopify stores" },
  grow: { name: "Trimmings Grow", label: "Grow", priceCents: 1999, forStores: "Grow (Shopify plan) stores" },
  advanced: { name: "Trimmings Advanced", label: "Advanced", priceCents: 3999, forStores: "Advanced and Shopify Plus stores" },
};

export const TIER_KEYS = Object.keys(TIERS) as TierKey[];
export const TIER_NAMES = TIER_KEYS.map((k) => TIERS[k].name);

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

export function planForSubscriptionName(name: string | null | undefined): PlanKey {
  return TIER_KEYS.find((k) => TIERS[k].name === name) ?? "free";
}

/**
 * What the Free plan's limit means for the card right now. Only touches a card the
 * limit itself paused (never one the merchant paused), and lifts the pause as soon
 * as the store is on a paid plan or a new month starts.
 */
export function limitAction(s: {
  plan: PlanKey;
  ordersThisMonth: number;
  enabled: boolean;
  limitPaused: boolean;
}): "pause" | "resume" | null {
  const overLimit = s.plan === "free" && s.ordersThisMonth >= FREE_ORDER_LIMIT;
  if (overLimit && s.enabled && !s.limitPaused) return "pause";
  if (!overLimit && s.limitPaused) return "resume";
  return null;
}

/** The first day of the month containing a YYYY-MM-DD date, and of the next month. */
export function monthBounds(localDateKey: string): { start: string; next: string } {
  const [y, m] = localDateKey.split("-").map(Number);
  const pad = (n: number) => String(n).padStart(2, "0");
  const nextY = m === 12 ? y + 1 : y;
  const nextM = m === 12 ? 1 : m + 1;
  return { start: `${y}-${pad(m)}-01`, next: `${nextY}-${pad(nextM)}-01` };
}
