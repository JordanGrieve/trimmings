import { test } from "node:test";
import assert from "node:assert/strict";
import { formatMinor, toMinor } from "../app/lib/money.ts";
import {
  buyableVariants,
  defaultConfig,
  validateConfig,
} from "../app/lib/upsell-config.ts";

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
  const c = {
    ...defaultConfig("abc123"),
    source: {
      mode: "collection",
      collectionId: "gid://shopify/Collection/1",
      productIds: [],
    },
    maxItems: 99,
  };
  const { config, errors } = validateConfig(c);
  assert.deepEqual(errors, {});
  assert.equal(config!.maxItems, 3); // row style caps at 3
});

test("validateConfig rejects missing source, bad ids and empty text", () => {
  const c = {
    ...defaultConfig("x"),
    heading: "  ",
    source: {
      mode: "products",
      collectionId: null,
      productIds: ["javascript:alert(1)"],
    },
  };
  const { config, errors } = validateConfig(c);
  assert.equal(config, undefined);
  assert.ok(errors.source);
  assert.ok(errors.heading);
});

test("validateConfig strips HTML-ish characters from the drawer selector", () => {
  const c = {
    ...defaultConfig("x"),
    source: {
      mode: "collection",
      collectionId: "gid://shopify/Collection/1",
      productIds: [],
    },
    drawer: { mode: "selector", selector: "<img onerror=x>.foo" },
  };
  const { config } = validateConfig(c);
  assert.equal(config!.drawer.selector, "img onerror=x.foo");
});

test("the default config (store best sellers) is valid with nothing picked", () => {
  const { config, errors } = validateConfig(defaultConfig("abc123"));
  assert.deepEqual(errors, {});
  assert.equal(config!.source.mode, "bestsellers");
});

test("the cart-matched source is kept and needs nothing picked", () => {
  const c = defaultConfig("x");
  c.source.mode = "matched";
  const { config, errors } = validateConfig(c);
  assert.deepEqual(errors, {});
  assert.equal(config!.source.mode, "matched");
});

test("validateConfig falls back to best sellers for an unknown source", () => {
  const c = {
    ...defaultConfig("x"),
    source: { mode: "everything", collectionId: null, productIds: [] },
  };
  assert.equal(validateConfig(c).config!.source.mode, "bestsellers");
});

test("requestLocale prefers Shopify's param, then Accept-Language, else en-US", async () => {
  const { requestLocale } = await import("../app/lib/money.ts");
  const req = (url: string, lang?: string) =>
    new Request(
      url,
      lang ? { headers: { "accept-language": lang } } : undefined,
    );
  assert.equal(
    requestLocale(req("https://x.test/app?locale=fr-CA", "en-GB")),
    "fr-CA",
  );
  assert.equal(
    requestLocale(req("https://x.test/app", "de-DE,de;q=0.9")),
    "de-DE",
  );
  assert.equal(
    requestLocale(req("https://x.test/app?locale=%3Cbad%3E")),
    "en-US",
  );
});

test("sold-out options don't use up the 25 the card shows", () => {
  const v = (id: number, availableForSale: boolean) => ({
    id,
    availableForSale,
  });
  const soldOut = Array.from({ length: 25 }, (_, i) => v(i, false));
  assert.deepEqual(buyableVariants([...soldOut, v(25, true)]), [v(25, true)]);
  assert.deepEqual(buyableVariants(soldOut), []);
  const many = Array.from({ length: 30 }, (_, i) => v(i, true));
  assert.deepEqual(buyableVariants(many), many.slice(0, 25));
});
