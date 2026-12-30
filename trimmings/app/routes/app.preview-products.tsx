import type {
  ClientLoaderFunctionArgs,
  LoaderFunctionArgs,
} from "react-router";
import { authenticate } from "../shopify.server";
import { handleBestEffortError } from "../lib/monitoring.server";
import { resolveUpsellSource } from "../models/shop.server";
import { defaultConfig } from "../lib/upsell-config";
import { requestLocale } from "../lib/money";
import { loadOrFallback } from "../lib/setup-draft";

// Resource route for the admin preview: the merchant's real products, shaped exactly
// like the storefront's `trimmings-data` JSON so the same trimmings.js renders them.

export interface PreviewProduct {
  id: number;
  title: string;
  url: string;
  available: boolean;
  image: string | null;
  imageAlt: string;
  /** Option names, e.g. ["Size", "Color"] (the card's variant picker label). */
  options: string[];
  variants: {
    id: number;
    title: string;
    available: boolean;
    price: string;
    compareAt: string | null;
  }[];
}

interface Node {
  id: string;
  title: string;
  status?: string;
  requiresSellingPlan?: boolean;
  options?: { name: string }[];
  featuredMedia: {
    preview: { image: { url: string; altText: string | null } | null } | null;
  } | null;
  variants: {
    nodes: {
      id: string;
      title: string;
      price: string;
      compareAtPrice: string | null;
      availableForSale: boolean;
    }[];
  };
}

const PRODUCT_FIELDS = `
  id title status requiresSellingPlan
  options(first: 3) { name }
  featuredMedia { preview { image { url(transform: { maxWidth: 240 }) altText } } }
  variants(first: 100) { nodes { id title price compareAtPrice availableForSale } }
`;

const GID = /^gid:\/\/shopify\/(Collection|Product)\/\d+$/;

const PRODUCTS_BY_ID = `#graphql
  query TrimmingsPreviewProducts($ids: [ID!]!) {
    shop { currencyCode }
    nodes(ids: $ids) { ... on Product { ${PRODUCT_FIELDS} } }
  }`;

/** What Setup gets when the preview can't load: it shows sample products and says so. */
const UNAVAILABLE = {
  products: [] as PreviewProduct[],
  fallback: null,
  failed: true,
};

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { admin, session } = await authenticate.admin(request);
  // The preview is a nice-to-have: if Shopify errors, show sample products rather
  // than taking the whole setup page down with it.
  try {
    return await loadPreview(admin, session.shop, request);
  } catch (e) {
    // Shopify's other HTTP errors (5xx, throttling) too: reported, then samples.
    handleBestEffortError(e, "preview products", session.shop);
    return UNAVAILABLE;
  }
};

/**
 * Runs in the browser around the loader (Setup's `fetcher.load`). Without it, a
 * request that fails before the loader can answer (connection dropped, Railway down
 * or mid-deploy, a 5xx) throws into the error boundary and replaces the Setup form.
 */
export const clientLoader = ({ serverLoader }: ClientLoaderFunctionArgs) =>
  loadOrFallback(() => serverLoader<typeof loader>(), UNAVAILABLE);

// The preview depends only on its own URL, not on the saved settings, so a save
// never needs it reloaded (and offline, the reload would only fail).
export const shouldRevalidate = () => false;

async function loadPreview(
  admin: Awaited<ReturnType<typeof authenticate.admin>>["admin"],
  shop: string,
  request: Request,
) {
  const url = new URL(request.url);
  const collectionId = url.searchParams.get("collectionId");
  let productIds = url.searchParams
    .getAll("productId")
    .filter((id) => GID.test(id))
    .slice(0, 10);

  let nodes: Node[] = [];
  let currency = "USD";
  // Set when best sellers had too little to go on and newest products filled in.
  let fallback: "newest" | null = null;

  if (url.searchParams.get("source") === "bestsellers") {
    // Exactly what the storefront will get (same resolver as saving).
    const resolved = await resolveUpsellSource(admin, shop, {
      ...defaultConfig(""),
      source: { mode: "bestsellers", collectionId: null, productIds: [] },
    });
    productIds = resolved.ids.slice(0, 8);
    fallback = resolved.fallback;
  }

  if (collectionId && GID.test(collectionId)) {
    const res = await admin.graphql(
      `#graphql
      query TrimmingsPreviewCollection($id: ID!) {
        shop { currencyCode }
        collection(id: $id) { products(first: 8, sortKey: BEST_SELLING) { nodes { ${PRODUCT_FIELDS} } } }
      }`,
      { variables: { id: collectionId } },
    );
    const json = (await res.json()) as {
      data?: {
        shop: { currencyCode: string };
        collection: { products: { nodes: Node[] } } | null;
      };
    };
    currency = json.data?.shop.currencyCode ?? currency;
    nodes = json.data?.collection?.products.nodes ?? [];
  } else if (productIds.length) {
    const res = await admin.graphql(PRODUCTS_BY_ID, {
      variables: { ids: productIds },
    });
    const json = (await res.json()) as {
      data?: { shop: { currencyCode: string }; nodes: (Node | null)[] };
    };
    currency = json.data?.shop.currencyCode ?? currency;
    nodes = (json.data?.nodes ?? []).filter((n): n is Node => !!n?.id);
  }

  const fmt = new Intl.NumberFormat(requestLocale(request), {
    style: "currency",
    currency,
  });
  const num = (gid: string) => Number(gid.split("/").pop());

  const products: PreviewProduct[] = nodes
    .filter((n) => !n.status || n.status === "ACTIVE")
    .map((n) => {
      // As the store: up to 25 options that can be bought.
      const buyable = n.variants.nodes
        .filter((v) => v.availableForSale)
        .slice(0, 25);
      const variants = buyable.map((v) => ({
        id: num(v.id),
        title: v.title,
        available: v.availableForSale,
        price: fmt.format(Number(v.price)),
        compareAt:
          v.compareAtPrice && Number(v.compareAtPrice) > Number(v.price)
            ? fmt.format(Number(v.compareAtPrice))
            : null,
      }));
      const image = n.featuredMedia?.preview?.image ?? null;
      return {
        id: num(n.id),
        title: n.title,
        url: "#",
        available: !n.requiresSellingPlan && variants.length > 0,
        image: image?.url ?? null,
        imageAlt: image?.altText ?? n.title,
        options: (n.options ?? []).map((o) => o.name),
        variants,
      };
    });

  return { products, fallback, failed: false };
}
