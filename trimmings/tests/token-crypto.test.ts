/* eslint-disable @typescript-eslint/no-explicit-any -- test doubles */
import { test } from "node:test";
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import {
  decryptToken,
  encryptToken,
  isEncrypted,
  needsSealing,
  parseKeyring,
} from "../app/lib/token-crypto.ts";
import {
  EncryptedSessionStorage,
  sealStoredTokens,
  type TokenTable,
} from "../app/lib/encrypted-session-storage.ts";

const k = () => randomBytes(32).toString("base64");

test("round-trips and never stores plaintext", () => {
  const ring = parseKeyring(`1:${k()}`);
  const enc = encryptToken(ring, "shpat_secret", "a.myshopify.com|access");
  assert.ok(isEncrypted(enc));
  assert.ok(!enc.includes("shpat_secret"));
  assert.equal(
    decryptToken(ring, enc, "a.myshopify.com|access"),
    "shpat_secret",
  );
});

test("a token copied to another shop's row fails to decrypt", () => {
  const ring = parseKeyring(`1:${k()}`);
  const enc = encryptToken(ring, "shpat_secret", "a.myshopify.com|access");
  assert.throws(() => decryptToken(ring, enc, "b.myshopify.com|access"));
});

test("a shortened authentication tag is refused", () => {
  // Regression: Node accepts truncated GCM tags unless told the length (DEP0182),
  // and a 4-byte tag is far easier to forge than the 16 bytes we write.
  const ring = parseKeyring(`1:${k()}`);
  const enc = encryptToken(ring, "shpat_secret", "a.myshopify.com|access");
  const [prefix, id, iv, tag, ct] = enc.split(":");
  assert.equal(Buffer.from(tag, "base64").length, 16);
  const short = Buffer.from(tag, "base64").subarray(0, 4).toString("base64");
  assert.throws(
    () =>
      decryptToken(
        ring,
        [prefix, id, iv, short, ct].join(":"),
        "a.myshopify.com|access",
      ),
    /authentication tag is not 16 bytes/,
  );
});

test("key rotation: new key encrypts, old key still decrypts", () => {
  const k1 = k();
  const old = encryptToken(parseKeyring(`1:${k1}`), "t", "s|access");
  const ring = parseKeyring(`1:${k1},2:${k()}`);
  assert.equal(decryptToken(ring, old, "s|access"), "t");
  assert.ok(encryptToken(ring, "t", "s|access").startsWith("enc:2:"));
});

test("rejects bad key config", () => {
  assert.throws(() => parseKeyring(undefined));
  assert.throws(() => parseKeyring("1:short"));
});

test("session storage encrypts on store and decrypts on load", async () => {
  const rows = new Map<string, any>();
  const inner = {
    storeSession: async (s: any) => (rows.set(s.id, { ...s }), true),
    loadSession: async (id: string) => rows.get(id),
    deleteSession: async () => true,
    deleteSessions: async () => true,
    findSessionsByShop: async (shop: string) =>
      [...rows.values()].filter((r) => r.shop === shop),
  };
  const store = new EncryptedSessionStorage(
    inner as any,
    parseKeyring(`1:${k()}`),
  );
  const session: any = {
    id: "offline_a",
    shop: "a.myshopify.com",
    accessToken: "shpat_1",
    refreshToken: "shprt_1",
  };
  await store.storeSession(session);
  assert.ok(isEncrypted(rows.get("offline_a").accessToken));
  assert.ok(isEncrypted(rows.get("offline_a").refreshToken));
  assert.equal(session.accessToken, "shpat_1"); // caller's object not mutated
  const loaded: any = await store.loadSession("offline_a");
  assert.equal(loaded.accessToken, "shpat_1");
  assert.equal(loaded.refreshToken, "shprt_1");
  const found: any[] = await store.findSessionsByShop("a.myshopify.com");
  assert.equal(found[0].accessToken, "shpat_1");
});

// In-memory stand-in for prisma.session: updateMany matches every field in `where`.
function table(rows: any[]): TokenTable & { rows: any[] } {
  return {
    rows,
    findMany: async () => rows.map((r) => ({ ...r })),
    updateMany: async ({ where, data }) => {
      const hits = rows.filter((r) =>
        Object.entries(where).every(([k, v]) => r[k] === v),
      );
      hits.forEach((r) => Object.assign(r, data));
      return { count: hits.length };
    },
  };
}

test("sealing encrypts plaintext rows and leaves current ones alone", async () => {
  const ring = parseKeyring(`1:${k()}`);
  const current = encryptToken(ring, "shpat_b", "b.myshopify.com|access");
  const t = table([
    {
      id: "offline_a",
      shop: "a.myshopify.com",
      accessToken: "shpat_a",
      refreshToken: "shprt_a",
    },
    {
      id: "offline_b",
      shop: "b.myshopify.com",
      accessToken: current,
      refreshToken: null,
    },
  ]);
  assert.deepEqual(await sealStoredTokens(t, ring), { sealed: 1, failed: 0 });
  const [a, b] = t.rows;
  assert.ok(isEncrypted(a.accessToken) && isEncrypted(a.refreshToken));
  assert.equal(
    decryptToken(ring, a.accessToken, "a.myshopify.com|access"),
    "shpat_a",
  );
  assert.equal(
    decryptToken(ring, a.refreshToken, "a.myshopify.com|refresh"),
    "shprt_a",
  );
  assert.equal(b.accessToken, current);
  assert.deepEqual(await sealStoredTokens(t, ring), { sealed: 0, failed: 0 }); // idempotent
});

test("sealing moves tokens off a retired key", async () => {
  const [k1, k2] = [k(), k()];
  const old = encryptToken(
    parseKeyring(`1:${k1}`),
    "shpat_a",
    "a.myshopify.com|access",
  );
  const ring = parseKeyring(`1:${k1},2:${k2}`);
  assert.ok(needsSealing(ring, old));
  const t = table([
    {
      id: "offline_a",
      shop: "a.myshopify.com",
      accessToken: old,
      refreshToken: null,
    },
  ]);
  assert.deepEqual(await sealStoredTokens(t, ring), { sealed: 1, failed: 0 });
  assert.ok(t.rows[0].accessToken.startsWith("enc:2:"));
  assert.equal(
    decryptToken(
      parseKeyring(`2:${k2}`),
      t.rows[0].accessToken,
      "a.myshopify.com|access",
    ),
    "shpat_a",
  );
});

test("sealing loses to a concurrent refresh and skips unreadable rows", async () => {
  const ring = parseKeyring(`1:${k()}`);
  const t = table([
    {
      id: "offline_a",
      shop: "a.myshopify.com",
      accessToken: "shpat_old",
      refreshToken: null,
    },
    {
      id: "offline_b",
      shop: "b.myshopify.com",
      accessToken: "enc:9:x:y:z",
      refreshToken: null,
    },
  ]);
  const find = t.findMany;
  t.findMany = async (args) => {
    const rows = await find(args);
    t.rows[0].accessToken = encryptToken(
      ring,
      "shpat_new",
      "a.myshopify.com|access",
    ); // refresh lands mid-pass
    return rows;
  };
  assert.deepEqual(await sealStoredTokens(t, ring), { sealed: 0, failed: 1 });
  assert.equal(
    decryptToken(ring, t.rows[0].accessToken, "a.myshopify.com|access"),
    "shpat_new",
  );
  assert.equal(t.rows[1].accessToken, "enc:9:x:y:z");
});
