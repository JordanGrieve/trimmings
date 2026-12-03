---
name: verify-storefront-card
description: See a change to the Trimmings storefront card working on the dev store and check it meets WCAG 2.2 AA (keyboard, screen reader, phone widths, axe). Use after any change to trimmings/storefront/*, trimmings/extensions/trimmings-cart/*, or the card's settings, and before opening a PR that touches them.
---

# Verify a storefront card change

The card is `trimmings/storefront/trimmings.js` + `trimmings.css`, minified into
`trimmings/extensions/trimmings-cart/assets/` by `npm run build:storefront`, and
loaded by the app embed (`blocks/trimmings-embed.liquid`, cart drawer) or the app
block (`blocks/trimmings-cart-block.liquid`, cart page). It runs inside other
people's themes, so "works in the admin preview" is not enough.

## Rules

- Dev store only: `trimmings-test.myshopify.com`. **Never** AMORIA (byamoria.com),
  the user's live store, and never the claude.ai Shopify connector's store
  (`isav7f-d5`, a real shop).
- The storefront password is `DEV_STORE_PASSWORD` in `trimmings/.env` (local only; not in
  `.env.example`; ask the user if it is missing). Read it into a
  variable; never print it or paste it into a command line that gets logged.
- Never edit the generated `extensions/trimmings-cart/assets/trimmings.{js,css}` by
  hand. Change `storefront/` and rebuild.
- Don't select, approve or start paid plans or trials on any store.

## 1. Automated floor

```bash
cd trimmings
npm run check        # lint, types, tests, build (includes build:storefront)
```

## 2. Get the change onto the dev store

`npm run dev` (Shopify CLI, `--config dev`) pushes the extension to
`trimmings-test` as a dev preview and needs a working local Postgres in `.env`
(see README → Run it locally). From an agent, run it in the background:
`CI=1 npx shopify app dev --config dev --store-password "$PW"`.

If no local database is available, say so in the PR: the admin preview
(`app/components/CardPreview.tsx`, Setup page) runs the same JS/CSS but in a fake
drawer, so it does **not** count as a storefront check.

## 3. Themes to check

| Theme | How to open |
|---|---|
| Horizon 4.5 "Trimmings a11y test" (unpublished, embed saved) | storefront URL + `?preview_theme_id=203783143798` |
| Live Dawn-based "test-data" theme | storefront URL, no parameter |

Check both the **cart drawer** (add any product, open the cart) and the **cart page**
(`/cart`). Add `?trimmings_debug=1` to see which registry entry in `trimmings.js`
placed the card.

## 4. Behaviour

- [ ] The card appears where expected and the theme's checkout button stays visible.
- [ ] Adding from the card adds the line, the drawer/cart updates, and the card drops
      the added product.
- [ ] `/cart.js` shows `"_upsell"` in the new line's `properties`.
- [ ] Variant picker: each option can be chosen and the price updates; sold-out
      products and variants are not offered.
- [ ] Error path: a failed add (e.g. block `/cart/add.js` in the browser) announces
      "Sorry, … could not be added" and re-enables the button.

## 5. Accessibility (WCAG 2.2 AA)

Use the `agent-browser` skill (headless works while the T3 panel is hidden).

Viewports: 1280×800, then 320×640, 375×667, 390×844, 430×932, and 1280 wide at
200% zoom.

- [ ] **axe:** inject `node_modules/axe-core/axe.min.js` into the page and run
      `axe.run(document.querySelector('.trimmings'))`. No violations from our card.
      Violations in the theme itself are not ours, but list them.
- [ ] **Keyboard:** Tab from the drawer's close button through the card to checkout.
      Every control is reachable, in visual order, with a visible focus ring;
      Enter/Space activate buttons; Escape still closes the theme's drawer; focus
      is not lost after an add (it returns to the card, or its heading if the list
      emptied).
- [ ] **Accessibility tree:** the card is a labelled region with a heading; each
      Add button's name includes the product; the option picker has a visible label;
      prices read in a sensible order.
- [ ] **Announcements:** after an add, "<product> added to your cart." is announced
      from a polite live region **inside** the drawer's dialog (screen readers ignore
      content outside an `aria-modal` dialog).
- [ ] **Targets:** every control at least 24×24 px (we aim for 44×44 on phones).
- [ ] **Reflow:** nothing cut off or overlapping at 320 px or at 200% zoom, and
      checkout still reachable without hunting.
- [ ] **Motion:** with `prefers-reduced-motion: reduce` emulated, no transitions.
- [ ] **Contrast:** text 4.5:1, focus ring and borders 3:1 against the theme's
      drawer background (the card inherits theme colours, so check on both themes).

## 6. Screen-reader pass

**NVDA (Windows): agents run it.** From `trimmings/`:

```bash
node scripts/sr-nvda-card.mjs          # local Horizon- and Dawn-style drawers
node scripts/sr-nvda-card.mjs store    # the deployed card on trimmings-test (Horizon preview)
```

It drives a portable NVDA through the card (H to the heading, Tab through link /
option picker / Add, arrow keys, Enter, a failed add, D to the region, Escape) and
checks what NVDA says: "Add <product>, button", "<Option> for <product>, combo box",
"<product> added to your cart." said once and not cut off, "Sorry, <product> could
not be added. Please try again.", focus kept in the drawer, Escape still closing it.
Setup (once, in a scratch folder, no repo dependencies) is in the script's header.
It sends real key presses to the window in front, so leave its Chrome window alone
while it runs (about 2 minutes per target; before every key it checks its own Chrome
is in front, and stops if not). Only one NVDA can run at a time: it refuses to start if one is running. It
needs `DEV_STORE_PASSWORD` for `store` (`ENV_FILE=` to point at the main checkout's
`.env` from a worktree). Paste its PASS/FAIL/NOTE lines into the PR. If you can't
run it (not on Windows, no desktop), list the NVDA steps in ENGINEERING.md §6 for a
human.

**Before a release, not every PR:** list these in the PR as "for a human to run"
unless you ran them:

- **VoiceOver + Safari (macOS):** VO+U → Landmarks/Headings finds the card; VO+Space
  on Add; hear "<product> added to your cart." without focus jumping out of the drawer.
- **VoiceOver (iOS Safari):** swipe through the drawer to the card, double-tap Add,
  hear the announcement; the card fits at 320–430 px with no sideways scroll.

## 7. Report

In the PR: themes and viewports checked, the axe result, the keyboard sweep result,
what was announced, screenshots of the card on a phone width, and anything not
checked (with the reason).
