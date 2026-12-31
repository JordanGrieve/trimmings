import type { DrawerMode } from "./upsell-config.ts";

/** Where shoppers can see the card, or what stops them. */
export type CardStatus =
  | "drawer"
  | "drawer-and-page"
  | "page"
  /** On the cart page only, because the theme shows no cart drawer. */
  | "page-drawer-off"
  /** On the cart page only, because our app embed is off. */
  | "page-embed-off"
  /** Nowhere, and the app embed alone wouldn't help: the theme shows no drawer. */
  | "nowhere-drawer-off"
  | "nowhere";

/**
 * What Home says about a card that is switched on. `drawerOff` is the theme's own
 * setting (theme-support.ts), null if we can't tell, and only counts for automatic
 * placement: a merchant's own selector may point at a drawer that isn't the theme's.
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
  if (mode === "off") return block ? "page" : "nowhere";
  if (mode === "auto" && drawerOff)
    return block ? "page-drawer-off" : "nowhere-drawer-off";
  if (embed) return block ? "drawer-and-page" : "drawer";
  return block ? "page-embed-off" : "nowhere";
}
