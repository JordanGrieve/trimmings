import { test } from "node:test";
import assert from "node:assert/strict";
import { cardStatus } from "../app/lib/card-status.ts";

const base = {
  mode: "auto",
  embed: true,
  block: false,
  drawerOff: false,
} as const;

test("the card is where the theme has it switched on", () => {
  assert.equal(cardStatus(base), "drawer-and-page");
  assert.equal(cardStatus({ ...base, block: true }), "drawer-and-page");
  assert.equal(
    cardStatus({ ...base, embed: false, block: true }),
    "page-embed-off",
  );
  assert.equal(cardStatus({ ...base, embed: false }), "nowhere");
});

test("a theme with its cart drawer off never counts as showing the card in it", () => {
  const off = { ...base, drawerOff: true };
  // The embed puts the card on the cart page by itself.
  assert.equal(cardStatus(off), "page-drawer-off");
  assert.equal(cardStatus({ ...off, block: true }), "page-drawer-off");
  assert.equal(cardStatus({ ...off, embed: false, block: true }), "page");
  assert.equal(cardStatus({ ...off, embed: false }), "nowhere");
});

test("not knowing the theme's setting raises no alarm", () => {
  assert.equal(cardStatus({ ...base, drawerOff: null }), "drawer-and-page");
});

test("the theme's drawer doesn't matter to a custom selector or cart page only", () => {
  const off = { ...base, drawerOff: true };
  assert.equal(cardStatus({ ...off, mode: "selector" }), "drawer-and-page");
  // "Cart page only" needs either the embed or the block, not both.
  assert.equal(cardStatus({ ...off, mode: "off" }), "page");
  const noEmbed = { ...off, mode: "off", embed: false } as const;
  assert.equal(cardStatus({ ...noEmbed, block: true }), "page");
  assert.equal(cardStatus(noEmbed), "nowhere");
});
