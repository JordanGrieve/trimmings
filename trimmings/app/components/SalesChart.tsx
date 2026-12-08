import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { clampIndex, type SeriesPoint } from "../lib/stats";

// One series (sales from the card), so one colour and no legend: the heading names it.
// Columns for daily or weekly totals; a hairline grid; a tooltip on hover AND on
// keyboard focus (arrow keys move between bars); the same numbers in a table view.
const BAR = "#2a78d6"; // 4.4:1 on white: enough for chart marks (3:1), not for text
const BAR_ACTIVE = "#256abf";
const HEIGHT = 180;
// Bar focus ring: a real outline (forced-colors keeps outlines but drops box-shadows),
// #005bd3 at 6.1:1 on white. Outside the slot (offset 0), because the slot's own bar
// (z-index 1) would cover the bottom edge of an inset ring.

const CSS = `
.trm-chart{position:relative;font-size:12px;color:#616161}
.trm-chart__frame{display:grid;grid-template-columns:auto 1fr;column-gap:8px}
.trm-chart__y{position:relative;height:${HEIGHT}px;text-align:right;font-variant-numeric:tabular-nums}
.trm-chart__y span{position:absolute;right:0;transform:translateY(50%);white-space:nowrap}
.trm-chart__y .trm-chart__ysizer{position:static;display:block;visibility:hidden;transform:none;height:0;overflow:hidden}
.trm-chart__plot{position:relative;height:${HEIGHT}px;display:flex;align-items:flex-end;outline:none}
.trm-chart__grid{position:absolute;left:0;right:0;height:1px;background:#ebebeb}
.trm-chart__grid--base{background:#cccccc}
.trm-chart__slot{all:unset;box-sizing:border-box;position:relative;flex:1 1 0;height:100%;display:flex;align-items:flex-end;justify-content:center;outline:none;cursor:default}
.trm-chart__slot:focus-visible{outline:2px solid #005bd3;outline-offset:0;border-radius:4px}
.trm-chart__bar{display:block;width:min(24px,70%);border-radius:4px 4px 0 0;background:${BAR};position:relative;z-index:1}
.trm-chart__slot[data-active] .trm-chart__bar{background:${BAR_ACTIVE}}
.trm-chart__slot[data-active]{background:rgba(0,0,0,.04);border-radius:4px}
.trm-chart__x{display:flex;height:20px;position:relative}
.trm-chart__x span{flex:1 1 0;position:relative}
.trm-chart__x b{position:absolute;left:50%;top:4px;transform:translateX(-50%);white-space:nowrap;font-weight:400}
.trm-chart__tip{position:absolute;z-index:2;left:50%;transform:translateX(-50%);background:#fff;color:#303030;border:1px solid #e3e3e3;border-radius:8px;box-shadow:0 4px 12px rgba(0,0,0,.12);padding:6px 10px;white-space:nowrap;text-align:left}
.trm-chart__title{margin:0;font-size:14px;line-height:20px;font-weight:650;color:#303030}
.trm-chart__tip strong{display:block;font-size:13px;font-variant-numeric:tabular-nums}
.trm-chart__slot:first-of-type .trm-chart__tip{left:0;transform:none}
.trm-chart__slot:last-of-type .trm-chart__tip{left:auto;right:0;transform:none}
@media (forced-colors: active){.trm-chart__bar{forced-color-adjust:none;background:CanvasText}.trm-chart__slot[data-active] .trm-chart__bar{background:Highlight}}
`;

/** 0 and up to three more evenly spaced ticks at a round step (1, 2, 2.5 or 5 × 10ⁿ). */
function niceTicks(max: number): number[] {
  if (max <= 0) return [0];
  const raw = max / 3;
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => s >= raw)!;
  const ticks = [0];
  while (ticks[ticks.length - 1] < max)
    ticks.push(ticks[ticks.length - 1] + step);
  return ticks;
}

export function SalesChart({
  series,
  bucket,
  currency,
  locale,
  periodLabel,
}: {
  series: SeriesPoint[];
  bucket: "day" | "week";
  currency: string;
  locale: string;
  periodLabel: string; // e.g. "last 30 days"
}) {
  const [active, setActive] = useState<number | null>(null);
  const [focusIndex, setFocusIndex] = useState(series.length - 1);
  const [asTable, setAsTable] = useState(false);
  useEffect(() => {
    if (active === null) return;
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape") setActive(null);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [active]);
  const slots = useRef<(HTMLButtonElement | null)[]>([]);

  const f = useMemo(() => {
    const money = new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
    });
    const digits = money.resolvedOptions().maximumFractionDigits ?? 2;
    const compact = new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      notation: "compact",
      maximumFractionDigits: 1,
    });
    const day = new Intl.DateTimeFormat(locale, {
      timeZone: "UTC",
      ...(series.length <= 7 ? { weekday: "short" } : {}),
      day: "numeric",
      month: "short",
    });
    const date = (k: string) => new Date(`${k}T00:00:00Z`);
    const orders = new Intl.PluralRules(locale);
    return {
      major: (minor: string) => Number(minor) / 10 ** digits,
      money: (minor: string) => money.format(Number(minor) / 10 ** digits),
      tick: (major: number) => compact.format(major),
      label: (p: SeriesPoint) =>
        bucket === "day"
          ? day.format(date(p.start))
          : day.formatRange(date(p.start), date(p.end)),
      short: (p: SeriesPoint) => day.format(date(p.start)),
      orders: (n: number) =>
        `${n.toLocaleString(locale)} ${orders.select(n) === "one" ? "order" : "orders"}`,
    };
  }, [locale, currency, bucket, series.length]);

  const values = series.map((p) => f.major(p.salesMinor));
  const ticks = niceTicks(Math.max(...values, 0));
  const top = ticks[ticks.length - 1] || 1;
  const n = series.length;
  // The series can get shorter under us (30 days to 7), so never trust the stored index.
  const tabStop = clampIndex(focusIndex, n);
  // Label the last bar (today) and step back from it, so labels never collide.
  const every = n <= 7 ? 1 : bucket === "week" ? 4 : 7;
  const labelled = (i: number) => (n - 1 - i) % every === 0;

  const move = (e: KeyboardEvent<HTMLButtonElement>) => {
    const keys: Record<string, number> = {
      ArrowLeft: -1,
      ArrowRight: 1,
      Home: -n,
      End: n,
    };
    if (!(e.key in keys)) return;
    e.preventDefault();
    const next = Math.min(n - 1, Math.max(0, tabStop + keys[e.key]));
    setFocusIndex(next);
    setActive(next);
    slots.current[next]?.focus();
  };

  const unit = bucket === "day" ? "day" : "week";

  return (
    <div className="trm-chart">
      {/* Raw: React would HTML-escape quotes in style text on the server (hydration mismatch). */}
      <style dangerouslySetInnerHTML={{ __html: CSS }} />
      <s-stack
        direction="inline"
        justifyContent="space-between"
        alignItems="center"
      >
        <h3 className="trm-chart__title">{`Sales from the card, per ${unit}`}</h3>
        <s-button variant="tertiary" onClick={() => setAsTable((v) => !v)}>
          {asTable ? "Show as chart" : "Show as table"}
        </s-button>
      </s-stack>

      {asTable ? (
        <s-table>
          <s-table-header-row>
            <s-table-header listSlot="primary">
              {bucket === "day" ? "Day" : "Week"}
            </s-table-header>
            <s-table-header format="currency">Sales</s-table-header>
            <s-table-header format="numeric">Orders</s-table-header>
          </s-table-header-row>
          <s-table-body>
            {[...series].reverse().map((p) => (
              <s-table-row key={p.start}>
                <s-table-cell>{f.label(p)}</s-table-cell>
                <s-table-cell>{f.money(p.salesMinor)}</s-table-cell>
                <s-table-cell>{p.orders.toLocaleString(locale)}</s-table-cell>
              </s-table-row>
            ))}
          </s-table-body>
        </s-table>
      ) : (
        <div style={{ marginTop: 16 }}>
          <div className="trm-chart__frame">
            <div className="trm-chart__y" aria-hidden="true">
              <span className="trm-chart__ysizer">{f.tick(top)}</span>
              {ticks.map((t) => (
                <span key={t} style={{ bottom: `${(t / top) * 100}%` }}>
                  {f.tick(t)}
                </span>
              ))}
            </div>
            <div
              className="trm-chart__plot"
              role="group"
              aria-label={`Sales from the card per ${unit}, ${periodLabel}. Use the left and right arrow keys to move between ${unit}s.`}
            >
              {ticks.map((t) => (
                <div
                  key={t}
                  aria-hidden="true"
                  className={`trm-chart__grid${t === 0 ? " trm-chart__grid--base" : ""}`}
                  style={{ bottom: `${(t / top) * 100}%` }}
                />
              ))}
              {series.map((p, i) => {
                const pct = (values[i] / top) * 100;
                // Same words, same order as the visible tooltip (WCAG 2.5.3 Label in Name).
                const label = `${f.money(p.salesMinor)}, ${f.label(p)}, ${f.orders(p.orders)}`;
                return (
                  // A button per bar: one tab stop for the chart (arrow keys move between
                  // bars), and a tap shows the details on touch screens.
                  <button
                    type="button"
                    key={p.start}
                    ref={(el) => {
                      slots.current[i] = el;
                    }}
                    aria-label={label}
                    tabIndex={i === tabStop ? 0 : -1}
                    className="trm-chart__slot"
                    data-active={active === i ? "" : undefined}
                    onKeyDown={move}
                    onClick={() => setActive(i)}
                    onPointerEnter={() => setActive(i)}
                    onPointerLeave={() => setActive(null)}
                    onFocus={() => {
                      setFocusIndex(i);
                      setActive(i);
                    }}
                    onBlur={() => setActive(null)}
                  >
                    {values[i] > 0 && (
                      <span
                        className="trm-chart__bar"
                        style={{ height: `max(${pct}%, 2px)` }}
                      />
                    )}
                    {active === i && (
                      <span
                        className="trm-chart__tip"
                        aria-hidden="true"
                        // Just above the bar, but never above the plot (it would cover the heading).
                        style={{
                          bottom: `min(calc(${pct}% + 8px), calc(100% - 48px))`,
                        }}
                      >
                        <strong>{f.money(p.salesMinor)}</strong> {f.label(p)} ·{" "}
                        {f.orders(p.orders)}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
            <div aria-hidden="true" />
            <div className="trm-chart__x" aria-hidden="true">
              {series.map((p, i) => (
                <span key={p.start}>{labelled(i) && <b>{f.short(p)}</b>}</span>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
