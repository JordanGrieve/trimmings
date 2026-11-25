import { withShop } from "../db.server";
import type { Admin } from "./shop.server";

export interface HomeStats {
  currency: string;
  salesMinor: string; // net upsell sales, last 30 days (paid, not cancelled, minus refunds)
  upsellOrders: number;
  totalOrders: number | null;
  avgMinor: string;
  topProducts: { title: string; orders: number; salesMinor: string }[];
  recent: { orderId: string; orderName: string; items: string; amountMinor: string; status: string }[];
}

type Line = { title: string; amountMinor: string; productId: string | null };

export async function homeStats(
  admin: Admin,
  shopId: bigint,
  currency: string,
): Promise<HomeStats> {
  const since = new Date(Date.now() - 30 * 24 * 3600 * 1000);

  const orders = await withShop(shopId, (tx) =>
    tx.upsellOrder.findMany({
      where: { shopId, paidAt: { gte: since }, cancelledAt: null },
      orderBy: { paidAt: "desc" },
    }),
  );

  let sales = 0n;
  const byProduct = new Map<string, { title: string; orders: number; sales: bigint }>();
  for (const o of orders) {
    const net = o.grossMinor - o.refundedMinor;
    sales += net;
    for (const l of o.lines as unknown as Line[]) {
      const key = l.productId ?? l.title;
      const p = byProduct.get(key) ?? { title: l.title, orders: 0, sales: 0n };
      p.orders += 1;
      p.sales += BigInt(l.amountMinor);
      byProduct.set(key, p);
    }
  }

  // Denominator for "orders with an upsell". Best-effort; null if unavailable.
  let totalOrders: number | null = null;
  try {
    const res = await admin.graphql(
      `#graphql
      query TrimmingsOrdersCount($q: String!) { ordersCount(query: $q) { count } }`,
      { variables: { q: `created_at:>=${since.toISOString()}` } },
    );
    const json = (await res.json()) as { data?: { ordersCount?: { count: number } } };
    totalOrders = json.data?.ordersCount?.count ?? null;
  } catch {
    totalOrders = null;
  }

  return {
    currency,
    salesMinor: sales.toString(),
    upsellOrders: orders.length,
    totalOrders,
    avgMinor: orders.length ? (sales / BigInt(orders.length)).toString() : "0",
    topProducts: [...byProduct.values()]
      .sort((a, b) => (b.sales > a.sales ? 1 : -1))
      .slice(0, 5)
      .map((p) => ({ title: p.title, orders: p.orders, salesMinor: p.sales.toString() })),
    recent: orders.slice(0, 10).map((o) => ({
      orderId: o.orderId.toString(),
      orderName: o.orderName,
      items: (o.lines as unknown as Line[]).map((l) => l.title).join(", "),
      amountMinor: (o.grossMinor - o.refundedMinor).toString(),
      status: o.refundedMinor > 0n ? "Partly refunded" : "Paid",
    })),
  };
}
