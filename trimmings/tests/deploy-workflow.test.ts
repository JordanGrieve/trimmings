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

// The token reaches only the steps that call Railway, never third-party actions such
// as checkout and setup-node (security audit, 2026-12-05). Those are pinned by commit.
test("the Railway token is set per step, and actions are pinned by commit", () => {
  const workflow = readFileSync("../.github/workflows/deploy.yml", "utf8");
  const steps = workflow.split(/^ {6}- /m).slice(1);
  const withToken = steps.filter((s) => /RAILWAY_TOKEN:/.test(s));
  assert.equal(withToken.length, 3);
  for (const step of withToken) assert.match(step, /railway|wait-for-migrate/);
  const jobLevel = workflow.slice(0, workflow.indexOf("    steps:"));
  assert.doesNotMatch(jobLevel, /RAILWAY_TOKEN:/);
  for (const m of workflow.matchAll(/uses: (\S+)/g))
    assert.match(m[1], /@[0-9a-f]{40}$/, `${m[1]} is not pinned by commit`);
});
