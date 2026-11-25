// Trimmings pricing: the first $150 of upsell sales in each 30-day billing cycle is
// free, then 1.5% of upsell sales, capped at $79 per cycle. All maths in USD cents.

export const PLAN = {
  name: "Trimmings Pay As You Grow",
  freeSalesCents: 15_000n, // $150
  rateBasisPoints: 150n, // 1.5%
  capCents: 7_900n, // $79 per cycle; also the capped amount the merchant approves
  terms:
    "Free for your first $150 of upsell sales every 30 days, then 1.5% of upsell sales. " +
    "Never more than $79 per 30 days. Refunded and cancelled upsell orders aren't charged.",
} as const;

export const CYCLE_MS = 30 * 24 * 3600 * 1000;

/** Fee owed for a cycle's net upsell sales (USD cents), after the free allowance and cap. */
export function feeForSales(netSalesCents: bigint): bigint {
  const billable = netSalesCents - PLAN.freeSalesCents;
  if (billable <= 0n) return 0n;
  // Round half up to the nearest cent.
  const fee = (billable * PLAN.rateBasisPoints + 5_000n) / 10_000n;
  return fee > PLAN.capCents ? PLAN.capCents : fee;
}

/**
 * What to send to Shopify now: the cycle's fee so far minus what we've already sent.
 * Never negative: the Billing API can't take money back, so refunds simply hold
 * back future charges in the same cycle.
 */
export function chargeDue(netSalesCents: bigint, alreadySentCents: bigint): bigint {
  const due = feeForSales(netSalesCents) - alreadySentCents;
  return due > 0n ? due : 0n;
}

/**
 * The billing cycle containing `now`, aligned to the subscription's period end
 * (or install date if there's no subscription yet).
 */
export function cycleFor(now: Date, anchor: Date): { start: Date; end: Date } {
  const k = Math.floor((now.getTime() - anchor.getTime()) / CYCLE_MS);
  const start = new Date(anchor.getTime() + k * CYCLE_MS);
  return { start, end: new Date(start.getTime() + CYCLE_MS) };
}

/** Convert shop-currency minor units to USD cents with a USD-per-unit rate. */
export function toUsdCents(minor: bigint, currencyDigits: number, usdPerUnit: number): bigint {
  // minor / 10^digits units × rate × 100 cents, rounded half away from zero.
  const scaled = (Number(minor) / 10 ** currencyDigits) * usdPerUnit * 100;
  return BigInt(Math.sign(scaled) * Math.round(Math.abs(scaled)));
}
