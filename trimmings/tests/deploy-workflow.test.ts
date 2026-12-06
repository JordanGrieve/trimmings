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

// The token reaches only the steps that call Railway, never third-party code: not the
// actions (pinned by commit), not npm installs (the CLI is installed in an earlier
// step), and never the environment of later steps (security audit, 2026-12-05).
test("the Railway token reaches only the steps that run Railway", () => {
  const workflow = readFileSync("../.github/workflows/deploy.yml", "utf8");
  const steps = workflow.split(/^ {6}- /m).slice(1);
  const jobLevel = workflow.slice(0, workflow.indexOf("    steps:"));
  assert.doesNotMatch(jobLevel, /secrets\.RAILWAY_TOKEN/);
  const withToken = steps.filter((s) => /secrets\.RAILWAY_TOKEN/.test(s));
  assert.equal(withToken.length, 3);
  for (const step of withToken) {
    assert.doesNotMatch(step, /^\s*uses:/m, "an action must not get the token");
    // Only as a step environment variable (10 spaces: under `env:`), never `with:`.
    const uses = [...step.matchAll(/secrets\.RAILWAY_TOKEN/g)].length;
    const asEnv = [
      ...step.matchAll(
        /^ {10}RAILWAY_TOKEN: \$\{\{ secrets\.RAILWAY_TOKEN \}\}$/gm,
      ),
    ].length;
    assert.equal(asEnv, uses);
    assert.match(step, /^ {8}env:$/m);
    assert.match(step, /^\s+(railway |status=\$\(railway )/m);
    assert.doesNotMatch(
      step,
      /npx|npm (install|i|ci)\b|GITHUB_ENV|GITHUB_OUTPUT/,
    );
  }
});

test("every workflow pins its actions by commit", () => {
  for (const file of ["deploy.yml", "trimmings-ci.yml"]) {
    const workflow = readFileSync(`../.github/workflows/${file}`, "utf8");
    for (const m of workflow.matchAll(/uses: (\S+)/g))
      assert.match(
        m[1],
        /@[0-9a-f]{40}$/,
        `${file}: ${m[1]} is not pinned by commit`,
      );
  }
});
