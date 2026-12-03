import { test } from "node:test";
import assert from "node:assert/strict";

import { reportError } from "../app/lib/monitoring.server.ts";

// Shopify's HTTP errors are thrown as a Response. Reported as-is they read
// "[object Response]" (Sentry TRIMMINGS-2, the reconcile job), so nobody could see
// which status Shopify answered.
test("reportError names a Shopify Response by its status", (t) => {
  const lines: string[] = [];
  t.mock.method(console, "error", (line: string) => lines.push(line));
  reportError(new Response(null, { status: 502 }), "job reconcile-orders", {
    shop: "trimmings-test.myshopify.com",
  });
  assert.equal(lines.length, 1);
  assert.match(lines[0], /job reconcile-orders: .*Shopify answered HTTP 502/);
  assert.doesNotMatch(lines[0], /object Response/);
});
