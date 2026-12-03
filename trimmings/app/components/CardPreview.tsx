import { useMemo } from "react";
import type { UpsellConfig } from "../lib/upsell-config";
import type { PreviewProduct } from "../routes/app.preview-products";
// The storefront card's own source (minified into the theme extension on build), so the
// preview can't drift from the live card. Not imported from extensions/: in dev, the
// Shopify CLI proxy owns /extensions/* and those module requests 404, which stopped
// this whole page from hydrating.
import storefrontJs from "../../storefront/trimmings.js?raw";
import storefrontCss from "../../storefront/trimmings.css?raw";

const SAMPLE: PreviewProduct[] = [
  {
    id: 1,
    title: "Canvas tote",
    url: "#",
    available: true,
    image: null,
    imageAlt: "",
    options: ["Title"],
    variants: [
      {
        id: 11,
        title: "Default",
        available: true,
        price: "£22.00",
        compareAt: "£28.00",
      },
    ],
  },
  {
    id: 2,
    title: "Silk scarf",
    url: "#",
    available: true,
    image: null,
    imageAlt: "",
    options: ["Title"],
    variants: [
      {
        id: 21,
        title: "Default",
        available: true,
        price: "£24.00",
        compareAt: null,
      },
    ],
  },
  {
    id: 3,
    title: "Leather belt",
    url: "#",
    available: true,
    image: null,
    imageAlt: "",
    options: ["Size"],
    variants: [
      { id: 31, title: "S", available: true, price: "£28.00", compareAt: null },
      { id: 32, title: "M", available: true, price: "£28.00", compareAt: null },
    ],
  },
];

// `<` must never appear raw inside an inline <script> (closing-tag injection).
const safeJson = (v: unknown) => JSON.stringify(v).replace(/</g, "\\u003c");

function buildDoc(
  config: UpsellConfig,
  products: PreviewProduct[],
  device: "mobile" | "desktop",
) {
  const data = {
    // Always preview the drawer, whatever placement mode is chosen.
    config: {
      ...config,
      enabled: true,
      drawer: { mode: "auto", selector: "" },
    },
    template: "index",
    products: products.length ? products : SAMPLE,
  };
  const width = device === "mobile" ? "100%" : "420px";
  return `<!doctype html><html><head><meta charset="utf-8">
<style>
  body{margin:0;font:14px/1.45 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;color:#1d1d1b;background:#f1f1f1}
  cart-drawer{display:block;max-width:${width};margin:0 auto;background:#fff;min-height:100vh}
  .hd{display:flex;justify-content:space-between;padding:12px 14px;border-bottom:1px solid #e6e6e6;font-weight:600}
  .ln{display:flex;gap:10px;padding:12px 14px;align-items:center}
  .im{width:48px;height:48px;border-radius:6px;background:#d9d4c7}
  .drawer__footer{padding:12px 14px}
  .ck{background:#1d1d1b;color:#fff;text-align:center;padding:12px;border-radius:8px;font-weight:600}
  .trimmings__img:not([src]){background:#e5e0d5}
${storefrontCss}
</style></head><body inert>
<cart-drawer>
  <div class="hd"><span>Your cart (1)</span><span aria-hidden="true">✕</span></div>
  <div class="ln"><div class="im"></div><div style="flex:1">Linen shirt<br><small>M / Sand</small></div>£48.00</div>
  <div class="drawer__footer"><div class="ck">Check out</div></div>
</cart-drawer>
<script type="application/json" id="trimmings-data">${safeJson(data)}</script>
<script>window.Shopify={actions:{updateCart:function(){return Promise.resolve({})}}};window.fetch=function(){return Promise.reject(new Error("preview"))};</script>
<script>${storefrontJs.replace(/<\/script/gi, "<\\/script")}</script>
</body></html>`;
}

export function CardPreview({
  config,
  products,
  device = "mobile",
}: {
  config: UpsellConfig;
  products: PreviewProduct[];
  device?: "mobile" | "desktop";
}) {
  const doc = useMemo(
    () => buildDoc(config, products, device),
    [config, products, device],
  );
  const shown = (products.length ? products : SAMPLE).slice(
    0,
    config.style === "row" ? 3 : 2,
  );
  const styleName =
    config.style === "row"
      ? "compact row"
      : config.style === "carousel"
        ? "carousel"
        : "two-up grid";
  return (
    <>
      {/* The visual preview is decorative for assistive tech (and not focusable);
          this sentence says the same thing. */}
      <p
        style={{
          position: "absolute",
          width: 1,
          height: 1,
          overflow: "hidden",
          clip: "rect(0 0 0 0)",
          whiteSpace: "nowrap",
        }}
      >
        {`Preview: a ${styleName} headed "${config.heading}" showing ${shown.map((p) => p.title).join(", ")}, each with a "${config.buttonText}" button${config.buttonStyle === "filled" ? " in your theme's colours" : ""}.`}
      </p>
      <iframe
        aria-hidden="true"
        tabIndex={-1}
        title="Preview of the upsell in a cart drawer"
        srcDoc={doc}
        sandbox="allow-scripts"
        style={{
          width: device === "mobile" ? "min(320px, 100%)" : "100%",
          height: 480,
          border: "1px solid #e3e3e3",
          borderRadius: 12,
          display: "block",
          margin: "0 auto",
          background: "#fff",
        }}
      />
    </>
  );
}
