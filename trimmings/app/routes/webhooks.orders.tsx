import type { ActionFunctionArgs } from "react-router";
import { authenticate } from "../shopify.server";
import { acceptOrderWebhook } from "../models/webhooks.server";
import { UPSELL_PROPERTY } from "../lib/order-summary";

interface OrderPayload {
  id?: number;
  admin_graphql_api_id?: string;
  line_items?: { properties?: { name?: string; value?: unknown }[] | null }[];
}

/** True if any line carries our hidden `_upsell` property. */
export function hasUpsellLine(payload: OrderPayload): boolean {
  return (payload.line_items ?? []).some((li) =>
    (li.properties ?? []).some((p) => p?.name === UPSELL_PROPERTY && !!p.value),
  );
}

// orders/create, orders/paid, orders/cancelled. HMAC is verified by
// authenticate.webhook. Orders without a Trimmings line are acknowledged and
// dropped here, before any database work (no server-side filter; see toml).
export const action = async ({ request }: ActionFunctionArgs) => {
  const { shop, topic, payload, webhookId } =
    await authenticate.webhook(request);
  const order = payload as OrderPayload;

  if (!order.id || !order.admin_graphql_api_id || !hasUpsellLine(order)) {
    return new Response();
  }

  await acceptOrderWebhook({
    shop,
    webhookId,
    topic,
    orderId: BigInt(order.id),
    orderGid: order.admin_graphql_api_id,
  });
  return new Response();
};
