import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { hasKnownDrawer } from "../app/lib/theme-support.ts";

// Cut down from each theme's snippets/cart-drawer.liquid (2026-12-31).
const DAWN = `<cart-drawer class="drawer"><div id="CartDrawer" class="cart-drawer">
  <div class="drawer__inner" role="dialog"><div class="drawer__footer"></div></div></div></cart-drawer>`;
const HORIZON = `<cart-drawer-component class="cart-drawer"><dialog>
  <div class="cart-drawer__items"></div></dialog></cart-drawer-component>`;

test("a theme is known by its drawer's code, whatever its name", () => {
  assert.equal(hasKnownDrawer(DAWN), true);
  assert.equal(hasKnownDrawer(HORIZON), true);
});

test("no drawer file (Dawn before its drawer), or another drawer, is not known", () => {
  assert.equal(hasKnownDrawer(undefined), false);
  assert.equal(hasKnownDrawer(""), false);
  assert.equal(
    hasKnownDrawer(`<div class="cart-drawer"><footer></footer></div>`),
    false,
  );
  // Half of one: the card couldn't place itself.
  assert.equal(hasKnownDrawer("<cart-drawer></cart-drawer>"), false);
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
