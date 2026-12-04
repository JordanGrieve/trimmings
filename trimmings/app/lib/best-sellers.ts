// Pure ranking for the "Best sellers" source. No I/O, so it is unit-tested directly.
//
// Shopify's Admin API can't sort the whole catalogue by sales (only inside a
// collection), so we count units sold across the shop's recent orders ourselves.

export const BEST_SELLER_DAYS = 60;

export interface RecentOrder {
  cancelledAt: string | null;
  lineItems: {
    nodes: { currentQuantity: number; product: { id: string } | null }[];
  };
}

/**
 * Product ids by units sold, most first. Cancelled orders and removed or refunded
 * quantities (`currentQuantity` already excludes them) don't count. Ties keep the
 * order in which products were first seen, i.e. the most recently sold first.
 */
export function rankBestSellers(orders: RecentOrder[]): string[] {
  const units = new Map<string, number>();
  for (const order of orders) {
    if (order.cancelledAt) continue;
    for (const line of order.lineItems.nodes) {
      if (!line.product || line.currentQuantity <= 0) continue;
      units.set(
        line.product.id,
        (units.get(line.product.id) ?? 0) + line.currentQuantity,
      );
    }
  }
  return [...units.entries()]
    .map(([id, n], i) => ({ id, n, i }))
    .sort((a, b) => b.n - a.n || a.i - b.i)
    .map((x) => x.id);
}
