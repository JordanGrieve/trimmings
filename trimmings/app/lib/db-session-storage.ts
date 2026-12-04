import { Session } from "@shopify/shopify-api";
import type { SessionStorage } from "@shopify/shopify-app-session-storage";

// Shopify sessions in our own `Session` table, replacing
// @shopify/shopify-app-session-storage-prisma (2026-12-04): that package only
// declared Prisma 6 and pinned us to the deprecated prisma-client-js generator. It
// does what that package did, minus the staff profile fields: the app uses offline
// tokens only, and we keep no staff names or emails (privacy policy, /privacy).
// EncryptedSessionStorage wraps it, so tokens arrive here already encrypted.

/** The session columns we read and write (prisma/schema.prisma `Session`). */
export interface SessionRow {
  id: string;
  shop: string;
  state: string;
  isOnline: boolean;
  scope: string | null;
  expires: Date | null;
  accessToken: string;
  refreshToken: string | null;
  refreshTokenExpires: Date | null;
}

/** The slice of Prisma's `session` delegate this needs (a fake in tests). */
export interface SessionTable {
  upsert(args: {
    where: { id: string };
    create: SessionRow;
    update: SessionRow;
  }): Promise<unknown>;
  findUnique(args: { where: { id: string } }): Promise<SessionRow | null>;
  findMany(args: {
    where: { shop: string };
    take: number;
    orderBy: { expires: "desc" }[];
  }): Promise<SessionRow[]>;
  deleteMany(args: {
    where: { id: string } | { id: { in: string[] } };
  }): Promise<unknown>;
}

export function sessionToRow(session: Session): SessionRow {
  return {
    id: session.id,
    shop: session.shop,
    state: session.state,
    isOnline: session.isOnline,
    scope: session.scope || null,
    expires: session.expires ?? null,
    accessToken: session.accessToken || "",
    refreshToken: session.refreshToken || null,
    refreshTokenExpires: session.refreshTokenExpires ?? null,
  };
}

export function rowToSession(row: SessionRow): Session {
  const params: Record<string, string | number | boolean> = {
    id: row.id,
    shop: row.shop,
    state: row.state,
    isOnline: row.isOnline,
  };
  if (row.scope) params.scope = row.scope;
  if (row.expires) params.expires = row.expires.getTime();
  if (row.accessToken) params.accessToken = row.accessToken;
  if (row.refreshToken) params.refreshToken = row.refreshToken;
  if (row.refreshTokenExpires)
    params.refreshTokenExpires = row.refreshTokenExpires.getTime();
  return Session.fromPropertyArray(Object.entries(params), true);
}

export class DbSessionStorage implements SessionStorage {
  // A plain field, not a constructor parameter property: node --test only strips types.
  private readonly table: SessionTable;
  constructor(table: SessionTable) {
    this.table = table;
  }

  async storeSession(session: Session): Promise<boolean> {
    const row = sessionToRow(session);
    const write = () =>
      this.table.upsert({ where: { id: row.id }, create: row, update: row });
    try {
      await write();
    } catch (e) {
      // Two first-time writes of one session race; the loser's insert hits the unique
      // id (P2002). The row exists now, so the retry is an update.
      if ((e as { code?: unknown })?.code !== "P2002") throw e;
      await write();
    }
    return true;
  }

  async loadSession(id: string): Promise<Session | undefined> {
    const row = await this.table.findUnique({ where: { id } });
    return row ? rowToSession(row) : undefined;
  }

  async deleteSession(id: string): Promise<boolean> {
    await this.table.deleteMany({ where: { id } }); // a missing row is fine
    return true;
  }

  async deleteSessions(ids: string[]): Promise<boolean> {
    await this.table.deleteMany({ where: { id: { in: ids } } });
    return true;
  }

  async findSessionsByShop(shop: string): Promise<Session[]> {
    const rows = await this.table.findMany({
      where: { shop },
      take: 25,
      orderBy: [{ expires: "desc" }],
    });
    return rows.map(rowToSession);
  }
}
