import { test } from "node:test";
import assert from "node:assert/strict";
import { runRetention, type RetentionDeps } from "../app/lib/retention.ts";
import {
  INBOX_RETENTION_DAYS,
  SHOP_RETENTION_DAYS,
} from "../app/lib/compliance.ts";

const NOW = new Date("2026-12-05T02:30:00Z");
const shop = (n: number) => ({
  shopId: BigInt(n),
  domain: `s${n}.myshopify.com`,
});

function fakes(over: Partial<RetentionDeps> = {}) {
  const calls = {
    pruned: [] as [bigint, Date][],
    deleted: [] as bigint[],
    reported: [] as string[],
    asked: [] as number[],
    logged: [] as string[],
  };
  const deps: RetentionDeps = {
    allShops: async () => [shop(1), shop(2)],
    uninstalledShops: async (days) => {
      calls.asked.push(days);
      return [shop(3)];
    },
    pruneInbox: async (id, before) => {
      calls.pruned.push([id, before]);
    },
    deleteShop: async (s) => {
      calls.deleted.push(s.shopId);
      return true;
    },
    report: (_err, domain) => calls.reported.push(domain),
    log: (m) => calls.logged.push(m),
    now: () => NOW,
    ...over,
  };
  return { deps, calls };
}

test("prunes every shop's inbox at 30 days and deletes shops past 28 days", async () => {
  const { deps, calls } = fakes();
  assert.deepEqual(await runRetention(deps), {
    pruned: 2,
    deleted: 1,
    failed: 0,
  });
  assert.equal(INBOX_RETENTION_DAYS, 30);
  // Under 30 so a sweep that runs a day late, or retries a failed day, still deletes
  // within Shopify's 30 days of uninstall.
  assert.ok(SHOP_RETENTION_DAYS <= 28);
  assert.deepEqual(
    calls.pruned.map(([id, before]) => [id, before.toISOString()]),
    [
      [1n, "2026-11-05T02:30:00.000Z"],
      [2n, "2026-11-05T02:30:00.000Z"],
    ],
  );
  assert.deepEqual(calls.asked, [SHOP_RETENTION_DAYS]);
  assert.deepEqual(calls.deleted, [3n]);
  assert.match(calls.logged[0], /deleted s3\.myshopify\.com/);
});

test("one shop failing doesn't stop the rest, and the run still fails", async () => {
  const { deps, calls } = fakes({
    pruneInbox: async (id) => {
      if (id === 1n) throw new Error("timeout");
    },
  });
  await assert.rejects(runRetention(deps), /1 shop\(s\) failed/);
  assert.deepEqual(calls.reported, ["s1.myshopify.com"]);
  // The overdue deletion still happened.
  assert.deepEqual(calls.deleted, [3n]);
});

test("a shop reinstalled since the list was read is not counted as deleted", async () => {
  const { deps, calls } = fakes({ deleteShop: async () => false });
  assert.deepEqual(await runRetention(deps), {
    pruned: 2,
    deleted: 0,
    failed: 0,
  });
  assert.deepEqual(calls.logged, []);
});
