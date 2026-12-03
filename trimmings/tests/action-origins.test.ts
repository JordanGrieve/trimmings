import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";

import config from "../react-router.config.ts";

// Behind Railway's HTTPS proxy the app sees http:// requests, so React Router only accepts
// an admin form post if the app's host is in allowedActionOrigins (react-router.config.ts).
// Without it every Setup save failed with a 400 on staging (2026-12-03).
test("every deployed app URL may post actions", () => {
  const tomls = readdirSync(".").filter((f) =>
    /^shopify\.app.*\.toml$/.test(f),
  );
  const hosts = tomls
    .map(
      (f) =>
        readFileSync(f, "utf8").match(/^application_url\s*=\s*"([^"]+)"/m)?.[1],
    )
    .filter((url): url is string => !!url && !url.includes("shopify.dev"))
    .map((url) => new URL(url).host);

  assert.ok(
    hosts.length >= 2,
    `expected production and staging URLs, got ${hosts}`,
  );
  const allowed = config.allowedActionOrigins;
  for (const host of hosts) {
    assert.ok(
      allowed?.includes(host),
      `${host} is missing from allowedActionOrigins`,
    );
  }
});
