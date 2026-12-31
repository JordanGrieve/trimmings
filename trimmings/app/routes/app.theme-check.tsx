import type { LoaderFunctionArgs } from "react-router";
import { authenticate } from "../shopify.server";
import { handleBestEffortError } from "../lib/monitoring.server";
import {
  checkTheme,
  THEME_FILES,
  type ThemeCheck,
  type ThemeFiles,
} from "../lib/theme-support";

// Resource route for Setup's last step and Home's status, fetched by
// app/lib/use-theme-check.ts. Its own route so they can ask again when the merchant
// comes back from the theme editor without reloading the page's data.

export const loader = async ({
  request,
}: LoaderFunctionArgs): Promise<ThemeCheck | null> => {
  const { admin, session } = await authenticate.admin(request);
  // Best-effort: without an answer Setup shows no theme message and Home goes by
  // the app embed alone.
  try {
    const res = await admin.graphql(
      `#graphql
      query TrimmingsMainTheme($files: [String!]!) {
        themes(first: 1, roles: [MAIN]) {
          nodes {
            name
            files(first: 4, filenames: $files) {
              nodes { filename body { ... on OnlineStoreThemeFileBodyText { content } } }
              userErrors { filename code }
            }
          }
        }
      }`,
      { variables: { files: THEME_FILES } },
    );
    const json = (await res.json()) as {
      data?: {
        themes: { nodes: { name: string; files: ThemeFiles | null }[] };
      };
    };
    const main = json.data?.themes.nodes[0];
    if (!main) return null;
    return checkTheme(main, (e) =>
      handleBestEffortError(e, "theme check: cart type", session.shop),
    );
  } catch (e) {
    handleBestEffortError(e, "theme check", session.shop);
    return null;
  }
};
