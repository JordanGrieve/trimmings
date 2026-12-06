import type { ActionFunctionArgs } from "react-router";
import { authenticate } from "../shopify.server";
import { withShop, withShopDomain } from "../db.server";
import { reportError } from "../lib/monitoring.server";
import {
  ordersRequested,
  ordersToRedact,
  shopRedactAction,
} from "../lib/compliance";
import { deleteShopData, stillInstalled } from "../models/shop-data.server";

// Mandatory privacy topics. authenticate.webhook returns 401 on a bad HMAC.
// We store no customer (no names, emails, addresses or customer IDs), but we do keep
// card sales by order ID, so:
// - customers/data_request: if we hold card sales for the named orders, their IDs are
//   saved on the request (gdpr_requests.order_ids), it is reported to Sentry (one issue
//   per request) and stays open until a person sends them to the store owner, within
//   30 days (ENGINEERING.md §8, "Answering a data request").
// - customers/redact: deletes the card sales and webhook records of the named orders.
// - shop/redact (48 h after uninstall): deletes everything we hold for the shop, unless
//   Shopify still accepts our token (the store reinstalled).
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
  let open = false;

  if (topic === "CUSTOMERS_DATA_REQUEST") {
    const requested = ordersRequested(payload);
    const held = requested.length
      ? await withShop(shopId, async (tx) => {
          const rows = await tx.upsellOrder.findMany({
            where: { shopId, orderId: { in: requested } },
            select: { orderId: true },
          });
          const ids = rows.map((r) => r.orderId);
          if (!ids.length) return ids;
          // Only while the request is open: a repeat delivery after a person closed
          // it must not reopen it.
          const { count } = await tx.gdprRequest.updateMany({
            where: { webhookId, completedAt: null },
            data: { orderIds: ids },
          });
          return count ? ids : null;
        })
      : [];
    if (held === null) return new Response(); // already answered and closed
    if (held.length) {
      open = true;
      reportError(
        new Error(
          `customers/data_request: send the store owner the card sales of ${held.length} order(s) within 30 days (gdpr_requests ${webhookId})`,
        ),
        "compliance webhook: data request to answer",
        { shop, fingerprint: ["data-request", webhookId] },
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
        // An open data request can no longer be answered for these orders: take
        // them off it, and close it if none are left.
        const openRequests = await tx.gdprRequest.findMany({
          where: {
            shopId,
            completedAt: null,
            orderIds: { hasSome: orderIds },
          },
          select: { webhookId: true, orderIds: true },
        });
        for (const r of openRequests) {
          const left = r.orderIds.filter((id) => !orderIds.includes(id));
          await tx.gdprRequest.update({
            where: { webhookId: r.webhookId },
            data: {
              orderIds: left,
              ...(left.length ? {} : { completedAt: new Date() }),
            },
          });
        }
      });
    }
  }

  if (topic === "SHOP_REDACT") {
    const uninstalled = found.status === "uninstalled";
    // Our record can be wrong if app/uninstalled never arrived, so ask Shopify.
    const installed = uninstalled ? false : await stillInstalled(shop);
    const decision = shopRedactAction(found.status, installed);
    if (decision === "retry") {
      // We couldn't tell (Shopify or the network failed, or our token expired and
      // couldn't be refreshed): Shopify sends it again. Reported, because if every
      // retry ends here a person must settle it (ENGINEERING.md §8).
      reportError(
        new Error(
          `shop/redact: couldn't tell whether the app is still installed; nothing deleted yet (gdpr_requests ${webhookId})`,
        ),
        "compliance webhook: shop redact undecided",
        { shop, fingerprint: ["shop-redact-undecided", webhookId] },
      );
      return new Response(null, { status: 500 });
    }
    const deleted =
      decision === "delete" &&
      (await deleteShopData(shopId, shop, { evenIfActive: !uninstalled }));
    if (!deleted) {
      open = true;
      reportError(
        new Error(
          `shop/redact for a store that has the app installed again: nothing deleted (gdpr_requests ${webhookId})`,
        ),
        "compliance webhook: shop redact refused",
        { shop, fingerprint: ["shop-redact-refused", webhookId] },
      );
    }
  }

  if (open) return new Response();

  // The request itself is handled above; this only records when (gdpr_requests rows
  // outlive the shop). If the stamp fails, report it and still answer 200: after
  // shop/redact a retry would find no shop, so failing wouldn't fix the stamp.
  await withShop(shopId, (tx) =>
    tx.gdprRequest.update({
      where: { webhookId },
      data: { completedAt: new Date(), orderIds: [] },
    }),
  ).catch((err) =>
    reportError(err, "compliance webhook: mark completed", { shop }),
  );

  return new Response();
};
