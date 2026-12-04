import { test } from "node:test";
import assert from "node:assert/strict";
import { ordersToRedact } from "../app/lib/compliance.ts";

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
