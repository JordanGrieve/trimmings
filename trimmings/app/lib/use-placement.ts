import { useCallback, useEffect, useState } from "react";
import { useAppBridge } from "@shopify/app-bridge-react";

// Extension handles, from extensions/trimmings-cart/blocks/<handle>.liquid
export const EMBED_HANDLE = "trimmings-embed";
export const CART_BLOCK_HANDLE = "trimmings-cart-block";

export type Placement =
  | { state: "checking" }
  | { state: "error" }
  | { state: "ready"; embed: boolean; block: boolean };

/**
 * Is the cart drawer embed switched on, and is the cart page block added, in the
 * store's published theme? Read from App Bridge (no extra scopes). Checked again
 * whenever the merchant comes back to this tab, e.g. from the theme editor.
 */
export function usePlacement(enabled = true): {
  placement: Placement;
  recheck: () => void;
} {
  const shopify = useAppBridge();
  const [placement, setPlacement] = useState<Placement>({ state: "checking" });

  const recheck = useCallback(async () => {
    try {
      const exts = await shopify.app.extensions();
      const acts = exts
        .filter((e) => e.type === "theme_app_extension")
        .flatMap(
          (e) =>
            (e.activations ?? []) as { handle?: string; status?: string }[],
        );
      const on = (h: string) =>
        acts.some((a) => a.handle === h && a.status === "active");
      setPlacement({
        state: "ready",
        embed: on(EMBED_HANDLE),
        block: on(CART_BLOCK_HANDLE),
      });
    } catch {
      // Don't leave the merchant looking at "Checking…" forever.
      setPlacement({ state: "error" });
    }
  }, [shopify]);

  useEffect(() => {
    if (!enabled) return;
    const first = setTimeout(recheck, 0);
    window.addEventListener("focus", recheck);
    return () => {
      clearTimeout(first);
      window.removeEventListener("focus", recheck);
    };
  }, [enabled, recheck]);

  return { placement, recheck };
}

/** Theme editor deep links: one click to switch the embed on / add the cart block, and
 * the theme's own settings. */
export function themeEditorLinks(apiKey: string) {
  const editor = "shopify://admin/themes/current/editor";
  return {
    embed: `${editor}?context=apps&template=index&activateAppId=${apiKey}/${EMBED_HANDLE}`,
    block: `${editor}?template=cart&addAppBlockId=${apiKey}/${CART_BLOCK_HANDLE}&target=newAppsSection`,
    settings: `${editor}?context=theme`,
  };
}
