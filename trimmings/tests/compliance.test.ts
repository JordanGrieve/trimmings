import { test } from "node:test";
import assert from "node:assert/strict";
import {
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

test("shop/redact deletes only a shop that is still uninstalled", () => {
  assert.equal(shopRedactAction("uninstalled"), "delete");
  // Reinstalled within the 48 hours (or a forged request): keep everything.
  assert.equal(shopRedactAction("active"), "keep");
  assert.equal(shopRedactAction(""), "keep");
});
