// Pure maths for the Home dashboard. No I/O, so it is unit-tested directly.
//
// Every number counts only paid, uncancelled orders that contain a product added
// from the Trimmings card, and only those products (never the rest of the order).
// Line amounts are Shopify's own after-discount, before-tax figures with refunded
// units already removed (see order-summary.ts), so refunds are always taken off.
import type { UpsellLine } from "./order-summary.ts";

export const RANGE_DAYS = [7, 30, 90] as const;
export type RangeDays = (typeof RANGE_DAYS)[number];

export function parseRange(value: string | null): RangeDays {
  const n = Number(value);
  return (RANGE_DAYS as readonly number[]).includes(n) ? (n as RangeDays) : 30;
}

export interface StatsOrder {
  orderId: bigint;
  orderName: string;
  createdAt: Date;
  grossMinor: bigint;
  refundedMinor: bigint;
  lines: UpsellLine[];
}

export interface SeriesPoint {
  start: string; // YYYY-MM-DD, shop time zone
  end: string; // same as start for daily buckets
  salesMinor: string;
  orders: number;
}

export interface ProductRow {
  productId: string | null;
  title: string;
  orders: number;
  units: number;
  salesMinor: string;
}

export type SaleStatus = "Paid" | "Partly refunded" | "Refunded";

export interface SaleRow {
  orderId: string;
  orderName: string;
  createdAt: string;
  items: string;
  amountMinor: string; // after refunds
  refundedMinor: string;
  status: SaleStatus;
}

export const SALES_PAGE_SIZE = 10;

/** 1-based page number from the URL; anything odd means page 1. */
export function parsePage(value: string | null): number {
  const n = Number(value);
  return Number.isInteger(n) && n > 0 ? n : 1;
}

export interface Stats {
  days: RangeDays;
  bucket: "day" | "week";
  firstDay: string;
  current: { salesMinor: string; orders: number; avgMinor: string };
  previous: { salesMinor: string; orders: number };
  series: SeriesPoint[];
  products: ProductRow[];
  /** One page of sales in the range, newest first (SALES_PAGE_SIZE per page). */
  recent: SaleRow[];
  recentPage: number;
  recentPages: number;
  recentTotal: number;
}

/** Calendar date (YYYY-MM-DD) of an instant in a time zone. */
export function localDateKey(d: Date, timeZone: string): string {
  // en-CA formats as YYYY-MM-DD.
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(d);
}

/** The last `count` calendar dates up to and including today, oldest first. */
export function lastDays(now: Date, count: number, timeZone: string): string[] {
  const today = new Date(`${localDateKey(now, timeZone)}T00:00:00Z`);
  return Array.from({ length: count }, (_, i) =>
    new Date(today.getTime() - (count - 1 - i) * 86_400_000)
      .toISOString()
      .slice(0, 10),
  );
}

export function saleStatus(
  grossMinor: bigint,
  refundedMinor: bigint,
): SaleStatus {
  if (refundedMinor <= 0n) return "Paid";
  return refundedMinor >= grossMinor ? "Refunded" : "Partly refunded";
}

export function buildStats(
  orders: StatsOrder[],
  now: Date,
  days: RangeDays,
  timeZone: string,
  page = 1,
): Stats {
  const keys = lastDays(now, days * 2, timeZone);
  const previousKeys = new Set(keys.slice(0, days));
  const currentKeys = keys.slice(days);
  const currentSet = new Set(currentKeys);

  const current: StatsOrder[] = [];
  let prevSales = 0n;
  let prevOrders = 0;
  const byDay = new Map<string, { sales: bigint; orders: number }>();

  for (const o of orders) {
    const key = localDateKey(o.createdAt, timeZone);
    const net = o.grossMinor - o.refundedMinor;
    if (currentSet.has(key)) {
      current.push(o);
      const d = byDay.get(key) ?? { sales: 0n, orders: 0 };
      d.sales += net;
      d.orders += 1;
      byDay.set(key, d);
    } else if (previousKeys.has(key)) {
      prevSales += net;
      prevOrders += 1;
    }
  }

  // Daily bars for 7 and 30 days; weekly for 90, grouped back from today so the
  // last bar always ends today (the first may be a short week).
  const bucket = days === 90 ? "week" : "day";
  const groups: string[][] = [];
  if (bucket === "day") {
    currentKeys.forEach((k) => groups.push([k]));
  } else {
    for (let end = currentKeys.length; end > 0; end -= 7) {
      groups.unshift(currentKeys.slice(Math.max(0, end - 7), end));
    }
  }
  const series = groups.map((g) => {
    let sales = 0n;
    let n = 0;
    for (const k of g) {
      const d = byDay.get(k);
      if (d) {
        sales += d.sales;
        n += d.orders;
      }
    }
    return {
      start: g[0],
      end: g[g.length - 1],
      salesMinor: sales.toString(),
      orders: n,
    };
  });

  let sales = 0n;
  const byProduct = new Map<
    string,
    {
      title: string;
      orders: number;
      units: number;
      sales: bigint;
      productId: string | null;
    }
  >();
  for (const o of current) {
    sales += o.grossMinor - o.refundedMinor;
    const seen = new Set<string>();
    for (const l of o.lines) {
      const key = l.productId ?? `title:${l.title}`;
      const p = byProduct.get(key) ?? {
        title: l.title,
        orders: 0,
        units: 0,
        sales: 0n,
        productId: l.productId,
      };
      if (!seen.has(key)) {
        p.orders += 1;
        seen.add(key);
      }
      p.units += Math.max(0, l.qty - (l.refundedQty ?? 0));
      p.sales += BigInt(l.amountMinor);
      byProduct.set(key, p);
    }
  }

  const products = [...byProduct.values()]
    .sort((a, b) =>
      b.sales > a.sales ? 1 : b.sales < a.sales ? -1 : b.units - a.units,
    )
    .slice(0, 20)
    .map((p) => ({
      productId: p.productId,
      title: p.title,
      orders: p.orders,
      units: p.units,
      salesMinor: p.sales.toString(),
    }));

  const recentPages = Math.max(1, Math.ceil(current.length / SALES_PAGE_SIZE));
  const recentPage = Math.min(Math.max(1, page), recentPages);
  const recent = [...current]
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
    .slice((recentPage - 1) * SALES_PAGE_SIZE, recentPage * SALES_PAGE_SIZE)
    .map((o) => ({
      orderId: o.orderId.toString(),
      orderName: o.orderName,
      createdAt: o.createdAt.toISOString(),
      items: o.lines
        .map((l) => (l.qty > 1 ? `${l.title} × ${l.qty}` : l.title))
        .join(", "),
      amountMinor: (o.grossMinor - o.refundedMinor).toString(),
      refundedMinor: o.refundedMinor.toString(),
      status: saleStatus(o.grossMinor, o.refundedMinor),
    }));

  return {
    days,
    bucket,
    firstDay: currentKeys[0],
    current: {
      salesMinor: sales.toString(),
      orders: current.length,
      avgMinor: current.length
        ? (sales / BigInt(current.length)).toString()
        : "0",
    },
    previous: { salesMinor: prevSales.toString(), orders: prevOrders },
    series,
    products,
    recent,
    recentPage,
    recentPages,
    recentTotal: current.length,
  };
}

/**
 * The nearest valid position to `index` in a list of `count` items. The sales chart
 * keeps one bar in the Tab order; when the range changes to one with fewer bars, the
 * remembered bar no longer exists and the chart had no Tab stop at all.
 */
export function clampIndex(index: number, count: number): number {
  return Math.max(0, Math.min(index, count - 1));
}

/** Percentage change, or null when there's nothing to compare against. */
export function percentChange(
  current: number,
  previous: number,
): number | null {
  if (previous === 0) return null;
  return ((current - previous) / previous) * 100;
}
