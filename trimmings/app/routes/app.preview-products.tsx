import type { LoaderFunctionArgs } from "react-router";
import { authenticate } from "../shopify.server";

// Resource route for the admin preview: the merchant's real products, shaped exactly
// like the storefront's `trimmings-data` JSON so the same trimmings.js renders them.

export interface PreviewProduct {
  id: number;
  title: string;
  url: string;
  available: boolean;
  image: string | null;
  imageAlt: string;
  variants: { id: number; title: string; available: boolean; price: string; compareAt: string | null }[];
}

interface Node {
  id: string;
  title: string;
  status?: string;
  featuredMedia: { preview: { image: { url: string; altText: string | null } | null } | null } | null;
  variants: { nodes: { id: string; title: string; price: string; compareAtPrice: string | null; availableForSale: boolean }[] };
}

const PRODUCT_FIELDS = `
  id title status
  featuredMedia { preview { image { url(transform: { maxWidth: 240 }) altText } } }
  variants(first: 6) { nodes { id title price compareAtPrice availableForSale } }
`;

const GID = /^gid:\/\/shopify\/(Collection|Product)\/\d+$/;

export const loader = async ({ request }: LoaderFunctionArgs) => {
  const { admin } = await authenticate.admin(request);
  const url = new URL(request.url);
  const collectionId = url.searchParams.get("collectionId");
  const productIds = url.searchParams.getAll("productId").filter((id) => GID.test(id)).slice(0, 10);

  let nodes: Node[] = [];
  let currency = "USD";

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
      data?: { shop: { currencyCode: string }; collection: { products: { nodes: Node[] } } | null };
    };
    currency = json.data?.shop.currencyCode ?? currency;
    nodes = json.data?.collection?.products.nodes ?? [];
  } else if (productIds.length) {
    const res = await admin.graphql(
      `#graphql
      query TrimmingsPreviewProducts($ids: [ID!]!) {
        shop { currencyCode }
        nodes(ids: $ids) { ... on Product { ${PRODUCT_FIELDS} } }
      }`,
      { variables: { ids: productIds } },
    );
    const json = (await res.json()) as { data?: { shop: { currencyCode: string }; nodes: (Node | null)[] } };
    currency = json.data?.shop.currencyCode ?? currency;
    nodes = (json.data?.nodes ?? []).filter((n): n is Node => !!n?.id);
  }

  const fmt = new Intl.NumberFormat("en-GB", { style: "currency", currency });
  const num = (gid: string) => Number(gid.split("/").pop());

  const products: PreviewProduct[] = nodes
    .filter((n) => !n.status || n.status === "ACTIVE")
    .map((n) => {
      const variants = n.variants.nodes.map((v) => ({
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
        available: variants.some((v) => v.available),
        image: image?.url ?? null,
        imageAlt: image?.altText ?? n.title,
        variants,
      };
    });

  return { products };
};
