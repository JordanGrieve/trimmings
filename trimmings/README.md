# Trimmings: Cart Drawer Upsell

Merchants know the app as **Tack** ("Tack Cart Upsell Cart Drawer" on the App Store,
since 2026-12-07). The code, repo and infrastructure keep the name Trimmings.

A Shopify app that adds product suggestions to a store's **own** cart drawer and cart page, then shows every upsell sale linked to its real Shopify order.

Built on Shopify's React Router app template. Design and research live in the parent repo:

- `../docs/cart-v1-designs.html`
- `../docs/v1-architecture-costs-and-name.md`
- `../research_notes/Cart v1 architecture/`

## How it works

| Part        | Where                                    | What it does                                                                                                                                                                                                                                                                                                                                                                       |
| ----------- | ---------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Settings    | `app/routes/app.setup.tsx`               | 3-step setup: pick a collection or products, choose a style, go live.                                                                                                                                                                                                                                                                                                              |
|             | `app/models/shop.server.ts`              | Saves settings to **app-owned metafields** (`trimmings.config`, `trimmings.products`).                                                                                                                                                                                                                                                                                             |
| Storefront  | `extensions/trimmings-cart/`             | Theme app extension. It reads those metafields in Liquid, so shoppers **never hit our server**.                                                                                                                                                                                                                                                                                    |
|             | `blocks/trimmings-embed.liquid`          | App embed for the cart drawer. `assets/trimmings.js` finds the drawer and inserts the card.                                                                                                                                                                                                                                                                                        |
|             | `blocks/trimmings-cart-block.liquid`     | App block for the cart page, added by a deep link.                                                                                                                                                                                                                                                                                                                                 |
| Attribution | `trimmings.js`                           | Each add-to-cart carries a hidden line property `_upsell=<offerId>`.                                                                                                                                                                                                                                                                                                               |
| Counting    | `app/routes/webhooks.orders.tsx`         | `orders/create`, `orders/paid` and `orders/cancelled`, filtered to `_upsell` orders, re-fetch the order and record net upsell sales. **Switched off in `shopify.app.toml` until Shopify grants protected customer data access**; until then the nightly reconcile job is the only counter. It also sends the pay-as-you-go charges and applies the Free limit, as the webhooks do. |
|             | `app/routes/webhooks.refunds.create.tsx` | Subtracts refunds.                                                                                                                                                                                                                                                                                                                                                                 |
| Dashboard   | `app/routes/app._index.tsx`              | Sales, % of orders, average, and recent orders linked into Shopify admin.                                                                                                                                                                                                                                                                                                          |
| Data        | `prisma/`                                | Small Postgres database. Every tenant row has `shop_id`, protected by **row-level security**. `app/db.server.ts` → `withShop()` sets the shop per transaction. Prisma 7: the app connects through `@prisma/adapter-pg` (`APP_DATABASE_URL`); the CLI reads its settings and the owner URL from `prisma.config.ts`.                                                                 |
| GDPR        | `app/routes/webhooks.compliance.tsx`     | We store no customer data. `shop/redact` deletes everything for the shop.                                                                                                                                                                                                                                                                                                          |

## Run it locally

You need Node 22.18+ (`.nvmrc`), a Shopify Partner account and a development store, and Docker (for the local Postgres). Never point local work at the production database.

```bash
npm install
docker compose up -d --wait       # local Postgres 18 on 127.0.0.1:15432, roles as in production
cp .env.example .env              # first time only; its database URLs match the local Postgres
npm run config:link               # creates/links the app in your Partner account
npm run dev                       # runs migrations, starts the tunnel, installs on your dev store
```

**Local database:** `compose.yaml` runs Postgres 18 in Docker, listening on `127.0.0.1:15432` only (not 5432, so it can't clash with a Postgres already installed). On first start it creates the database `trimmings` (`C.UTF-8`) and the three roles from `db/roles.sql`, with the local-only passwords in `db/local-init.sql`. `.env.example` has the matching `DATABASE_URL_UNPOOLED`, `APP_DATABASE_URL` and `JOBS_DATABASE_URL`: copy those three into an existing `.env`. Data lives in the `trimmings-local_pgdata` volume. `docker compose down` stops it; `docker compose down -v` also deletes the data, so the next start creates the roles afresh. `node --env-file=.env scripts/db-smoke.mjs` checks row-level security and the job queue against it. Any other Postgres 15+ works too, if you create the roles as below.

**Database roles:** the database and its roles are created once, as an admin, **using SQL** (some hosts' console-created roles can bypass RLS), from `db/roles.sql`, the one copy of that SQL. Production uses a non-superuser owner for migrations only, `app_rw` for the app, and `trimmings_jobs` for the job queue (pg-boss), all NOSUPERUSER NOBYPASSRLS. Passwords go in as psql variables, so none lives in git:

```bash
psql "<admin connection>" -v ON_ERROR_STOP=1 -v owner_password=… -v app_password=… -v jobs_password=… -f db/roles.sql
```

`DATABASE_URL_UNPOOLED` is the owner, `APP_DATABASE_URL` is `app_rw`, `JOBS_DATABASE_URL` is `trimmings_jobs`. On Railway all three point at `trimmings-db.railway.internal`; the database has no public port.

Then run `npm run migrate` (as the owner): `prisma migrate deploy` (which takes `DATABASE_URL_UNPOOLED` from the environment, or from `.env` through `prisma.config.ts`, since Prisma 7 no longer reads `.env` itself) grants `app_rw` its tables, then `scripts/migrate-jobs.mjs` creates or upgrades pg-boss's `pgboss` schema and grants `trimmings_jobs` use of it (and nothing else) via `grant_jobs_role()`. It runs again before every deploy, so grants follow pg-boss upgrades. The app refuses to start if `trimmings_jobs` can bypass RLS or reach the app's tables, and pg-boss never migrates itself at runtime.

## Checks

```bash
npm run check   # typecheck, lint, tests (incl. axe on the storefront card), build
```

CI runs the same command on pull requests into `main` and on every push to `staging` and `main`. How we plan, test, review and release changes: [`../ENGINEERING.md`](../ENGINEERING.md).

## Done so far

- **Production** on Railway: the app (`trimmings-web`) and its Postgres (`trimmings-db`, private network only), declared in `.railway/railway.ts`. Migrations run before each deploy.
- **Durable job queue** in Postgres (pg-boss), with retries, a nightly reconcile of the last 48 hours of orders, and a daily best-seller refresh.
- **Encrypted store tokens:** access and refresh tokens are AES-256-GCM ciphertext, bound to their shop and field (`app/lib/token-crypto.ts`, keys in `TOKEN_KEYS`). At startup, any plaintext token is encrypted and any token on a retired key is re-encrypted (`sealStoredTokens`), so rotating a key is: add the new key, deploy, check the log line, remove the old key.
- **Row-level security tested** against the real migrations, using non-superuser roles (PGlite). The app refuses to start if its database role, or the job queue's, can bypass RLS; the queue's role (`trimmings_jobs`) cannot read any shop table, which the tests check by running pg-boss as that role.
- **Admin preview** runs the storefront's own JS/CSS with the merchant's real products.
- **Go live step:**
  - live status of the drawer embed and cart-page block (`shopify.app.extensions()`);
  - whether the published theme is one we've mapped.
- **Billing**: fixed monthly plans (`app/lib/pricing.ts`). Free for up to 20 orders a month with a card item; after that the card pauses until next month. With Free pay-as-you-go (a capped usage subscription), each further order is charged 2% of its card sales instead, capped at the store's unlimited price. Unlimited plans are $9.99 / $19.99 / $39.99, set by the store's Shopify plan (Basic / Grow / Advanced & Plus), billed by Shopify every 30 days.
  - Pay-as-you-go charges are one per order, keyed by order, so retries can't double-charge (`app/lib/overage.ts`).
  - Charges aren't refunded when an order is refunded (the Billing API can't); the plan terms say so.
  - Development stores always get test charges (they can't take real ones, and Shopify's reviewers use them). On other stores, `BILLING_TEST=true` makes every charge a test charge. The app refuses to start in production unless it is exactly `true` or `false`.
  - The code is in `app/lib/pricing.ts`, `app/lib/overage.ts` and `app/models/billing.server.ts`.
- **Accessibility:** the storefront card meets WCAG 2.2 AA in Horizon's cart drawer on desktop and phones (320 to 430 px wide), including the option picker, 44 px targets and announcements inside the drawer's dialog.
- **Error monitoring** with Sentry (project `trimmings`, EU region), on when `SENTRY_DSN` is set:
  - Server: errors in loaders, actions and rendering, failed background jobs (each retry, grouped into one issue), startup failures, and the token sealing pass. `instrument.server.mjs` loads first (Dockerfile `--import`), before `server.mjs`, the HTTP server.
  - Admin: browser errors, with the SDK loaded after the page is interactive.
  - Never sent: request bodies, headers, cookies, query strings, user data, local variables, or anything that looks like a token (`app/lib/sentry-scrub.ts`, tested). Events are tagged with the shop's myshopify domain.
  - Alerts: email on every new, regressed or returning production issue, plus Sentry's default high-priority alert.
- **Request logs** show method, path, status, size and time, never the query string, which carries Shopify's session token and HMAC (`server.mjs`, `app/lib/request-log.ts`).
- **CI** on every push and pull request: `.github/workflows/trimmings-ci.yml`.

## Verified

| Check                                                                     | Result                                                                     |
| ------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| Install, token stored encrypted with refresh token                        | ✓                                                                          |
| S1: app-owned `list.product_reference` metafield resolves in theme Liquid | ✓ live prices, compare-at, images; unpublished products skipped            |
| Cart page on a vintage theme (Debut)                                      | ✓ after fix: auto-placed above subtotal; hides `_upsell` text Debut prints |
| Horizon cart drawer and cart page                                         | ✓ placed correctly; accessibility review passed on desktop and phones      |
| Add from the card puts `_upsell` on the cart line                         | ✓                                                                          |
| S3: `_upsell` survives a real checkout into the order                     | ✓ (card checkout; express checkout not yet tested)                         |
| S2: webhook filter on `line_items.properties.name`                        | ✗ no deliveries; replaced by a handler-side check                          |
| `orders/create` + `orders/paid` → order recorded, ledger written once     | ✓ (#1002, two webhooks, one ledger row)                                    |
| Nightly reconcile catches missed orders                                   | ✓ (#1001) after moving network calls out of the transaction                |
| Production on Railway: health check, admin pages, job schedules           | ✓                                                                          |

The order checks (S3, #1001, #1002) ran on 25 Nov 2026 under the app's earlier Partner account. Under the current one, Shopify refuses order access (`ACCESS_DENIED`) even on the dev store until protected customer data is granted, so they need re-running.

## Before launch

1. **Partner Dashboard (account owner):**
   - Pay the $19 App Store registration and choose App Store distribution.
   - Request protected customer data, Level 1 (customer data only).
   - Confirm the app bills through the Billing API (recurring + usage), not Shopify App Pricing. If it's App Pricing, pay-as-you-go must send App Events instead of usage charges (`chargeOverage` in `app/lib/overage.ts`).
2. **IP allowlist** (required since 20 Nov 2026): the app needs fixed outgoing IPs (or Shopify's accepted alternative, the host's network number). Railway's Hobby plan has none; static outbound IPs need Railway Pro. See `../docs/v1-architecture-costs-and-name.md`.
3. **Once order access is granted:**
   - Uncomment the order and refund webhooks in `shopify.app.toml` and run `shopify app deploy`.
   - Re-run the order checks end to end: an order is counted, the Free limit pauses the card, pay-as-you-go charges once per order, refunds and cancellations reduce sales.
   - Test express checkout (Shop Pay, Apple Pay) keeps `_upsell` on the order.
   - Test Go live: approving a test subscription, then a pay-as-you-go charge.
4. **Still to test on the dev store:** the setup screen's resource pickers; the drawer selectors in `storefront/trimmings.js` on the top paid themes.
5. **Monitoring leftovers:** turn on "Prevent storing of IP addresses" in the Sentry project's security settings; enable the `/healthz` uptime monitor (created but off: the plan's one uptime monitor is in use); optionally upload source maps (needs a `SENTRY_AUTH_TOKEN` at build time) for readable admin stack traces.
6. **Launch switch:** set `BILLING_TEST=false` on Railway. Development stores (Shopify's reviewers included) still get test charges.
7. **Submission:** App Store listing (icon, screenshots, description, demo video, privacy policy), then work through `../docs/app-review-checklist.md`.
