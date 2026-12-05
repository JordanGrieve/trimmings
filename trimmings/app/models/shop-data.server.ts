import { HttpResponseError } from "@shopify/shopify-api";
import { SessionNotFoundError } from "@shopify/shopify-app-react-router/server";
import { unauthenticated } from "../shopify.server";
import { withShop } from "../db.server";
import { installedFrom, type Installed } from "../lib/compliance";

/**
 * Deletes everything we hold for a shop, in one transaction: the shop row (which
 * cascades to card sales, settings history and billing records), its webhook inbox and
 * its sessions (tokens). gdpr_requests rows stay, as the record that a request was
 * handled (privacy page), but lose the order IDs of any open data request.
 *
 * By default only a shop still marked uninstalled is deleted (and, with
 * `uninstalledBefore`, only one uninstalled before then): a reinstall that lands
 * between our check and this delete wins, and nothing is deleted. `evenIfActive` is
 * for a shop Shopify has just told us no longer has the app. Returns whether it
 * deleted the shop.
 */
export async function deleteShopData(
  shopId: bigint,
  domain: string,
  opts: { uninstalledBefore?: Date; evenIfActive?: boolean } = {},
): Promise<boolean> {
  return withShop(shopId, async (tx) => {
    const { count } = await tx.shop.deleteMany({
      where: {
        shopId,
        ...(opts.evenIfActive ? {} : { status: "uninstalled" }),
        ...(opts.uninstalledBefore
          ? { uninstalledAt: { lt: opts.uninstalledBefore } }
          : {}),
      },
    });
    if (count === 0) return false;
    await tx.webhookInbox.deleteMany({ where: { shopId } });
    await tx.session.deleteMany({ where: { shop: domain } });
    await tx.gdprRequest.updateMany({
      where: { shopId },
      data: { orderIds: [] },
    });
    return true;
  });
}

/** Webhook dedupe rows older than `before`: Shopify only retries for 48 hours. */
export async function pruneWebhookInbox(shopId: bigint, before: Date) {
  await withShop(shopId, (tx) =>
    tx.webhookInbox.deleteMany({
      where: { shopId, receivedAt: { lt: before } },
    }),
  );
}

/**
 * Asks Shopify whether our token for this store still works (rules in
 * installedFrom). Outside a request, admin.graphql throws Shopify's HTTP errors as
 * HttpResponseError, and a failed token refresh as a Response 500 (checked against
 * @shopify/shopify-app-react-router 3.0.2 on 2026-12-05). Never inside a
 * transaction: it is a network call.
 */
export async function stillInstalled(domain: string): Promise<Installed> {
  try {
    const { admin } = await unauthenticated.admin(domain);
    await admin.graphql(`#graphql
      query TrimmingsStillInstalled { shop { id } }`);
    return installedFrom("ok");
  } catch (e) {
    if (e instanceof SessionNotFoundError) return installedFrom("no-session");
    if (e instanceof HttpResponseError) return installedFrom(e.response.code);
    if (e instanceof Response) return installedFrom(e.status);
    return installedFrom("error");
  }
}
