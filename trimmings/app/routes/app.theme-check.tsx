import type {
  ClientLoaderFunctionArgs,
  LoaderFunctionArgs,
} from "react-router";
import { authenticate } from "../shopify.server";
import { handleBestEffortError } from "../lib/monitoring.server";
import { loadOrFallback } from "../lib/setup-draft";
import {
  drawerTurnedOff,
  hasKnownDrawer,
  THEME_FILES,
  type ThemeFiles,
} from "../lib/theme-support";

// Resource route for Setup's last step: does the card know the published theme's cart
// drawer, and is that drawer switched on? Its own route so Setup can ask again when the
// merchant comes back from the theme editor without reloading the form's settings.

export interface ThemeCheck {
  name: string;
  supported: boolean;
  drawerOff: boolean;
}

export const loader = async ({
  request,
}: LoaderFunctionArgs): Promise<ThemeCheck | null> => {
  const { admin, session } = await authenticate.admin(request);
  // Best-effort: without an answer the step shows no theme message.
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
    const supported = hasKnownDrawer(main.files);
    let drawerOff = false;
    if (supported && main.files) {
      try {
        drawerOff = drawerTurnedOff(main.files);
      } catch (e) {
        // The theme is still a supported one: only the warning is lost.
        handleBestEffortError(e, "theme check: cart type", session.shop);
      }
    }
    return { name: main.name, supported, drawerOff };
  } catch (e) {
    handleBestEffortError(e, "theme check", session.shop);
    return null;
  }
};

/** A check that can't reach us must not replace the Setup form with an error page. */
export const clientLoader = ({ serverLoader }: ClientLoaderFunctionArgs) =>
  loadOrFallback(() => serverLoader<typeof loader>(), null);

// Asked for by Setup when it matters; a save doesn't change the theme.
export const shouldRevalidate = () => false;
