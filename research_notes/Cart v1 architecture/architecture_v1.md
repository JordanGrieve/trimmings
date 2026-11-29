# Cart upsell v1: architecture

Written 2026-11-25. Inputs: `docs/cart-v1-designs.html` (the agreed design), `research_notes/Cart integration/cart_theme_integration.md` (theme findings), and the security ideas from `docs/architecture.md`. That older doc's post-purchase, A/B, multi-product and Redis parts are out of scope here.

Labels used below:
- **[V]** verified on shopify.dev today (URL given).
- **[UNVERIFIED]** not confirmed from a primary source. Test it before relying on it.
- **[E]** my own estimate.

**Principle:** Shopify is the source of truth. Merchant config lives in **app-data metafields** on our `AppInstallation`. Liquid reads them through `app.metafields`, so **the storefront never calls our backend**. Our Postgres holds only five things: tokens, the webhook inbox, upsell orders, the billing ledger and audit.

---

## 1. Components and request paths

### 1.1 Component diagram

```mermaid
flowchart LR
  subgraph Buyer["Buyer browser (storefront)"]
    THEME["Theme cart drawer / cart page"]
    EMB["App embed JS (≤10 KB) + cart-page app block"]
  end

  subgraph Shopify["Shopify platform"]
    LIQ["Liquid render<br/>app.metafields.upsell.*"]
    CDN["Shopify CDN<br/>(extension JS/CSS)"]
    CARTAPI["Shopify.actions.updateCart<br/>/cart/add.js"]
    ADMINUI["Shopify Admin<br/>+ App Bridge iframe host"]
    OAUTH["Managed install +<br/>token exchange (expiring offline)"]
    GQL["Admin GraphQL API"]
    WH["Webhooks<br/>(orders/create, orders/paid,<br/>orders/cancelled, refunds/create,<br/>app/uninstalled, GDPR x3)"]
    AEA["App Events API<br/>(App Pricing usage meter)"]
    PAPI["Partner API<br/>(activeSubscription, billing cycle)"]
    PLAN["Hosted plan<br/>selection page"]
  end

  subgraph Ours["Our backend (single region, always-on)"]
    WEB["Web: React Router app<br/>(admin UI + /webhooks)"]
    WRK["Worker: pg-boss jobs + cron"]
    PG[("Postgres<br/>RLS by shop_id<br/>+ pg-boss schema")]
  end

  LIQ --> THEME
  CDN --> EMB
  EMB -- "add (line property _upsell)" --> CARTAPI
  ADMINUI <--> WEB
  WEB <--> OAUTH
  WEB -- "metafieldsSet (config, products)" --> GQL
  GQL -. "app-data metafields" .-> LIQ
  WH -- "HMAC-signed POST, ack < 5 s" --> WEB
  WEB --> PG
  WRK --> PG
  WRK -- "order re-fetch, tagsAdd, best-seller refresh" --> GQL
  WRK -- "usage events (+/-)" --> AEA
  WRK -- "cycle + plan state" --> PAPI
  ADMINUI --> PLAN
```

Buyer traffic never reaches our servers. Our server handles only two kinds of traffic: admin UI requests and webhooks. Outbound, the worker calls Shopify's APIs.

### 1.2 Install and auth

- **Managed install.** Scopes are declared in `shopify.app.toml`, and Shopify installs the app without an OAuth redirect. The React Router template then performs **token exchange**: it swaps the App Bridge session token (`id_token`) for an offline access token.
- **Expiring offline tokens are mandatory.** New public apps created on or after 1 Apr 2026 must use them. The access token lasts 60 min (`expires_in: 3600`) and the refresh token lasts 90 days (`refresh_token_expires_in: 7776000`). [V] https://shopify.dev/docs/apps/build/authentication-authorization/authenticate-standalone-apps?lang=node
- **Template setting:** `future: { expiringOfflineAccessTokens: true }` in `shopifyApp()`. [V] https://shopify.dev/docs/apps/build/authentication-authorization/migrate-to-expiring-offline-access-tokens
- **Dates for apps that still use non-expiring tokens:** delisted 1 Jan 2027, merchant admin warning 15 Jan 2027, HTTP 403 from 1 Apr 2027. [V] https://shopify.dev/changelog/app-security-updates-october-2026
- **Refresh lazily.** The worker refreshes a token just before it calls the Admin API, or after a 401. There's no hourly refresh cron, so roughly one refresh per shop per day. A 90-day refresh-token expiry only bites shops that nobody opens and that have no upsell orders. The daily best-seller job keeps every active shop warm.
- **Recovery:** if a refresh token is lost, use the new "client credentials" recovery (signed with the app's private key). [V] https://shopify.dev/changelog/blog/app-security-updates-october-2026 (setup details **[UNVERIFIED]**)
- **Scopes:**

  | Scope | Why |
  |---|---|
  | `read_products` | Collection products, best-seller sort, admin preview |
  | `read_orders` | Order re-fetch, `ordersCount` for the "% of orders" KPI |
  | `write_orders` | Optional: `tagsAdd` `Cart Upsell` so merchants can filter Shopify's own order list (the design promises this) |
  | `read_themes` | Theme name/version and `cart.json` `@app` support for the placement check (read only, no Asset API writes, per BFS 3.2.2) |

  - **Protected customer data Level 1** must be requested in the Dev Dashboard before submission, because order webhooks need it. Source: cart_theme_integration.md §4, https://shopify.dev/docs/apps/launch/protected-customer-data
- **Online sessions are not used.** The admin identifies the shop from the verified session token. We never use the shop from query params.

### 1.3 Admin app

- **Stack:** Shopify React Router template (`@shopify/shopify-app-react-router`), embedded, Polaris **web components** (`s-page`, `s-section`, `s-app-nav`, `s-banner`), and App Bridge.
- **App Bridge APIs used:**
  - `shopify.resourcePicker`: collection, or up to 10 products.
  - `shopify.saveBar`: contextual save.
  - `shopify.toast`.
  - `app.extensions()`: embed/block activation status, no scopes needed (cart_theme_integration.md §1).
- **Pages (from the design):**
  - Home: KPIs, top products, order list.
  - Upsell: products and style editor with live preview.
  - Placement: embed and block deep links, theme check, selector override.
  - Billing: link to Shopify's hosted plan page plus our ledger view.
  - Help.
- **On Save:**
  1. Validate input with a zod schema.
  2. Write `metafieldsSet` against `currentAppInstallation.id`:
     - `upsell.config` (`json`): `{v, offerId, enabled, style, heading, buttonText, buttonStyle, radius, showCompareAt, showVariantPicker, maxItems, drawer:{mode:'auto'|'selector'|'off', selector, position}}`
     - `upsell.products` (`list.product_reference`): ordered product refs (see §1.8).
  3. Insert a `config_audit` row.

  App-data metafields live on AppInstallation, can be accessed only by the owning app (GraphQL, or `app` in Liquid), and are hidden from the admin. [V] https://shopify.dev/docs/apps/build/metafields
- **The live preview reuses the same card-render module** as the storefront JS, so the preview matches the live store. It's built once by the extension build step and imported by the admin.
- **Deep links** (from cart_theme_integration.md §1):
  - Embed: `…/admin/themes/current/editor?context=apps&template=index&activateAppId={client_id}/cart-upsell-embed`
  - Cart block: `…/admin/themes/current/editor?template=cart&addAppBlockId={client_id}/cart-upsell-block&target=newAppsSection`
- **Placement check:**
  - Server side: `themes(roles:[MAIN])` gives the name and version. Look these up in our supported-drawer registry, which is bundled in the app and is also the embed's selector list. Read `templates/cart.json` to confirm `@app` support.
  - Client side: "Open my store to check" opens `https://{shop}/?upsell_debug=1`. The embed then shows an on-page badge: "drawer found via <registry entry>" or "not found".
  - That result is not sent back to us, by design: the storefront must not call our backend. The merchant confirms it in the UI. **[UNVERIFIED]** whether we can also detect other cart apps from `config/settings_data.json` app-embed entries via `read_themes`.

### 1.4 Theme app extension

| Piece | Target | What it does |
|---|---|---|
| `cart-upsell-embed` (app embed) | `body` | On every page, outputs a `<script type="application/json" id="cu-data">` with config plus up to 8 products × ≤6 available variants (id, title, price, compare-at, image URL at a fixed small width, available), rendered by Liquid. It also loads `cart-upsell.js` (deferred) and `cart-upsell.css`. |
| `cart-upsell-block` (app block) | `content`, cart template | Server-renders the card HTML directly from the same metafields, with no JS needed to *show* it. It loads the same JS for add-to-cart and the variant select. |

**How config is read in Liquid**

- The embed only renders if `app.metafields.upsell.config.value.enabled` is true.
- `app.metafields.upsell.products.value` (list.product_reference) is looped, skipping products that aren't available or are already in `cart.items`. The `app` object exposes `metafields` owned by the app. [V] https://shopify.dev/docs/api/liquid/objects/app
- **[UNVERIFIED, spike S1]**: an app-data `list.product_reference` metafield resolves to product drops through `.value` in TAE Liquid.
- Fallback if S1 fails: store handles in JSON and use `all_products[handle]`. That's limited to 20 unique handles per page **[UNVERIFIED limit]**, which is fine for ≤10.

**Prices and currency.** Liquid renders in the buyer's presentment currency and market, so we never do price maths client-side. Prices always come from Shopify, as the design requires.

**Size budget**

| Item | Budget | Status |
|---|---|---|
| JS (registry, injector, observer, renderer, add-to-cart) | ≤ 10 KB compressed | Suggested limit, [V] https://shopify.dev/docs/apps/build/online-store/theme-app-extensions/configuration |
| CSS | ≤ 3 KB | Our target |
| Inline JSON | ≤ ~2 KB gzipped (8 products) | Our target |
| All extension Liquid | ≤ 100 KB | Enforced, same source |

Built for Shopify allows no more than a 10-point Lighthouse drop, so:
- load the JS with `defer`;
- build no DOM until the first drawer open, `shopify:cart:*` event, or `requestIdleCallback`;
- lazy-load images.

**Drawer injection** follows the algorithm in cart_theme_integration.md §2c:
- a per-theme registry (Horizon, Dawn, Archetype, Maestrooo, then generic heuristics);
- a merchant selector override;
- a `MutationObserver` on the drawer root that re-injects our node when it's removed;
- re-injection on `shopify:cart:lines-update` and on theme events;
- if nothing is found, the drawer stays empty and the cart-page block still works (the design's fallback banner).
- In the theme editor, show a placeholder whenever `Shopify.designMode` is true.

**Hardening.** The merchant selector runs only through `querySelector` inside try/catch. Card text is set via `textContent`, never `innerHTML`. Colours must match `^#[0-9a-f]{6}$`. There's no custom CSS/JS field (lesson from the Selleasy and HulkApps incidents in the old doc).

### 1.5 Storefront add-to-cart

```js
await Shopify.actions.updateCart(
  { lines: [{ merchandiseId: variantId, quantity: 1,
              attributes: [{ key: '_upsell', value: offerId }] }] },
  { event: { context: 'dialog' } });
```

- `updateCart` resolves to `{cart, userErrors, warnings}` and does not throw. Line `attributes` become line item properties. [V] https://shopify.dev/docs/api/storefront-events-and-actions/actions/update-cart
- Dawn- and Horizon-style themes refresh themselves. Unknown themes get a full reload, which is ugly but correct. [V] https://shopify.dev/docs/api/storefront-events-and-actions/actions/configure
- **Fallback** when `window.Shopify?.actions` is missing: `fetch(Shopify.routes.root + 'cart/add.js', {items:[{id, quantity:1, properties:{_upsell: offerId}}]})`, then fire the registry's theme refresh event. [V] https://shopify.dev/docs/api/ajax/reference/cart
- **`_` prefix:** hidden at checkout and shown on the admin order page. Differing properties create a separate line. [V] same source.
- **Products already in the cart** are dedupe-hidden client-side using `Shopify.actions.getCart()` (or `/cart.js`). These are Shopify endpoints, not ours.
- **No analytics beacons in v1.** We measure only paid orders. Impressions and clicks need a web pixel later; standard events fire regardless of consent, so they're for UI only. Source: cart_theme_integration.md §2a.

### 1.6 Webhooks

All are app-specific subscriptions in `shopify.app.toml` (API version 2026-10), so there's no per-shop registration and they survive downtime. [V] https://shopify.dev/docs/apps/build/webhooks/subscribe

| Topic | Filter | `include_fields` | Purpose |
|---|---|---|---|
| `orders/create` | `line_items.properties.name:_upsell` | `id, updated_at, line_items.properties` | New order containing an upsell line |
| `orders/paid` | same | same | Billable moment (covers COD and bank transfer paid later) |
| `orders/cancelled` | same | same | Reverse the charge if it's still in the cycle |
| `refunds/create` | none (it's low volume; we drop it if `order_id` isn't in `upsell_orders`) | — | Net out refunded upsell lines |
| `app/uninstalled` | — | — | Mark the shop, stop the storefront (Shopify removes the embed), final usage |
| `customers/data_request`, `customers/redact`, `shop/redact` | via `compliance_topics` | — | GDPR (§6) |

Notes on these choices:
- **Filter syntax.** `line_items.properties.name:_your_custom_property` is the documented example. Arrays match if any element matches. When `include_fields` is set, every field the filter references must be included. A bad field makes the subscription silently deliver nothing. [V] https://shopify.dev/docs/apps/build/webhooks/delivery-filtering, https://shopify.dev/docs/apps/build/webhooks/delivery-structure
- **Spike S2:** confirm the filter works on `orders/create`. If it doesn't, drop the filter and discard non-upsell orders on receipt. That's about 10× more inbound traffic (see §4).
- **No `orders/updated`.** It fires on every edit, tag and fulfilment, and our own `tagsAdd` would echo back as a delivery. `orders/paid`, `orders/cancelled` and `refunds/create` cover the money states. Order edits that remove an upsell line are caught by nightly reconciliation (§3). `orders/edited` can come in v1.1.
- **Handler path** (template `authenticate.webhook`):
  1. Verify HMAC on the raw body.
  2. In one transaction, `insert into webhook_inbox … on conflict (webhook_id) do nothing` and `pgboss.send()`.
  3. Return `200` in < 300 ms.
- **Timing limits:** we must respond within 5 s. Failures are retried 8 times over 4 hours, then the subscription is removed. [V] https://shopify.dev/docs/apps/build/webhooks/troubleshoot
- **Webhook bodies are hints.** The worker re-fetches the order through GraphQL and computes from that: `lineItems{customAttributes, quantity, originalTotalSet, discountAllocations, taxLines}`, `displayFinancialStatus`, `cancelledAt`, `refunds`. This gives an authoritative state and makes handling order-independent and idempotent.
- **Spike S3:** `_` properties appear intact in `customAttributes` (cart_theme_integration.md unverified #8).
- **Net upsell sale** = Σ over `_upsell` lines of (`originalTotal` − `discountAllocations`) − (`taxLines` if the shop's prices include tax, as most UK shops' do), minus refunded quantities of those lines. Shipping is excluded.
  - Money is stored in shop currency minor units.
  - Order-level refunds that aren't tied to a line don't reduce upsell sales. Publish this in "How we count".

### 1.7 Billing: decision = Shopify App Pricing + App Events API

**Options checked:**
- **App Pricing** is "the default for new public apps and the recommended path".
- **Manual Pricing (Billing API, `appSubscriptionCreate` + `appUsageRecordCreate` with `cappedAmount`)** is "still supported but is the legacy method". [V] https://shopify.dev/docs/apps/launch/billing
- Once an app opts in to App Pricing it can't create new recurring charges with the Billing API. [V] https://shopify.dev/docs/apps/launch/billing/shopify-app-pricing

**Why App Pricing:**
1. It's the recommended, non-legacy path, which lowers review and future-migration risk.
2. Shopify hosts the plan selection, approval and trial pages, so we build less UI.
3. It supports **negative usage events** (`value: -1` "to reverse reported usage"), which matches "net of refunds". [V] https://shopify.dev/docs/apps/launch/billing/shopify-app-pricing/subscription-billing/build-billing-event
4. Usage is graduated per meter, so "first $X free, then 1.5%" is plain configuration. [V] https://shopify.dev/docs/apps/launch/billing/shopify-app-pricing/subscription-billing/setup-usage-charges

**Costs we accept:**

| Cost | Detail |
|---|---|
| No usage caps | "Usage caps aren't currently supported", so we enforce the cap ourselves. [V] App Pricing page |
| USD only | Prices are USD; merchants billed in GBP see a converted amount. [V] same page |
| No subscription webhooks | Since 28 Apr 2026, plan state comes from the Partner API `activeSubscription(appId, shopId)`, which includes `currentBillingCycle`. [V] same page |
| Async validation | A 202 means "received, not billed". There's no synchronous error and no failure webhook. Results appear in the Dev Dashboard logs. [V] build-billing-event page |
| Event timestamp window | The timestamp must fall within the current billing cycle and can't be more than 5 min in the future. Idempotency keys are ≤64 chars and enforced permanently. [V] same page |
| Cross-cycle refunds | Refunds after the cycle closes can't be reversed (`PERIOD_CLOSED`). We carry them as a credit in our ledger and net them against the next cycle's events. **[UNVERIFIED]** — from earlier market research, not re-checked today. Same for the 24 h post-uninstall reporting window. |

**Meter design**
- Handle `upsell_net_usd`. 1 unit = US$1 of net upsell sales.
- Graduated tiers: e.g. 0–150 at $0, then 150+ at $0.015.
- Report fractional values as quoted strings, e.g. `"23.47"`.
- Shop-currency amounts are converted to USD with a daily `fx_rates` table (ECB reference rates). The rate used is stored on each ledger row.

**Auth:** client-credentials JWT from the app's client ID and secret, valid 60 min. Docs disagree on whether the `write_global_api_app_events` scope is needed: the tutorial says yes, the reference says it's automatic. [V] https://shopify.dev/docs/api/app-events/2026-10

**Self-enforced cap:**
1. Lock the `billing_cycles` row `FOR UPDATE`.
2. Send `min(units, cap − sent)`.
3. Record any remainder as `capped`.

A cap bug is exactly the billing surprise the brand exists to prevent, so alert on any cycle that goes over the cap.

**Idempotency keys:**
- Charge: `c:{order_id}:{line_id}`
- Reversal: `r:{refund_id}:{line_id}` or `x:{order_id}:{line_id}` (cancel)
- Credit carry: `k:{ledger_id}`

All are ≤ 64 chars.

**Plan gating.** `upsell.config.enabled` is set true only while `activeSubscription` is non-null. It's checked on admin load and by the daily job, and an uninstall turns it off automatically.

### 1.8 Recommendations source

- **What Liquid can do:** `collection.products` returns the collection's own sort order (the merchant's `default_sort_by`). Without `paginate` it's capped at 50 products. `sort_by` comes only from the URL on collection pages. [V] https://shopify.dev/docs/api/liquid/objects/collection
- **What it can't do:** the `sort` filter sorts by an object property, e.g. `sort: 'price'` [V] https://shopify.dev/docs/api/liquid/filters/sort, and the product drop has no sales-count property **[UNVERIFIED but no such property is documented]**. So Liquid can't produce "best sellers first" for an arbitrary collection.
- **Decision.** The Admin GraphQL `collection.products(sortKey: BEST_SELLING, first: 25)` exists (enum value `BEST_SELLING`, method undocumented). [V] https://shopify.dev/docs/api/admin-graphql/2026-10/enums/ProductCollectionSortKeys
  - A **daily worker job** per shop, also run on Save, takes the top 25 IDs.
  - It writes them in order to `upsell.products` (list.product_reference).
  - Liquid then filters for available products not already in the cart and shows the first N.
  - Cost: 2 Admin calls per shop per day.
  - The storefront still makes zero backend calls. Stock and price stay live because Liquid resolves the references at render time.
- **"Products I pick" mode** writes the merchant's ≤10 IDs in their chosen order to the same metafield.
- **Not chosen:** changing the collection's `sortOrder` to BEST_SELLING. It would silently re-sort the merchant's live collection page.

---

## 2. Postgres schema (minimal, RLS by `shop_id`)

```sql
-- Roles: migrations run as app_owner (owns tables; RLS is ENABLED but not FORCED,
-- so SECURITY DEFINER helpers owned by app_owner can do the few cross-tenant lookups).
-- Runtime connects as app_rw: NOT owner, NOBYPASSRLS.
create role app_owner nologin;
create role app_rw login password :'APP_RW_PASSWORD' nobypassrls;

create function app_current_shop() returns bigint
  language sql stable as
$$ select nullif(current_setting('app.current_shop', true), '')::bigint $$;
-- unset → NULL → every policy evaluates false → zero rows (fail closed)

create table shops (
  shop_id          bigint primary key,            -- numeric Shopify shop ID
  domain           text not null unique,          -- x.myshopify.com
  currency         char(3) not null,
  taxes_included   boolean not null default true,
  offer_id         text not null,                 -- short id written as _upsell value (e.g. 8-char base32)
  config_version   int not null default 0,
  plan_handle      text,                          -- from Partner API activeSubscription
  status           text not null default 'active' check (status in ('active','uninstalled')),
  installed_at     timestamptz not null default now(),
  uninstalled_at   timestamptz,
  redact_due_at    timestamptz
);

create table shop_tokens (                       -- custom SessionStorage adapter for the template
  shop_id              bigint primary key references shops on delete cascade,
  access_token_ct      bytea not null,           -- AES-256-GCM, AAD = shop_id||'access'
  refresh_token_ct     bytea not null,           -- AES-256-GCM, AAD = shop_id||'refresh'
  key_id               smallint not null,        -- KEK version for rotation
  access_expires_at    timestamptz not null,
  refresh_expires_at   timestamptz not null,
  scope                text not null,
  updated_at           timestamptz not null default now()
);

create table webhook_inbox (                      -- dedupe + audit; payload NOT stored (re-fetched)
  shop_id        bigint not null references shops on delete cascade,
  webhook_id     text primary key,                -- X-Shopify-Webhook-Id
  topic          text not null,
  resource_id    bigint,                          -- order or refund id
  received_at    timestamptz not null default now(),
  processed_at   timestamptz,
  attempts       int not null default 0,
  last_error     text
);
create index on webhook_inbox (shop_id, received_at);   -- purge > 14 days

create table upsell_orders (
  shop_id          bigint not null references shops on delete cascade,
  order_id         bigint not null,
  order_name       text not null,                 -- "#1042" (no customer PII stored anywhere)
  offer_id         text not null,
  currency         char(3) not null,
  created_at       timestamptz not null,
  paid_at          timestamptz,
  cancelled_at     timestamptz,
  gross_minor      bigint not null,               -- net of discounts and included tax, before refunds
  refunded_minor   bigint not null default 0,
  lines            jsonb not null,                -- [{line_id, product_id, variant_id, title, qty, amount_minor, refunded_qty}]
  updated_at       timestamptz not null default now(),
  primary key (shop_id, order_id)
);
create index on upsell_orders (shop_id, paid_at desc) where cancelled_at is null;

create table billing_cycles (
  shop_id        bigint not null references shops on delete cascade,
  cycle_start    timestamptz not null,
  cycle_end      timestamptz not null,
  cap_usd        numeric(10,2) not null,
  sent_usd       numeric(12,4) not null default 0,   -- sum of accepted-for-send units this cycle
  primary key (shop_id, cycle_start)
);

create table usage_ledger (                        -- append-only; corrections are new rows
  shop_id          bigint not null references shops on delete cascade,
  ledger_id        bigserial,
  kind             text not null check (kind in ('charge','reversal','credit_carry','capped')),
  order_id         bigint,
  refund_id        bigint,
  line_id          bigint,
  amount_minor     bigint not null,                -- shop currency, signed
  currency         char(3) not null,
  fx_usd_rate      numeric(18,8) not null,
  usd_units        numeric(12,4) not null,         -- signed; what we send as attributes.value
  cycle_start      timestamptz not null,
  idempotency_key  varchar(64) not null unique,
  status           text not null default 'pending' check (status in ('pending','sent','skipped','failed')),
  sent_at          timestamptz,
  error            text,
  created_at       timestamptz not null default now(),
  primary key (shop_id, ledger_id)
);
create index on usage_ledger (shop_id, status) where status in ('pending','failed');

create table config_audit (
  shop_id        bigint not null references shops on delete cascade,
  version        int not null,
  changed_at     timestamptz not null default now(),
  staff_user_id  bigint,                          -- from session token sub; not PII-sensitive
  config         jsonb not null,                  -- snapshot as written to the metafield
  primary key (shop_id, version)
);

create table gdpr_requests (
  shop_id        bigint not null,                 -- no FK: shop may already be gone
  webhook_id     text primary key,
  topic          text not null,
  received_at    timestamptz not null default now(),
  completed_at   timestamptz
);

create table fx_rates (                           -- global reference data, no tenant column, no RLS
  rate_date date not null, currency char(3) not null, usd_per_unit numeric(18,8) not null,
  primary key (rate_date, currency)
);

-- RLS on every tenant table
do $$ declare t text; begin
  foreach t in array array['shops','shop_tokens','webhook_inbox','upsell_orders',
                           'billing_cycles','usage_ledger','config_audit','gdpr_requests'] loop
    execute format('alter table %I enable row level security', t);
    execute format($p$create policy tenant_isolation on %I
                      using (shop_id = app_current_shop())
                      with check (shop_id = app_current_shop())$p$, t);
    execute format('grant select, insert, update, delete on %I to app_rw', t);
  end loop;
end $$;
grant select on fx_rates to app_rw;
grant usage on all sequences in schema public to app_rw;
revoke update, delete on usage_ledger from app_rw;  -- append-only (status updates via definer fn below)

-- The only cross-tenant entry points (SECURITY DEFINER, owned by app_owner, narrow outputs)
create function resolve_shop(p_domain text) returns bigint
  language sql security definer set search_path = public stable as
$$ select shop_id from shops where domain = p_domain $$;

create function shops_due_for(p_job text) returns setof bigint      -- cron fan-out: ids only
  language sql security definer set search_path = public stable as
$$ select shop_id from shops where status = 'active' order by shop_id $$;

create function mark_ledger_sent(p_shop bigint, p_ledger bigint, p_status text, p_err text)
  returns void language sql security definer set search_path = public as
$$ update usage_ledger set status = p_status, sent_at = now(), error = p_err
   where shop_id = p_shop and ledger_id = p_ledger and p_shop = app_current_shop() $$;
```

**Setting `app.current_shop` per request or job.** Every unit of work runs in one transaction with a transaction-local setting. That's safe behind PgBouncer in transaction mode. Never use session-level `SET`.

```ts
// app/db.server.ts
export async function withShop<T>(shopDomain: string, fn: (tx: Tx) => Promise<T>) {
  return prisma.$transaction(async (tx) => {
    const [{ id }] = await tx.$queryRaw`select resolve_shop(${shopDomain}) as id`;
    if (!id) throw new Response('unknown shop', { status: 401 });
    await tx.$executeRaw`select set_config('app.current_shop', ${String(id)}, true)`;
    return fn(tx);
  });
}
// admin loaders: const { session } = await authenticate.admin(request); withShop(session.shop, …)
// webhooks:      const { shop } = await authenticate.webhook(request);  withShop(shop, …)   (after HMAC)
// jobs:          job payload carries shop_id; worker calls set_config with it (never from a URL/param)
```

**Rules:**
- `shop_id` comes only from a verified session token, a verified webhook, or a job we enqueued ourselves.
- CI test: connect as `app_rw` without setting context and assert every tenant table returns 0 rows. Then set shop A and assert shop B's rows are invisible.

**Token encryption:**
- AES-256-GCM in the app, with a random 96-bit nonce and AAD = `shop_id|field`, so ciphertext can't be swapped between shops.
- The KEK comes from the host secret manager (`TOKEN_KEK_v{key_id}`). The DB never sees plaintext, so backups and dumps are useless without the KEK.
- The template's Prisma `Session` table is replaced by a custom `SessionStorage` over `shop_tokens`.

---

## 3. Background jobs: Postgres queue, no Redis

**Queue:** pg-boss, which keeps jobs in its own `pgboss` schema. It gives retries with backoff, singleton keys and cron schedules. Job payloads hold only IDs.

| Job | Trigger | Work | Shopify calls |
|---|---|---|---|
| `process-order` | Webhook inbox (`orders/create`, `orders/paid`, `orders/cancelled`) | Re-fetch the order, upsert `upsell_orders`, write ledger rows, `tagsAdd` once | 1–2 Admin |
| `process-refund` | `refunds/create` | Look up the order; if it's an upsell order, re-fetch and write reversal rows | 0–1 Admin |
| `report-usage` | After a ledger insert, plus a 10-min sweeper for `pending`/`failed` | Cap check under row lock, then POST to the App Events API | 1 App Events per row |
| `refresh-products` | Daily per shop (jittered), and on Save | `collection.products(sortKey: BEST_SELLING)`, then `metafieldsSet` | 2 Admin |
| `sync-billing` | Daily per shop, and on admin load (cached 1 h) | Partner API `activeSubscription` → `billing_cycles`, plan gating, compare per-item usage with the ledger | 1 Partner |
| `reconcile-orders` | Nightly | `orders(query:"updated_at:>-48h")`, then check upsell lines. Catches missed webhooks, edits and late refunds. "Reconciler is truth, webhooks are a speed-up" (old doc). | 1–3 Admin |
| `fx-rates` | Daily, global | Fetch ECB rates | 0 |
| `purge` | Daily | Delete inbox rows older than 14 days and completed pg-boss jobs older than 7 days. Run `shop/redact` deletions when due. | 0 |
| `gdpr` | Compliance webhooks | See §6 | 0 |

**Why no Redis:**
- Volume is tiny: about 10 jobs per second even at the 5,000-merchant BFCM peak.
- No buyer path touches our servers, so there's no cache to warm.
- Rate limiting to Shopify is a per-process token bucket per shop, plus the GraphQL cost headers.
- pg-boss supplies the queue, locks (Postgres advisory locks) and cron.

Revisit if we go above ~20k merchants, run multiple regions, or add storefront endpoints (app proxy) in v2.

---

## 4. Load estimate [E]

**Assumptions:**
- Median store does 300 orders a month and the p90 store 3,000. **Mean ≈ 750 orders a month (25 a day)** because of the skew.
- Upsell attach rate 5% (the design mock shows 6.1%).
- Refunds on 8% of orders.
- Admin use ≈ 10 requests per merchant per day (2–3 visits a week × ~25 loader and action calls).
- **Storefront → our backend = 0 at every tier**: Liquid and the CDN serve everything.

**Per merchant per day:**

| Traffic | Filtered webhooks | If filter spike S2 fails |
|---|---|---|
| Webhooks | `orders/create` 1.25 + `orders/paid` 1.25 + `refunds/create` 2 + cancels ≈ **5** | 2 per order + refunds ≈ **53** |
| Admin | **10** | **10** |
| Outbound to Shopify | ≈ **13** (per upsell order: re-fetch, tag, usage event ≈ 3.75; daily jobs ≈ 4; admin-triggered ≈ 5) | ≈ **13** |

| Merchants | Inbound req/day (filtered / unfiltered) | Outbound API calls/day | Peak inbound rps (BFCM ≈ 12× avg) | Durable DB rows/month | Transient rows (14-day TTL, steady) | DB storage after 24 months |
|---|---|---|---|---|---|---|
| 10 | 150 / 630 | 130 | < 1 | ~800 | ~1k | < 50 MB |
| 100 | 1.5k / 6.3k | 1.3k | < 1 | ~8k | ~10k | ~0.2 GB |
| 1,000 | 15k / 63k | 13k | ~2 / ~9 | ~80k | ~100k | ~2 GB |
| 5,000 | 75k / 315k | 65k | ~10 / ~45 (plan for 100 during webhook replays) | ~400k | ~500k | ~9 GB (+ WAL, indexes, so provision 20–25 GB) |

How the row counts break down:
- Durable rows per merchant per month: `upsell_orders` ~37 (≈1 KB each), `usage_ledger` ~40 (≈0.6 KB), audit ~2.
- Transient rows are inbox plus pg-boss.
- A single big store doing 1,000 orders in an hour during a launch adds only ~0.3 rps filtered, so CPU is never the constraint. Reliability is.

**Sizing per tier:**

| Merchants | App compute | Postgres |
|---|---|---|
| 10 | 1 always-on instance, 0.25–0.5 vCPU, 512 MB (web and worker in one process) | Smallest managed tier, 0.25–0.5 vCPU, 0.5–1 GB RAM, 1 GB storage, daily backups |
| 100 | 2 instances × 0.5 vCPU / 512 MB–1 GB (two for zero-downtime deploys while webhooks flow), worker in-process | 0.5–1 vCPU, 1 GB RAM, 2–5 GB, 7-day PITR |
| 1,000 | 2 web × 1 vCPU / 1 GB + 1 worker × 0.5 vCPU / 512 MB | 1–2 vCPU, 2–4 GB RAM, 10 GB, PITR, transaction pooler |
| 5,000 | 2–3 web × 1 vCPU / 1–2 GB (autoscale to 4 for BFCM) + 1–2 workers × 1 vCPU / 1 GB | 2 vCPU, 4–8 GB RAM, 25 GB, HA standby, 14–30-day PITR |

Egress stays under 20 GB a month even at 5,000 merchants. Node RSS is about 200–300 MB per process.

---

## 5. Hosting requirements (for the hosting agent)

1. **Always-on, not scale-to-zero, in production.**
   - Webhooks must be acked within 5 s, and failures are retried 8× over 4 h before the subscription is dropped. [V] https://shopify.dev/docs/apps/build/webhooks/troubleshoot
   - The worker needs a long-running process for pg-boss and cron.
   - Scale-to-zero is fine for staging.
   - Run at least 2 instances from ~100 merchants for rolling deploys.
2. **IP allowlist: required. Static IP: strongly preferred, not strictly required.**
   - Public apps without an IP allowlist have been blocked from bulk operations since **12 Nov 2026**, delisted and blocked from new installs since **20 Nov 2026**, and get a merchant warning from **15 Jan 2027**. [V] https://shopify.dev/docs/apps/build/dev-dashboard/ip-allowlist
   - The allowlist accepts up to 250 IPs/CIDRs (IPv4 /16 or narrower, IPv6 /32 or narrower) **or up to 10 ASNs**, optionally narrowed to 10 countries "for dynamic IPs, such as most serverless platforms". Shopify warns that ASNs are shared and weaker, and says "allow IPs where possible". Same source.
   - **Requirement:** a static egress IPv4 (plus IPv6 if outbound uses it) for all outbound Admin API calls from web *and* worker. Provider-ASN-plus-country is the acceptable fallback.
   - It's configured in the Dev Dashboard (Settings > IP allowlist). We should alert on 403s from our own servers. [V] https://shopify.dev/docs/apps/build/security/credentials-and-data/restrict-api-access-to-your-ip-addresses
   - **[UNVERIFIED]** whether the allowlist also covers App Events and Partner API calls. The docs name only the GraphQL and REST Admin APIs. Egress from the same static IP makes this moot.
   - Correction: `docs/architecture.md` says "static egress IP required". The rule is "allowlist required"; a static IP is the strong option.
3. **Runtime:** Node.js 24 LTS (22 LTS acceptable) running the React Router template. The host must give raw request-body access for HMAC (the template handles this), HTTPS on a custom domain, health checks and zero-downtime rolling deploys.
4. **Region:** one region, with the app and DB co-located.
   - Default: **US East**, close to Shopify's API and webhook origin **[UNVERIFIED where Shopify's infrastructure sits]**.
   - Alternative: **EU West/London** if most merchants are UK or EU. We store no customer PII, so data residency isn't a blocker.
   - Admin page speed counts toward Built for Shopify, so measure from both regions in a spike.
5. **Postgres 16+ managed**, with:
   - RLS, and the ability to create a non-owner `NOBYPASSRLS` runtime role;
   - a transaction-mode pooler;
   - PITR, encrypted at rest;
   - the same region as the app;
   - no extensions beyond the defaults (pg-boss needs none).
6. **No Redis or other cache needed.** No object storage needed.
7. **Secrets manager:** `SHOPIFY_API_SECRET`, `TOKEN_KEK_v*`, the Partner API token, the DB URL. Deploys from CI with a gated environment.
8. **Outbound HTTPS** to `*.myshopify.com`, `api.shopify.com` (App Events, **[UNVERIFIED exact host]**), `partners.shopify.com`, and the ECB.
9. **Observability:** logs retained ≥30 days with no tokens or PII; error tracking (Sentry); uptime check on `/healthz`; alerts on webhook 5xx, App Events non-202, cap breach and IP-allowlist 403s.
10. **Cron** can be in-process (pg-boss). Host cron is optional.

---

## 6. Security checklist (short)

- [ ] HMAC on the raw body for every webhook and GDPR topic. Return 401 on a bad HMAC. Dedupe on `X-Shopify-Webhook-Id`, and key side effects on order, refund and line IDs.
- [ ] `shop_id` only from a verified session token, webhook or our own job. RLS is on all tenant tables, with a fail-closed CI test.
- [ ] Tokens AES-GCM-encrypted with shop-bound AAD. KEK in the secret manager with a rotation plan. No tokens in logs.
- [ ] Expiring offline tokens (template flag). Refresh on 401. Alert on refresh failures.
- [ ] IP allowlist enforced (static egress). Test the 403 from an outside IP.
- [ ] No merchant-supplied HTML, CSS or JS. All storefront text goes in via `textContent` and Liquid `| escape`. Selectors run in try/catch `querySelector`. Colours are regex-validated.
- [ ] **Kill switch, two layers:**
  1. A job sets `upsell.config.enabled=false` for every shop.
  2. `shopify app deploy` a no-op embed JS version. Extension assets come from Shopify's CDN, so this is global within minutes **[UNVERIFIED rollout time]**.
- [ ] Billing ledger is append-only. Cap check and send happen under a row lock. Fees come only from re-fetched Admin API order data, never client input.
- [ ] **GDPR:**
  - `customers/data_request`: reply with nothing held beyond order IDs and names.
  - `customers/redact`: delete `upsell_orders` rows for `orders_to_redact`. The ledger keeps only order IDs for accounting.
  - `shop/redact` (48 h after uninstall): delete every row for the shop.
  - Record each request in `gdpr_requests` and complete within 30 days.
- [ ] `app/uninstalled`: set the status, delete `shop_tokens` immediately (they're revoked anyway; App Events uses client credentials), send final usage, set `redact_due_at`.
- [ ] Run `shopify app security check` before every release. [V] https://shopify.dev/changelog/app-security-updates-october-2026
- [ ] Declare `[network_access]` in `shopify.app.toml`. Our storefront code talks only to Shopify origins. **[UNVERIFIED]** whether it's mandated: the changelog presents it as a feature with no deadline, while the old doc claimed 1 Dec 2026.
- [ ] Two-factor auth on the Partner, host, GitHub and DB accounts. Lockfile plus audit in CI. A gated CI token for extension deploys.
- [ ] Protected customer data Level 1 requested before submission. We store no customer PII.

## 7. Open questions and spikes

| # | Spike / question | Why it matters |
|---|---|---|
| S1 | Does an app-data `list.product_reference` metafield resolve to product drops via `app.metafields.upsell.products.value` in an app embed and an app block? | Core of "no backend on the storefront". Fallback: `all_products[handle]`. |
| S2 | Does the `orders/create` / `orders/paid` filter `line_items.properties.name:_upsell` deliver, with `include_fields` including `line_items.properties`? | Cuts webhook load ~10×. A bad field fails silently. |
| S3 | Are `_upsell` properties intact in `LineItem.customAttributes` and webhooks? Do they survive express checkout and Shop Pay from the drawer? | Attribution and billing depend on it. |
| S4 | App Pricing on a dev store: graduated meter, fractional strings, negative events, cycle going below 0, `PERIOD_CLOSED`, post-uninstall window, Partner API `activeSubscription` per-item usage | Billing correctness and the self-enforced cap |
| S5 | Is the App Events / Partner API covered by the IP allowlist? What's the exact App Events host? | Firewall and egress config |
| S6 | FX: is converting shop currency to USD (ECB) plus Shopify's USD→GBP conversion acceptable to merchants? Or show "1.5%" in USD only? Manual Pricing allows local-currency prices, but it's legacy. | Pricing transparency (the design's "you paid us $51.18") |
| S7 | Does Horizon's `morphSection` keep our injected node? Is the `MutationObserver` enough? | Drawer reliability on the newest default theme |
| S8 | How fresh is a metafield on the storefront after `metafieldsSet`, given page caching? | "Go live" UX, kill-switch speed |
| S9 | Is `write_orders` (`tagsAdd`) worth the extra scope for "filter in Shopify by our tag"? Or link to individual orders only? | Review friction vs merchant trust |
| S10 | Can we detect other cart apps' embeds (Upcart etc.) from `settings_data.json` via `read_themes`? | The design's conflict banner |
| S11 | Admin latency from US East vs EU West for UK merchants (BFS admin performance) | Region choice |
| S12 | `BEST_SELLING` sort semantics (window, ties, new stores with no sales) | "Best-sellers first" promise |
