import { withShop } from "../db.server";
import type { Admin } from "./shop.server";
import { setEnabled } from "./shop.server";
import {
  FREE_ORDER_LIMIT,
  LEGACY_PLAN_NAMES,
  TIERS,
  limitAction,
  monthBounds,
  planForSubscriptionName,
  type PlanKey,
} from "../lib/pricing";
import { localDateKey } from "../lib/stats";

/**
 * Fixed monthly plans on the Billing API (see app/lib/pricing.ts). Shopify does the
 * charging; we only mirror which plan is active and enforce the Free plan's limit.
 */

/** Test charges in development; production must say so explicitly (startup check). */
export function billingIsTest(): boolean {
  return (
    process.env.BILLING_TEST === "true" ||
    (process.env.NODE_ENV !== "production" && process.env.BILLING_TEST !== "false")
  );
}

interface ActiveSubs {
  currentAppInstallation: {
    activeSubscriptions: { id: string; name: string; status: string; test: boolean; currentPeriodEnd: string | null }[];
  };
}

/**
 * Read the shop's active subscription from Shopify and store which plan it is.
 * Cancels a leftover subscription to the old usage plan. Returns the plan.
 */
export async function syncSubscription(admin: Admin, shopId: bigint): Promise<PlanKey> {
  const res = await admin.graphql(
    `#graphql
    query TrimmingsSubscription {
      currentAppInstallation { activeSubscriptions { id name status test currentPeriodEnd } }
    }`,
  );
  const { data } = (await res.json()) as { data?: ActiveSubs };
  const subs = (data?.currentAppInstallation.activeSubscriptions ?? []).filter((s) => s.status === "ACTIVE");

  for (const legacy of subs.filter((s) => LEGACY_PLAN_NAMES.includes(s.name))) {
    await admin.graphql(
      `#graphql
      mutation TrimmingsCancelLegacy($id: ID!) {
        appSubscriptionCancel(id: $id) { userErrors { message } }
      }`,
      { variables: { id: legacy.id } },
    );
  }

  const sub = subs.find((s) => planForSubscriptionName(s.name) !== "free");
  const plan = planForSubscriptionName(sub?.name);
  await withShop(shopId, (tx) =>
    tx.shop.update({
      where: { shopId },
      data: {
        plan,
        periodEnd: sub?.currentPeriodEnd ? new Date(sub.currentPeriodEnd) : null,
        billingTest: sub?.test ?? true,
        subscriptionLineItemId: null,
      },
    }),
  );
  return plan;
}

/** Orders this calendar month (shop's time zone) that include a product from the card. */
async function ordersThisMonth(shopId: bigint, timeZone: string, now: Date) {
  const { start, next } = monthBounds(localDateKey(now, timeZone));
  const rows = await withShop(shopId, (tx) =>
    tx.upsellOrder.findMany({
      where: {
        shopId,
        paidAt: { not: null },
        cancelledAt: null,
        createdAt: { gte: new Date(now.getTime() - 33 * 86_400_000) },
      },
      select: { createdAt: true },
    }),
  );
  const count = rows.filter((r) => localDateKey(r.createdAt, timeZone) >= start).length;
  return { count, resetsOn: next };
}

export interface PlanSummary {
  plan: PlanKey;
  label: string;
  priceCents: number;
  limit: number;
  ordersThisMonth: number;
  /** YYYY-MM-DD: the day the Free plan's count starts again. */
  resetsOn: string;
  limitPaused: boolean;
  billingTest: boolean;
}

export async function planSummary(shopId: bigint, timeZone: string, now = new Date()): Promise<PlanSummary> {
  const shop = await withShop(shopId, (tx) =>
    tx.shop.findUniqueOrThrow({
      where: { shopId },
      select: { plan: true, limitPaused: true, billingTest: true },
    }),
  );
  const plan = (shop.plan in TIERS ? shop.plan : "free") as PlanKey;
  const { count, resetsOn } = await ordersThisMonth(shopId, timeZone, now);
  return {
    plan,
    label: plan === "free" ? "Free" : TIERS[plan].label,
    priceCents: plan === "free" ? 0 : TIERS[plan].priceCents,
    limit: FREE_ORDER_LIMIT,
    ordersThisMonth: count,
    resetsOn,
    limitPaused: shop.limitPaused,
    billingTest: shop.billingTest,
  };
}

/**
 * Apply the Free plan's limit: pause the card after the limit is reached, and switch
 * it back on when a new month starts or the store upgrades. Never overrides a pause
 * the merchant chose. Returns what it did.
 */
export async function enforceFreeLimit(
  admin: Admin,
  shopId: bigint,
  timeZone: string,
  enabled: boolean,
  now = new Date(),
): Promise<"pause" | "resume" | null> {
  const summary = await planSummary(shopId, timeZone, now);
  const action = limitAction({
    plan: summary.plan,
    ordersThisMonth: summary.ordersThisMonth,
    enabled,
    limitPaused: summary.limitPaused,
  });
  if (action === "pause") await setEnabled(admin, false);
  if (action === "resume") await setEnabled(admin, true);
  if (action) {
    await withShop(shopId, (tx) =>
      tx.shop.update({ where: { shopId }, data: { limitPaused: action === "pause" } }),
    );
  }
  return action;
}
