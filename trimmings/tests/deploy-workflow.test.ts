import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

// The Railway CLI reads RAILWAY_* variables as its own settings: RAILWAY_ENV=staging
// pointed it at Railway's internal staging API, so every staging deploy failed with
// "error decoding response body" (2026-12-03). The Deploy workflow may set only the token.
test("the Deploy workflow sets no RAILWAY_ variable but the token", () => {
  const workflow = readFileSync("../.github/workflows/deploy.yml", "utf8");
  const names = [...workflow.matchAll(/^\s+(RAILWAY_[A-Z_]+):/gm)].map(
    (m) => m[1],
  );
  assert.deepEqual([...new Set(names)], ["RAILWAY_TOKEN"]);
});

// The owner URL lives only in trimmings-migrate (ENGINEERING.md §8), so migrations
// run there, to a clean exit, before trimmings-web is deployed.
test("the Deploy workflow runs the migrations before deploying the web service", () => {
  const workflow = readFileSync("../.github/workflows/deploy.yml", "utf8");
  const migrate = workflow.indexOf("up --ci --service trimmings-migrate");
  const wait = workflow.indexOf("node scripts/wait-for-migrate.mjs");
  const web = workflow.indexOf("up --ci --service trimmings-web");
  assert.ok(migrate > 0 && wait > migrate && web > wait);
});
