/** Where the themes the card knows keep their cart drawer. Horizon 3.2 to 3.5 has it in
 * header-actions; Dawn and Horizon's other versions in cart-drawer. */
export const DRAWER_FILES = [
  "snippets/cart-drawer.liquid",
  "snippets/header-actions.liquid",
];

// What REGISTRY in storefront/trimmings.js looks for on the page, as it appears in the
// theme's own code. The theme's name says nothing: merchants rename themes, others are
// built on Dawn under their own name, and Dawn has had a cart drawer only since 6.0.
// Checked 2026-12-31 against Shopify's published Dawn 1 to 16 and Horizon 2 to 4.5. The
// card itself was tested on Horizon 4.5 and trimmings-test's Dawn-based theme.
const DRAWERS = [
  [/<cart-drawer[\s>]/, /[\s"']drawer__footer[\s"']/], // Dawn
  [/<cart-drawer-component[\s>]/, /[\s"']cart-drawer__items[\s"']/], // Horizon
];

/** The Admin API's answer for DRAWER_FILES. */
export interface ThemeFiles {
  nodes: { body: { content?: string } }[];
  userErrors: { code: string }[];
}

/** Whether the card knows this theme's cart drawer. Throws if Shopify couldn't give us
 * the files, so "couldn't look" is never shown as "not supported". Only drives a hint
 * in the admin; the card finds the drawer from the page. */
export function hasKnownDrawer(files: ThemeFiles | null): boolean {
  const sources = files?.nodes.map((n) => n.body.content) ?? [];
  if (sources.some((s) => DRAWERS.some((d) => d.every((m) => m.test(s ?? "")))))
    return true;
  const missing =
    files?.userErrors.filter((u) => u.code === "NOT_FOUND").length ?? 0;
  const read = sources.filter((s) => s !== undefined).length;
  if (read + missing < DRAWER_FILES.length) {
    const codes = files?.userErrors.map((u) => u.code).join() || "no content";
    throw new Error(`theme files not read: ${codes}`);
  }
  return false;
}
