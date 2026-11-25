/* eslint-disable @typescript-eslint/no-explicit-any -- test doubles */
import { test } from "node:test";
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { decryptToken, encryptToken, isEncrypted, parseKeyring } from "../app/lib/token-crypto.ts";
import { EncryptedSessionStorage } from "../app/lib/encrypted-session-storage.ts";

const k = () => randomBytes(32).toString("base64");

test("round-trips and never stores plaintext", () => {
  const ring = parseKeyring(`1:${k()}`);
  const enc = encryptToken(ring, "shpat_secret", "a.myshopify.com|access");
  assert.ok(isEncrypted(enc));
  assert.ok(!enc.includes("shpat_secret"));
  assert.equal(decryptToken(ring, enc, "a.myshopify.com|access"), "shpat_secret");
});

test("a token copied to another shop's row fails to decrypt", () => {
  const ring = parseKeyring(`1:${k()}`);
  const enc = encryptToken(ring, "shpat_secret", "a.myshopify.com|access");
  assert.throws(() => decryptToken(ring, enc, "b.myshopify.com|access"));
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
    findSessionsByShop: async (shop: string) => [...rows.values()].filter((r) => r.shop === shop),
  };
  const store = new EncryptedSessionStorage(inner as any, parseKeyring(`1:${k()}`));
  const session: any = { id: "offline_a", shop: "a.myshopify.com", accessToken: "shpat_1", refreshToken: "shprt_1" };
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
