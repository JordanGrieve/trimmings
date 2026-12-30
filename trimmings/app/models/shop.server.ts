import { randomBytes } from "node:crypto";
import type { authenticate } from "../shopify.server";
import { withShop } from "../db.server";
import {
  defaultConfig,
  usesBestSellers,
  type UpsellConfig,
} from "../lib/upsell-config";
import {
  BEST_SELLER_DAYS,
  rankBestSellers,
  type RecentOrder,
} from "../lib/best-sellers";
import { handleBestEffortError } from "../lib/monitoring.server";

export type Admin = Awaited<ReturnType<typeof authenticate.admin>>["admin"];

const NS = "trimmings";

/** An error whose message is safe to show the merchant. */
export class UserFacingError extends Error {}

/**
 * The config metafield changed between our read and our write (Shopify's
 * compare-and-set said STALE_OBJECT), so nothing was written.
 */
export class StaleConfigError extends UserFacingError {
  constructor() {
    super(
      "These settings were changed somewhere else just now, so yours weren't saved. Save again to choose which to keep.",
    );
  }
}

export function gidToId(gid: string): bigint {
  return BigInt(gid.split("/").pop()!);
}

async function gql<T>(
  admin: Admin,
  query: string,
  variables?: Record<string, unknown>,
) {
  const res = await admin.graphql(query, variables ? { variables } : undefined);
  const json = (await res.json()) as { data?: T; errors?: unknown };
  if (!json.data)
    throw new Error(`GraphQL error: ${JSON.stringify(json.errors)}`);
  return json.data;
}

export interface ShopContext {
  shopId: bigint;
  /** The myshopify domain, for error reports. */
  shop: string;
  installationId: string;
  currency: string;
  timeZone: string;
  config: UpsellConfig;
  /**
   * The config metafield's compareDigest as read, or null if there isn't one yet.
   * saveConfig sends it back so Shopify refuses the write if anyone changed the
   * config in between (see shopify.dev metafieldsSet: compare-and-set).
   */
  configDigest: string | null;
  isNew: boolean;
}

/**
 * Called on every admin load. Upserts our `shops` row (the only data we keep about
 * the shop) and returns the saved config from the app-owned metafield.
 */
export async function ensureShop(admin: Admin): Promise<ShopContext> {
  const data = await gql<{
    shop: {
      id: string;
      myshopifyDomain: string;
      currencyCode: string;
      taxesIncluded: boolean;
      ianaTimezone: string;
    };
    currentAppInstallation: {
      id: string;
      config: { jsonValue: UpsellConfig; compareDigest: string } | null;
    };
  }>(
    admin,
    `#graphql
    query TrimmingsShop {
      shop { id myshopifyDomain currencyCode taxesIncluded ianaTimezone }
      currentAppInstallation {
        id
        config: metafield(namespace: "${NS}", key: "config") { jsonValue compareDigest }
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
    shop: data.shop.myshopifyDomain,
    installationId: data.currentAppInstallation.id,
    currency: data.shop.currencyCode,
    timeZone: data.shop.ianaTimezone || "UTC",
    config: existing ?? defaultConfig(row.offerId),
    configDigest: data.currentAppInstallation.config?.compareDigest ?? null,
    isNew: !existing,
  };
}

interface StockNode {
  id: string;
  status: string;
  totalInventory: number | null;
  tracksInventory: boolean;
  requiresSellingPlan: boolean;
}
const STOCK_FIELDS =
  "id status totalInventory tracksInventory requiresSellingPlan";
const sellable = (p: StockNode | null): p is StockNode =>
  !!p?.id &&
  p.status === "ACTIVE" &&
  !p.requiresSellingPlan && // the card can't add it without a plan
  (!p.tracksInventory || (p.totalInventory ?? 0) > 0);

export interface ResolvedSource {
  ids: string[];
  /** "newest" when best sellers had too little to go on and newest products filled in. */
  fallback: "newest" | null;
}

/** Top products for the upsell, best sellers first, active and in stock. */
export async function resolveUpsellProducts(
  admin: Admin,
  shop: string,
  config: UpsellConfig,
): Promise<string[]> {
  return (await resolveUpsellSource(admin, shop, config)).ids;
}

export async function resolveUpsellSource(
  admin: Admin,
  shop: string,
  config: UpsellConfig,
): Promise<ResolvedSource> {
  if (config.source.mode === "products")
    return { ids: config.source.productIds, fallback: null };
  // "matched" keeps best sellers as the list shown when Shopify has no match.
  if (usesBestSellers(config.source.mode)) return bestSellers(admin, shop);
  if (!config.source.collectionId) return { ids: [], fallback: null };
  const data = await gql<{
    collection: { products: { nodes: StockNode[] } } | null;
  }>(
    admin,
    `#graphql
    query TrimmingsCollectionProducts($id: ID!) {
      collection(id: $id) {
        products(first: 25, sortKey: BEST_SELLING) { nodes { ${STOCK_FIELDS} } }
      }
    }`,
    { id: config.source.collectionId },
  );
  return {
    ids: (data.collection?.products.nodes ?? [])
      .filter(sellable)
      .map((p) => p.id),
    fallback: null,
  };
}

const MIN_BEST_SELLERS = 3;

/**
 * Whole-store best sellers: units sold over the shop's recent orders (up to 200 in
 * the last 60 days), active and in stock. Until there are enough sales (a new
 * store, or before order access is granted), the newest products fill the list.
 */
async function bestSellers(
  admin: Admin,
  shop: string,
): Promise<ResolvedSource> {
  const since = new Date(
    Date.now() - BEST_SELLER_DAYS * 24 * 3600 * 1000,
  ).toISOString();
  const orders: RecentOrder[] = [];
  let after: string | null = null;
  for (let page = 0; page < 5; page++) {
    let res: Response;
    try {
      res = await admin.graphql(
        `#graphql
        query TrimmingsRecentOrders($q: String!, $after: String) {
          orders(first: 40, after: $after, sortKey: CREATED_AT, reverse: true, query: $q) {
            pageInfo { hasNextPage endCursor }
            nodes { cancelledAt lineItems(first: 10) { nodes { currentQuantity product { id } } } }
          }
        }`,
        { variables: { q: `created_at:>='${since}'`, after } },
      );
    } catch (e) {
      // Rank what we have. No order access yet (before protected customer data is
      // approved) is expected; anything else is reported. Auth responses propagate.
      handleBestEffortError(e, "best sellers: recent orders", shop, {
        ordersAccessExpected: true,
      });
      break;
    }
    const json = (await res.json()) as {
      data?: {
        orders: {
          pageInfo: { hasNextPage: boolean; endCursor: string | null };
          nodes: RecentOrder[];
        };
      } | null;
    };
    // No order access yet (protected customer data) or an API error: rank what we have.
    if (!json.data?.orders) break;
    orders.push(...json.data.orders.nodes);
    if (!json.data.orders.pageInfo.hasNextPage) break;
    after = json.data.orders.pageInfo.endCursor;
  }

  let ids: string[] = [];
  const ranked = rankBestSellers(orders).slice(0, 40);
  if (ranked.length) {
    const data = await gql<{ nodes: (StockNode | null)[] }>(
      admin,
      `#graphql
      query TrimmingsBestSellerStock($ids: [ID!]!) {
        nodes(ids: $ids) { ... on Product { ${STOCK_FIELDS} } }
      }`,
      { ids: ranked },
    );
    ids = data.nodes
      .filter(sellable)
      .map((p) => p.id)
      .slice(0, 25);
  }
  if (ids.length >= MIN_BEST_SELLERS) return { ids, fallback: null };

  const newest = await gql<{ products: { nodes: StockNode[] } }>(
    admin,
    `#graphql
    query TrimmingsNewestProducts {
      products(first: 25, sortKey: CREATED_AT, reverse: true, query: "status:active") {
        nodes { ${STOCK_FIELDS} }
      }
    }`,
  );
  const extra = newest.products.nodes
    .filter(sellable)
    .map((p) => p.id)
    .filter((id) => !ids.includes(id));
  return { ids: [...ids, ...extra].slice(0, 25), fallback: "newest" };
}

/**
 * Save settings: write both app-owned metafields that the theme extension reads,
 * then record an audit row. The storefront never calls our server.
 *
 * The config write is compare-and-set against `ctx.configDigest`: if the config
 * changed since ensureShop read it (another tab, another staff member, Home's
 * pause/resume, the Free plan limit), Shopify writes neither metafield and this
 * throws StaleConfigError. The metafield is the source of truth; `config_version`
 * is only an audit counter, bumped after the write.
 */
export async function saveConfig(
  admin: Admin,
  ctx: ShopContext,
  config: UpsellConfig,
  staffUserId: bigint | null,
): Promise<void> {
  const productIds = await resolveUpsellProducts(admin, ctx.shop, config);
  if (productIds.length === 0) {
    throw new UserFacingError(
      "None of those products are active and in stock. Pick another collection or products.",
    );
  }
  const finalConfig: UpsellConfig = { ...config, offerId: ctx.config.offerId };

  const data = await gql<{
    metafieldsSet: {
      userErrors: { field: string[]; message: string; code: string | null }[];
    };
  }>(
    admin,
    `#graphql
    mutation TrimmingsSaveConfig($metafields: [MetafieldsSetInput!]!) {
      metafieldsSet(metafields: $metafields) { userErrors { field message code } }
    }`,
    {
      metafields: [
        {
          ownerId: ctx.installationId,
          namespace: NS,
          key: "config",
          type: "json",
          value: JSON.stringify(finalConfig),
          // null = "only if it doesn't exist yet" (two first-time saves at once).
          compareDigest: ctx.configDigest,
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
  if (errs.some((e) => e.code === "STALE_OBJECT")) throw new StaleConfigError();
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
export async function refreshProductList(
  admin: Admin,
  shop: string,
): Promise<"updated" | "skipped"> {
  const data = await gql<{
    currentAppInstallation: {
      id: string;
      config: { jsonValue: UpsellConfig } | null;
    };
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

  const productIds = await resolveUpsellProducts(admin, shop, config);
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
    throw new Error(
      res.metafieldsSet.userErrors.map((e) => e.message).join("; "),
    );
  }
  return "updated";
}

/**
 * Switch the storefront upsell on or off without touching other settings.
 *
 * Compare-and-set, like saveConfig: this rewrites the whole config JSON, so
 * without it a merchant's save landing between our read and our write would be
 * overwritten with the old settings. On a clash, read again and retry once.
 */
export async function setEnabled(
  admin: Admin,
  enabled: boolean,
): Promise<void> {
  for (let attempt = 1; ; attempt++) {
    const data = await gql<{
      currentAppInstallation: {
        id: string;
        config: { jsonValue: UpsellConfig; compareDigest: string } | null;
      };
    }>(
      admin,
      `#graphql
      query TrimmingsEnabled {
        currentAppInstallation {
          id
          config: metafield(namespace: "${NS}", key: "config") { jsonValue compareDigest }
        }
      }`,
    );
    const current = data.currentAppInstallation.config;
    if (!current || current.jsonValue.enabled === enabled) return;
    const res = await gql<{
      metafieldsSet: { userErrors: { message: string; code: string | null }[] };
    }>(
      admin,
      `#graphql
      mutation TrimmingsSetEnabled($metafields: [MetafieldsSetInput!]!) {
        metafieldsSet(metafields: $metafields) { userErrors { message code } }
      }`,
      {
        metafields: [
          {
            ownerId: data.currentAppInstallation.id,
            namespace: NS,
            key: "config",
            type: "json",
            value: JSON.stringify({ ...current.jsonValue, enabled }),
            compareDigest: current.compareDigest,
          },
        ],
      },
    );
    const errs = res.metafieldsSet.userErrors;
    if (errs.some((e) => e.code === "STALE_OBJECT") && attempt < 2) continue;
    if (errs.length) throw new Error(errs.map((e) => e.message).join("; "));
    return;
  }
}
