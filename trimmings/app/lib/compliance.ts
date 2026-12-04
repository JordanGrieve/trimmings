// Shopify's customers/redact payload names the orders whose data must go
// (`orders_to_redact`, order IDs as numbers). We hold no customer, but we do keep card
// sales by order ID, so those rows are deleted. The payload is untrusted input: keep
// only whole, positive IDs.
// https://shopify.dev/docs/apps/build/compliance/privacy-law-compliance

export function ordersToRedact(payload: unknown): bigint[] {
  const ids = (payload as { orders_to_redact?: unknown } | null)
    ?.orders_to_redact;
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
