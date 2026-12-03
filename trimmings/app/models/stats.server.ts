import { withShop } from "../db.server";
import type { Admin } from "./shop.server";
import type { UpsellLine } from "../lib/order-summary";
import { buildStats, type RangeDays, type Stats } from "../lib/stats";
import { reportable, triageBestEffortError } from "../lib/best-effort";
import { reportError } from "../lib/monitoring.server";

export interface HomeStats extends Stats {
  currency: string;
  /** All orders placed in the range (any product), for "share of all orders". Null if unavailable. */
  totalOrders: number | null;
}

/** Dashboard numbers for the last `days` days (see app/lib/stats.ts for the rules). */
export async function homeStats(
  admin: Admin,
  shop: string,
  shopId: bigint,
  currency: string,
  timeZone: string,
  days: RangeDays,
  salesPage = 1,
  now = new Date(),
): Promise<HomeStats> {
  // Two periods (this one and the one before, for the comparison), plus a day of
  // slack for time zones; buildStats does the exact calendar-day cut.
  const since = new Date(now.getTime() - (days * 2 + 1) * 86_400_000);
  const rows = await withShop(shopId, (tx) =>
    tx.upsellOrder.findMany({
      where: { shopId, paidAt: { not: null }, cancelledAt: null, createdAt: { gte: since } },
      orderBy: { createdAt: "desc" },
      select: { orderId: true, orderName: true, createdAt: true, grossMinor: true, refundedMinor: true, lines: true },
    }),
  );
  const stats = buildStats(
    rows.map((r) => ({ ...r, lines: r.lines as unknown as UpsellLine[] })),
    now,
    days,
    timeZone,
    salesPage,
  );

  // Denominator for "share of all orders". Best-effort: null if Shopify won't say.
  // Expected until the app has protected customer data access; anything else is reported.
  let totalOrders: number | null = null;
  try {
    const res = await admin.graphql(
      `#graphql
      query TrimmingsOrdersCount($q: String!) { ordersCount(query: $q, limit: null) { count } }`,
      { variables: { q: `created_at:>='${stats.firstDay}' -status:cancelled` } },
    );
    const json = (await res.json()) as { data?: { ordersCount?: { count: number } | null } };
    totalOrders = json.data?.ordersCount?.count ?? null;
  } catch (e) {
    const outcome = triageBestEffortError(e, { ordersAccessExpected: true });
    if (outcome === "rethrow") throw e;
    if (outcome === "report") reportError(reportable(e), "home stats: orders count", { shop });
  }

  return { ...stats, currency, totalOrders };
}
