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
  assert.equal(cardStatus(base), "drawer");
  assert.equal(cardStatus({ ...base, block: true }), "drawer-and-page");
  assert.equal(
    cardStatus({ ...base, embed: false, block: true }),
    "page-embed-off",
  );
  assert.equal(cardStatus({ ...base, embed: false }), "nowhere");
});

test("a theme with its cart drawer off never counts as showing the card in it", () => {
  for (const embed of [true, false]) {
    const off = { ...base, embed, drawerOff: true };
    assert.equal(cardStatus(off), "nowhere-drawer-off");
    assert.equal(cardStatus({ ...off, block: true }), "page-drawer-off");
  }
});

test("not knowing the theme's setting raises no alarm", () => {
  assert.equal(cardStatus({ ...base, drawerOff: null }), "drawer");
});

test("the theme's drawer doesn't matter to a custom selector or cart page only", () => {
  const off = { ...base, drawerOff: true };
  assert.equal(cardStatus({ ...off, mode: "selector" }), "drawer");
  assert.equal(cardStatus({ ...off, mode: "off" }), "nowhere");
  assert.equal(cardStatus({ ...off, mode: "off", block: true }), "page");
});
