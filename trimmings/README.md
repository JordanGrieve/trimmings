# Trimmings: Cart Drawer Upsell

A Shopify app that adds product suggestions to a store's **own** cart drawer and cart page, then shows every upsell sale linked to its real Shopify order.

Built on Shopify's React Router app template. Design and research live in the parent repo:
- `../docs/cart-v1-designs.html`
- `../docs/v1-architecture-costs-and-name.md`
- `../research_notes/Cart v1 architecture/`

## How it works

| Part | Where | What it does |
|---|---|---|
| Settings | `app/routes/app.setup.tsx` | 3-step setup: pick a collection or products, choose a style, go live. |
| | `app/models/shop.server.ts` | Saves settings to **app-owned metafields** (`trimmings.config`, `trimmings.products`). |
| Storefront | `extensions/trimmings-cart/` | Theme app extension. It reads those metafields in Liquid, so shoppers **never hit our server**. |
| | `blocks/trimmings-embed.liquid` | App embed for the cart drawer. `assets/trimmings.js` finds the drawer and inserts the card. |
| | `blocks/trimmings-cart-block.liquid` | App block for the cart page, added by a deep link. |
| Attribution | `trimmings.js` | Each add-to-cart carries a hidden line property `_upsell=<offerId>`. |
| Counting | `app/routes/webhooks.orders.tsx` | `orders/create`, `orders/paid` and `orders/cancelled`, filtered to `_upsell` orders, re-fetch the order and record net upsell sales. |
| | `app/routes/webhooks.refunds.create.tsx` | Subtracts refunds. |
| Dashboard | `app/routes/app._index.tsx` | Sales, % of orders, average, and recent orders linked into Shopify admin. |
| Data | `prisma/` | Small Postgres database. Every tenant row has `shop_id`, protected by **row-level security**. `app/db.server.ts` → `withShop()` sets the shop per transaction. |
| GDPR | `app/routes/webhooks.compliance.tsx` | We store no customer data. `shop/redact` deletes everything for the shop. |

## Run it locally

You need Node 22+, a Shopify Partner account and a development store, and a Postgres database. Production runs on Railway Postgres (`trimmings-db`, private network only); locally, use any Postgres 15+ (a local install or a free hosted one), never the production database.

```bash
npm install
# .env: DATABASE_URL_UNPOOLED (owner role) and APP_DATABASE_URL (app_rw); see Database roles below
npm run config:link               # creates/links the app in your Partner account
npm run dev                       # runs migrations, starts the tunnel, installs on your dev store
```

**Database roles:** create the roles once, as an admin, **using SQL** (on Neon, roles created in the console can bypass RLS). Production uses a non-superuser owner for migrations and the job queue, and `app_rw` at runtime:

```sql
create role trimmings_owner login password '…' nosuperuser nobypassrls;
create role app_rw login password '…' nosuperuser nobypassrls;
create database trimmings owner trimmings_owner template template0 locale 'C.UTF-8';
revoke all on database trimmings from public;
grant connect on database trimmings to app_rw;
```

`DATABASE_URL_UNPOOLED` is the owner, `APP_DATABASE_URL` is `app_rw`. On Railway both point at `trimmings-db.railway.internal`; the database has no public port.

Then run `npx prisma migrate deploy`. The migration grants `app_rw` access when that role exists.

## Checks

```bash
npm run typecheck && npm run lint && npm test && npm run build
```

## Done so far

- **Durable job queue** in Postgres (pg-boss), with retries, a nightly reconcile of the last 48 hours of orders, and a daily best-seller refresh.
- **Encrypted store tokens** (AES-256-GCM, bound to each shop, with key rotation).
- **Row-level security tested** against the real migrations, using non-superuser roles (PGlite).
- **Admin preview** runs the storefront's own JS/CSS with the merchant's real products.
- **Go live step:**
  - live status of the drawer embed and cart-page block (`shopify.app.extensions()`);
  - whether the published theme is one we've mapped.
- **Billing**: fixed monthly plans (app/lib/pricing.ts). Free for up to 20 orders a month with a card item; after that the card pauses until next month, or with Free pay-as-you-go (a capped usage subscription) each further order is charged 2% of its card sales, capped at the store's unlimited price (app/lib/overage.ts); unlimited at $9.99 / $19.99 / $39.99, set by the store's Shopify plan (Basic / Grow / Advanced & Plus), billed by Shopify every 30 days.
  - Built on the Billing API usage plan, so the merchant approves the cap on Go live.
  - The sales ledger is append-only per order.
  - Hourly charges send "fee so far − fee sent", with idempotency keys.
  - Refunds and cancellations reduce the cycle total.
  - The storefront switches off if the subscription ends.
  - The code is in `app/lib/pricing.ts`, `app/lib/ledger.ts` and `app/models/billing.server.ts`.
- **CI** on every push: `.github/workflows/trimmings-ci.yml`.

## Verified on the dev store (25 Nov 2026)

| Check | Result |
|---|---|
| Install, token stored encrypted with refresh token | ✓ |
| S1: app-owned `list.product_reference` metafield resolves in theme Liquid | ✓ live prices, compare-at, images; unpublished products skipped |
| Cart page on a vintage theme (Debut) | ✓ after fix: auto-placed above subtotal; hides `_upsell` text Debut prints |
| Add from the card puts `_upsell` on the cart line | ✓ |
| S3: `_upsell` survives a real checkout into the order | ✓ (card checkout; express checkout not yet tested) |
| S2: webhook filter on `line_items.properties.name` | ✗ no deliveries; replaced by a handler-side check |
| `orders/create` + `orders/paid` → order recorded, ledger written once | ✓ (#1002, two webhooks, one ledger row) |
| Nightly reconcile catches missed orders | ✓ (#1001) after moving network calls out of the transaction |

## Before launch (not built yet)

1. **Still to test on the dev store:**
   - Horizon's cart drawer (via a preview link).
   - The setup screen's resource pickers.
   - The Go live flow: approving the test charge, then charging usage.
   - Express checkout.
   - Refunds and cancellations through webhooks.
2. **Drawer registry:** confirm the selectors in `storefront/trimmings.js` for Horizon and the top paid themes.
3. **Billing path:** confirm in the Partner Dashboard that this app can use the Billing API usage plan. If it's on Shopify App Pricing instead, swap `reportUsage()` for App Events API calls.
4. **App submission:**
   - Choose a distribution method.
   - Request protected customer data Level 1.
   - Add an IP allowlist.
   - Work through `../docs/app-review-checklist.md`.
