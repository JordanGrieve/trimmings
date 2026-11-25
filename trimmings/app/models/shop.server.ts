import { randomBytes } from "node:crypto";
import type { authenticate } from "../shopify.server";
import { withShop } from "../db.server";
import {
  defaultConfig,
  type UpsellConfig,
} from "../lib/upsell-config";

export type Admin = Awaited<ReturnType<typeof authenticate.admin>>["admin"];

const NS = "trimmings";

/** An error whose message is safe to show the merchant. */
export class UserFacingError extends Error {}

export function gidToId(gid: string): bigint {
  return BigInt(gid.split("/").pop()!);
}

async function gql<T>(admin: Admin, query: string, variables?: Record<string, unknown>) {
  const res = await admin.graphql(query, variables ? { variables } : undefined);
  const json = (await res.json()) as { data?: T; errors?: unknown };
  if (!json.data) throw new Error(`GraphQL error: ${JSON.stringify(json.errors)}`);
  return json.data;
}

export interface ShopContext {
  shopId: bigint;
  installationId: string;
  currency: string;
  config: UpsellConfig;
  isNew: boolean;
}

/**
 * Called on every admin load. Upserts our `shops` row (the only data we keep about
 * the shop) and returns the saved config from the app-owned metafield.
 */
export async function ensureShop(admin: Admin): Promise<ShopContext> {
  const data = await gql<{
    shop: { id: string; myshopifyDomain: string; currencyCode: string; taxesIncluded: boolean };
    currentAppInstallation: { id: string; config: { jsonValue: UpsellConfig } | null };
  }>(
    admin,
    `#graphql
    query TrimmingsShop {
      shop { id myshopifyDomain currencyCode taxesIncluded }
      currentAppInstallation {
        id
        config: metafield(namespace: "${NS}", key: "config") { jsonValue }
      }
    }`,
  );

  const shopId = gidToId(data.shop.id);
  const existing = data.currentAppInstallation.config?.jsonValue;

  const row = await withShop(shopId, (tx) =>
    tx.shop.upsert({
      where: { shopId },
      create: {
        shopId,
        domain: data.shop.myshopifyDomain,
        currency: data.shop.currencyCode,
        taxesIncluded: data.shop.taxesIncluded,
        offerId: existing?.offerId || randomBytes(5).toString("hex"),
      },
      update: {
        currency: data.shop.currencyCode,
        taxesIncluded: data.shop.taxesIncluded,
        status: "active",
        uninstalledAt: null,
      },
    }),
  );

  return {
    shopId,
    installationId: data.currentAppInstallation.id,
    currency: data.shop.currencyCode,
    config: existing ?? defaultConfig(row.offerId),
    isNew: !existing,
  };
}

/** Top products for the upsell, best sellers first, active and in stock. */
export async function resolveUpsellProducts(
  admin: Admin,
  config: UpsellConfig,
): Promise<string[]> {
  if (config.source.mode === "products") return config.source.productIds;
  if (!config.source.collectionId) return [];
  const data = await gql<{
    collection: { products: { nodes: { id: string; status: string; totalInventory: number | null; tracksInventory: boolean }[] } } | null;
  }>(
    admin,
    `#graphql
    query TrimmingsCollectionProducts($id: ID!) {
      collection(id: $id) {
        products(first: 25, sortKey: BEST_SELLING) {
          nodes { id status totalInventory tracksInventory }
        }
      }
    }`,
    { id: config.source.collectionId },
  );
  return (data.collection?.products.nodes ?? [])
    .filter((p) => p.status === "ACTIVE")
    .filter((p) => !p.tracksInventory || (p.totalInventory ?? 0) > 0)
    .map((p) => p.id);
}

/**
 * Save settings: write both app-owned metafields that the theme extension reads,
 * then record an audit row. The storefront never calls our server.
 */
export async function saveConfig(
  admin: Admin,
  ctx: ShopContext,
  config: UpsellConfig,
  staffUserId: bigint | null,
): Promise<void> {
  const productIds = await resolveUpsellProducts(admin, config);
  if (productIds.length === 0) {
    throw new UserFacingError(
      "None of those products are active and in stock. Pick another collection or products.",
    );
  }
  const finalConfig: UpsellConfig = { ...config, offerId: ctx.config.offerId };

  const data = await gql<{
    metafieldsSet: { userErrors: { field: string[]; message: string }[] };
  }>(
    admin,
    `#graphql
    mutation TrimmingsSaveConfig($metafields: [MetafieldsSetInput!]!) {
      metafieldsSet(metafields: $metafields) { userErrors { field message } }
    }`,
    {
      metafields: [
        {
          ownerId: ctx.installationId,
          namespace: NS,
          key: "config",
          type: "json",
          value: JSON.stringify(finalConfig),
        },
        {
          ownerId: ctx.installationId,
          namespace: NS,
          key: "products",
          type: "list.product_reference",
          value: JSON.stringify(productIds),
        },
      ],
    },
  );
  const errs = data.metafieldsSet.userErrors;
  if (errs.length) throw new Error(errs.map((e) => e.message).join("; "));

  await withShop(ctx.shopId, async (tx) => {
    const shop = await tx.shop.update({
      where: { shopId: ctx.shopId },
      data: { configVersion: { increment: 1 } },
    });
    await tx.configAudit.create({
      data: {
        shopId: ctx.shopId,
        version: shop.configVersion,
        staffUserId,
        config: finalConfig as object,
      },
    });
  });
}

/**
 * Daily job: re-rank the product list (best sellers change, items sell out) without
 * touching the merchant's settings. Skips shops that haven't finished setup.
 */
export async function refreshProductList(admin: Admin): Promise<"updated" | "skipped"> {
  const data = await gql<{
    currentAppInstallation: { id: string; config: { jsonValue: UpsellConfig } | null };
  }>(
    admin,
    `#graphql
    query TrimmingsInstallation {
      currentAppInstallation {
        id
        config: metafield(namespace: "${NS}", key: "config") { jsonValue }
      }
    }`,
  );
  const config = data.currentAppInstallation.config?.jsonValue;
  if (!config) return "skipped";

  const productIds = await resolveUpsellProducts(admin, config);
  if (productIds.length === 0) return "skipped"; // keep the last good list rather than blanking it

  const res = await gql<{
    metafieldsSet: { userErrors: { message: string }[] };
  }>(
    admin,
    `#graphql
    mutation TrimmingsRefreshProducts($metafields: [MetafieldsSetInput!]!) {
      metafieldsSet(metafields: $metafields) { userErrors { message } }
    }`,
    {
      metafields: [
        {
          ownerId: data.currentAppInstallation.id,
          namespace: NS,
          key: "products",
          type: "list.product_reference",
          value: JSON.stringify(productIds),
        },
      ],
    },
  );
  if (res.metafieldsSet.userErrors.length) {
    throw new Error(res.metafieldsSet.userErrors.map((e) => e.message).join("; "));
  }
  return "updated";
}

/** Switch the storefront upsell on or off without touching other settings. */
export async function setEnabled(admin: Admin, enabled: boolean): Promise<void> {
  const data = await gql<{
    currentAppInstallation: { id: string; config: { jsonValue: UpsellConfig } | null };
  }>(
    admin,
    `#graphql
    query TrimmingsEnabled {
      currentAppInstallation {
        id
        config: metafield(namespace: "${NS}", key: "config") { jsonValue }
      }
    }`,
  );
  const config = data.currentAppInstallation.config?.jsonValue;
  if (!config || config.enabled === enabled) return;
  const res = await gql<{ metafieldsSet: { userErrors: { message: string }[] } }>(
    admin,
    `#graphql
    mutation TrimmingsSetEnabled($metafields: [MetafieldsSetInput!]!) {
      metafieldsSet(metafields: $metafields) { userErrors { message } }
    }`,
    {
      metafields: [
        {
          ownerId: data.currentAppInstallation.id,
          namespace: NS,
          key: "config",
          type: "json",
          value: JSON.stringify({ ...config, enabled }),
        },
      ],
    },
  );
  if (res.metafieldsSet.userErrors.length) {
    throw new Error(res.metafieldsSet.userErrors.map((e) => e.message).join("; "));
  }
}
