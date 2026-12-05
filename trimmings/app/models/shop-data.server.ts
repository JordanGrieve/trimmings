import db, { withShop } from "../db.server";

/**
 * Deletes everything we hold for a shop: its sessions (tokens), then the shop row,
 * which cascades to card sales, settings history and billing records, and its webhook
 * inbox. gdpr_requests rows stay: they are the record that a request was handled
 * (the privacy page says so). Used by shop/redact and by the retention sweep.
 */
export async function deleteShopData(shopId: bigint, domain: string) {
  await db.session.deleteMany({ where: { shop: domain } });
  await withShop(shopId, async (tx) => {
    await tx.webhookInbox.deleteMany({ where: { shopId } });
    await tx.shop.delete({ where: { shopId } });
  });
}

/** Webhook dedupe rows older than `before`: Shopify only retries for 48 hours. */
export async function pruneWebhookInbox(shopId: bigint, before: Date) {
  await withShop(shopId, (tx) =>
    tx.webhookInbox.deleteMany({
      where: { shopId, receivedAt: { lt: before } },
    }),
  );
}
