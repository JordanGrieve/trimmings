// AES-256-GCM encryption for stored Shopify tokens. Node-only (node:crypto).
//
// Keys come from TOKEN_KEYS="1:<base64 32 bytes>,2:<base64 32 bytes>". The highest id
// encrypts; every listed key can decrypt, so keys rotate without downtime:
// add key 2, deploy, let tokens re-save (they refresh hourly), then remove key 1.
// Generate a key: node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
//
// Format: enc:<keyId>:<iv>:<tag>:<ciphertext> (base64). The associated data binds a
// ciphertext to its shop and field, so it can't be copied onto another shop's row.
import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

const PREFIX = "enc:";

export interface Keyring {
  current: number;
  keys: Map<number, Buffer>;
}

export function parseKeyring(spec: string | undefined): Keyring {
  const keys = new Map<number, Buffer>();
  for (const part of (spec ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean)) {
    const [id, b64] = part.split(":");
    const key = Buffer.from(b64 ?? "", "base64");
    if (!/^\d+$/.test(id) || key.length !== 32) {
      throw new Error(
        "TOKEN_KEYS must look like 1:<base64 of 32 random bytes>",
      );
    }
    keys.set(Number(id), key);
  }
  if (keys.size === 0) throw new Error("TOKEN_KEYS is not set");
  return { current: Math.max(...keys.keys()), keys };
}

export const isEncrypted = (value: string) => value.startsWith(PREFIX);

/** True for plaintext, or ciphertext under a key that is no longer the current one. */
export const needsSealing = (ring: Keyring, value: string) =>
  !isEncrypted(value) || Number(value.split(":")[1]) !== ring.current;

const TAG_BYTES = 16;

export function encryptToken(
  ring: Keyring,
  plaintext: string,
  aad: string,
): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv(
    "aes-256-gcm",
    ring.keys.get(ring.current)!,
    iv,
    { authTagLength: TAG_BYTES },
  );
  cipher.setAAD(Buffer.from(aad));
  const ct = Buffer.concat([cipher.update(plaintext, "utf8"), cipher.final()]);
  return [
    PREFIX + ring.current,
    iv.toString("base64"),
    cipher.getAuthTag().toString("base64"),
    ct.toString("base64"),
  ].join(":");
}

export function decryptToken(
  ring: Keyring,
  value: string,
  aad: string,
): string {
  if (!isEncrypted(value)) return value; // legacy plaintext row; re-encrypted on next save
  const [, id, iv, tag, ct] = value.split(":");
  const key = ring.keys.get(Number(id));
  if (!key)
    throw new Error(
      `Token was encrypted with key ${id}, which is not in TOKEN_KEYS`,
    );
  // Node still accepts shortened GCM tags (DEP0182), which make forgery easier: only
  // the full 16-byte tag we write is valid.
  const authTag = Buffer.from(tag, "base64");
  if (authTag.length !== TAG_BYTES)
    throw new Error("Token's authentication tag is not 16 bytes");
  const decipher = createDecipheriv(
    "aes-256-gcm",
    key,
    Buffer.from(iv, "base64"),
    { authTagLength: TAG_BYTES },
  );
  decipher.setAAD(Buffer.from(aad));
  decipher.setAuthTag(authTag);
  return Buffer.concat([
    decipher.update(Buffer.from(ct, "base64")),
    decipher.final(),
  ]).toString("utf8");
}
