import type { Session } from "@shopify/shopify-api";
import type { SessionStorage } from "@shopify/shopify-app-session-storage";
import {
  decryptToken,
  encryptToken,
  needsSealing,
  type Keyring,
} from "./token-crypto.ts";

interface TokenRow {
  id: string;
  shop: string;
  accessToken: string;
  refreshToken: string | null;
}

/** The slice of Prisma's `session` delegate that sealStoredTokens needs. */
export interface TokenTable {
  findMany(args: { select: Record<keyof TokenRow, true> }): Promise<TokenRow[]>;
  updateMany(args: {
    where: TokenRow;
    data: Partial<Pick<TokenRow, "accessToken" | "refreshToken">>;
  }): Promise<{ count: number }>;
}

/**
 * Encrypts any token still stored in plaintext (rows written before encryption, or
 * restored from an old backup) and re-encrypts any under a retired key, so a key
 * rotation completes at the next deploy. Runs at startup.
 *
 * Each update only applies if the row is unchanged since it was read, so a token
 * refresh that lands in between wins. A row that can't be decrypted is counted and
 * left alone: one bad row shouldn't stop the app.
 */
export async function sealStoredTokens(table: TokenTable, ring: Keyring) {
  const rows = await table.findMany({
    select: { id: true, shop: true, accessToken: true, refreshToken: true },
  });
  const result = { sealed: 0, failed: 0 };
  for (const row of rows) {
    try {
      const data: Partial<Pick<TokenRow, "accessToken" | "refreshToken">> = {};
      for (const [field, kind] of [
        ["accessToken", "access"],
        ["refreshToken", "refresh"],
      ] as const) {
        const value = row[field];
        if (!value || !needsSealing(ring, value)) continue;
        const aad = `${row.shop}|${kind}`;
        data[field] = encryptToken(ring, decryptToken(ring, value, aad), aad);
      }
      if (Object.keys(data).length === 0) continue;
      const { count } = await table.updateMany({ where: row, data });
      result.sealed += count;
    } catch {
      result.failed += 1; // never log the error itself: it could quote the row
    }
  }
  return result;
}

/**
 * Wraps any SessionStorage so access and refresh tokens are encrypted at rest.
 * A database dump or backup on its own is useless without TOKEN_KEYS.
 */
export class EncryptedSessionStorage implements SessionStorage {
  private inner: SessionStorage;
  private ring: Keyring;

  constructor(inner: SessionStorage, ring: Keyring) {
    this.inner = inner;
    this.ring = ring;
  }

  private map(
    session: Session,
    fn: (v: string, aad: string) => string,
  ): Session {
    const copy = Object.assign(
      Object.create(Object.getPrototypeOf(session)),
      session,
    ) as Session;
    if (copy.accessToken)
      copy.accessToken = fn(copy.accessToken, `${copy.shop}|access`);
    if (copy.refreshToken)
      copy.refreshToken = fn(copy.refreshToken, `${copy.shop}|refresh`);
    return copy;
  }

  private seal = (s: Session) =>
    this.map(s, (v, aad) => encryptToken(this.ring, v, aad));
  private open = (s: Session) =>
    this.map(s, (v, aad) => decryptToken(this.ring, v, aad));

  storeSession(session: Session) {
    return this.inner.storeSession(this.seal(session));
  }

  async loadSession(id: string) {
    const s = await this.inner.loadSession(id);
    return s ? this.open(s) : undefined;
  }

  deleteSession(id: string) {
    return this.inner.deleteSession(id);
  }

  deleteSessions(ids: string[]) {
    return this.inner.deleteSessions(ids);
  }

  async findSessionsByShop(shop: string) {
    return (await this.inner.findSessionsByShop(shop)).map(this.open);
  }
}
