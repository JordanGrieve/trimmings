import { PgBoss, type Job } from "pg-boss";
import { unauthenticated } from "../shopify.server";
import { activeShops, uninstalledShops, withShop } from "../db.server";
import { syncOrder, UPSELL_PROPERTY } from "../models/orders.server";
import { gidToId, refreshProductList } from "../models/shop.server";
import {
  chargeOrderOverage,
  enforceFreeLimit,
  syncSubscription,
} from "../models/billing.server";
import { reportError } from "../lib/monitoring.server";
import { reportable } from "../lib/best-effort";
import { scrubbedError } from "../lib/sentry-scrub";
import { SHOP_RETENTION_DAYS } from "../lib/compliance";
import { runRetention } from "../lib/retention";
import { deleteShopData, pruneWebhookInbox } from "../models/shop-data.server";

/**
 * Durable background jobs in Postgres (pg-boss), so work survives restarts and is
 * retried with backoff. No Redis.
 *
 * pg-boss connects as its own role, trimmings_jobs (JOBS_DATABASE_URL), which can use
 * the `pgboss` schema and nothing else (startupChecks refuses anything more). The owner
 * creates and upgrades that schema before each deploy (scripts/migrate-jobs.mjs), so the
 * app never migrates it. Jobs carry only shop ids and order ids; shop data is always read
 * and written through Prisma as `app_rw` inside withShop().
 */

export const Q = {
  order: "process-order",
  refreshProducts: "refresh-products",
  reconcile: "reconcile-orders",
  refreshAll: "refresh-all",
  reconcileAll: "reconcile-all",
  retention: "retention",
} as const;

// Usage billing's old schedules, removed on start so they stop firing.
const RETIRED_SCHEDULES = ["report-usage-all", "fx-rates"];

interface ShopJob {
  shop: string;
  shopId: string;
}
interface OrderJob extends ShopJob {
  orderGid: string;
  webhookId?: string;
}

declare global {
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
  const connectionString = process.env.JOBS_DATABASE_URL;
  if (!connectionString) throw new Error("JOBS_DATABASE_URL is not set");

  const boss = new PgBoss({
    connectionString,
    schema: "pgboss",
    // trimmings_jobs can't create tables: the schema must already be at this pg-boss
    // version (start() fails with "requires migrations" otherwise; run migrate-jobs).
    migrate: false,
    // REINDEX needs table ownership; migrate-jobs rebuilds bloated indexes on deploy.
    reindex: false,
  });
  boss.on("error", (err) => reportError(err, "job queue"));
  await boss.start();
  // On deploy/restart (SIGTERM), let running jobs finish (e.g. a usage charge mid-
  // flight) instead of being cut off. server.mjs closes the HTTP server on
  // the same signals; once pg-boss stops, the process exits by itself.
  for (const signal of ["SIGTERM", "SIGINT"] as const) {
    process.once(signal, () => {
      console.log(`[trimmings] ${signal}: stopping job queue`);
      boss
        .stop({ graceful: true, timeout: 20_000 })
        .catch((err) => reportError(err, "job queue stop"));
    });
  }

  // Never `partition: true`: a table per queue needs CREATE, which trimmings_jobs lacks.
  // For the same reason never turn on `persistQueueStats` (it creates daily partitions).
  const retry = { retryLimit: 6, retryDelay: 30, retryBackoff: true };
  await boss.createQueue(Q.order, retry);
  await boss.createQueue(Q.refreshProducts, retry);
  await boss.createQueue(Q.reconcile, retry);
  await boss.createQueue(Q.refreshAll);
  await boss.createQueue(Q.reconcileAll);
  await boss.createQueue(Q.retention);

  if (process.env.JOBS === "off") return boss; // producer only

  await boss.work<OrderJob>(
    Q.order,
    { localConcurrency: 4 },
    eachJob(processOrder),
  );
  await boss.work<ShopJob>(
    Q.refreshProducts,
    { localConcurrency: 2 },
    eachJob(refreshProducts),
  );
  await boss.work<ShopJob>(
    Q.reconcile,
    { localConcurrency: 2 },
    eachJob(reconcileOrders),
  );
  await boss.work(Q.refreshAll, () => fanOut(Q.refreshProducts));
  await boss.work(Q.reconcileAll, () => fanOut(Q.reconcile));
  await boss.work(Q.retention, async () => {
    try {
      await retention();
    } catch (err) {
      reportError(err, `job ${Q.retention}`);
      throw jobFailure(err);
    }
  });

  // UTC. Jittered per shop by the fan-out so we don't hit Shopify all at once.
  await boss.schedule(Q.refreshAll, "15 3 * * *");
  // RECONCILE_CRON: dev override (e.g. every 5 min) for when the orders webhooks are
  // off — see shopify.app.dev.toml. Production keeps the nightly run.
  await boss.schedule(
    Q.reconcileAll,
    process.env.RECONCILE_CRON || "45 4 * * *",
  );
  // Daily, before the refresh at 03:15 (privacy policy: "How long we keep it").
  await boss.schedule(Q.retention, "30 2 * * *");
  for (const name of RETIRED_SCHEDULES) {
    await boss.unschedule(name).catch(() => undefined);
  }

  console.log("[trimmings] job queue started");
  return boss;
}

// Every failed attempt is reported (Sentry groups the retries into one issue), then
// rethrown so pg-boss retries with backoff. pg-boss stores what we throw in the job's
// `output` for up to two weeks, and Shopify's errors carry its response body and
// headers, so it gets only the scrubbed message and stack.
function eachJob<T extends ShopJob>(fn: (data: T) => Promise<unknown>) {
  return async (jobs: Job<T>[]) => {
    for (const job of jobs) {
      try {
        await fn(job.data);
      } catch (err) {
        reportError(err, `job ${job.name}`, {
          shop: job.data.shop,
          tags: { queue: job.name },
        });
        throw jobFailure(err);
      }
    }
  };
}

const jobFailure = (err: unknown) => scrubbedError(reportable(err));

/** The daily sweep (app/lib/retention.ts) with the real database behind it. */
function retention() {
  return runRetention({
    allShops: async () => [
      ...(await activeShops()),
      ...(await uninstalledShops(0)),
    ],
    uninstalledShops,
    pruneInbox: pruneWebhookInbox,
    // The cutoff again inside the delete: a shop reinstalled (and uninstalled again)
    // since the list was read is left alone.
    deleteShop: (s) =>
      deleteShopData(s.shopId, s.domain, {
        uninstalledBefore: new Date(
          Date.now() - SHOP_RETENTION_DAYS * 86_400_000,
        ),
      }),
    report: (err, shop) => reportError(err, `job ${Q.retention}`, { shop }),
    log: (message) => console.log(`[trimmings] ${message}`),
    now: () => new Date(),
  });
}

// ── Producers ───────────────────────────────────────────────────────────────

export async function enqueueOrder(data: OrderJob) {
  const boss = await getBoss();
  // One job per order at a time; a later webhook for the same order re-syncs anyway.
  await boss.send(Q.order, data, {
    singletonKey: `${data.shopId}:${data.orderGid}`,
  });
}

export async function enqueueRefreshProducts(shop: string, shopId: bigint) {
  const boss = await getBoss();
  await boss.send(
    Q.refreshProducts,
    { shop, shopId: shopId.toString() },
    { singletonKey: shopId.toString() },
  );
}

async function fanOut(queue: string, spreadSeconds = 30 * 60) {
  const boss = await getBoss();
  const shops = await activeShops();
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
  await syncOrder(admin, id, orderGid);
  if (webhookId) {
    await withShop(id, (tx) =>
      tx.webhookInbox.updateMany({
        where: { webhookId },
        data: { processedAt: new Date(), attempts: { increment: 1 } },
      }),
    );
  }
  // Free plan: past the monthly limit, pay-as-you-go charges the order (once); then
  // the limit is applied (pause the card if pay-as-you-go is off).
  await applyLimit(admin, id, async (timeZone) => {
    await chargeOrderOverage(admin, id, gidToId(orderGid), timeZone);
  });
}

type JobAdmin = Awaited<ReturnType<typeof unauthenticated.admin>>["admin"];

/**
 * Apply the Free plan's limit (pause, or resume next month). `before` runs first with
 * the shop's time zone (e.g. to send an order's pay-as-you-go charge).
 */
async function applyLimit(
  admin: JobAdmin,
  shopId: bigint,
  before?: (timeZone: string) => Promise<void>,
): Promise<void> {
  const res = await admin.graphql(
    `#graphql
    query TrimmingsLimitContext {
      shop { ianaTimezone }
      currentAppInstallation { config: metafield(namespace: "trimmings", key: "config") { jsonValue } }
    }`,
  );
  const { data } = (await res.json()) as {
    data?: {
      shop: { ianaTimezone: string };
      currentAppInstallation: {
        config: { jsonValue: { enabled?: boolean } } | null;
      };
    };
  };
  const config = data?.currentAppInstallation.config?.jsonValue;
  if (!config) return; // setup not finished
  const timeZone = data!.shop.ianaTimezone || "UTC";
  if (before) await before(timeZone);
  await enforceFreeLimit(admin, shopId, timeZone, config.enabled === true);
}

async function refreshProducts({ shop, shopId }: ShopJob) {
  const { admin } = await unauthenticated.admin(shop);
  const id = BigInt(shopId);
  await syncSubscription(admin, id);
  await applyLimit(admin, id);
  await refreshProductList(admin, shop);
}

/**
 * Nightly safety net: webhooks are a speed-up, this is the source of truth.
 * Catches missed deliveries, order edits and late refunds from the last 48 hours.
 */
async function reconcileOrders({ shop, shopId }: ShopJob) {
  const { admin } = await unauthenticated.admin(shop);
  const id = BigInt(shopId);
  const since = new Date(Date.now() - 48 * 3600 * 1000).toISOString();

  const synced: string[] = [];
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
          nodes: {
            id: string;
            lineItems: { nodes: { customAttributes: { key: string }[] }[] };
          }[];
          pageInfo: { hasNextPage: boolean; endCursor: string | null };
        };
      };
    };
    const orders = json.data?.orders;
    if (!orders) {
      // Throw, don't return quietly: e.g. ACCESS_DENIED when protected customer data
      // access is missing means sales go uncounted, and pg-boss should retry/record it.
      const errors = (json as { errors?: unknown }).errors;
      throw new Error(
        `reconcile-orders: no orders data for ${shop}: ${JSON.stringify(errors ?? json).slice(0, 500)}`,
      );
    }

    for (const o of orders.nodes) {
      const isUpsell = o.lineItems.nodes.some((li) =>
        li.customAttributes.some((a) => a.key === UPSELL_PROPERTY),
      );
      if (
        isUpsell &&
        (await syncOrder(admin, id, o.id)).result === "recorded"
      ) {
        synced.push(o.id);
      }
    }
    if (!orders.pageInfo.hasNextPage) break;
    after = orders.pageInfo.endCursor;
  }
  if (!synced.length) return;
  // As processOrder does. Until 2026-12-08 only the webhook path charged, so with the
  // order webhooks off a store on pay-as-you-go was never paused and never billed
  // (security review). Charged after every order is in: an order's place in the month
  // depends on the others. Each charge is keyed by order, so a second look is free.
  // One order that can't be charged (no exchange rate, Shopify not answering) must
  // not stop the others or the limit: finish, then fail the job so it is retried.
  const failures: unknown[] = [];
  await applyLimit(admin, id, async (timeZone) => {
    for (const orderGid of synced) {
      try {
        await chargeOrderOverage(admin, id, gidToId(orderGid), timeZone);
      } catch (e) {
        failures.push(e);
      }
    }
  });
  if (failures.length) throw failures[0];
}
