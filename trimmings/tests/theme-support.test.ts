import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { hasKnownDrawer } from "../app/lib/theme-support.ts";

// Cut down from the themes' own drawer files (2026-12-31).
const DAWN = `<cart-drawer class="drawer"><div id="CartDrawer" class="cart-drawer">
  <div class="drawer__inner" role="dialog"><div class="drawer__footer"></div></div></div></cart-drawer>`;
const HORIZON = `<cart-drawer-component
  class="cart-drawer"><dialog><div class="cart-drawer__items"></div></dialog></cart-drawer-component>`;

const missing = { code: "NOT_FOUND" };
const file = (content?: string) => ({ body: { content } });

test("a theme is known by its drawer's code, in either file", () => {
  assert.equal(
    hasKnownDrawer({ nodes: [file(DAWN)], userErrors: [missing] }),
    true,
  );
  // Horizon 3.2 to 3.5: only header-actions.liquid exists.
  assert.equal(
    hasKnownDrawer({ nodes: [file(HORIZON)], userErrors: [missing] }),
    true,
  );
  assert.equal(
    hasKnownDrawer({
      nodes: [file(HORIZON), file("<header></header>")],
      userErrors: [],
    }),
    true,
  );
});

test("no drawer file (Dawn before 6), or another drawer, is not known", () => {
  assert.equal(
    hasKnownDrawer({ nodes: [], userErrors: [missing, missing] }),
    false,
  );
  for (const other of [
    "",
    `<div class="cart-drawer"><footer></footer></div>`,
    "<cart-drawer></cart-drawer>", // half of one: the card couldn't place itself
    `<cart-drawer-panel><div class="cart-drawer__footer"></div></cart-drawer-panel>`,
  ])
    assert.equal(
      hasKnownDrawer({ nodes: [file(other)], userErrors: [missing] }),
      false,
      other,
    );
});

test("files Shopify didn't give us are an error, not an answer", () => {
  assert.throws(() => hasKnownDrawer(null), /no content/);
  assert.throws(() => hasKnownDrawer({ nodes: [], userErrors: [] }));
  // Too large to send as text: Shopify answers with a URL instead.
  assert.throws(() =>
    hasKnownDrawer({ nodes: [file()], userErrors: [missing] }),
  );
  assert.throws(
    () =>
      hasKnownDrawer({ nodes: [], userErrors: [missing, { code: "TIMEOUT" }] }),
    /TIMEOUT/,
  );
});

test("the card looks for the same drawers", () => {
  const card = readFileSync(
    new URL("../storefront/trimmings.js", import.meta.url),
    "utf8",
  );
  for (const part of [
    'root: "cart-drawer",',
    '".drawer__footer"',
    'root: "cart-drawer-component"',
    '".cart-drawer__items"',
  ])
    assert.ok(card.includes(part), part);
});
