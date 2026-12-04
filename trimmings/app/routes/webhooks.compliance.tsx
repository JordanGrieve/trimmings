import type { ActionFunctionArgs } from "react-router";
import { authenticate } from "../shopify.server";
import db, { withShop, withShopDomain } from "../db.server";
import { reportError } from "../lib/monitoring.server";
import { ordersToRedact } from "../lib/compliance";

// Mandatory GDPR topics. authenticate.webhook returns 401 on a bad HMAC.
// We store no customer (no names, emails, addresses or customer IDs), but we do keep
// card sales by order ID: customers/redact deletes those for the orders it names.
// customers/data_request has nothing about the customer to return; the merchant sees
// the card sales of any order on Home. shop/redact (48 h after uninstall) deletes
// everything we hold for the shop.
export const action = async ({ request }: ActionFunctionArgs) => {
  const { shop, topic, webhookId, payload } =
    await authenticate.webhook(request);

  const shopId = await withShopDomain(shop, async (tx, id) => {
    await tx.gdprRequest.upsert({
      where: { webhookId },
      create: { webhookId, shopId: id, topic },
      update: {},
    });
    return id;
  });
  if (shopId === null) return new Response(); // nothing stored for this shop

  if (topic === "CUSTOMERS_REDACT") {
    const orderIds = ordersToRedact(payload);
    if (orderIds.length) {
      // Billing records (usage_ledger) keep their order IDs: they are the record of
      // what we charged. shop/redact deletes them with the shop.
      await withShop(shopId, (tx) =>
        tx.upsellOrder.deleteMany({
          where: { shopId, orderId: { in: orderIds } },
        }),
      );
    }
  }

  if (topic === "SHOP_REDACT") {
    await db.session.deleteMany({ where: { shop } });
    // Cascades to upsell_orders and config_audit.
    await withShop(shopId, async (tx) => {
      await tx.webhookInbox.deleteMany({ where: { shopId } });
      await tx.shop.delete({ where: { shopId } });
    });
  }

  // The request itself is handled above; this only records when. If the stamp fails,
  // report it and still answer 200: after shop/redact a retry would stop at the
  // shopId check (the shop is gone), so failing the webhook wouldn't fix the stamp.
  await withShop(shopId, (tx) =>
    tx.gdprRequest.update({
      where: { webhookId },
      data: { completedAt: new Date() },
    }),
  ).catch((err) =>
    reportError(err, "compliance webhook: mark completed", { shop }),
  );

  return new Response();
};
