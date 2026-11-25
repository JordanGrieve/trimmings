import { test } from "node:test";
import assert from "node:assert/strict";
import { formatMinor, toMinor } from "../app/lib/money.ts";
import { defaultConfig, validateConfig } from "../app/lib/upsell-config.ts";

test("toMinor handles 2-, 0- and 3-decimal currencies", () => {
  assert.equal(toMinor("22.50", "GBP"), 2250n);
  assert.equal(toMinor("22.5", "USD"), 2250n);
  assert.equal(toMinor("1500", "JPY"), 1500n);
  assert.equal(toMinor("1.234", "KWD"), 1234n);
  assert.equal(toMinor("-3.10", "EUR"), -310n);
});

test("formatMinor round-trips", () => {
  assert.equal(formatMinor("2250", "GBP"), "£22.50");
});

test("validateConfig accepts a good config and clamps values", () => {
  const c = { ...defaultConfig("abc123"), source: { mode: "collection", collectionId: "gid://shopify/Collection/1", productIds: [] }, maxItems: 99 };
  const { config, errors } = validateConfig(c);
  assert.deepEqual(errors, {});
  assert.equal(config!.maxItems, 3); // row style caps at 3
});

test("validateConfig rejects missing source, bad ids and empty text", () => {
  const c = { ...defaultConfig("x"), heading: "  ", source: { mode: "products", collectionId: null, productIds: ["javascript:alert(1)"] } };
  const { config, errors } = validateConfig(c);
  assert.equal(config, undefined);
  assert.ok(errors.source);
  assert.ok(errors.heading);
});

test("validateConfig strips HTML-ish characters from the drawer selector", () => {
  const c = { ...defaultConfig("x"), source: { mode: "collection", collectionId: "gid://shopify/Collection/1", productIds: [] }, drawer: { mode: "selector", selector: "<img onerror=x>.foo" } };
  const { config } = validateConfig(c);
  assert.equal(config!.drawer.selector, "img onerror=x.foo");
});
