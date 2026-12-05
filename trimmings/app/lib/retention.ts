import { INBOX_RETENTION_DAYS, SHOP_RETENTION_DAYS } from "./compliance.ts";

// The daily retention sweep (privacy policy, "How long we keep it"). The I/O is
// passed in, so the rules are tested without a database (tests/retention.test.ts).

interface ShopRef {
  shopId: bigint;
  domain: string;
}

export interface RetentionDeps {
  /** Every shop we hold, installed or not. */
  allShops(): Promise<ShopRef[]>;
  /** Shops uninstalled more than `days` days ago. */
  uninstalledShops(days: number): Promise<ShopRef[]>;
  pruneInbox(shopId: bigint, before: Date): Promise<void>;
  /** Deletes the shop only if it is still uninstalled; false if it was reinstalled. */
  deleteShop(shop: ShopRef): Promise<boolean>;
  report(err: unknown, shop: string): void;
  log(message: string): void;
  now(): Date;
}

/**
 * Prunes every shop's webhook inbox, then deletes shops whose shop/redact never came.
 * One shop's failure is reported and the sweep goes on; it throws at the end if any
 * shop failed, so the job is retried and the failure stays visible.
 */
export async function runRetention(deps: RetentionDeps): Promise<{
  pruned: number;
  deleted: number;
  failed: number;
}> {
  const before = new Date(
    deps.now().getTime() - INBOX_RETENTION_DAYS * 86_400_000,
  );
  let pruned = 0;
  let deleted = 0;
  let failed = 0;
  for (const s of await deps.allShops()) {
    try {
      await deps.pruneInbox(s.shopId, before);
      pruned++;
    } catch (err) {
      failed++;
      deps.report(err, s.domain);
    }
  }
  for (const s of await deps.uninstalledShops(SHOP_RETENTION_DAYS)) {
    try {
      if (await deps.deleteShop(s)) {
        deleted++;
        deps.log(
          `retention: deleted ${s.domain}, uninstalled over ${SHOP_RETENTION_DAYS} days ago`,
        );
      }
    } catch (err) {
      failed++;
      deps.report(err, s.domain);
    }
  }
  if (failed) throw new Error(`retention: ${failed} shop(s) failed`);
  return { pruned, deleted, failed };
}
