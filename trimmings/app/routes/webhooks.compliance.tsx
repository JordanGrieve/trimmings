import type { ActionFunctionArgs } from "react-router";
import { authenticate } from "../shopify.server";
import { withShop, withShopDomain } from "../db.server";
import { reportError } from "../lib/monitoring.server";
import {
  ordersRequested,
  ordersToRedact,
  shopRedactAction,
} from "../lib/compliance";
import { deleteShopData } from "../models/shop-data.server";

// Mandatory privacy topics. authenticate.webhook returns 401 on a bad HMAC.
// We store no customer (no names, emails, addresses or customer IDs), but we do keep
// card sales by order ID, so:
// - customers/data_request: if we hold card sales for the named orders, a person must
//   send them to the store owner within 30 days. The request is reported to Sentry and
//   stays open (completed_at empty) until then.
// - customers/redact: deletes the card sales and webhook records of the named orders.
// - shop/redact (48 h after uninstall): deletes everything we hold for the shop, unless
//   it has been reinstalled since.
export const action = async ({ request }: ActionFunctionArgs) => {
  const { shop, topic, webhookId, payload } =
    await authenticate.webhook(request);

  const found = await withShopDomain(shop, async (tx, id) => {
    await tx.gdprRequest.upsert({
      where: { webhookId },
      create: { webhookId, shopId: id, topic },
      update: {},
    });
    const row = await tx.shop.findUnique({
      where: { shopId: id },
      select: { status: true },
    });
    return { shopId: id, status: row?.status ?? "uninstalled" };
  });
  if (found === null) return new Response(); // nothing stored for this shop
  const { shopId } = found;
  let completed = true;

  if (topic === "CUSTOMERS_DATA_REQUEST") {
    const orderIds = ordersRequested(payload);
    const held = orderIds.length
      ? await withShop(shopId, (tx) =>
          tx.upsellOrder.count({
            where: { shopId, orderId: { in: orderIds } },
          }),
        )
      : 0;
    if (held > 0) {
      completed = false;
      reportError(
        new Error(
          `customers/data_request: send the store owner the card sales of ${held} order(s) within 30 days (webhook ${webhookId})`,
        ),
        "compliance webhook: data request to answer",
        { shop },
      );
    }
  }

  if (topic === "CUSTOMERS_REDACT") {
    const orderIds = ordersToRedact(payload);
    if (orderIds.length) {
      // Billing records (usage_charges) keep their order IDs: they are the record of
      // what we charged. shop/redact deletes them with the shop.
      await withShop(shopId, async (tx) => {
        await tx.upsellOrder.deleteMany({
          where: { shopId, orderId: { in: orderIds } },
        });
        await tx.webhookInbox.deleteMany({
          where: { shopId, resourceId: { in: orderIds } },
        });
      });
    }
  }

  if (topic === "SHOP_REDACT") {
    if (shopRedactAction(found.status) === "delete") {
      await deleteShopData(shopId, shop);
    } else {
      completed = false;
      reportError(
        new Error(
          `shop/redact for a shop that is ${found.status}: nothing deleted (webhook ${webhookId})`,
        ),
        "compliance webhook: shop redact refused",
        { shop },
      );
    }
  }

  if (!completed) return new Response();

  // The request itself is handled above; this only records when (gdpr_requests rows
  // outlive the shop). If the stamp fails, report it and still answer 200: after
  // shop/redact a retry would find no shop, so failing wouldn't fix the stamp.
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
