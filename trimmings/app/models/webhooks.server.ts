import { Prisma } from "../generated/prisma/client.ts";
import { withShop, withShopDomain } from "../db.server";
import { enqueueOrder } from "../jobs/queue.server";
import { reportError } from "../lib/monitoring.server";

/**
 * Record a webhook delivery once and queue the work. Returns quickly so we answer
 * Shopify well inside its 5-second limit.
 *
 * Duplicates (same X-Shopify-Webhook-Id) and unknown shops are ignored. If queueing
 * fails we remove the inbox row and throw, so Shopify gets a 500 and retries.
 */
export async function acceptOrderWebhook(opts: {
  shop: string;
  webhookId: string;
  topic: string;
  orderId: bigint;
  orderGid: string;
}): Promise<void> {
  let shopId: bigint | null;
  try {
    shopId = await withShopDomain(opts.shop, async (tx, id) => {
      await tx.webhookInbox.create({
        data: {
          webhookId: opts.webhookId,
          shopId: id,
          topic: opts.topic,
          resourceId: opts.orderId,
        },
      });
      return id;
    });
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002")
      return; // duplicate
    throw e;
  }
  if (shopId === null) return;

  try {
    await enqueueOrder({
      shop: opts.shop,
      shopId: shopId.toString(),
      orderGid: opts.orderGid,
      webhookId: opts.webhookId,
    });
  } catch (e) {
    // If the row can't be removed either, Shopify's retry looks like a duplicate and
    // is dropped: report it, and the nightly reconcile still picks the order up.
    await withShop(shopId, (tx) =>
      tx.webhookInbox.delete({ where: { webhookId: opts.webhookId } }),
    ).catch((err) =>
      reportError(err, "webhook inbox rollback", { shop: opts.shop }),
    );
    throw e;
  }
}
