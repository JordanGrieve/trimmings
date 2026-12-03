import { test } from "node:test";
import assert from "node:assert/strict";
import { cancelLegacySubscriptions } from "../app/lib/legacy-subscriptions.ts";
import { LEGACY_PLAN_NAMES, TIERS } from "../app/lib/pricing.ts";

const legacy = {
  id: "gid://shopify/AppSubscription/1",
  name: LEGACY_PLAN_NAMES[0],
};
const current = {
  id: "gid://shopify/AppSubscription/2",
  name: TIERS.basic.name,
};

/** A fake admin.graphql that answers every cancel with `payload` and records the ids. */
function fakeGraphql(payload: unknown) {
  const cancelled: unknown[] = [];
  const graphql = async (
    _query: string,
    opts?: { variables?: Record<string, unknown> },
  ) => {
    cancelled.push(opts?.variables?.id);
    return new Response(
      JSON.stringify({ data: { appSubscriptionCancel: payload } }),
    );
  };
  return { graphql, cancelled };
}

test("cancels only legacy subscriptions, and reports nothing when Shopify accepts", async () => {
  const { graphql, cancelled } = fakeGraphql({ userErrors: [] });
  assert.deepEqual(
    await cancelLegacySubscriptions(graphql, [legacy, current]),
    [],
  );
  assert.deepEqual(cancelled, [legacy.id]);
});

test("returns Shopify's userErrors when a cancel is refused", async () => {
  const { graphql } = fakeGraphql({
    userErrors: [{ message: "Subscription not found" }],
  });
  assert.deepEqual(await cancelLegacySubscriptions(graphql, [legacy]), [
    `${legacy.id}: Subscription not found`,
  ]);
});

test("returns a failure when Shopify gives no answer", async () => {
  const { graphql } = fakeGraphql(null);
  assert.deepEqual(await cancelLegacySubscriptions(graphql, [legacy]), [
    `${legacy.id}: no response from Shopify`,
  ]);
});

test("no legacy subscriptions: no calls", async () => {
  const { graphql, cancelled } = fakeGraphql({ userErrors: [] });
  assert.deepEqual(await cancelLegacySubscriptions(graphql, [current]), []);
  assert.deepEqual(cancelled, []);
});
