/** The theme file that holds the cart drawer in both themes the card knows. */
export const DRAWER_FILE = "snippets/cart-drawer.liquid";

// What REGISTRY in storefront/trimmings.js looks for on the page, as it appears in the
// theme's own code. The theme's name says nothing: merchants rename themes, others are
// built on Dawn under their own name, and Dawn had no cart drawer in its first versions.
// Checked 2026-12-31 against Dawn 1, 3 (no drawer), 7, 15 and 16, the Dawn-based theme on
// trimmings-test, and Horizon 4.5. The card itself was tested on the last two.
const DRAWERS = [
  ["<cart-drawer", "drawer__footer"], // Dawn
  ["cart-drawer-component", "cart-drawer__items"], // Horizon
];

/** Whether the card knows the drawer in this theme's DRAWER_FILE (undefined: no such
 * file). Only drives a hint in the admin; the card finds the drawer from the page. */
export function hasKnownDrawer(source: string | undefined): boolean {
  return DRAWERS.some((marks) => marks.every((m) => source?.includes(m)));
}
