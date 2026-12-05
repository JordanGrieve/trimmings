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

/** Whether the app can still reach the store: "unknown" when Shopify didn't say. */
export type Installed = boolean | "unknown";

/**
 * What shop/redact (sent 48 hours after an uninstall) does with a shop:
 * - delete: our record says uninstalled, or Shopify refuses our token, so the app is
 *   gone even if our app/uninstalled webhook never arrived;
 * - keep: Shopify still accepts our token, so the store reinstalled (a person checks);
 * - retry: we couldn't tell (Shopify or the network failed), so answer 500 and let
 *   Shopify send it again.
 * This doesn't stop a forged request from someone holding the app secret: they could
 * forge app/uninstalled first.
 */
export function shopRedactAction(
  status: string,
  installed: Installed,
): "delete" | "keep" | "retry" {
  if (status === "uninstalled" || installed === false) return "delete";
  return installed === true ? "keep" : "retry";
}

/**
 * Reads the result of one Admin API call made to see whether the app is still
 * installed: "ok", "no-session" (we hold no token), or the HTTP status Shopify
 * answered. Only a missing session or a 401 means uninstalled. Everything else,
 * including a failed token refresh (the library reports that as a 500 and hides the
 * reason), is "unknown": a transient failure must never delete a live shop.
 */
export function installedFrom(
  outcome: "ok" | "no-session" | "error" | number,
): Installed {
  if (outcome === "ok") return true;
  if (outcome === "no-session" || outcome === 401) return false;
  return "unknown";
}

/** Webhook inbox rows are kept this long (Shopify retries deliveries for 48 hours). */
export const INBOX_RETENTION_DAYS = 30;
/**
 * A shop whose shop/redact never came is deleted after this many days, so the daily
 * sweep (which can run up to a day late, and retries a failed day the next day) still
 * finishes within Shopify's 30 days of uninstall.
 */
export const SHOP_RETENTION_DAYS = 28;
