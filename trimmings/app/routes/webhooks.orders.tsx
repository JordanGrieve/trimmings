import type { ActionFunctionArgs } from "react-router";
import { authenticate } from "../shopify.server";
import { acceptOrderWebhook } from "../models/webhooks.server";

// orders/create, orders/paid, orders/cancelled — filtered in shopify.app.toml to
// orders containing a `_upsell` line. HMAC is verified by authenticate.webhook.
export const action = async ({ request }: ActionFunctionArgs) => {
  const { shop, topic, payload, webhookId } = await authenticate.webhook(request);

  const { id, admin_graphql_api_id: orderGid } = payload as {
    id?: number;
    admin_graphql_api_id?: string;
  };
  if (!id || !orderGid) return new Response();

  await acceptOrderWebhook({ shop, webhookId, topic, orderId: BigInt(id), orderGid });
  return new Response();
};
