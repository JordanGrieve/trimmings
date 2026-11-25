// Themes whose cart drawer trimmings.js already knows (see REGISTRY in
// extensions/trimmings-cart/assets/trimmings.js). Matched on the theme's name,
// which merchants can rename, so this only drives a hint in the admin; the
// storefront script still detects the drawer from the page itself.
// UNVERIFIED until each is tested on a real store.
const KNOWN = ["dawn", "horizon"];

export function isKnownDrawerTheme(name: string): boolean {
  const n = name.toLowerCase();
  return KNOWN.some((k) => n.includes(k));
}
