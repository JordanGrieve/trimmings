import prisma, { withShop } from "../db.server";
import type { Admin } from "./shop.server";
import { setEnabled } from "./shop.server";
import {
  FREE_ORDER_LIMIT,
  TIERS,
  countedSubscriptions,
  isPaygName,
  isTestCharge,
  limitAction,
  monthBounds,
  planForSubscriptionName,
  type PlanKey,
  type ShopifyPlan,
} from "../lib/pricing";
import { localDateKey } from "../lib/stats";
import { chargeOverage, type OverageResult } from "../lib/overage";
import { cancelLegacySubscriptions } from "../lib/legacy-subscriptions";
import { reportError } from "../lib/monitoring.server";

/**
 * Billing API plans (see app/lib/pricing.ts). Shopify does the charging; we mirror
 * which plan is active, enforce the Free plan's limit, and send pay-as-you-go
 * charges for Free orders past the limit.
 */

/** Whether a new subscription for this store is a test charge (see isTestCharge). */
export function billingIsTest(
  shopPlan: ShopifyPlan | null | undefined,
): boolean {
  return isTestCharge(process.env, shopPlan);
}

// ── Currency (pay-as-you-go fees are in USD; card sales are in the shop's currency) ──

/** USD per one unit of `currency`, from today's (or the latest ≤7 days old) ECB rate. */
export async function usdPerUnit(currency: string): Promise<number> {
  if (currency === "USD") return 1;
  const weekAgo = new Date(Date.now() - 7 * 24 * 3600 * 1000);
  const cached = await prisma.fxRate.findFirst({
    where: { currency, rateDate: { gte: weekAgo } },
    orderBy: { rateDate: "desc" },
  });
  if (cached) return cached.usdPerUnit;
  await refreshFxRates();
  const fresh = await prisma.fxRate.findFirst({
    where: { currency },
    orderBy: { rateDate: "desc" },
  });
  if (!fresh) throw new Error(`No exchange rate for ${currency}`);
  return fresh.usdPerUnit;
}

/** Daily ECB reference rates via Frankfurter (free, no key). */
async function refreshFxRates(): Promise<void> {
  const res = await fetch("https://api.frankfurter.dev/v1/latest?base=USD", {
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new Error(`FX fetch failed: ${res.status}`);
  const body = (await res.json()) as {
    date: string;
    rates: Record<string, number>;
  };
  const rateDate = new Date(`${body.date}T00:00:00Z`);
  // Frankfurter gives units of X per 1 USD; we store USD per 1 X.
  for (const [currency, perUsd] of Object.entries(body.rates)) {
    if (!/^[A-Z]{3}$/.test(currency) || !(perUsd > 0)) continue;
    await prisma.fxRate.upsert({
      where: { rateDate_currency: { rateDate, currency } },
      create: { rateDate, currency, usdPerUnit: 1 / perUsd },
      update: { usdPerUnit: 1 / perUsd },
    });
  }
}

// ── Subscription ─────────────────────────────────────────────────────────────

interface ActiveSubs {
  shop: { plan: ShopifyPlan };
  currentAppInstallation: {
    activeSubscriptions: {
      id: string;
      name: string;
      status: string;
      test: boolean;
      currentPeriodEnd: string | null;
      lineItems: {
        id: string;
        plan: { pricingDetails: { __typename: string } };
      }[];
    }[];
  };
}

/**
 * Read the shop's active subscription from Shopify and store which plan it is:
 * a paid tier, or Free (with pay-as-you-go if its usage subscription is active).
 * Cancels a leftover subscription to the old usage plan. Returns the plan.
 */
export async function syncSubscription(
  admin: Admin,
  shopId: bigint,
): Promise<PlanKey> {
  const res = await admin.graphql(
    `#graphql
    query TrimmingsSubscription {
      shop { plan { publicDisplayName shopifyPlus partnerDevelopment } }
      currentAppInstallation {
        activeSubscriptions {
          id name status test currentPeriodEnd
          lineItems { id plan { pricingDetails { __typename } } }
        }
      }
    }`,
  );
  const { data } = (await res.json()) as { data?: ActiveSubs };
  const active = (
    data?.currentAppInstallation.activeSubscriptions ?? []
  ).filter((s) => s.status === "ACTIVE");

  const notCancelled = await cancelLegacySubscriptions(
    (query, opts) => admin.graphql(query, opts),
    active,
  );
  // Report and carry on: the plan below must still be mirrored, and the next sync
  // (the plans page or the daily job) tries the cancel again.
  if (notCancelled.length) {
    reportError(
      new Error(
        `legacy subscription not cancelled: ${notCancelled.join(" | ")}`,
      ),
      "cancel legacy subscription",
      { tags: { shopId: shopId.toString() } },
    );
  }

  // A test subscription left over from when the store was a development store doesn't
  // count once it's a real store (see countedSubscriptions).
  const subs = countedSubscriptions(active, billingIsTest(data?.shop.plan));
  const paid = subs.find((s) => planForSubscriptionName(s.name) !== "free");
  const payg = paid ? undefined : subs.find((s) => isPaygName(s.name));
  const plan = planForSubscriptionName(paid?.name);
  const sub = paid ?? payg;
  const usageLine = payg?.lineItems.find(
    (l) => l.plan.pricingDetails.__typename === "AppUsagePricing",
  );
  await withShop(shopId, (tx) =>
    tx.shop.update({
      where: { shopId },
      data: {
        plan,
        // Set only while Free pay-as-you-go is on: the line usage charges go to.
        subscriptionLineItemId: usageLine?.id ?? null,
        periodEnd: sub?.currentPeriodEnd
          ? new Date(sub.currentPeriodEnd)
          : null,
        billingTest: sub?.test ?? true,
      },
    }),
  );
  return plan;
}

// ── Free plan: limit and pay-as-you-go ──────────────────────────────────────

/** Orders this calendar month (shop's time zone) that include a product from the card. */
async function monthToDate(shopId: bigint, timeZone: string, now: Date) {
  const { start, next } = monthBounds(localDateKey(now, timeZone));
  const [rows, charges] = await withShop(shopId, (tx) =>
    Promise.all([
      tx.upsellOrder.findMany({
        where: {
          shopId,
          paidAt: { not: null },
          cancelledAt: null,
          createdAt: { gte: new Date(now.getTime() - 33 * 86_400_000) },
        },
        select: { createdAt: true },
      }),
      tx.usageCharge.aggregate({
        where: {
          shopId,
          status: "sent",
          cycleStart: new Date(`${start}T00:00:00Z`),
        },
        _sum: { feeCents: true },
      }),
    ]),
  );
  const count = rows.filter(
    (r) => localDateKey(r.createdAt, timeZone) >= start,
  ).length;
  return {
    count,
    resetsOn: next,
    feesCents: Number(charges._sum.feeCents ?? 0n),
  };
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
  /** Free plan with pay-as-you-go on. */
  payg: boolean;
  /** Pay-as-you-go fees sent this month, in USD cents. */
  feesThisMonthCents: number;
  billingTest: boolean;
}

export async function planSummary(
  shopId: bigint,
  timeZone: string,
  now = new Date(),
): Promise<PlanSummary> {
  const shop = await withShop(shopId, (tx) =>
    tx.shop.findUniqueOrThrow({
      where: { shopId },
      select: {
        plan: true,
        limitPaused: true,
        billingTest: true,
        subscriptionLineItemId: true,
      },
    }),
  );
  const plan = (shop.plan in TIERS ? shop.plan : "free") as PlanKey;
  const { count, resetsOn, feesCents } = await monthToDate(
    shopId,
    timeZone,
    now,
  );
  return {
    plan,
    label: plan === "free" ? "Free" : TIERS[plan].label,
    priceCents: plan === "free" ? 0 : TIERS[plan].priceCents,
    limit: FREE_ORDER_LIMIT,
    ordersThisMonth: count,
    resetsOn,
    limitPaused: shop.limitPaused,
    payg: plan === "free" && !!shop.subscriptionLineItemId,
    feesThisMonthCents: feesCents,
    billingTest: shop.billingTest,
  };
}

/**
 * Apply the Free plan's limit: pause the card after the limit is reached (unless
 * pay-as-you-go is on), and switch it back on when a new month starts, the store
 * upgrades or turns on pay-as-you-go. Never overrides a pause the merchant chose.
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
    payg: summary.payg,
    ordersThisMonth: summary.ordersThisMonth,
    enabled,
    limitPaused: summary.limitPaused,
  });
  if (action === "pause") await setEnabled(admin, false);
  if (action === "resume") await setEnabled(admin, true);
  if (action) {
    await withShop(shopId, (tx) =>
      tx.shop.update({
        where: { shopId },
        data: { limitPaused: action === "pause" },
      }),
    );
  }
  return action;
}

/** Send the pay-as-you-go charge for one order, if it's due (see app/lib/overage.ts). */
export function chargeOrderOverage(
  admin: Admin,
  shopId: bigint,
  orderId: bigint,
  timeZone: string,
): Promise<OverageResult> {
  return chargeOverage(
    {
      run: (fn) => withShop(shopId, fn),
      graphql: (query, opts) => admin.graphql(query, opts),
      usdPerUnit,
    },
    shopId,
    orderId,
    timeZone,
  );
}
