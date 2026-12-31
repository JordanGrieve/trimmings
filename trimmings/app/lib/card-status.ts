import type { DrawerMode } from "./upsell-config.ts";

/** Where shoppers can see the card. */
export type CardStatus =
  | "drawer"
  | "drawer-and-page"
  | "page"
  /** On the cart page, and it would be in the drawer if the theme showed one. */
  | "page-drawer-off"
  /** On the cart page, and it would be in the drawer if our app embed were on. */
  | "page-embed-off"
  | "nowhere";

/**
 * What Home says about a card that is switched on. The embed alone also puts the card
 * on the cart page (findCartPage in storefront/trimmings.js); the block only lets the
 * merchant choose where. `drawerOff` is the theme's own setting (theme-support.ts), null
 * if we can't tell, and only counts for automatic placement: a merchant's own selector
 * may point at a drawer that isn't the theme's.
 */
export function cardStatus({
  mode,
  embed,
  block,
  drawerOff,
}: {
  mode: DrawerMode;
  embed: boolean;
  block: boolean;
  drawerOff: boolean | null;
}): CardStatus {
  if (!embed && !block) return "nowhere";
  if (mode === "off") return "page";
  // Without the embed, turning the theme's drawer on wouldn't be enough: don't suggest it.
  if (mode === "auto" && drawerOff) return embed ? "page-drawer-off" : "page";
  if (!embed) return "page-embed-off";
  return block ? "drawer-and-page" : "drawer";
}
