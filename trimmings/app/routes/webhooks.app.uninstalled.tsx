import type { ActionFunctionArgs } from "react-router";
import { authenticate } from "../shopify.server";
import db, { withShopDomain } from "../db.server";

export const action = async ({ request }: ActionFunctionArgs) => {
  const { shop, session } = await authenticate.webhook(request);

  // Can arrive more than once, and after the session is already gone.
  if (session) {
    await db.session.deleteMany({ where: { shop } });
  }
  // Shopify removes our app embed and metafields itself. We keep sales history
  // until shop/redact (48 h later) in case the merchant reinstalls.
  await withShopDomain(shop, (tx, shopId) =>
    tx.shop.update({
      where: { shopId },
      data: { status: "uninstalled", uninstalledAt: new Date() },
    }),
  );

  return new Response();
};
