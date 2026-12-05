import { test } from "node:test";
import assert from "node:assert/strict";
import {
  installedFrom,
  ordersRequested,
  ordersToRedact,
  shopRedactAction,
} from "../app/lib/compliance.ts";

test("customers/redact: the named orders, as whole positive IDs only", () => {
  assert.deepEqual(
    ordersToRedact({ orders_to_redact: [299938, 280263, "220458"] }),
    [299938n, 280263n, 220458n],
  );
  // Untrusted input: anything that isn't a whole, positive ID is dropped.
  assert.deepEqual(
    ordersToRedact({
      orders_to_redact: [0, -1, 1.5, "1e3", "12a", null, {}, 1e21, 7],
    }),
    [7n],
  );
  assert.deepEqual(ordersToRedact({}), []);
  assert.deepEqual(ordersToRedact({ orders_to_redact: "1" }), []);
  assert.deepEqual(ordersToRedact(null), []);
});

test("customers/data_request: the requested orders, parsed the same way", () => {
  assert.deepEqual(
    ordersRequested({ orders_requested: [299938, "280263", -4, "x"] }),
    [299938n, 280263n],
  );
  // Each topic reads only its own key.
  assert.deepEqual(ordersRequested({ orders_to_redact: [1] }), []);
  assert.deepEqual(ordersToRedact({ orders_requested: [1] }), []);
});

test("shop/redact: delete only what Shopify or our record says is uninstalled", () => {
  // Our record says uninstalled: delete, whatever Shopify says.
  assert.equal(shopRedactAction("uninstalled", false), "delete");
  assert.equal(shopRedactAction("uninstalled", "unknown"), "delete");
  // app/uninstalled never arrived, but Shopify refuses our token: the app is gone.
  assert.equal(shopRedactAction("active", false), "delete");
  // Shopify still accepts our token: the store reinstalled, keep everything.
  assert.equal(shopRedactAction("active", true), "keep");
  // Couldn't tell (Shopify or the network failed): let Shopify send it again.
  assert.equal(shopRedactAction("active", "unknown"), "retry");
});

test("only a missing session or a 401 counts as uninstalled", () => {
  assert.equal(installedFrom("ok"), true);
  assert.equal(installedFrom("no-session"), false);
  assert.equal(installedFrom(401), false);
  // Regression: a failed token refresh arrives as a 500 and must never read as
  // uninstalled, or a transient failure would delete a live shop.
  for (const transient of [500, 502, 429, 403, 402, "error"] as const)
    assert.equal(installedFrom(transient), "unknown");
});
