import type { ActionFunctionArgs } from "react-router";
import { authenticate } from "../shopify.server";
import db, { withShop, withShopDomain } from "../db.server";
import { reportError } from "../lib/monitoring.server";

// Mandatory GDPR topics. authenticate.webhook returns 401 on a bad HMAC.
// We store no customer data (no names, emails, addresses or customer IDs), so
// customers/data_request and customers/redact have nothing to return or delete.
// shop/redact (48 h after uninstall) deletes everything we hold for the shop.
export const action = async ({ request }: ActionFunctionArgs) => {
  const { shop, topic, webhookId } = await authenticate.webhook(request);

  const shopId = await withShopDomain(shop, async (tx, id) => {
    await tx.gdprRequest.upsert({
      where: { webhookId },
      create: { webhookId, shopId: id, topic },
      update: {},
    });
    return id;
  });
  if (shopId === null) return new Response(); // nothing stored for this shop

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
