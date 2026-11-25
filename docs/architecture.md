# Architecture: Shopify-first data design

Status: draft, Nov 2026. Covers the post-purchase / thank-you upsell app. An order-editing pivot reuses this, with extra tables flagged below.

Background research: `reports/Upsell app validation and technical architecture.md`, `reports/Upsell app pivots and conversion levers.md`, notes in `research_notes/Upsell app validation and technical risks/` and `research_notes/Upsell app pivots and conversion levers/`. Figures marked **[E]** are estimates. Everything else comes from shopify.dev as cited in those notes.

## Principle

**Shopify is the source of truth for anything it already stores.** We never copy the catalogue, prices, stock or customers. Our database holds only what Shopify cannot hold for us:

1. auth;
2. the billing ledger;
3. offer analytics;
4. compliance state;
5. caches that can be rebuilt.

Result: a small database (a few hundred MB at ~1,000 shops **[E]**), no catalogue sync to drift, and one obvious place to look when numbers disagree.

## What lives where

| Data | Home | Why |
|---|---|---|
| Products, variants, prices, inventory, images | Shopify (read only) | Already there. Read at config-compile time and through the Storefront API. |
| Offer triggers and offer pools | Shopify **collections** and tags, referenced by ID | Merchants already manage them. Smart collections update membership for free. |
| Per-product offer pointers | App-owned product/variant metafields (`$app:upsell.offer_ref`) | Readable by checkout/thank-you extensions and Functions without a backend call |
| Compiled shop config (active offers, rules, copy, styling, version) | App-owned **shop metafield** `$app:upsell.config` (JSON) | Extensions read it with no network call. Single source for widgets. |
| Order attribution (offer id, variant shown, accepted, surface) | App-owned **order metafield** `$app:upsell.attribution` + order tag `upsell-app` | Lives with the order, survives our outages, visible to the merchant |
| Sessions / access tokens | **Our DB** | Required. Tokens expire hourly from 2027 and need refresh fields. |
| Billing ledger (usage events, refund reversals, cap tracking) | **Our DB** | Shopify only acknowledges usage events and has no usage caps. This is the product's core promise. |
| Offer impressions / accepts / declines | **Our DB** (rolled up daily) | Too high-volume and too latency-sensitive to write to Shopify during checkout |
| Eligibility report (why an order couldn't see post-purchase) | **Our DB** (daily rollup), computed from Shopify orders | Shopify has the raw data, but we keep the results |
| Draft offer config (editor state, history) | **Our DB** | Source we compile into the shop metafield |
| GDPR / uninstall state | **Our DB** | `shop/redact` arrives 48 h after uninstall, and we must delete everything |
| Collection membership, product tags/type/vendor, recommendation lists, compiled config | **Cache** (Redis or edge KV) | Rebuildable. Keeps the post-purchase path off the DB and off Shopify's rate limits. |

## Shopify-side definitions

All app-owned (`$app` namespace). They're declared in `shopify.app.toml` so they're created on install and their definitions are removed on uninstall. Shopify cleans up values in the background, with no guaranteed timing.

| Owner | Key | Type | Size budget | Read by |
|---|---|---|---|---|
| Shop | `upsell.config` | json | **≤ 10,000 bytes** if a Function reads it; hard max 128 KB | Thank-you / order-status extensions, Functions, theme app extension |
| Shop | `upsell.copy` | json | ≤ 128 KB (text and styling per offer and locale) | Thank-you / order-status extensions, theme app extension |
| Shop | `upsell.config_version` | number_integer | tiny | Extensions (stale-config check), backend cache |
| Product / Variant | `upsell.offer_ref` | single_line_text | tiny | Extensions, Functions (`inAnyCollection` is the alternative) |
| Order | `upsell.attribution` | json | < 2 KB | Backend reports, merchant (visible in admin) |

Rules:
- Keep `config` compact: IDs and rule codes only, no product data. Resolve titles, prices and images at render time from the extension's own APIs.
- Write with `metafieldsSet` (max 25 per call) using `compareDigest` so two editor saves can't overwrite each other.
- From API 2027-01, extension metafield declarations must state `owner_type`. Set it now.
- Functions: input query cost ≤ 30, `inAnyCollection` costs 3, lists hold ≤ 100 IDs. Pass collection IDs as per-shop input variables, not hard-coded.

## Offer model: every use case

An offer is **WHO sees it** (triggers + audience) → **WHAT is offered** (items) → **AT WHAT PRICE** (pricing) → **WHEN** (schedule) → **WHAT NEXT** (funnel). Merchants can build any combination. The editor stores it in Postgres (`offers`, `offer_items`, `funnel_steps`), and a compiler turns it into the compact shop metafield.

### 1. What is offered (item sources)

| Source | Merchant does | How we resolve it |
|---|---|---|
| **Hand-picked products** | Picks specific products/variants with Shopify's resource picker | Variant IDs stored on the offer |
| **Hand-picked, buyer chooses variant** | Picks a product; buyer picks size/colour on the offer page | Product ID stored; variants and stock read at render |
| **Collection pool** | Picks a collection, e.g. "Add-ons" or "Sale" | Collection ID stored; membership from cache; first in-stock, not-in-order item by merchant sort |
| **Same product again** | "Buy another" / restock | Use the purchased line's variant (`inputData.initialPurchase.lineItems`) |
| **Shopify recommendations** | Toggle "Auto" | Storefront `productRecommendations` (`COMPLEMENTARY` = "Pair it with" from Search & Discovery, else `RELATED`), cached per product |
| **Merchant-mapped pairs** | "If they buy X, offer Y" | Product-level `$app:upsell.offer_ref` metafield |
| **Bundle / multi-item** | Picks 2–6 items as a fixed bundle or a "pick any" list | Multiple `add_variant` changes in one changeset (one accept). See §7 for pick-any vs fixed bundle. |
| **Quantity upgrade** | "Add 2 more, save 20%" | `add_variant` of the purchased variant with quantity N |
| **Subscription upgrade** | Offers a selling plan | Post-purchase `add_subscription` change; needs a subscription app/selling plans |
| **Gift / free item** | 100% discount item | `add_variant` with 100% discount. Guard quantity = 1 (Essential had an unlimited-quantity bug). |
| **Shipping protection / warranty** | Picks the service product | Treated as a normal variant |

Always excluded at render: out of stock or `availableForSale = false`, items already in the order (toggle), products not available in the buyer's market, and anything over the merchant's inventory floor (e.g. keep ≥ 5 units).

### 2. Pricing (the "sale")

| Type | Example | Post-purchase (charges saved card) | Thank-you / order status (new checkout) |
|---|---|---|---|
| Percentage off | 20% off | changeset `discount: {valueType: percentage, value: 20}` | Discount code or our discount Function on the new checkout |
| Fixed amount off | £5 off | `valueType: fixed_amount` | Same |
| Fixed sale price | "Now £15" | Converted server-side to `fixed_amount` = price − sale price | Same, computed per market |
| Honour store sale price | Uses compare-at / existing Shopify sale | No discount; show compare-at strike-through | Same |
| Tiered quantity | 1 = 10%, 2 = 20% | Discount chosen from the quantity the buyer selects | Discount Function |
| Free shipping on the add-on | "Ships with your order" | `add_shipping_line` at 0, or none (same parcel) | Free-shipping code |
| BOGO / bundle price | 2 for £20 | Discount spread across the bundle's lines | Discount Function |
| No discount | Full price | — | — |

Price rules:
- **Currency:** compute discounts in the order's presentment currency. Post-purchase is skipped for non-default-currency orders anyway (see limits).
- **Floor:** never discount below a merchant-set margin floor (optional cost field).
- **Tax and shipping:** shown before accept via `calculateChangeset`, which returns the buyer's exact total.
- **Downsell:** the funnel's next step usually repeats the item at a deeper discount.

### 3. Who sees it (triggers and audience)

| Trigger | Data source |
|---|---|
| Bought a product / variant | `inputData.initialPurchase.lineItems` |
| Bought from a collection | Cached membership of purchased product IDs |
| Product tag / type / vendor | Cache (from product webhooks) |
| Order subtotal ≥ / ≤ X | `initialPurchase.totalPriceSet` |
| Number of items | lineItems |
| Destination country / market | `initialPurchase.destinationCountryCode` |
| Customer: new vs returning, tags, order count | Admin API customer lookup, cached; needs protected customer data Level 1 (Level 2 for name/email) |
| Discount code used on the order | Order data (thank-you via webhook) |
| Has a subscription item | Line item `sellingPlan` |
| Locale / language | `inputData.locale` |
| Always (fallback offer) | — |

Audience controls: exclude products, collections and customer tags; one offer per buyer per N days; hide if the order already has a discount (to protect margin).

**Priority:** offers are ranked by merchant priority, and the first offer whose triggers match wins. Optionally, the higher expected value wins instead (later).

### 4. When (schedule)

- Start / end date-time, in the shop's time zone. This is what the merchant means by "a sale".
- Days of week / hours (optional).
- Pause / resume; auto-pause when stock is out.
- Countdown timers only when tied to a **real** end time or a real per-session expiry. UK DMCC Act 2024 rules and the CMA treat fake urgency or fake scarcity as unfair practice, and Shopify's own rules ban fake scarcity. Do not offer "fake countdown" as a feature.

### 5. What next (funnels)

| Step | Behaviour |
|---|---|
| Offer 1 | Main upsell |
| If declined → downsell | Cheaper item or deeper discount |
| If accepted → offer 2 | Cross-sell (post-purchase allows **max 3 accepted changesets per checkout**; use `changesetApplicationsRemaining`) |
| Thank-you fallback | If post-purchase never rendered (wallet / BNPL / PayPal), the same offer appears on the thank-you page |

### 6. Testing (v1)

- **A/B:** 2–4 arms per offer step, each overriding product(s), discount, copy or layout. Weighted split, sticky per order: `hash(referenceId, offer_id) mod 100`.
- **Assignment** happens in `GET /pp/offer` (post-purchase) and in the thank-you extension from the same hash, so no extra network call is needed. The arm is logged on `offer_events` and the order attribution metafield.
- **Holdout arm:** a % of eligible orders shown nothing. It measures true lift, but only meaningful for high-volume shops, so the UI says so.
- **Results:** nightly rollup per arm (eligible, shown, accepted, revenue, refunds) → revenue per eligible order and a Bayesian "probability to beat A". Hidden behind "Not enough data yet" until each arm has ≥ 300 eligible orders and ≥ 7 days.
- **Rules:** one running test per step. Running arms are immutable (edit = duplicate). On "End test", the winner's overrides are written into the offer and the metafield config is recompiled.

### 7. Multi-product offers (v1)

| Layout | Buyer action | Changeset |
|---|---|---|
| Single | Pay now / Decline | 1 × `add_variant` |
| Pick any (2–6 items) | Tick items, pick variants, one Pay now | N × `add_variant` in **one** changeset (one of the 3 accepts) |
| Bundle (2–6 items, fixed) | One Pay now | N × `add_variant`, discount spread across lines |

- The running total is recalculated with `calculateChangeset` whenever a tick changes. Debounce it, and show the last confirmed total while it loads.
- Each item is stock-checked at render. Out-of-stock items are hidden, and the offer is skipped if fewer than 2 remain (pick-any) or any item is missing (bundle).
- The thank-you page equivalent is one new checkout containing all ticked items.
- Item cap of 6 keeps the compiled config small and the extension inside 64 KB.

### Surface limits that shape the editor

| Limit | Effect in the editor |
|---|---|
| Post-purchase is skipped for Apple/Google/Amazon Pay, BNPL, gift cards, PayPal Wallet, Shop Pay Installments, local delivery, multi-currency with duties, orders < $0.50, non-Online-Store channels | Show expected coverage; auto-enable the thank-you fallback |
| Max 3 accepted post-purchase offers | Funnel builder caps at 3 accept steps |
| Thank-you offers can't charge the saved card | Label them "creates a second order" (or "sends an invoice" for order edits) |
| Manual-capture stores: upsell is authorised only | Warn in setup; capture job required |
| Only one post-purchase app per store | Setup checklist step: set us as the post-purchase app |
| Metafield config ≤ 10,000 bytes if a Function reads it | Store IDs and rule codes only; cap live offers per shop (e.g. 50) [E] |
| Checkout extension bundle ≤ 64 KB | Fixed set of offer templates; no custom code |

### Compiled config shape (in `$app:upsell.config`)

```json
{
  "v": 42,
  "offers": [
    {
      "id": "o1", "s": "pp", "p": 10,
      "t": {"col": [4123], "min": 3000, "cc": ["GB","IE"]},
      "i": {"src": "pick", "var": [998877], "qty": 1, "chooseVariant": false},
      "d": {"k": "pct", "v": 20},
      "w": {"from": "2026-12-01T00:00:00Z", "to": "2026-12-08T00:00:00Z"},
      "f": {"decline": "o2", "accept": "o3"}
    }
  ]
}
```

Money is stored in minor units (pence/cents). Text copy and styling live in a second metafield (`upsell.copy`), keyed by offer and locale, so the rules metafield stays small enough for Functions.

## Our database (Postgres)

Use Neon or Supabase Postgres, not the template's default SQLite. Every table is **top-level and keyed by `shop_id` first**: one schema, no per-shop tables or nested collections. Uninstall deletion is then a single `DELETE ... WHERE shop_id = $1` per table, and cross-shop billing reconciliation stays simple.

```sql
-- Shops and auth -----------------------------------------------------------
create table shops (
  shop_id            bigint primary key,          -- Shopify numeric shop ID
  domain             text not null unique,
  plan_name          text,                         -- Shopify plan (Basic, Plus…)
  currency           text not null,
  country            text,
  installed_at       timestamptz not null default now(),
  uninstalled_at     timestamptz,
  redact_due_at      timestamptz,                  -- uninstalled_at + 48h
  config_version     int not null default 0
);

create table sessions (                           -- Shopify session storage adapter
  id                 text primary key,
  shop_id            bigint not null references shops on delete cascade,
  access_token       text not null,               -- AEAD-encrypted, shop_id as associated data
  refresh_token      text,                         -- AEAD-encrypted, shop_id as associated data
  expires_at         timestamptz,
  refresh_expires_at timestamptz,
  scope              text,
  is_online          boolean not null default false
);

-- Offer editor (source compiled into $app:upsell.config) -------------------
create table offers (
  shop_id            bigint not null references shops on delete cascade,
  offer_id           uuid not null default gen_random_uuid(),
  name               text not null,
  surface            text not null check (surface in ('post_purchase','thank_you','order_status')),
  status             text not null default 'draft'
                     check (status in ('draft','scheduled','live','paused','ended')),
  priority           int not null default 100,      -- lower = checked first
  -- WHO: triggers and audience (all optional; empty = always)
  triggers           jsonb not null default '{}',
     -- {product_ids:[], variant_ids:[], collection_ids:[], tags:[], types:[], vendors:[],
     --  subtotal_min:, subtotal_max:, items_min:, countries:[], locales:[],
     --  customer:{new:bool, tags_any:[], orders_min:}, had_discount_code:bool, has_subscription:bool}
  exclusions         jsonb not null default '{}',   -- {product_ids, collection_ids, customer_tags, skip_if_discounted}
  frequency_days     int,                            -- show at most once per buyer per N days
  -- WHAT: item source (rows in offer_items when source = 'pick' or 'bundle')
  item_source        text not null default 'pick'
                     check (item_source in ('pick','collection','same_product','recommended','mapped','bundle')),
  source_collection_id bigint,
  exclude_in_order   boolean not null default true,
  inventory_floor    int not null default 1,
  -- PRICE
  discount_kind      text not null default 'none'
                     check (discount_kind in ('none','percent','fixed_off','fixed_price','tiered','free','compare_at')),
  discount_value     numeric(12,2),                   -- % or minor units depending on kind
  discount_tiers     jsonb,                           -- [{qty:1,pct:10},{qty:2,pct:20}]
  free_shipping      boolean not null default false,
  margin_floor_pct   numeric(5,2),
  -- WHEN
  starts_at          timestamptz,
  ends_at            timestamptz,
  schedule           jsonb,                           -- {days:[1..7], hours:[9,21]} optional
  countdown          text not null default 'none'
                     check (countdown in ('none','until_ends_at','session_expiry')),  -- never fake
  -- copy/styling per locale (compiled to $app:upsell.copy)
  copy               jsonb not null default '{}',
  updated_at         timestamptz not null default now(),
  primary key (shop_id, offer_id),
  check (ends_at is null or starts_at is null or ends_at > starts_at)
);
create index offers_live on offers (shop_id, surface, priority) where status in ('live','scheduled');

create table offer_items (                         -- hand-picked products / bundles
  shop_id            bigint not null,
  offer_id           uuid not null,
  position           int not null,
  product_id         bigint not null,
  variant_id         bigint,                         -- null = buyer chooses variant
  quantity           int not null default 1 check (quantity between 1 and 10),
  primary key (shop_id, offer_id, position),
  foreign key (shop_id, offer_id) references offers on delete cascade
);

create table funnel_steps (                        -- what happens after accept / decline
  shop_id            bigint not null,
  offer_id           uuid not null,
  on_result          text not null check (on_result in ('accept','decline')),
  next_offer_id      uuid not null,
  primary key (shop_id, offer_id, on_result),
  foreign key (shop_id, offer_id) references offers on delete cascade,
  foreign key (shop_id, next_offer_id) references offers on delete cascade
);

create table ab_tests (                            -- one running test per offer step (v1)
  shop_id            bigint not null,
  test_id            uuid not null default gen_random_uuid(),
  offer_id           uuid not null,
  status             text not null default 'running' check (status in ('draft','running','ended')),
  started_at         timestamptz,
  ended_at           timestamptz,
  winner_arm         text,
  primary key (shop_id, test_id),
  foreign key (shop_id, offer_id) references offers on delete cascade
);
create unique index one_running_test on ab_tests (shop_id, offer_id) where status = 'running';

create table ab_arms (
  shop_id            bigint not null,
  test_id            uuid not null,
  arm                text not null,                  -- 'A','B','C','D' or 'holdout'
  weight             int not null check (weight between 0 and 100),
  overrides          jsonb not null default '{}',    -- items / discount / copy / layout differences
  primary key (shop_id, test_id, arm),
  foreign key (shop_id, test_id) references ab_tests on delete cascade
);

-- Billing ledger (the trust feature) ---------------------------------------
create table usage_ledger (
  shop_id            bigint not null references shops on delete cascade,
  entry_id           uuid not null default gen_random_uuid(),
  billing_cycle      date not null,                 -- cycle start
  order_id           bigint not null,
  kind               text not null check (kind in ('charge','reversal','cap_skip')),
  upsell_amount      numeric(12,2) not null,        -- net accepted upsell revenue (shop currency → USD noted)
  fee_usd            numeric(10,4) not null,
  idempotency_key    varchar(64) not null,          -- App Events API (App Pricing): required, ≤64 chars, permanent
  sent_at            timestamptz,
  shopify_ack        boolean not null default false,
  created_at         timestamptz not null default now(),
  primary key (shop_id, entry_id),
  unique (shop_id, idempotency_key)
);
create table billing_cycles (                      -- running total for the self-enforced cap
  shop_id            bigint not null references shops on delete cascade,
  billing_cycle      date not null,
  fees_usd           numeric(10,2) not null default 0,
  cap_usd            numeric(10,2) not null,
  primary key (shop_id, billing_cycle)
);

-- Analytics (append-only, partitioned by month, raw kept 90 days) ----------
create table offer_events (
  shop_id            bigint not null,
  occurred_at        timestamptz not null,
  order_id           bigint,
  offer_id           uuid,
  test_id            uuid,
  arm                text,                           -- A/B arm shown (null = no test)
  event              text not null,                 -- eligible | shown | accepted | declined | error | timeout
  amount             numeric(12,2),
  meta               jsonb
) partition by range (occurred_at);

create table daily_stats (                         -- what the dashboard reads
  shop_id            bigint not null references shops on delete cascade,
  day                date not null,
  offer_id           uuid,
  surface            text not null,
  arm                text not null default '',       -- '' = no test
  orders             int not null default 0,
  eligible           int not null default 0,
  shown              int not null default 0,
  accepted           int not null default 0,
  revenue            numeric(12,2) not null default 0,
  refunded           numeric(12,2) not null default 0,
  primary key (shop_id, day, surface, offer_id, arm)
);

create table eligibility_daily (                   -- "why orders couldn't see the offer"
  shop_id            bigint not null references shops on delete cascade,
  day                date not null,
  reason             text not null,                 -- wallet_apple_pay | bnpl | paypal | gift_card | multi_currency | local_delivery | unknown …
  orders             int not null,
  primary key (shop_id, day, reason)
);

-- Ops ----------------------------------------------------------------------
create table webhook_receipts (                    -- dedupe; at-least-once delivery
  shop_id            bigint not null,
  webhook_id         text not null,                 -- X-Shopify-Webhook-Id
  topic              text not null,
  received_at        timestamptz not null default now(),
  primary key (shop_id, webhook_id)
);
```

Order-editing pivot adds `edit_audit_log (shop_id, order_id, edit_id, before jsonb, after jsonb, payment_status, actor, created_at)` with the same keying.

Size **[E]**: everything except `offer_events` stays in the low MB per shop. Raw events are dropped after 90 days, keeping only `daily_stats`. That puts ~1,000 shops at a few hundred MB, inside free or ~$0–25/month managed Postgres tiers.

## Request paths

```
                ┌──────────── Shopify ────────────┐
 Merchant ──►  Admin app (React Router + Polaris)  │
   save         │  write offers → compile → metafieldsSet($app:upsell.config, version+1)
                │  publish cache: config:{shop} = same JSON
                └──────────────────────────────────┘

 Buyer checkout ─► payment ─► POST-PURCHASE page (only if eligible; Shopify auto-holds fulfilment ≤1h)
     ShouldRender ──► GET /pp/offer   Authorization: Bearer inputData.token   (never in the URL; cache only)
                        ◄─ offer (variant ids, price rule, copy) or {render:false}
     Render (re-fetch if Shop Pay: Render can't read ShouldRender storage)
     Accept ──► POST /pp/sign   → referenceId from the verified token, offer must be one we served,
                                  line changes/prices from signed cache entry → JWT (HS256, iat in seconds, one per referenceId+offer)
            ──► applyChangeset → Shopify charges + edits order
     async ──► queue: offer_event, write order metafield attribution, usage_ledger entry

 THANK-YOU / ORDER-STATUS extension
     reads $app:upsell.config + product offer_ref metafields  (no backend call)
     Storefront API for live price/stock/recommendations (COMPLEMENTARY)
     add-to-order = new checkout (second order) or order-edit invoice
     view/accept events → POST /events (fire-and-forget, batched)

 Webhooks (orders/create, orders/updated, refunds/create, products/update,
           collections/update, app/uninstalled, shop/redact, customers/*)
     → verify HMAC (raw body) → dedupe → queue → workers re-fetch from Admin API (webhook body is only a hint)

 Workers / cron
     collection-membership: bulk export on install + webhook deltas + nightly full resync → cache
     billing reconciler (hourly): orders + refunds (Admin API) vs usage_ledger → send missing events,
                                   negative events for same-cycle refunds, enforce cap
     rollups (nightly): offer_events → daily_stats; orders → eligibility_daily (CardPaymentDetails.wallet, gateway)
     redaction: delete shop rows when redact_due_at passes / shop/redact received
```

## Latency and reliability targets [E]

| Path | Target | Notes |
|---|---|---|
| `GET /pp/offer` | p95 < 300 ms | Cache hit only. Extension times out at 1–1.5 s and renders nothing rather than blocking the buyer. |
| `POST /pp/sign` | p95 < 100 ms | Pure CPU plus a cache read |
| Thank-you widget | 0 backend calls to render | Metafields plus Storefront API |
| `/events` | fire-and-forget | Never on the buyer's critical path |
| Billing | Reconciler is truth, webhooks are a speed-up | Webhooks are at-least-once, unordered, and may never arrive |

Built for Shopify: aim for ≤ 500 ms p95 and ≤ 0.1% failures on every buyer-facing call, even though the written rule targets carrier-rate calls.

## BFCM

- The buyer path touches only the cache plus stateless compute. Scale web instances horizontally. Postgres sees only queued writes.
- Queue workers absorb event spikes. If the queue backs up, the dashboard just lags.
- Pre-warm `config:{shop}` and collection caches before Black Friday, and freeze config compiles during peak hours if needed.
- Shopify may skip the post-purchase page entirely under extreme load. Forecasts and merchant messaging must not assume 100% coverage.

## Platform requirements that shape hosting (2026)

- **Expiring offline tokens:** required for new public apps since 1 Apr 2026. Store refresh tokens (see `sessions`).
- **Stable outgoing IPs:** apps without an IP allowlist have been delisted since 20 Nov 2026. Pick hosting with static egress IPs (e.g. a Fly.io static egress IP, Render/Railway static outbound IPs, or a NAT gateway).
- **`[network_access]` in `shopify.app.toml`:** required from 1 Dec 2026 for apps that run code on the online store (theme app extension, app proxy, unsandboxed pixel). Checkout-only extensions are exempt. Declare it anyway if any storefront widget or pixel is added later.
- **GraphQL Admin API only,** App Bridge + session tokens, Polaris web components (`s-app-nav`, `s-modal`, contextual save bar) for Built for Shopify.
- **GDPR webhooks** return 401 on a bad HMAC and finish the action within 30 days.
- **Protected customer data:** request Level 1 (orders, wallet detection) **before** submitting. It can't be requested during review.

## Security design (must before launch)

Source: `research_notes/Schema security accessibility/security_threat_model.md` (~70 controls, OWASP Top 10 / ASVS mapped).

Lessons from Oct 2026: attackers got into Selleasy's internal tool and pushed a malicious script into store settings. HulkApps had a similar checkout-hijack script. So:

1. **No merchant-supplied code anywhere.** No custom JS, HTML or CSS fields. All merchant copy is plain text, escaped everywhere, and metafield values are treated as untrusted when rendered.
2. **Post-purchase endpoints:**
   - Token goes in the `Authorization` header only.
   - Shop and `referenceId` come from the verified token, never the body.
   - `/pp/sign` signs only an offer we actually served to that `referenceId`, so a buyer can't skip to the cheaper downsell.
   - Prices come from the server, not the client.
   - One signature per `referenceId + offer`, enforced in Redis and by a DB unique constraint (`signed_offers`).
3. **Cache integrity:** config entries carry `config_version` plus an HMAC. `/pp/sign` rejects mismatches. Redis sits on a private network with auth.
4. **Webhooks:** verify HMAC on the raw body. The ID and shop headers aren't signed, so a webhook only triggers a re-fetch from the Admin API. Side effects are keyed on Shopify order and refund IDs.
5. **Billing ledger:** append-only, with corrections as reversal rows. Cap check, ledger insert and cycle total happen in **one transaction with a row lock** on `billing_cycles`. Fees come only from Admin API order/refund data, never from client `/events`.
6. **Tenant isolation:** `shop_id` always comes from the session token, never from params. Every query is shop-scoped (consider Postgres row-level security).
7. **Secrets and tokens:** access and refresh tokens are AEAD-encrypted with `shop_id` as associated data, so ciphertexts can't be swapped between shops. Secrets live in the host's secret manager.
8. **Supply chain and deploys:**
   - Lockfile with pinned dependencies and audit in CI.
   - Shopify CLI deploy token in a gated CI environment, with two-person approval for extension deploys.
   - 2-step auth on every Partner, host and GitHub account.
9. **Internal tools:** the support/admin console is read-only by default, behind SSO + MFA, and every access is logged.
10. **Kill switch:** a tested one-command switch-off that rewrites `$app:upsell.config` to `{"v":N,"offers":[]}` for every shop and empties the cache. The thank-you widget never calls our backend, so the metafield is the only way to stop it.
11. **Thank-you discounts:** **single-use codes per order** (`usageLimit: 1`), expiring in 24 h.
12. **Privacy:** frequency caps store only a salted hash of the customer ID, purged on `customers/redact`. Logs never contain tokens, emails or addresses.
13. **Network:** static egress IPs on the Shopify IP allowlist (required since 20 Nov 2026).

```sql
create table signed_offers (                       -- replay protection for /pp/sign
  shop_id            bigint not null,
  reference_id       text not null,                  -- from verified post-purchase token
  offer_id           uuid not null,
  signed_at          timestamptz not null default now(),
  primary key (shop_id, reference_id, offer_id)
);
```

## Uninstall and cleanup

On `app/uninstalled`:
- Mark the shop and set `redact_due_at`.
- Stop sending usage. Shopify allows 24 h for final events before it returns `PERIOD_CLOSED`.
- Purge cache keys.

Before uninstall, through an in-app "Deactivate" button:
- delete discounts the app created;
- delete any app-created products or variants;
- release any app-placed fulfilment holds.

Shopify removes webhooks, admin links and metafield definitions itself. The values are cleaned up later. On `shop/redact`, delete all rows for the shop.

## Open items for the test-store spike

1. Can the post-purchase extension read `$app` metafields? If yes, `/pp/offer` can be skipped and only `/pp/sign` remains.
2. Is `CardPaymentDetails.wallet` actually populated for Apple Pay and Google Pay through Shopify Payments? What are the exact gateway strings for PayPal and BNPL?
3. What transaction does `applyChangeset` create, and what does a declined upsell return? Use Bogus gateway decline cards. Also check behaviour under manual capture.
4. What happens when ShouldRender is slow?
5. Billing: idempotency, negative events, cap enforcement and `PERIOD_CLOSED` on App Pricing.
6. Are app-created discounts and products left behind after uninstall?
7. ShipStation / ShipHero / ShipBob behaviour with post-purchase edits.
8. Order-editing pivot: collecting payment when an edit raises the order total.
9. Offer types: test each changeset type: `add_variant` with percentage / fixed_amount discounts, multi-variant bundles, 100% discount (quantity guard), `add_shipping_line`, `add_subscription`. Check that `calculateChangeset` totals match the final charge.
10. Thank-you checkout: compare a discount code on a checkout permalink with our discount Function for sale pricing. Check the code can't be reused outside the offer.
11. Multi-product: a "pick any" changeset with 2–6 `add_variant` lines charges correctly and counts as one accept. Check `calculateChangeset` latency while ticking items.
12. Editable text: *mostly resolved.* The rules fix the buttons ("Pay now · {total}", "Decline upsell offer") and require the product title, price and image to match the store. Still to check on a dev store: every component's text props, and translation of the locked button labels.
13. Preview fidelity: compare our admin preview with the real post-purchase and thank-you pages on 3 stores with different branding, at mobile and desktop widths. Record differences in fonts, spacing, colours and button styles, and decide what the preview must match exactly. **Include a non-Plus store**: `checkoutBranding` can't be read there, so test the "Match my checkout" fallback. Dev stores make the preview look more faithful than it will be for real merchants.
14. *Schema-checked:* `checkoutBranding` is deprecated ("Use checkoutAndAccountsConfiguration instead"). The replacement `checkoutAndAccountsConfiguration(id)` exposes `branding.designTokens` (`colors`, `cornerRadius`, `typography`), with scope `read_checkout_and_accounts_configurations` or `read_checkout_settings`. Its description has **no Plus-only restriction**, but the shop needs the "checkout and accounts editor" feature. Still to test: reading it on a non-Plus store. If that works, the manual "Match my checkout" form becomes a fallback only.

15. Security spike: which claim in the post-purchase token carries the shop; what triggers `changeset_already_applied` and whether a reused token ID is rejected; whether the IP allowlist covers App Events API calls.

## Schema-verified facts (Admin GraphQL, ≤ 2026-10)

Source: `research_notes/Schema security accessibility/schema_verification.md`.

- **Wallet detection:** `Order.transactions → paymentDetails ... on CardPaymentDetails { wallet }` returns `DigitalWallet`: `AMAZON_PAY`, `ANDROID_PAY`, `APPLE_PAY`, `FACEBOOK_PAY`, `GOOGLE_PAY`, `SHOPIFY_PAY`. Needs `read_orders`. PayPal and BNPL are separate `paymentDetails` union types or gateway names.
- **Billing:**
  - Usage under App Pricing goes through the **App Events API**: scope `write_global_api_app_events`, fields `event_handle`, `timestamp`, `attributes`, plus a required `idempotency_key` of ≤ 64 chars. Negative reporting is allowed for corrections, and `PERIOD_CLOSED` is returned 24 h after uninstall. There is **no Admin GraphQL usage-event mutation**.
  - The legacy Billing API (`appSubscriptionCreate` + `appUsageRecordCreate` with `cappedAmount`, idempotency ≤ 255 chars) still works and is not deprecated in the schema.
  - **Decision to make:** App Pricing (no caps, so self-enforce) or the legacy Billing API (native cap).
- **Fulfilment holds:** `FulfillmentHoldReason.ONLINE_STORE_POST_PURCHASE_CROSS_SELL` is Shopify's own post-purchase hold. Release our own holds **by `holdIds`**, because releasing without IDs clears every hold on the order.
- **Metafield access:** `MetafieldAccessInput` has only `admin`, `storefront` and `customerAccount` levels. Checkout extensions read `$app` metafields by declaring them in `shopify.extension.toml`.
- **Discount codes for thank-you offers:** `DiscountCodeAppInput` supports `usageLimit`, `appliesOncePerCustomer`, `combinesWith` and `startsAt/endsAt`. Use `functionHandle`; `functionId` isn't in the input.
- **Order-editing pivot:** `orderEditCommit` returns no payment URL. Extra amounts are collected by emailing an invoice (`notifyCustomer: true`). The 2026-10 buyer-requested edits (`orderRequestEdit`) only **remove** unfulfilled items, so there's no native customer-facing "add items" flow. That makes the pivot's payment step harder (kill test X1).
