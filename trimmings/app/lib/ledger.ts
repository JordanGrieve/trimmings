// Append-only sales ledger. Kept free of server imports so it is unit-tested directly.
import type { Prisma } from "@prisma/client";
import type { OrderSummary } from "./order-summary.ts";
import { cycleFor, toUsdCents } from "./pricing.ts";

type Tx = Pick<Prisma.TransactionClient, "shop" | "usageLedger" | "billingCycle">;

const digitsFor = (currency: string) =>
  new Intl.NumberFormat("en", { style: "currency", currency }).resolvedOptions()
    .maximumFractionDigits ?? 2;

/**
 * Bring the ledger in line with what an order should count for now: net upsell
 * sales if paid and not cancelled, otherwise zero. Appends a row only when that
 * changes. Returns true if billable sales changed (so a charge may be due).
 */
export async function recordOrderSales(
  tx: Tx,
  shopId: bigint,
  summary: OrderSummary,
  rate: number,
  now = new Date(),
): Promise<boolean> {
  const targetMinor =
    summary.isPaid && !summary.cancelledAt ? summary.grossMinor - summary.refundedMinor : 0n;
  const targetUsd = toUsdCents(targetMinor, digitsFor(summary.currency), rate);

  const sums = await tx.usageLedger.aggregate({
    where: { shopId, orderId: summary.orderId },
    _sum: { salesDeltaUsdCents: true, amountDeltaMinor: true },
  });
  const countedUsd = sums._sum.salesDeltaUsdCents ?? 0n;
  const countedMinor = sums._sum.amountDeltaMinor ?? 0n;
  const deltaUsd = targetUsd - countedUsd;
  if (deltaUsd === 0n) return false;

  const shop = await tx.shop.findUniqueOrThrow({
    where: { shopId },
    select: { periodEnd: true, installedAt: true },
  });
  const { start, end } = cycleFor(now, shop.periodEnd ?? shop.installedAt);

  await tx.billingCycle.upsert({
    where: { shopId_cycleStart: { shopId, cycleStart: start } },
    create: { shopId, cycleStart: start, cycleEnd: end, netSalesUsdCents: deltaUsd },
    update: { netSalesUsdCents: { increment: deltaUsd } },
  });
  await tx.usageLedger.create({
    data: {
      shopId,
      orderId: summary.orderId,
      cycleStart: start,
      currency: summary.currency,
      amountDeltaMinor: targetMinor - countedMinor,
      usdPerUnit: rate,
      salesDeltaUsdCents: deltaUsd,
    },
  });
  return true;
}

