import { useEffect, useRef, type ReactNode } from "react";
import type {
  ActionFunctionArgs,
  HeadersFunction,
  LoaderFunctionArgs,
} from "react-router";
import {
  useFetcher,
  useLoaderData,
  useNavigation,
  useSearchParams,
} from "react-router";
import { useAppBridge } from "@shopify/app-bridge-react";
import { boundary } from "@shopify/shopify-app-react-router/server";
import { authenticate } from "../shopify.server";
import { ensureShop, setEnabled } from "../models/shop.server";
import { planSummary, type PlanSummary } from "../models/billing.server";
import { homeStats } from "../models/stats.server";
import { formatMinor, requestLocale } from "../lib/money";
import { overFreeLimit } from "../lib/pricing";
import { withShop } from "../db.server";
import {
  parsePage,
  parseRange,
  percentChange,
  RANGE_DAYS,
  SALES_PAGE_SIZE,
  type SaleStatus,
} from "../lib/stats";
import { themeEditorLinks, usePlacement } from "../lib/use-placement";
import { useThemeCheck } from "../lib/use-theme-check";
import { cardStatus } from "../lib/card-status";
import type { DrawerMode } from "../lib/upsell-config";
import { SalesChart } from "../components/SalesChart";

export const loader = async ({ request }: LoaderFunctionArgs) => {
  // authenticate's own redirect keeps the embedded params (id_token, host, shop).
  // A plain redirect drops them, and the page then hangs on App Bridge's token
  // bounce instead of loading.
  const { admin, redirect: appRedirect } = await authenticate.admin(request);
  const ctx = await ensureShop(admin);
  if (ctx.isNew) throw appRedirect("/app/setup");

  const url = new URL(request.url);
  const days = parseRange(url.searchParams.get("range"));
  const salesPage = parsePage(url.searchParams.get("sales"));
  const [stats, plan] = await Promise.all([
    homeStats(
      admin,
      ctx.shop,
      ctx.shopId,
      ctx.currency,
      ctx.timeZone,
      days,
      salesPage,
    ),
    planSummary(ctx.shopId, ctx.timeZone),
  ]);
  return {
    enabled: ctx.config.enabled,
    drawerMode: ctx.config.drawer.mode,
    apiKey: process.env.SHOPIFY_API_KEY || "",
    locale: requestLocale(request),
    timeZone: ctx.timeZone,
    stats,
    plan,
  };
};

export const meta = () => [{ title: "Home · Bespoke" }];

export const action = async ({ request }: ActionFunctionArgs) => {
  const { admin, redirect: appRedirect } = await authenticate.admin(request);
  const ctx = await ensureShop(admin);
  const intent = (await request.formData()).get("intent");
  if (intent === "pause") await setEnabled(admin, false);
  if (intent === "resume") {
    // Over the Free plan's limit, only an upgrade, pay-as-you-go or next month
    // switches it back on.
    if (overFreeLimit(await planSummary(ctx.shopId, ctx.timeZone)))
      throw appRedirect("/app/plans");
    await setEnabled(admin, true);
    await withShop(ctx.shopId, (tx) =>
      tx.shop.update({
        where: { shopId: ctx.shopId },
        data: { limitPaused: false },
      }),
    );
  }
  return { ok: true };
};

const STATUS_TONE: Record<SaleStatus, "success" | "warning" | "neutral"> = {
  Paid: "success",
  "Partly refunded": "warning",
  Refunded: "neutral",
};

export default function Home() {
  const { enabled, drawerMode, apiKey, locale, timeZone, stats, plan } =
    useLoaderData<typeof loader>();
  const shopify = useAppBridge();
  const navigation = useNavigation();
  const [params, setParams] = useSearchParams();

  useEffect(() => {
    if (params.get("live") === "1")
      shopify.toast.show("Your cart upsell is live");
  }, [params, shopify]);

  const money = (m: string) => formatMinor(m, stats.currency, locale);
  const count = (n: number) => n.toLocaleString(locale);
  // Order dates in the shop's time zone (same days as Shopify's own reports);
  // calendar-date keys (YYYY-MM-DD) as plain dates.
  const dateFmt = new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "short",
    timeZone,
  });
  const dayFmt = new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
  const period = `last ${stats.days} days`;

  const salesNow = Number(stats.current.salesMinor);
  // Shopify's count can lag a just-placed order; never show more than 100%.
  const totalKnown =
    stats.totalOrders !== null &&
    stats.totalOrders > 0 &&
    stats.totalOrders >= stats.current.orders;
  const share =
    totalKnown && stats.totalOrders
      ? new Intl.NumberFormat(locale, {
          style: "percent",
          maximumFractionDigits: 1,
        }).format(stats.current.orders / stats.totalOrders)
      : "—";

  const changeText = (now: number, before: number) => {
    const pct = percentChange(now, before);
    if (pct === null)
      return now > 0 ? `None in the previous ${stats.days} days` : null;
    if (Math.abs(pct) < 0.5) return `Same as the previous ${stats.days} days`;
    const n = new Intl.NumberFormat(locale, {
      maximumFractionDigits: 0,
    }).format(Math.abs(pct));
    return `${pct > 0 ? "Up" : "Down"} ${n}% on the previous ${stats.days} days`;
  };

  // Refetch keeps the frame: dim what's being replaced while it loads. Turning a page
  // of recent sales only dims that table; a new date range dims every number.
  const navigating =
    navigation.state === "loading" && navigation.location?.pathname === "/app";
  const nextRange = navigating
    ? new URLSearchParams(navigation.location.search).get("range")
    : null;
  const loading = navigating && nextRange !== params.get("range");
  const pageLoading = navigating && !loading;
  const goToSalesPage = (n: number) => {
    pageTurned.current = true;
    setParams(
      (p) => {
        p.set("sales", String(n));
        return p;
      },
      { preventScrollReset: true },
    );
  };
  // On the first or last page Polaris disables Previous/Next. If that was the
  // focused button, focus falls to the page: put it back on the other button (or
  // the "Showing…" line) so keyboard users stay in the table.
  const salesStatus = useRef<HTMLSpanElement>(null);
  const pageTurned = useRef(false);
  useEffect(() => {
    if (!pageTurned.current) return;
    pageTurned.current = false;
    const active = document.activeElement;
    if (active && active !== document.body) {
      let inner: Element | null = active;
      while (inner?.shadowRoot?.activeElement)
        inner = inner.shadowRoot.activeElement;
      if (!(inner instanceof HTMLButtonElement && inner.disabled)) return;
    }
    const table = salesStatus.current
      ?.closest("s-section")
      ?.querySelector("s-table");
    const other = [
      ...(table?.shadowRoot?.querySelectorAll("button") ?? []),
    ].find(
      (b) =>
        /previous|next/i.test(b.getAttribute("aria-label") ?? "") &&
        !b.disabled,
    );
    (other ?? salesStatus.current)?.focus();
  }, [stats.recentPage]);
  const firstSale = (stats.recentPage - 1) * SALES_PAGE_SIZE + 1;
  const lastSale = firstSale + stats.recent.length - 1;

  return (
    <s-page heading="Home">
      <s-button slot="primary-action" variant="primary" href="/app/setup">
        Edit upsell
      </s-button>

      {/* One evenly spaced column, so no two cards touch. (The aside cards below sit
          in Polaris's own sidebar slot.) */}
      <s-stack direction="block" gap="base">
        <StoreStatus
          enabled={enabled}
          drawerMode={drawerMode}
          apiKey={apiKey}
          plan={plan}
          locale={locale}
        />

        <s-section>
          <s-stack
            direction="inline"
            gap="base"
            alignItems="end"
            justifyContent="space-between"
          >
            <s-box inlineSize="220px">
              <s-select
                label="Date range"
                value={String(stats.days)}
                onChange={(e) => {
                  const v = e.currentTarget.value;
                  setParams((p) => {
                    p.set("range", v);
                    p.delete("sales"); // a new range starts at its newest sales
                    return p;
                  });
                }}
              >
                {RANGE_DAYS.map((d) => (
                  <s-option
                    key={d}
                    value={String(d)}
                  >{`Last ${d} days`}</s-option>
                ))}
              </s-select>
            </s-box>
            <s-text color="subdued">{`${dayFmt.format(new Date(`${stats.firstDay}T00:00:00Z`))} to today`}</s-text>
          </s-stack>
        </s-section>

        <p
          aria-live="polite"
          style={{
            position: "absolute",
            width: 1,
            height: 1,
            overflow: "hidden",
            clip: "rect(0 0 0 0)",
            whiteSpace: "nowrap",
          }}
        >
          {loading
            ? ""
            : `Showing the ${period}: ${money(stats.current.salesMinor)} in sales from the card, from ${count(stats.current.orders)} ${stats.current.orders === 1 ? "order" : "orders"}.`}
        </p>
        <div
          style={{ opacity: loading ? 0.5 : 1, transition: "opacity .15s" }}
          aria-busy={loading}
        >
          {/* Same gap between cards as the rest of the page (they were touching). */}
          <s-stack direction="block" gap="base">
            <s-section heading="Sales from your upsell card">
              <s-stack direction="block" gap="large">
                <s-query-container>
                  <s-grid
                    gridTemplateColumns="@container (inline-size > 640px) 1fr 1fr 1fr 1fr, 1fr 1fr"
                    gap="base"
                  >
                    <Metric
                      label="Sales from the card"
                      value={money(stats.current.salesMinor)}
                      change={changeText(
                        salesNow,
                        Number(stats.previous.salesMinor),
                      )}
                      definition="What shoppers paid for products they added from the card, after discounts and refunds, before tax."
                    />
                    <Metric
                      label="Orders with a card item"
                      value={count(stats.current.orders)}
                      change={changeText(
                        stats.current.orders,
                        stats.previous.orders,
                      )}
                      definition="Paid orders that include at least one product added from the card."
                    />
                    <Metric
                      label="Share of all orders"
                      value={share}
                      valueLabel={
                        share === "—" ? "Not available yet" : undefined
                      }
                      change={
                        totalKnown && stats.totalOrders
                          ? `${count(stats.current.orders)} of ${count(stats.totalOrders)} ${stats.totalOrders === 1 ? "order" : "orders"}`
                          : null
                      }
                      definition={
                        totalKnown
                          ? "Orders with a card item, out of every order placed in your store."
                          : "Shows once Shopify lets us count your store's orders."
                      }
                    />
                    <Metric
                      label="Average per order"
                      value={money(stats.current.avgMinor)}
                      definition="Sales from the card divided by orders with a card item."
                    />
                  </s-grid>
                </s-query-container>

                {stats.current.orders === 0 ? (
                  <s-box
                    padding="large"
                    background="subdued"
                    borderRadius="base"
                  >
                    <s-stack
                      direction="block"
                      gap="small-200"
                      alignItems="center"
                    >
                      {/* h3: inside the "Sales from your upsell card" section (h2). */}
                      <h3
                        style={{
                          margin: 0,
                          fontSize: 14,
                          lineHeight: "20px",
                          fontWeight: 650,
                          color: "#303030",
                        }}
                      >
                        {`No sales from the card in the ${period}`}
                      </h3>
                      <s-paragraph>
                        They appear here as soon as a paid order includes a
                        product a shopper added from your upsell card.
                      </s-paragraph>
                    </s-stack>
                  </s-box>
                ) : (
                  <SalesChart
                    series={stats.series}
                    bucket={stats.bucket}
                    currency={stats.currency}
                    locale={locale}
                    periodLabel={period}
                  />
                )}
              </s-stack>
            </s-section>

            {stats.products.length > 0 && (
              <s-section heading="Products added from the card">
                <s-table>
                  <s-table-header-row>
                    <s-table-header listSlot="primary">Product</s-table-header>
                    <s-table-header format="numeric">Orders</s-table-header>
                    <s-table-header format="numeric">Units</s-table-header>
                    <s-table-header format="currency">Sales</s-table-header>
                  </s-table-header-row>
                  <s-table-body>
                    {stats.products.map((p) => (
                      <s-table-row key={p.productId ?? p.title}>
                        <s-table-cell>
                          {p.productId ? (
                            <s-link
                              href={`shopify://admin/products/${p.productId}`}
                              target="_top"
                            >
                              {p.title}
                            </s-link>
                          ) : (
                            p.title
                          )}
                        </s-table-cell>
                        <s-table-cell>{count(p.orders)}</s-table-cell>
                        <s-table-cell>{count(p.units)}</s-table-cell>
                        <s-table-cell>{money(p.salesMinor)}</s-table-cell>
                      </s-table-row>
                    ))}
                  </s-table-body>
                </s-table>
              </s-section>
            )}

            {stats.recent.length > 0 && (
              <s-section heading="Recent sales from the card">
                <s-table
                  paginate={stats.recentPages > 1}
                  hasPreviousPage={stats.recentPage > 1}
                  hasNextPage={stats.recentPage < stats.recentPages}
                  onPreviousPage={() => goToSalesPage(stats.recentPage - 1)}
                  onNextPage={() => goToSalesPage(stats.recentPage + 1)}
                  loading={pageLoading}
                >
                  <s-table-header-row>
                    <s-table-header listSlot="primary">Order</s-table-header>
                    <s-table-header>Date</s-table-header>
                    <s-table-header>Products from the card</s-table-header>
                    <s-table-header format="currency">Amount</s-table-header>
                    <s-table-header listSlot="inline">Status</s-table-header>
                  </s-table-header-row>
                  <s-table-body>
                    {stats.recent.map((o) => (
                      <s-table-row key={o.orderId}>
                        <s-table-cell>
                          <s-link
                            href={`shopify://admin/orders/${o.orderId}`}
                            target="_top"
                            accessibilityLabel={`${o.orderName}, order in Shopify`}
                          >
                            {o.orderName}
                          </s-link>
                        </s-table-cell>
                        <s-table-cell>
                          {dateFmt.format(new Date(o.createdAt))}
                        </s-table-cell>
                        <s-table-cell>{o.items}</s-table-cell>
                        <s-table-cell>{money(o.amountMinor)}</s-table-cell>
                        <s-table-cell>
                          <s-badge tone={STATUS_TONE[o.status]}>
                            {o.status}
                          </s-badge>
                        </s-table-cell>
                      </s-table-row>
                    ))}
                  </s-table-body>
                </s-table>
                {stats.recentPages > 1 && (
                  <s-box paddingBlockStart="small-200">
                    <s-text color="subdued">
                      {/* The outer span takes focus, the inner one announces the new
                      range: never both on one element (ENGINEERING.md §6). */}
                      <span
                        ref={salesStatus}
                        tabIndex={-1}
                        style={{ outline: "none" }}
                      >
                        <span aria-live="polite">
                          {`Showing ${count(firstSale)}–${count(lastSale)} of ${count(stats.recentTotal)} sales`}
                        </span>
                      </span>
                    </s-text>
                  </s-box>
                )}
              </s-section>
            )}
          </s-stack>
        </div>
      </s-stack>

      <PlanAside plan={plan} locale={locale} />

      <s-section slot="aside" heading="How we count">
        <s-stack direction="block" gap="small-200">
          <s-paragraph>
            Only products a shopper added from the Bespoke card count, never the
            rest of their order. Orders must be paid; cancelled orders are left
            out and refunds are taken off.
          </s-paragraph>
          <s-paragraph>
            Every sale links to the real order in Shopify, so you can check any
            number yourself.
          </s-paragraph>
        </s-stack>
      </s-section>
    </s-page>
  );
}

function Metric({
  label,
  value,
  valueLabel,
  change,
  definition,
}: {
  label: string;
  value: string;
  /** What a screen reader says instead of `value` (e.g. for "—"). */
  valueLabel?: string;
  change?: string | null;
  definition: string;
}) {
  return (
    <s-box padding="base" borderWidth="base" borderRadius="base">
      <s-stack direction="block" gap="small-300">
        <s-text color="subdued">{label}</s-text>
        {valueLabel ? (
          <>
            <s-text
              type="strong"
              fontSize="large-100"
              accessibilityVisibility="hidden"
            >
              {value}
            </s-text>
            <s-text accessibilityVisibility="exclusive">{valueLabel}</s-text>
          </>
        ) : (
          <s-text type="strong" fontSize="large-100">
            {value}
          </s-text>
        )}
        {change && <s-text>{change}</s-text>}
        <s-text color="subdued" fontSize="small">
          {definition}
        </s-text>
      </s-stack>
    </s-box>
  );
}

/** Top-of-page status: is the card actually showing to shoppers? */
function StoreStatus({
  enabled,
  drawerMode,
  apiKey,
  plan,
  locale,
}: {
  enabled: boolean;
  drawerMode: DrawerMode;
  apiKey: string;
  plan: PlanSummary;
  locale: string;
}) {
  const fetcher = useFetcher();
  const { placement, recheck } = usePlacement(enabled);
  // Only automatic placement depends on the theme's own drawer setting.
  const checksTheme = enabled && drawerMode === "auto";
  const { theme, checked } = useThemeCheck(checksTheme);
  const status =
    placement.state !== "ready"
      ? placement.state
      : checksTheme && !checked
        ? "checking"
        : cardStatus({
            mode: drawerMode,
            embed: placement.embed,
            block: placement.block,
            drawerOff: theme?.drawerOff ?? null,
          });
  // Pausing or resuming swaps the whole banner, removing the focused button: move
  // focus to the new banner so keyboard and screen reader users hear the new state.
  const wrapper = useRef<HTMLDivElement>(null);
  const wasBusy = useRef(false);
  useEffect(() => {
    if (fetcher.state !== "idle") wasBusy.current = true;
    else if (wasBusy.current) {
      wasBusy.current = false;
      wrapper.current?.focus();
    }
  }, [fetcher.state, enabled]);
  // The same when the merchant fixes something in the theme editor and comes back: the
  // button they left from has gone. Not on page load, where nothing had focus yet.
  const lastStatus = useRef(status);
  useEffect(() => {
    if (
      lastStatus.current !== "checking" &&
      lastStatus.current !== status &&
      document.activeElement === document.body
    )
      wrapper.current?.focus();
    lastStatus.current = status;
  }, [status]);
  const links = themeEditorLinks(apiKey);
  const toggle = (intent: "pause" | "resume") =>
    fetcher.submit({ intent }, { method: "POST" });
  const busy = fetcher.state !== "idle";

  const body = (): ReactNode => {
    if (!enabled && plan.limitPaused && plan.plan === "free") {
      const resets = new Intl.DateTimeFormat(locale, {
        day: "numeric",
        month: "long",
        timeZone: "UTC",
      }).format(new Date(`${plan.resetsOn}T00:00:00Z`));
      return (
        <Banner tone="warning" heading={`Your card is paused until ${resets}`}>
          <s-paragraph>
            {`You've had ${plan.limit} orders with a product from the card this month, the Free plan's limit. Turn on pay-as-you-go (2% of card sales on further orders) or upgrade to switch it back on now.`}
          </s-paragraph>
          <s-button
            slot="secondary-actions"
            variant="primary"
            href="/app/plans"
          >
            See plans
          </s-button>
        </Banner>
      );
    }
    if (!enabled) {
      return (
        <Banner tone="warning" heading="Your cart upsell is switched off">
          <s-paragraph>
            Shoppers won&apos;t see it until you switch it on.
          </s-paragraph>
          <s-button
            slot="secondary-actions"
            onClick={() => !busy && toggle("resume")}
          >
            {busy ? "Switching on…" : "Switch on"}
          </s-button>
        </Banner>
      );
    }

    const pause = (
      <s-button
        slot="secondary-actions"
        onClick={() => !busy && toggle("pause")}
      >
        {busy ? "Pausing…" : "Pause upsell"}
      </s-button>
    );

    if (status === "checking") {
      return <Banner tone="info" heading="Checking your store…" />;
    }
    if (status === "error") {
      return (
        <Banner tone="info" heading="We couldn't check your theme just now">
          <s-paragraph>
            If shoppers can&apos;t see the card, make sure Bespoke is switched
            on in your theme editor.
          </s-paragraph>
          <s-button slot="secondary-actions" onClick={recheck}>
            Check again
          </s-button>
          <s-button slot="secondary-actions" href={links.embed} target="_blank">
            Open theme editor
          </s-button>
        </Banner>
      );
    }

    if (
      status === "drawer" ||
      status === "drawer-and-page" ||
      status === "page" ||
      status === "page-drawer-off"
    ) {
      const where = {
        drawer: "in your cart drawer",
        "drawer-and-page": "in your cart drawer and on your cart page",
        page: "on your cart page",
        "page-drawer-off": "on your cart page",
      }[status];
      return (
        <Banner tone="success" heading="Your cart upsell is live">
          <s-paragraph>{`Shoppers see it ${where}.`}</s-paragraph>
          {status === "page-drawer-off" && (
            <s-paragraph>
              Your theme&apos;s cart drawer is turned off. To show the upsell
              there too, open your theme settings, go to Cart, set Type (or Cart
              type) to Drawer and save.
            </s-paragraph>
          )}
          {status === "page-drawer-off" && (
            <s-button
              slot="secondary-actions"
              href={links.settings}
              target="_blank"
            >
              Open theme settings
            </s-button>
          )}
          {pause}
        </Banner>
      );
    }

    if (status === "nowhere-drawer-off") {
      return (
        <Banner tone="critical" heading="The card isn't showing in your store">
          <s-paragraph>
            Your theme&apos;s cart drawer is turned off, so shoppers can&apos;t
            see the upsell there. Add it to your cart page instead. Or turn the
            drawer on: open your theme settings, go to Cart and set Type (or
            Cart type) to Drawer. Click Save in the theme editor, then come
            back.
          </s-paragraph>
          <s-button
            slot="secondary-actions"
            variant="primary"
            href={links.block}
            target="_blank"
          >
            Add to cart page
          </s-button>
          <s-button
            slot="secondary-actions"
            href={links.settings}
            target="_blank"
          >
            Open theme settings
          </s-button>
        </Banner>
      );
    }

    if (status === "page-embed-off") {
      return (
        <Banner tone="warning" heading="Only showing on your cart page">
          <s-paragraph>
            Turn on Bespoke in your theme so the card also shows in the cart
            drawer, where most shoppers see their cart. Click Save in the theme
            editor, then come back.
          </s-paragraph>
          <s-button
            slot="secondary-actions"
            variant="primary"
            href={links.embed}
            target="_blank"
          >
            Turn on in cart drawer
          </s-button>
          {pause}
        </Banner>
      );
    }

    return (
      <Banner tone="critical" heading="The card isn't showing in your store">
        <s-paragraph>
          Your upsell is on, but Bespoke is switched off in your theme, so
          shoppers can&apos;t see it. Turn it on, click Save in the theme
          editor, then come back.
        </s-paragraph>
        <s-button
          slot="secondary-actions"
          variant="primary"
          href={drawerMode === "off" ? links.block : links.embed}
          target="_blank"
        >
          Turn on
        </s-button>
      </Banner>
    );
  };

  return (
    // Focusable so keyboard users land next to the new banner's button; the inner
    // div is live so the new state is read out when it changes (checked, paused,
    // resumed). Never both on one element (ENGINEERING.md §6).
    <div ref={wrapper} tabIndex={-1} style={{ outline: "none" }}>
      <div aria-live="polite">{body()}</div>
    </div>
  );
}

function Banner({
  tone,
  heading,
  children,
}: {
  tone: "info" | "success" | "warning" | "critical";
  heading: string;
  children?: ReactNode;
}) {
  return (
    <s-banner tone={tone} heading={heading}>
      {children}
    </s-banner>
  );
}

function PlanAside({ plan, locale }: { plan: PlanSummary; locale: string }) {
  const resets = new Intl.DateTimeFormat(locale, {
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  }).format(new Date(`${plan.resetsOn}T00:00:00Z`));
  const usd = (cents: number) =>
    new Intl.NumberFormat(locale, {
      style: "currency",
      currency: "USD",
    }).format(cents / 100);
  return (
    <s-section slot="aside" heading="Your plan">
      <s-stack direction="block" gap="small-200">
        {plan.plan === "free" ? (
          <>
            <s-paragraph>
              <s-text type="strong">Free</s-text>
              {` · ${plan.ordersThisMonth} of ${plan.limit} orders with a card item this month`}
            </s-paragraph>
            <s-progress
              value={Math.min(plan.ordersThisMonth, plan.limit)}
              max={plan.limit}
              tone={plan.ordersThisMonth >= plan.limit ? "warning" : "auto"}
              accessibilityLabel={`${plan.ordersThisMonth} of ${plan.limit} orders used this month`}
            />
            <s-text color="subdued">
              {plan.payg
                ? `Resets ${resets}. Pay-as-you-go is on: ${usd(plan.feesThisMonthCents)} in fees this month.`
                : `Resets ${resets}. Then the card pauses unless you turn on pay-as-you-go or upgrade.`}
            </s-text>
          </>
        ) : (
          <s-paragraph>
            <s-text type="strong">{plan.label}</s-text>
            {` · ${usd(plan.priceCents)} every 30 days · unlimited orders`}
          </s-paragraph>
        )}
        <s-link href="/app/plans">
          {plan.plan === "free" ? "See plans" : "Manage plan"}
        </s-link>
      </s-stack>
    </s-section>
  );
}

export const headers: HeadersFunction = (headersArgs) => {
  return boundary.headers(headersArgs);
};
