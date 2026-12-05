// Shopify's privacy webhooks name orders by ID (numbers): `orders_to_redact` in
// customers/redact, `orders_requested` in customers/data_request. We hold no customer,
// but we do keep card sales by order ID, so those are the rows each request is about.
// The payload is untrusted input: keep only whole, positive IDs.
// https://shopify.dev/docs/apps/build/compliance/privacy-law-compliance

function orderIds(payload: unknown, key: string): bigint[] {
  const ids = (payload as Record<string, unknown> | null)?.[key];
  if (!Array.isArray(ids)) return [];
  const out: bigint[] = [];
  for (const id of ids) {
    const text = typeof id === "number" ? String(id) : id;
    if (typeof text === "string" && /^[1-9]\d{0,19}$/.test(text)) {
      out.push(BigInt(text));
    }
  }
  return out;
}

export const ordersToRedact = (payload: unknown) =>
  orderIds(payload, "orders_to_redact");

export const ordersRequested = (payload: unknown) =>
  orderIds(payload, "orders_requested");

/**
 * shop/redact comes 48 hours after an uninstall. Delete only a shop that is still
 * uninstalled: one that was reinstalled since (or a forged request, if the app secret
 * ever leaked) keeps its data, and the request is reported for a person to check.
 */
export function shopRedactAction(status: string): "delete" | "keep" {
  return status === "uninstalled" ? "delete" : "keep";
}

/** How long we keep webhook dedupe rows, and data of shops whose shop/redact never came. */
export const RETENTION_DAYS = 30;
