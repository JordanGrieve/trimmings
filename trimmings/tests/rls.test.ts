// Runs the real migrations in an in-process Postgres (PGlite) and checks that
// row-level security keeps every shop's data separate.
import { before, test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { PGlite } from "@electric-sql/pglite";

const db = new PGlite();
const A = 1001n;
const B = 2002n;

async function asApp<T>(shop: bigint | null, fn: () => Promise<T>): Promise<T> {
  await db.exec("begin");
  try {
    await db.exec("set local role app_rw");
    if (shop !== null) await db.query("select set_config('app.current_shop', $1, true)", [shop.toString()]);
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
  await db.exec("set role app_owner");
  const dir = join(import.meta.dirname, "..", "prisma", "migrations");
  for (const m of readdirSync(dir).filter((d) => /^\d+_/.test(d)).sort()) {
    await db.exec(readFileSync(join(dir, m, "migration.sql"), "utf8"));
  }
  // Seed as the owner. Owners bypass RLS (it is enabled, not forced).
  for (const [id, domain] of [[A, "a.myshopify.com"], [B, "b.myshopify.com"]] as const) {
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
  await db.exec("reset role");
});

test("no shop context → zero rows (fail closed)", async () => {
  const r = await asApp(null, () => db.query("select * from upsell_orders"));
  assert.equal(r.rows.length, 0);
  const s = await asApp(null, () => db.query("select * from shops"));
  assert.equal(s.rows.length, 0);
});

test("shop A sees only its own rows", async () => {
  const r = await asApp(A, () => db.query<{ shop_id: bigint }>("select shop_id from upsell_orders"));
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
    db.query("update upsell_orders set gross_minor = 0 where shop_id = $1", [B.toString()]),
  );
  assert.equal(u.affectedRows, 0);
  const d = await asApp(A, () => db.query("delete from shops where shop_id = $1", [B.toString()]));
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
  await assert.rejects(asApp(A, async () => { await insert(); await db.query("update usage_ledger set sales_delta_usd_cents = 0"); }), /permission denied/);
  await assert.rejects(asApp(A, async () => { await insert(); await db.query("delete from usage_ledger"); }), /permission denied/);
});
