import type { ActionFunctionArgs } from "react-router";
import { authenticate } from "../shopify.server";
import { withShopDomain } from "../db.server";
import { acceptOrderWebhook } from "../models/webhooks.server";

// refunds/create is unfiltered (low volume). Ignore refunds on orders we never counted.
export const action = async ({ request }: ActionFunctionArgs) => {
  const { shop, topic, payload, webhookId } =
    await authenticate.webhook(request);

  const orderId = (payload as { order_id?: number }).order_id;
  if (!orderId) return new Response();

  const known = await withShopDomain(shop, (tx, shopId) =>
    tx.upsellOrder.findUnique({
      where: { shopId_orderId: { shopId, orderId: BigInt(orderId) } },
      select: { orderId: true },
    }),
  );
  if (!known) return new Response();

  await acceptOrderWebhook({
    shop,
    webhookId,
    topic,
    orderId: BigInt(orderId),
    orderGid: `gid://shopify/Order/${orderId}`,
  });
  return new Response();
};
