import { PrismaPg } from "@prisma/adapter-pg";
import { Prisma, PrismaClient } from "./generated/prisma/client.ts";

/**
 * A Prisma client for one database URL, through node-postgres (Prisma 7 has no
 * built-in engine). node-postgres waits forever for a connection by default; 5 s is
 * what Prisma 6 used, so a database outage fails requests and /healthz instead of
 * hanging them.
 */
export function createPrismaClient(connectionString: string): PrismaClient {
  return new PrismaClient({
    adapter: new PrismaPg({ connectionString, connectionTimeoutMillis: 5_000 }),
  });
}

/**
 * The app's own role, app_rw (startup.server.ts refuses one that bypasses RLS). Unset,
 * node-postgres would quietly fall back to the PG* variables or localhost, where
 * Prisma 6 refused to connect, so fail loudly instead.
 */
function appDatabaseUrl(): string {
  const url = process.env.APP_DATABASE_URL;
  if (!url) throw new Error("APP_DATABASE_URL is not set");
  return url;
}

declare global {
  var prismaGlobal: PrismaClient;
}

if (process.env.NODE_ENV !== "production") {
  if (!global.prismaGlobal) {
    global.prismaGlobal = createPrismaClient(appDatabaseUrl());
  }
}

const prisma = global.prismaGlobal ?? createPrismaClient(appDatabaseUrl());

export default prisma;

export type Tx = Prisma.TransactionClient;

/**
 * Run `fn` in one transaction scoped to a single shop.
 *
 * Sets the transaction-local `app.current_shop`, which every row-level security
 * policy checks. Rows from other shops are invisible, and writes for another shop
 * fail. Never take `shopId` from a URL or request body: only from a verified
 * session token, a verified webhook, or a job we created ourselves.
 */
export async function withShop<T>(
  shopId: bigint,
  fn: (tx: Tx) => Promise<T>,
  opts?: { timeoutMs?: number },
): Promise<T> {
  return prisma.$transaction(
    async (tx) => {
      await tx.$executeRaw`select set_config('app.current_shop', ${shopId.toString()}, true)`;
      return fn(tx);
    },
    // Keep transactions short: do network calls before opening one. The only
    // exception (usage charges, which must hold a lock while calling Shopify)
    // passes a longer timeout explicitly.
    { timeout: opts?.timeoutMs ?? 5_000, maxWait: 5_000 },
  );
}

/** Domain → shop id, via the one SECURITY DEFINER lookup. Null if not installed. */
export async function resolveShopId(domain: string): Promise<bigint | null> {
  const rows = await prisma.$queryRaw<{ id: bigint | null }[]>`
    select resolve_shop(${domain}) as id`;
  return rows[0]?.id ?? null;
}

/** Every active shop (id + domain), for cron fan-out. */
export async function activeShops(): Promise<
  { shopId: bigint; domain: string }[]
> {
  const rows = await prisma.$queryRaw<{ shop_id: bigint; domain: string }[]>`
    select shop_id, domain from active_shops()`;
  return rows.map((r) => ({ shopId: r.shop_id, domain: r.domain }));
}

/** Shops uninstalled more than `days` ago (their shop/redact never came), for the retention sweep. */
export async function uninstalledShops(
  days: number,
): Promise<{ shopId: bigint; domain: string }[]> {
  const rows = await prisma.$queryRaw<{ shop_id: bigint; domain: string }[]>`
    select shop_id, domain from uninstalled_shops(${days}::integer)`;
  return rows.map((r) => ({ shopId: r.shop_id, domain: r.domain }));
}

export async function withShopDomain<T>(
  domain: string,
  fn: (tx: Tx, shopId: bigint) => Promise<T>,
): Promise<T | null> {
  const shopId = await resolveShopId(domain);
  if (shopId === null) return null;
  return withShop(shopId, (tx) => fn(tx, shopId));
}
