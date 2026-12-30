// Shared (client + server) definition of the merchant's upsell settings.
// The same JSON is written to the app-owned `trimmings.config` metafield and read
// by the theme app extension (extensions/trimmings-cart).

export type CardStyle = "row" | "carousel" | "grid";
export type ButtonStyle = "outline" | "filled";
// "matched": Shopify's recommendations for what's in the cart, fetched on the storefront
// (storefront/trimmings-match.js), with the best sellers list filling any gaps.
export const SOURCE_MODES = [
  "bestsellers",
  "matched",
  "collection",
  "products",
] as const;
export type SourceMode = (typeof SOURCE_MODES)[number];

/** Sources backed by the store's best sellers: nothing for the merchant to pick. */
export const usesBestSellers = (mode: SourceMode): boolean =>
  mode === "bestsellers" || mode === "matched";
export type DrawerMode = "auto" | "selector" | "off";

export interface UpsellConfig {
  v: 1;
  enabled: boolean;
  offerId: string;
  source: {
    mode: SourceMode;
    collectionId: string | null;
    productIds: string[];
  };
  style: CardStyle;
  heading: string;
  buttonText: string;
  buttonStyle: ButtonStyle;
  showCompareAt: boolean;
  maxItems: number;
  drawer: { mode: DrawerMode; selector: string };
}

export const MAX_PICKED_PRODUCTS = 10;

export function defaultConfig(offerId: string): UpsellConfig {
  return {
    v: 1,
    enabled: false,
    offerId,
    // Zero setup: the store's own best sellers, so a new merchant sees real products
    // in the preview straight away.
    source: { mode: "bestsellers", collectionId: null, productIds: [] },
    style: "row",
    heading: "You may also like",
    buttonText: "Add",
    buttonStyle: "outline",
    showCompareAt: true,
    maxItems: 3,
    drawer: { mode: "auto", selector: "" },
  };
}

const GID = /^gid:\/\/shopify\/(Collection|Product)\/\d+$/;

/** Validate untrusted input (from the admin form). Returns errors by field. */
export function validateConfig(input: unknown): {
  config?: UpsellConfig;
  errors: Record<string, string>;
} {
  const errors: Record<string, string> = {};
  const c = input as Partial<UpsellConfig> | null;
  if (!c || typeof c !== "object")
    return { errors: { form: "Invalid settings" } };

  const text = (v: unknown, max: number) =>
    typeof v === "string" ? v.trim().slice(0, max) : "";

  const style = (["row", "carousel", "grid"] as const).includes(
    c.style as CardStyle,
  )
    ? (c.style as CardStyle)
    : null;
  if (!style) errors.style = "Choose a card style";

  const mode: SourceMode = SOURCE_MODES.includes(c.source?.mode as SourceMode)
    ? (c.source!.mode as SourceMode)
    : "bestsellers";
  const collectionId =
    typeof c.source?.collectionId === "string" &&
    GID.test(c.source.collectionId)
      ? c.source.collectionId
      : null;
  const productIds = Array.isArray(c.source?.productIds)
    ? c.source!.productIds.filter(
        (id) => typeof id === "string" && GID.test(id),
      )
    : [];

  if (mode === "collection" && !collectionId)
    errors.source = "Pick a collection";
  if (mode === "products" && productIds.length === 0)
    errors.source = "Pick at least one product";
  if (productIds.length > MAX_PICKED_PRODUCTS)
    errors.source = `Pick up to ${MAX_PICKED_PRODUCTS} products`;

  const heading = text(c.heading, 60);
  const buttonText = text(c.buttonText, 20);
  if (!heading) errors.heading = "Add a heading";
  if (!buttonText) errors.buttonText = "Add button text";

  const drawerMode = (["auto", "selector", "off"] as const).includes(
    c.drawer?.mode as DrawerMode,
  )
    ? (c.drawer!.mode as DrawerMode)
    : "auto";
  // Only a plain CSS selector; it is used with querySelector, never as HTML.
  const selector = text(c.drawer?.selector, 120).replace(/[<>{}]/g, "");
  if (drawerMode === "selector" && !selector)
    errors.selector = "Enter a CSS selector";

  if (Object.keys(errors).length) return { errors };

  return {
    errors,
    config: {
      v: 1,
      enabled: c.enabled === true,
      offerId: text(c.offerId, 16),
      source: {
        mode,
        collectionId,
        productIds: productIds.slice(0, MAX_PICKED_PRODUCTS),
      },
      style: style!,
      heading,
      buttonText,
      buttonStyle: c.buttonStyle === "filled" ? "filled" : "outline",
      showCompareAt: c.showCompareAt !== false,
      maxItems: Math.min(
        Math.max(Number(c.maxItems) || 3, 1),
        style === "row" ? 3 : 8,
      ),
      drawer: { mode: drawerMode, selector },
    },
  };
}

/** What the card offers for a product, as trimmings-data.liquid does it: only options
 * that can be bought, up to 25. Pick first, then cut: sold-out ones don't use up places. */
export function buyableVariants<T extends { availableForSale: boolean }>(
  variants: T[],
): T[] {
  return variants.filter((v) => v.availableForSale).slice(0, 25);
}
