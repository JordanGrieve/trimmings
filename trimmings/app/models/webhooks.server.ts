import { Prisma } from "@prisma/client";
import { withShop, withShopDomain } from "../db.server";
import type { Admin } from "./shop.server";
import { syncOrder } from "./orders.server";

/**
 * Record a webhook delivery once. Returns the shop id if this is the first time we've
 * seen `webhookId`, or null for duplicates and unknown shops.
 */
export async function recordDelivery(
  shopDomain: string,
  webhookId: string,
  topic: string,
  resourceId: bigint | null,
): Promise<bigint | null> {
  try {
    return await withShopDomain(shopDomain, async (tx, shopId) => {
      await tx.webhookInbox.create({ data: { webhookId, shopId, topic, resourceId } });
      return shopId;
    });
  } catch (e) {
    if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002") return null; // duplicate
    throw e;
  }
}

/**
 * Process after we've already answered Shopify (it needs a reply within 5 s).
 * TODO(reliability): move to a durable Postgres queue (pg-boss) plus a nightly
 * reconcile job, so work isn't lost if the process restarts mid-job.
 */
export function processInBackground(
  admin: Admin | undefined,
  shopId: bigint,
  webhookId: string,
  orderGid: string,
) {
  if (!admin) return;
  void (async () => {
    try {
      await withShop(shopId, async (tx) => {
        await syncOrder(admin, tx, shopId, orderGid);
        await tx.webhookInbox.update({
          where: { webhookId },
          data: { processedAt: new Date(), attempts: { increment: 1 } },
        });
      }, );
    } catch (err) {
      console.error(`[trimmings] order sync failed`, { webhookId, err });
      await withShop(shopId, (tx) =>
        tx.webhookInbox.update({
          where: { webhookId },
          data: { attempts: { increment: 1 }, lastError: String(err).slice(0, 500) },
        }),
      ).catch(() => {});
    }
  })();
}
