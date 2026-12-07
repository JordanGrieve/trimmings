// Runs the real migrations in an in-process Postgres (PGlite) and checks that
// row-level security keeps every shop's data separate, and that the job queue's role
// (trimmings_jobs) can run pg-boss but never reach shop data. Being the one test that
// runs every migration, it also pins the Session table's columns.
import { before, test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { PgBoss, fromPglite, getConstructionPlans } from "pg-boss";
import {
  ROLE_FACTS_SQL,
  roleProblem,
  type RoleFacts,
} from "../app/lib/startup-checks.ts";

const db = new PGlite();
const A = 1001n;
const B = 2002n;

async function asApp<T>(shop: bigint | null, fn: () => Promise<T>): Promise<T> {
  await db.exec("begin");
  try {
    await db.exec("set local role app_rw");
    if (shop !== null)
      await db.query("select set_config('app.current_shop', $1, true)", [
        shop.toString(),
      ]);
    return await fn();
  } finally {
    await db.exec("rollback");
  }
}

before(async () => {
  // Realistic roles: a NON-superuser owner (like Neon's neondb_owner) runs migrations,
  // and the app runs as app_rw. PGlite's default user is a superuser, which would skip RLS.
  await db.exec("create role app_owner nologin nosuperuser nobypassrls");
  await db.exec("grant create, usage on schema public to app_owner");
  await db.exec("create role app_rw nologin nosuperuser nobypassrls");
  await db.exec("create role trimmings_jobs nologin nosuperuser nobypassrls");
  // The owner creates the pgboss schema (as scripts/migrate-jobs.mjs does before a deploy).
  await db.exec(
    `do $$ begin execute format('grant create on database %I to app_owner', current_database()); end $$`,
  );
  await db.exec("set role app_owner");
  const dir = join(import.meta.dirname, "..", "prisma", "migrations");
  for (const m of readdirSync(dir)
    .filter((d) => /^\d+_/.test(d))
    .sort()) {
    await db.exec(readFileSync(join(dir, m, "migration.sql"), "utf8"));
  }
  // Seed as the owner. Owners bypass RLS (it is enabled, not forced).
  for (const [id, domain] of [
    [A, "a.myshopify.com"],
    [B, "b.myshopify.com"],
  ] as const) {
    await db.exec("begin");
    await db.query(
      "insert into shops (shop_id, domain, currency, offer_id) values ($1, $2, 'GBP', 'x')",
      [id.toString(), domain],
    );
    await db.query(
      `insert into upsell_orders (shop_id, order_id, order_name, offer_id, currency, created_at, gross_minor, lines)
       values ($1, $2, '#1', 'x', 'GBP', now(), 1000, '[]')`,
      [id.toString(), (id * 10n).toString()],
    );
    await db.exec("commit");
  }
  // pg-boss's real schema, installed by the owner, then the grants the deploy script applies.
  await db.exec(getConstructionPlans("pgboss"));
  const granted = await db.query<{ ok: boolean }>(
    "select grant_jobs_role() as ok",
  );
  assert.equal(granted.rows[0].ok, true);
  await db.exec("reset role");
});

async function asRole<T>(role: string, fn: () => Promise<T>): Promise<T> {
  await db.exec("begin");
  try {
    await db.exec(`set local role ${role}`);
    return await fn();
  } finally {
    await db.exec("rollback");
  }
}

test("no shop context → zero rows (fail closed)", async () => {
  const r = await asApp(null, () => db.query("select * from upsell_orders"));
  assert.equal(r.rows.length, 0);
  const s = await asApp(null, () => db.query("select * from shops"));
  assert.equal(s.rows.length, 0);
});

test("shop A sees only its own rows", async () => {
  const r = await asApp(A, () =>
    db.query<{ shop_id: bigint }>("select shop_id from upsell_orders"),
  );
  assert.equal(r.rows.length, 1);
  assert.equal(BigInt(r.rows[0].shop_id), A);
});

test("shop A cannot write rows for shop B", async () => {
  await assert.rejects(
    asApp(A, () =>
      db.query(
        `insert into upsell_orders (shop_id, order_id, order_name, offer_id, currency, created_at, gross_minor, lines)
         values ($1, 99, '#9', 'x', 'GBP', now(), 1, '[]')`,
        [B.toString()],
      ),
    ),
    /row-level security/,
  );
});

test("shop A cannot update or delete shop B's rows", async () => {
  const u = await asApp(A, () =>
    db.query("update upsell_orders set gross_minor = 0 where shop_id = $1", [
      B.toString(),
    ]),
  );
  assert.equal(u.affectedRows, 0);
  const d = await asApp(A, () =>
    db.query("delete from shops where shop_id = $1", [B.toString()]),
  );
  assert.equal(d.affectedRows, 0);
});

test("resolve_shop and active_shops work without a shop context", async () => {
  const r = await asApp(null, () =>
    db.query<{ id: bigint }>("select resolve_shop('b.myshopify.com') as id"),
  );
  assert.equal(BigInt(r.rows[0].id), B);
  const all = await asApp(null, () => db.query("select * from active_shops()"));
  assert.equal(all.rows.length, 2);
});

test("uninstalled_shops lists only shops uninstalled longer ago than asked", async () => {
  // As the owner (bypasses RLS): one shop uninstalled 40 days ago, one 2 days ago.
  await db.exec("begin");
  try {
    await db.query(
      `insert into shops (shop_id, domain, currency, offer_id, status, uninstalled_at)
       values (3003, 'old.myshopify.com', 'GBP', 'x', 'uninstalled', now() - interval '40 days'),
              (4004, 'new.myshopify.com', 'GBP', 'x', 'uninstalled', now() - interval '2 days')`,
    );
    await db.exec("set local role app_rw");
    const r = await db.query<{ shop_id: bigint; domain: string }>(
      "select * from uninstalled_shops(30)",
    );
    assert.deepEqual(
      r.rows.map((x) => [BigInt(x.shop_id), x.domain]),
      [[3003n, "old.myshopify.com"]],
    );
    // 0 lists every uninstalled shop (the inbox prune); a negative count acts as 0.
    for (const days of [0, -5]) {
      const all = await db.query<{ shop_id: bigint }>(
        "select shop_id from uninstalled_shops($1)",
        [days],
      );
      assert.deepEqual(
        all.rows.map((x) => BigInt(x.shop_id)),
        [3003n, 4004n],
      );
    }
  } finally {
    await db.exec("rollback");
  }
});

test("the app can append to the billing ledger but never edit or delete it", async () => {
  const insert = () =>
    db.query(
      `insert into usage_ledger (shop_id, order_id, cycle_start, currency, amount_delta_minor, usd_per_unit, sales_delta_usd_cents)
       values ($1, 1, now(), 'GBP', 100, 1.25, 125)`,
      [A.toString()],
    );
  const ok = await asApp(A, async () => {
    await insert();
    return db.query("select count(*)::int as n from usage_ledger");
  });
  assert.equal((ok.rows[0] as { n: number }).n, 1);
  await assert.rejects(
    asApp(A, async () => {
      await insert();
      await db.query("update usage_ledger set sales_delta_usd_cents = 0");
    }),
    /permission denied/,
  );
  await assert.rejects(
    asApp(A, async () => {
      await insert();
      await db.query("delete from usage_ledger");
    }),
    /permission denied/,
  );
});

test("shop/redact: deleting a shop deletes everything it owns, billing records included", async () => {
  // The privacy policy promises this (app/routes/privacy/route.tsx), and the app may
  // not delete billing rows itself: only the cascade from shops can.
  const left = await asApp(A, async () => {
    await db.query(
      `insert into usage_ledger (shop_id, order_id, cycle_start, currency, amount_delta_minor, usd_per_unit, sales_delta_usd_cents)
       values ($1, 1, now(), 'GBP', 100, 1.25, 125)`,
      [A.toString()],
    );
    await db.query(
      "insert into config_audit (shop_id, version, config) values ($1, 1, '{}')",
      [A.toString()],
    );
    await db.query("delete from shops where shop_id = $1", [A.toString()]);
    return db.query<{ n: number }>(
      `select (select count(*) from upsell_orders) + (select count(*) from usage_ledger)
            + (select count(*) from config_audit) + (select count(*) from shops) as n`,
    );
  });
  assert.equal(Number(left.rows[0].n), 0);
});

test("customers/redact: the app can delete a shop's card sales by order", async () => {
  const d = await asApp(A, () =>
    db.query("delete from upsell_orders where shop_id = $1 and order_id = $2", [
      A.toString(),
      (A * 10n).toString(),
    ]),
  );
  assert.equal(d.affectedRows, 1);
});

test("the jobs role cannot read or write any app table, or call the shop lookups", async () => {
  const tables = await db.query<{ name: string }>(
    "select format('%I', tablename) as name from pg_tables where schemaname = 'public' order by 1",
  );
  assert.ok(
    tables.rows.some((t) => t.name === "shops") &&
      tables.rows.some((t) => t.name === '"Session"'),
  );
  for (const { name } of tables.rows) {
    await assert.rejects(
      asRole("trimmings_jobs", () => db.query(`select * from ${name} limit 1`)),
      /permission denied/,
      name,
    );
    await assert.rejects(
      asRole("trimmings_jobs", () => db.query(`delete from ${name}`)),
      /permission denied/,
      name,
    );
  }
  await assert.rejects(
    asRole("trimmings_jobs", () =>
      db.query(
        "insert into shops (shop_id, domain, currency, offer_id) values (3, 'c', 'GBP', 'x')",
      ),
    ),
    /permission denied/,
  );
  await assert.rejects(
    asRole("trimmings_jobs", () => db.query("select * from active_shops()")),
    /permission denied/,
  );
  await assert.rejects(
    asRole("trimmings_jobs", () =>
      db.query("select * from uninstalled_shops(30)"),
    ),
    /permission denied/,
  );
  await assert.rejects(
    asRole("trimmings_jobs", () =>
      db.query("select resolve_shop('a.myshopify.com')"),
    ),
    /permission denied/,
  );
  await assert.rejects(
    asRole("trimmings_jobs", () => db.query("select grant_jobs_role()")),
    /permission denied/,
  );
});

test("pg-boss runs as the jobs role with migrations off, as the app starts it", async () => {
  await db.exec("set role trimmings_jobs");
  const boss = new PgBoss({
    db: fromPglite(db),
    backend: "pglite",
    schema: "pgboss",
    migrate: false,
    reindex: false,
  });
  const errors: unknown[] = [];
  boss.on("error", (err) => errors.push(err));
  try {
    await boss.start();
    await boss.createQueue("process-order", {
      retryLimit: 6,
      retryDelay: 30,
      retryBackoff: true,
    });
    await boss.createQueue("process-order"); // again, as every restart does
    const id = await boss.send(
      "process-order",
      { shop: "a.myshopify.com", shopId: "1001" },
      { singletonKey: "1001:1" },
    );
    assert.ok(id);
    const [job] = await boss.fetch("process-order");
    assert.equal(job.id, id);
    await boss.complete("process-order", job.id);
    await boss.createQueue("refresh-all");
    await boss.schedule("refresh-all", "15 3 * * *");
    await boss.unschedule("refresh-all");
    await boss.supervise(); // the maintenance pass: retention, expiry, stats, bloat check
    // A queue with its own table needs CREATE, which this role must not have.
    await assert.rejects(
      boss.createQueue("own-table", { partition: true }),
      /permission denied|must be owner/,
    );
  } finally {
    await boss.stop({ graceful: false });
    await db.exec("reset role");
  }
  assert.deepEqual(errors, []);
});

test("startup's role check accepts app_rw and trimmings_jobs and refuses the rest", async () => {
  const facts = async (role: string) =>
    (await asRole(role, () => db.query<RoleFacts>(ROLE_FACTS_SQL))).rows[0];
  assert.equal(roleProblem("app", await facts("app_rw")), null);
  assert.equal(roleProblem("jobs", await facts("trimmings_jobs")), null);
  // The owner bypasses RLS; app_rw reaches the shop tables.
  assert.match(
    roleProblem("app", await facts("app_owner")) ?? "",
    /bypasses row-level security/,
  );
  assert.match(
    roleProblem("jobs", await facts("app_owner")) ?? "",
    /bypasses row-level security/,
  );
  assert.match(
    roleProblem("jobs", await facts("app_rw")) ?? "",
    /can reach the app's tables/,
  );
  // PGlite's default user is a superuser.
  const su = (await db.query<RoleFacts>(ROLE_FACTS_SQL)).rows[0];
  assert.match(roleProblem("jobs", su) ?? "", /bypasses row-level security/);
  // A restricted role that was never granted pg-boss's tables: the queue would never
  // start, so startup refuses it rather than letting /healthz pass.
  await db.exec(
    "create role jobs_without_grant nologin nosuperuser nobypassrls",
  );
  assert.equal((await facts("jobs_without_grant")).uses_job_tables, false);
  assert.match(
    roleProblem("jobs", await facts("jobs_without_grant")) ?? "",
    /can't use pg-boss's tables/,
  );
  // Read-only on the job table is not enough: the queue must insert and update jobs.
  // (has_table_privilege with a comma-separated list is true if ANY one is held.)
  await db.exec("create role jobs_read_only nologin nosuperuser nobypassrls");
  await db.exec("grant usage on schema pgboss to jobs_read_only");
  await db.exec("grant select on pgboss.job to jobs_read_only");
  assert.equal((await facts("jobs_read_only")).uses_job_tables, false);
  assert.match(
    roleProblem("jobs", await facts("jobs_read_only")) ?? "",
    /can't use pg-boss's tables/,
  );
});

// We keep no staff names or emails (privacy policy): after every migration, Session
// holds only what app/lib/db-session-storage.ts writes.
test("Session has only the columns the session storage uses", async () => {
  const r = await db.query<{ column_name: string }>(
    "select column_name from information_schema.columns where table_schema = 'public' and table_name = 'Session' order by column_name",
  );
  assert.deepEqual(
    r.rows.map((x) => x.column_name),
    [
      "accessToken",
      "expires",
      "id",
      "isOnline",
      "refreshToken",
      "refreshTokenExpires",
      "scope",
      "shop",
      "state",
    ],
  );
});
