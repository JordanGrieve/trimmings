// Live check against the configured database. Runs as the app's restricted
// role (APP_DATABASE_URL), then cleans up. Usage: node --env-file=.env scripts/db-smoke.mjs
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../app/generated/prisma/client.ts";
import { PgBoss } from "pg-boss";

if (!process.env.APP_DATABASE_URL)
  throw new Error("APP_DATABASE_URL is not set");
const prisma = new PrismaClient({
  adapter: new PrismaPg({
    connectionString: process.env.APP_DATABASE_URL,
    connectionTimeoutMillis: 5_000,
  }),
});
const A = 990000000001n,
  B = 990000000002n;
const ok = (cond, msg) => {
  if (!cond) throw new Error("FAIL: " + msg);
  console.log("  ✓", msg);
};

async function asShop(id, fn) {
  return prisma.$transaction(async (tx) => {
    await tx.$executeRaw`select set_config('app.current_shop', ${id.toString()}, true)`;
    return fn(tx);
  });
}

try {
  const [{ user }] = await prisma.$queryRaw`select current_user as user`;
  ok(
    user === "app_rw",
    `app connects as restricted role (current_user = ${user})`,
  );

  for (const id of [A, B]) {
    await asShop(id, (tx) =>
      tx.shop.upsert({
        where: { shopId: id },
        update: {},
        create: {
          shopId: id,
          domain: `smoke-${id}.myshopify.com`,
          currency: "GBP",
          offerId: "smoke",
        },
      }),
    );
  }
  ok(true, "inserted two test shops, each under its own shop context");

  const none = await prisma.shop.findMany({
    where: { shopId: { in: [A, B] } },
  });
  ok(none.length === 0, "no shop context → sees 0 shops");

  const seen = await asShop(A, (tx) =>
    tx.shop.findMany({ where: { shopId: { in: [A, B] } } }),
  );
  ok(seen.length === 1 && seen[0].shopId === A, "shop A sees only itself");

  let blocked = false;
  try {
    await asShop(A, (tx) =>
      tx.configAudit.create({ data: { shopId: B, version: 1, config: {} } }),
    );
  } catch {
    blocked = true;
  }
  ok(blocked, "shop A cannot write a row for shop B");

  const [{ id }] =
    await prisma.$queryRaw`select resolve_shop(${`smoke-${B}.myshopify.com`}) as id`;
  ok(id === B, "domain → shop lookup works without context");

  // As the app runs it: the restricted queue role, schema already migrated (npm run migrate).
  const boss = new PgBoss({
    connectionString: process.env.JOBS_DATABASE_URL,
    schema: "pgboss",
    migrate: false,
    reindex: false,
  });
  await boss.start();
  await boss.createQueue("smoke-test");
  const done = new Promise((res) =>
    boss.work("smoke-test", async ([job]) => res(job.data.ping)),
  );
  await boss.send("smoke-test", { ping: "pong" });
  const got = await Promise.race([
    done,
    new Promise((r) => setTimeout(() => r("timeout"), 20000)),
  ]);
  ok(got === "pong", "job queue round trip as the queue role");
  await boss.deleteQueue("smoke-test");
  await boss.stop({ graceful: false });
} finally {
  for (const id of [A, B])
    await asShop(id, (tx) =>
      tx.shop.deleteMany({ where: { shopId: id } }),
    ).catch(() => {});
  console.log("  cleaned up test shops");
  await prisma.$disconnect();
}
