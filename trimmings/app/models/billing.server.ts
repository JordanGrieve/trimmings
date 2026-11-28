import prisma, { withShop } from "../db.server";
import type { Admin } from "./shop.server";
import { PLAN, cycleFor, feeForSales } from "../lib/pricing";
import { sendUsageCharge } from "../lib/usage-charge";

/**
 * Usage billing on the Billing API: the merchant approves a $79 capped usage
 * subscription; we report charges as upsell sales come in.
 *
 *   order synced → recordOrderSales() appends the change in billable sales to the
 *   ledger and updates the cycle total → reportUsage() sends (fee so far − fee sent).
 *
 * Charges never go negative (the Billing API can't refund usage). A refund lowers
 * the cycle's sales, so later charges in that cycle wait until it's earned back.
 */

// ── Currency ────────────────────────────────────────────────────────────────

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
  const fresh = await prisma.fxRate.findFirst({ where: { currency }, orderBy: { rateDate: "desc" } });
  if (!fresh) throw new Error(`No exchange rate for ${currency}`);
  return fresh.usdPerUnit;
}

/** Daily ECB reference rates via Frankfurter (free, no key). */
export async function refreshFxRates(): Promise<void> {
  const res = await fetch("https://api.frankfurter.dev/v1/latest?base=USD", {
    signal: AbortSignal.timeout(10_000),
  });
  if (!res.ok) throw new Error(`FX fetch failed: ${res.status}`);
  const body = (await res.json()) as { date: string; rates: Record<string, number> };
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

// ── Recording sales: see app/lib/ledger.ts ──────────────────────────────────

export { recordOrderSales } from "../lib/ledger";

// ── Subscription ────────────────────────────────────────────────────────────

interface ActiveSubs {
  currentAppInstallation: {
    activeSubscriptions: {
      id: string;
      name: string;
      status: string;
      test: boolean;
      currentPeriodEnd: string | null;
      lineItems: { id: string; plan: { pricingDetails: { __typename: string } } }[];
    }[];
  };
}

/** Read the shop's active usage subscription from Shopify and store its line item. */
export async function syncSubscription(admin: Admin, shopId: bigint): Promise<boolean> {
  const res = await admin.graphql(
    `#graphql
    query TrimmingsSubscription {
      currentAppInstallation {
        activeSubscriptions {
          id name status test currentPeriodEnd
          lineItems { id plan { pricingDetails { __typename } } }
        }
      }
    }`,
  );
  const { data } = (await res.json()) as { data?: ActiveSubs };
  const sub = data?.currentAppInstallation.activeSubscriptions.find(
    (s) => s.status === "ACTIVE" && s.name === PLAN.name,
  );
  const line = sub?.lineItems.find((l) => l.plan.pricingDetails.__typename === "AppUsagePricing");

  await withShop(shopId, (tx) =>
    tx.shop.update({
      where: { shopId },
      data: {
        subscriptionLineItemId: line?.id ?? null,
        periodEnd: sub?.currentPeriodEnd ? new Date(sub.currentPeriodEnd) : null,
        billingTest: sub?.test ?? true,
      },
    }),
  );
  return !!line;
}

// ── Sending charges ─────────────────────────────────────────────────────────

/** Send whatever usage fee is due (see sendUsageCharge for the retry-safe steps). */
export async function reportUsage(admin: Admin, shopId: bigint, now = new Date()) {
  return sendUsageCharge(
    {
      run: (fn) => withShop(shopId, fn),
      graphql: (query, opts) => admin.graphql(query, opts),
    },
    shopId,
    now,
  );
}

/** For the Home page: this cycle's sales, fee and what's left of the free allowance. */
export async function currentCycleSummary(shopId: bigint, now = new Date()) {
  return withShop(shopId, async (tx) => {
    const shop = await tx.shop.findUniqueOrThrow({ where: { shopId } });
    const { start, end } = cycleFor(now, shop.periodEnd ?? shop.installedAt);
    const cycle = await tx.billingCycle.findUnique({
      where: { shopId_cycleStart: { shopId, cycleStart: start } },
    });
    const net = cycle?.netSalesUsdCents ?? 0n;
    return {
      subscribed: !!shop.subscriptionLineItemId,
      cycleEnd: end.toISOString(),
      netSalesUsdCents: net.toString(),
      feeUsdCents: feeForSales(net).toString(),
      freeLeftUsdCents: (net >= PLAN.freeSalesCents ? 0n : PLAN.freeSalesCents - net).toString(),
    };
  });
}
