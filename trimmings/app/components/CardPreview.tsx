import type { CSSProperties } from "react";
import type { UpsellConfig } from "../lib/upsell-config";

// Admin preview of the storefront card. Mirrors extensions/trimmings-cart/assets/trimmings.css.
// TODO: render with the same module as the storefront JS so preview and store can't drift,
// and use the merchant's real products and theme fonts/colours.

const SAMPLE = [
  { title: "Canvas tote", price: "£22.00", compare: "£28.00", tint: "#c9d6df" },
  { title: "Silk scarf", price: "£24.00", compare: null, tint: "#ead2c6" },
  { title: "Leather belt", price: "£28.00", compare: null, tint: "#d3dfc9" },
];

const s = {
  phone: { width: 260, margin: "0 auto", border: "8px solid #222", borderRadius: 26, background: "#fff", overflow: "hidden", fontSize: 13, color: "#1d1d1b" },
  head: { display: "flex", justifyContent: "space-between", padding: "10px 12px", borderBottom: "1px solid #e6e6e6", fontWeight: 600 },
  line: { display: "flex", gap: 8, padding: "8px 12px", alignItems: "center" },
  img: (tint: string, size = 40): CSSProperties => ({ width: size, height: size, borderRadius: 6, background: tint, flex: "none" }),
  box: { margin: "6px 10px 8px", padding: 8, borderRadius: 8, background: "#f5f3ee" },
  h: { fontSize: 11, fontWeight: 700, letterSpacing: ".06em", textTransform: "uppercase" as const, marginBottom: 6 },
  checkout: { margin: "6px 10px 12px", background: "#1d1d1b", color: "#fff", textAlign: "center" as const, padding: 9, borderRadius: 8, fontWeight: 600 },
};

function AddButton({ config, full }: { config: UpsellConfig; full?: boolean }) {
  const filled = config.buttonStyle === "filled";
  return (
    <span
      style={{
        fontSize: 12, padding: "4px 10px", borderRadius: 6, whiteSpace: "nowrap",
        border: "1px solid #1d1d1b", background: filled ? "#1d1d1b" : "#fff",
        color: filled ? "#fff" : "#1d1d1b", display: full ? "block" : "inline-block",
        textAlign: "center", marginTop: full ? 4 : 0,
      }}
    >
      {config.buttonText || "Add"}
    </span>
  );
}

function Price({ p, config }: { p: (typeof SAMPLE)[number]; config: UpsellConfig }) {
  return (
    <span>
      {config.showCompareAt && p.compare && (
        <s-text color="subdued">
          <span style={{ textDecoration: "line-through", marginRight: 4 }}>{p.compare}</span>
        </s-text>
      )}
      {p.price}
    </span>
  );
}

export function CardPreview({ config }: { config: UpsellConfig }) {
  const items = SAMPLE.slice(0, config.style === "row" ? Math.min(config.maxItems, 3) : 3);
  return (
    <div style={s.phone} aria-label="Preview of the cart drawer">
      <div style={{ height: 16, background: "#222" }} />
      <div style={s.head}>
        <span>Your cart (1)</span>
        <span aria-hidden>✕</span>
      </div>
      <div style={s.line}>
        <div style={s.img("#d9d4c7")} />
        <div style={{ flex: 1 }}>Linen shirt</div>
        £48.00
      </div>
      <div style={s.box}>
        <div style={s.h}>{config.heading || "Complete the look"}</div>
        {config.style === "row" &&
          items.map((p) => (
            <div key={p.title} style={{ ...s.line, padding: "3px 0" }}>
              <div style={s.img(p.tint, 34)} />
              <div style={{ flex: 1 }}>
                {p.title}
                <br />
                <Price p={p} config={config} />
              </div>
              <AddButton config={config} />
            </div>
          ))}
        {config.style !== "row" && (
          <div
            style={{
              display: config.style === "grid" ? "grid" : "flex",
              gridTemplateColumns: "1fr 1fr",
              gap: 6,
              overflow: "hidden",
            }}
          >
            {items.slice(0, config.style === "grid" ? 2 : 3).map((p) => (
              <div
                key={p.title}
                style={{ flex: "0 0 46%", background: "#fff", border: "1px solid #e6e6e6", borderRadius: 6, padding: 5 }}
              >
                <div style={{ ...s.img(p.tint), width: "100%", height: 70 }} />
                {p.title}
                <br />
                <Price p={p} config={config} />
                <AddButton config={config} full />
              </div>
            ))}
          </div>
        )}
      </div>
      <div style={s.checkout}>Check out</div>
    </div>
  );
}
