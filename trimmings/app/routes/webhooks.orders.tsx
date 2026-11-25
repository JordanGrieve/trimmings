import type { ActionFunctionArgs } from "react-router";
import { authenticate } from "../shopify.server";
import { processInBackground, recordDelivery } from "../models/webhooks.server";

// orders/create, orders/paid, orders/cancelled — filtered in shopify.app.toml to
// orders containing a `_upsell` line. HMAC is verified by authenticate.webhook.
export const action = async ({ request }: ActionFunctionArgs) => {
  const { shop, topic, payload, admin, webhookId } = await authenticate.webhook(request);

  const orderGid = (payload as { admin_graphql_api_id?: string }).admin_graphql_api_id;
  const orderId = (payload as { id?: number }).id;
  if (!orderGid || !orderId) return new Response();

  const shopId = await recordDelivery(shop, webhookId, topic, BigInt(orderId));
  if (shopId !== null) processInBackground(admin, shopId, webhookId, orderGid);

  return new Response();
};
