import type { ActionFunctionArgs } from "react-router";
import { authenticate } from "../shopify.server";
import { withShopDomain } from "../db.server";
import { processInBackground, recordDelivery } from "../models/webhooks.server";

// refunds/create is unfiltered (low volume). Ignore refunds on orders we never counted.
export const action = async ({ request }: ActionFunctionArgs) => {
  const { shop, topic, payload, admin, webhookId } = await authenticate.webhook(request);

  const orderId = (payload as { order_id?: number }).order_id;
  if (!orderId) return new Response();

  const known = await withShopDomain(shop, (tx, shopId) =>
    tx.upsellOrder.findUnique({
      where: { shopId_orderId: { shopId, orderId: BigInt(orderId) } },
      select: { orderId: true },
    }),
  );
  if (!known) return new Response();

  const shopId = await recordDelivery(shop, webhookId, topic, BigInt(orderId));
  if (shopId !== null) {
    processInBackground(admin, shopId, webhookId, `gid://shopify/Order/${orderId}`);
  }
  return new Response();
};
