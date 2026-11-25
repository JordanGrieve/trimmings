import { PgBoss, type Job } from "pg-boss";
import { unauthenticated } from "../shopify.server";
import { activeShops, withShop } from "../db.server";
import { syncOrder, UPSELL_PROPERTY } from "../models/orders.server";
import { refreshProductList } from "../models/shop.server";

/**
 * Durable background jobs in Postgres (pg-boss), so work survives restarts and is
 * retried with backoff. No Redis.
 *
 * pg-boss keeps its tables in its own `pgboss` schema, which needs CREATE rights, so
 * it connects with the owner URL. Its jobs carry only shop ids and order ids. Shop
 * data is always read and written through Prisma as `app_rw` inside withShop().
 */

export const Q = {
  order: "process-order",
  refreshProducts: "refresh-products",
  reconcile: "reconcile-orders",
  refreshAll: "refresh-all",
  reconcileAll: "reconcile-all",
} as const;

interface ShopJob { shop: string; shopId: string }
interface OrderJob extends ShopJob { orderGid: string; webhookId?: string }

declare global {
  // eslint-disable-next-line no-var
  var trimmingsBoss: Promise<PgBoss> | undefined;
}

export function getBoss(): Promise<PgBoss> {
  if (!global.trimmingsBoss) {
    global.trimmingsBoss = start().catch((err) => {
      global.trimmingsBoss = undefined;
      throw err;
    });
  }
  return global.trimmingsBoss;
}

async function start(): Promise<PgBoss> {
  const connectionString = process.env.DIRECT_DATABASE_URL || process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL is not set");

  const boss = new PgBoss({ connectionString, schema: "pgboss" });
  boss.on("error", (err) => console.error("[trimmings] queue error", err));
  await boss.start();

  const retry = { retryLimit: 6, retryDelay: 30, retryBackoff: true };
  await boss.createQueue(Q.order, retry);
  await boss.createQueue(Q.refreshProducts, retry);
  await boss.createQueue(Q.reconcile, retry);
  await boss.createQueue(Q.refreshAll);
  await boss.createQueue(Q.reconcileAll);

  if (process.env.JOBS === "off") return boss; // producer only

  await boss.work<OrderJob>(Q.order, { localConcurrency: 4 }, eachJob(processOrder));
  await boss.work<ShopJob>(Q.refreshProducts, { localConcurrency: 2 }, eachJob(refreshProducts));
  await boss.work<ShopJob>(Q.reconcile, { localConcurrency: 2 }, eachJob(reconcileOrders));
  await boss.work(Q.refreshAll, () => fanOut(Q.refreshProducts));
  await boss.work(Q.reconcileAll, () => fanOut(Q.reconcile));

  // UTC. Jittered per shop by the fan-out so we don't hit Shopify all at once.
  await boss.schedule(Q.refreshAll, "15 3 * * *");
  await boss.schedule(Q.reconcileAll, "45 4 * * *");

  console.log("[trimmings] job queue started");
  return boss;
}

function eachJob<T>(fn: (data: T) => Promise<unknown>) {
  return async (jobs: Job<T>[]) => {
    for (const job of jobs) await fn(job.data);
  };
}

// ── Producers ───────────────────────────────────────────────────────────────

export async function enqueueOrder(data: OrderJob) {
  const boss = await getBoss();
  // One job per order at a time; a later webhook for the same order re-syncs anyway.
  await boss.send(Q.order, data, { singletonKey: `${data.shopId}:${data.orderGid}` });
}

export async function enqueueRefreshProducts(shop: string, shopId: bigint) {
  const boss = await getBoss();
  await boss.send(
    Q.refreshProducts,
    { shop, shopId: shopId.toString() },
    { singletonKey: shopId.toString() },
  );
}

async function fanOut(queue: string) {
  const boss = await getBoss();
  const shops = await activeShops();
  const spreadSeconds = 30 * 60;
  for (const s of shops) {
    await boss.send(
      queue,
      { shop: s.domain, shopId: s.shopId.toString() },
      {
        singletonKey: s.shopId.toString(),
        startAfter: Math.floor(Math.random() * spreadSeconds),
      },
    );
  }
}

// ── Workers ─────────────────────────────────────────────────────────────────

async function processOrder({ shop, shopId, orderGid, webhookId }: OrderJob) {
  const { admin } = await unauthenticated.admin(shop);
  const id = BigInt(shopId);
  await withShop(id, async (tx) => {
    await syncOrder(admin, tx, id, orderGid);
    if (webhookId) {
      await tx.webhookInbox.updateMany({
        where: { webhookId },
        data: { processedAt: new Date(), attempts: { increment: 1 } },
      });
    }
  });
}

async function refreshProducts({ shop }: ShopJob) {
  const { admin } = await unauthenticated.admin(shop);
  await refreshProductList(admin);
}

/**
 * Nightly safety net: webhooks are a speed-up, this is the source of truth.
 * Catches missed deliveries, order edits and late refunds from the last 48 hours.
 */
async function reconcileOrders({ shop, shopId }: ShopJob) {
  const { admin } = await unauthenticated.admin(shop);
  const id = BigInt(shopId);
  const since = new Date(Date.now() - 48 * 3600 * 1000).toISOString();

  let after: string | null = null;
  for (let page = 0; page < 20; page++) {
    const res = await admin.graphql(
      `#graphql
      query TrimmingsReconcile($q: String!, $after: String) {
        orders(first: 100, after: $after, query: $q, sortKey: UPDATED_AT) {
          nodes { id lineItems(first: 50) { nodes { customAttributes { key } } } }
          pageInfo { hasNextPage endCursor }
        }
      }`,
      { variables: { q: `updated_at:>='${since}'`, after } },
    );
    const json = (await res.json()) as {
      data?: {
        orders: {
          nodes: { id: string; lineItems: { nodes: { customAttributes: { key: string }[] }[] } }[];
          pageInfo: { hasNextPage: boolean; endCursor: string | null };
        };
      };
    };
    const orders = json.data?.orders;
    if (!orders) return;

    for (const o of orders.nodes) {
      const isUpsell = o.lineItems.nodes.some((li) =>
        li.customAttributes.some((a) => a.key === UPSELL_PROPERTY),
      );
      if (isUpsell) await withShop(id, (tx) => syncOrder(admin, tx, id, o.id));
    }
    if (!orders.pageInfo.hasNextPage) return;
    after = orders.pageInfo.endCursor;
  }
}
