import type { Session } from "@shopify/shopify-api";
import type { SessionStorage } from "@shopify/shopify-app-session-storage";
import { decryptToken, encryptToken, type Keyring } from "./token-crypto.ts";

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

  private map(session: Session, fn: (v: string, aad: string) => string): Session {
    const copy = Object.assign(Object.create(Object.getPrototypeOf(session)), session) as Session;
    if (copy.accessToken) copy.accessToken = fn(copy.accessToken, `${copy.shop}|access`);
    if (copy.refreshToken) copy.refreshToken = fn(copy.refreshToken, `${copy.shop}|refresh`);
    return copy;
  }

  private seal = (s: Session) => this.map(s, (v, aad) => encryptToken(this.ring, v, aad));
  private open = (s: Session) => this.map(s, (v, aad) => decryptToken(this.ring, v, aad));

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
