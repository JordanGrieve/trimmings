import { test } from "node:test";
import assert from "node:assert/strict";
import { Session } from "@shopify/shopify-api";
import { EncryptedSessionStorage } from "../app/lib/encrypted-session-storage.ts";
import { parseKeyring } from "../app/lib/token-crypto.ts";
import {
  DbSessionStorage,
  type SessionRow,
  type SessionTable,
} from "../app/lib/db-session-storage.ts";

function fakeTable(failFirstUpsert?: { code: string }) {
  const rows = new Map<string, SessionRow>();
  let fail = failFirstUpsert;
  const table: SessionTable = {
    async upsert({ where, create, update }) {
      if (fail) {
        const e = Object.assign(new Error("unique"), fail);
        fail = undefined;
        throw e;
      }
      rows.set(where.id, rows.has(where.id) ? update : create);
    },
    async findUnique({ where }) {
      return rows.get(where.id) ?? null;
    },
    async findMany({ where, take }) {
      return [...rows.values()]
        .filter((r) => r.shop === where.shop)
        .slice(0, take);
    },
    async deleteMany({ where }) {
      const ids = typeof where.id === "string" ? [where.id] : where.id.in;
      for (const id of ids) rows.delete(id);
    },
  };
  return { rows, table };
}

const offline = () =>
  new Session({
    id: "offline_a.myshopify.com",
    shop: "a.myshopify.com",
    state: "state",
    isOnline: false,
    scope: "read_products,read_orders",
    expires: new Date("2027-01-01T00:00:00Z"),
    accessToken: "sealed-access",
    refreshToken: "sealed-refresh",
    refreshTokenExpires: new Date("2027-03-01T00:00:00Z"),
  });

test("a stored session loads back the same, tokens and expiry dates included", async () => {
  const { table, rows } = fakeTable();
  const storage = new DbSessionStorage(table);
  assert.equal(await storage.storeSession(offline()), true);
  const row = rows.get("offline_a.myshopify.com");
  assert.ok(row);
  assert.equal(row.refreshToken, "sealed-refresh");
  assert.deepEqual(row.refreshTokenExpires, new Date("2027-03-01T00:00:00Z"));

  const loaded = await storage.loadSession("offline_a.myshopify.com");
  assert.ok(loaded);
  assert.equal(loaded.isOnline, false);
  assert.equal(loaded.scope, "read_products,read_orders");
  assert.equal(loaded.accessToken, "sealed-access");
  assert.equal(loaded.refreshToken, "sealed-refresh");
  assert.deepEqual(loaded.expires, new Date("2027-01-01T00:00:00Z"));
  assert.deepEqual(
    loaded.refreshTokenExpires,
    new Date("2027-03-01T00:00:00Z"),
  );
  assert.deepEqual(
    (await storage.findSessionsByShop("a.myshopify.com")).map((s) => s.id),
    ["offline_a.myshopify.com"],
  );
});

test("missing sessions load as undefined and delete without error", async () => {
  const storage = new DbSessionStorage(fakeTable().table);
  assert.equal(await storage.loadSession("nope"), undefined);
  assert.equal(await storage.deleteSession("nope"), true);
  assert.equal(await storage.deleteSessions(["nope", "also-nope"]), true);
});

test("deleteSession and deleteSessions remove the rows", async () => {
  const { table, rows } = fakeTable();
  const storage = new DbSessionStorage(table);
  await storage.storeSession(offline());
  await storage.deleteSession("offline_a.myshopify.com");
  assert.equal(rows.size, 0);
  await storage.storeSession(offline());
  await storage.deleteSessions(["offline_a.myshopify.com"]);
  assert.equal(rows.size, 0);
});

test("a racing first write (unique violation) is retried once; other errors throw", async () => {
  const raced = fakeTable({ code: "P2002" });
  await new DbSessionStorage(raced.table).storeSession(offline());
  assert.equal(raced.rows.size, 1);

  const broken = fakeTable({ code: "P1001" });
  await assert.rejects(
    new DbSessionStorage(broken.table).storeSession(offline()),
    /unique/,
  );
});

test("a session without expiry, refresh token or access token round-trips", async () => {
  const { table, rows } = fakeTable();
  const storage = new DbSessionStorage(table);
  await storage.storeSession(
    new Session({
      id: "offline_b.myshopify.com",
      shop: "b.myshopify.com",
      state: "s",
      isOnline: false,
    }),
  );
  const row = rows.get("offline_b.myshopify.com");
  assert.ok(row);
  assert.deepEqual(
    [
      row.expires,
      row.refreshToken,
      row.refreshTokenExpires,
      row.scope,
      row.accessToken,
    ],
    [null, null, null, null, ""],
  );
  const loaded = await storage.loadSession("offline_b.myshopify.com");
  assert.ok(loaded);
  assert.equal(loaded.expires, undefined);
  assert.equal(loaded.accessToken, undefined);
  assert.equal(loaded.refreshToken, undefined);
});

test("through EncryptedSessionStorage the table holds ciphertext and loads plaintext", async () => {
  const { table, rows } = fakeTable();
  const ring = parseKeyring(`1:${Buffer.alloc(32, 7).toString("base64")}`);
  const storage = new EncryptedSessionStorage(
    new DbSessionStorage(table),
    ring,
  );
  const s = offline();
  s.accessToken = "shpat_plain";
  s.refreshToken = "shprt_plain";
  await storage.storeSession(s);
  const row = rows.get(s.id);
  assert.ok(row);
  assert.ok(!row.accessToken.includes("shpat_plain"));
  assert.ok(!row.refreshToken?.includes("shprt_plain"));
  const loaded = await storage.loadSession(s.id);
  assert.equal(loaded?.accessToken, "shpat_plain");
  assert.equal(loaded?.refreshToken, "shprt_plain");
});
