import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  afterCheck,
  checkTheme,
  DRAWER_FILES,
  drawerTurnedOff,
  hasKnownDrawer,
} from "../app/lib/theme-support.ts";

// Cut down from the themes' own drawer files (2026-12-31).
const DAWN = `<cart-drawer class="drawer"><div id="CartDrawer" class="cart-drawer">
  <div class="drawer__inner" role="dialog"><div class="drawer__footer"></div></div></div></cart-drawer>`;
const HORIZON = `<cart-drawer-component
  class="cart-drawer"><dialog><div class="cart-drawer__items"></div></dialog></cart-drawer-component>`;

const [CART, HEADER] = DRAWER_FILES;
const missing = { filename: HEADER, code: "NOT_FOUND" };
const missingCart = { filename: CART, code: "NOT_FOUND" };
const file = (content?: string, filename = CART) => ({
  filename,
  body: { content },
});

test("a theme is known by its drawer's code, in either file", () => {
  assert.equal(
    hasKnownDrawer({ nodes: [file(DAWN)], userErrors: [missing] }),
    true,
  );
  // Horizon 3.2 to 3.5: only header-actions.liquid exists.
  assert.equal(
    hasKnownDrawer({
      nodes: [file(HORIZON, HEADER)],
      userErrors: [missingCart],
    }),
    true,
  );
  assert.equal(
    hasKnownDrawer({
      nodes: [file(HORIZON), file("<header></header>", HEADER)],
      userErrors: [],
    }),
    true,
  );
});

test("no drawer file (Dawn before 6), or another drawer, is not known", () => {
  assert.equal(
    hasKnownDrawer({ nodes: [], userErrors: [missing, missingCart] }),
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
      hasKnownDrawer({
        nodes: [],
        userErrors: [missing, { filename: CART, code: "TIMEOUT" }],
      }),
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

test("the settings files don't stand in for a drawer file", () => {
  assert.throws(
    () =>
      hasKnownDrawer({
        nodes: [file("{}", "config/settings_data.json")],
        userErrors: [missing],
      }),
    /theme files not read/,
  );
});

const settings = (data: unknown, schema?: string) => ({
  nodes: [
    file(
      `/*\n * IMPORTANT: this file is auto-generated.\n */\n${JSON.stringify(data)}`,
      "config/settings_data.json",
    ),
    ...(schema === undefined
      ? []
      : [file(schema, "config/settings_schema.json")]),
  ],
  userErrors: [],
});
// As in Dawn: options before the default, and more settings after it.
const schema = (id: string, fallback: string) => `[{ "settings": [
  // a comment, which Shopify allows here
  { "type": "select", "id": "${id}", "options": [{ "value": "drawer" }]${fallback} },
  { "type": "text", "id": "next", "default": "page" }
] }]`;

test("the drawer is off when the theme's saved cart type isn't the drawer", () => {
  for (const [type, off] of [
    ["drawer", false],
    ["page", true],
    ["notification", true],
    ["slide-out", false], // a theme's own value: we can't tell
  ] as const)
    assert.equal(
      drawerTurnedOff(settings({ current: { cart_type: type } })),
      off,
      type,
    );
});

test("an untouched preset's cart type counts, not another preset's", () => {
  const presets = {
    Default: { cart_type: "page" },
    Other: { cart_type: "drawer" },
  };
  assert.equal(
    drawerTurnedOff(settings({ current: "Default", presets })),
    true,
  );
  assert.equal(drawerTurnedOff(settings({ current: "Other", presets })), false);
});

test("a cart type never saved has the theme's default", () => {
  const off = (text: string) =>
    drawerTurnedOff(settings({ current: { logo: "x" } }, text));
  assert.equal(off(schema("cart_type", `, "default": "notification"`)), true);
  assert.equal(off(schema("cart_type", `, "default": "drawer"`)), false);
  // No default, or no such setting: never the next setting's value.
  assert.equal(off(schema("cart_type", "")), false);
  assert.equal(off(schema("cart_colour", `, "default": "page"`)), false);
});

test("settings Shopify didn't give us are an error, not an answer", () => {
  assert.throws(
    () => drawerTurnedOff({ nodes: [], userErrors: [] }),
    /settings_data/,
  );
  assert.throws(
    () => drawerTurnedOff(settings({ current: {} })),
    /settings_schema/,
  );
});

test("a broken settings file is an error that doesn't quote it", () => {
  const broken = {
    nodes: [file(`{"secret-note": oops`, "config/settings_data.json")],
    userErrors: [],
  };
  assert.throws(() => drawerTurnedOff(broken), {
    message: "theme settings are not valid JSON",
  });
});

test("the theme check: on, off, unreadable settings, unknown theme", () => {
  const check = (drawer: string, extra: ReturnType<typeof settings>) => {
    const errors: unknown[] = [];
    const result = checkTheme(
      {
        name: "T",
        files: {
          nodes: [file(drawer), ...extra.nodes],
          userErrors: [missing],
        },
      },
      (e) => errors.push(e),
    );
    return { ...result, errors: errors.length };
  };
  const off = settings({ current: { cart_type: "page" } });
  const on = settings({ current: { cart_type: "drawer" } });
  const none = { nodes: [], userErrors: [] };
  const known = { name: "T", supported: true, drawerOff: false, errors: 0 };
  assert.deepEqual(check(DAWN, on), known);
  assert.deepEqual(check(DAWN, off), { ...known, drawerOff: true });
  assert.deepEqual(check(DAWN, none), {
    ...known,
    drawerOff: null,
    errors: 1,
  });
  assert.deepEqual(check("", off), {
    ...known,
    supported: false,
    drawerOff: null,
  });
});

test("only a drawer seen off and then on is 'turned on'", () => {
  const theme = (drawerOff: boolean | null, name = "T", supported = true) => ({
    name,
    supported,
    drawerOff,
  });
  const start = { theme: null, turnedOn: false };
  const off = afterCheck(start, theme(true));
  assert.deepEqual(off, { theme: theme(true), turnedOn: false });
  assert.deepEqual(afterCheck(off, theme(false)), {
    theme: theme(false),
    turnedOn: true,
  });
  assert.equal(afterCheck(start, theme(false)).turnedOn, false);
  // Settings unreadable this time: the warning stays.
  assert.deepEqual(afterCheck(off, theme(null)), off);
  // Another theme published since: nothing carries over.
  assert.deepEqual(afterCheck(off, theme(null, "U")), {
    theme: theme(null, "U"),
    turnedOn: false,
  });
  assert.deepEqual(afterCheck(off, theme(null, "T", false)), {
    theme: theme(null, "T", false),
    turnedOn: false,
  });
});
