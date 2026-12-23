<img src="assets/icon.svg" width="64" height="64" alt="">

# Tack (Trimmings)

A Shopify app for merchants that adds product suggestions to a store's own cart drawer
and cart page, and counts the sales they bring in against real Shopify orders.

Merchants know the app as **Tack** ("Tack Cart Upsell Cart Drawer"). The code, this
repo and the infrastructure keep its working name, **Trimmings**.

**Status:** before launch. The app runs in production on Railway but is not on the
Shopify App Store yet. Sales counting is built but not live: Shopify refuses order data
until it grants the app [protected customer data access](docs/protected-customer-data.md),
so no sales are counted yet and the Free plan's limit is never reached. What is left is
listed in
[Before launch](trimmings/README.md#before-launch).

**Live:** <https://trimmings-web-production.up.railway.app> (the public page; the app
itself opens inside the Shopify admin).

## About

Most upsell apps replace the store's cart with their own. Tack puts a small card of
suggested products inside the cart the theme already has, so the store keeps its
design, its speed and its checkout.

- **The store's own cart.** A theme app extension places the card in the theme's cart
  drawer and on its cart page. Nothing in the theme's code is edited.
- **Shoppers never wait on our server.** Settings and products are read from Shopify
  metafields in Liquid. If our server is down, the storefront is unaffected.
- **Sales tied to orders.** Each product added from the card is marked on its cart
  line, so the dashboard shows upsell sales by Shopify order, net of refunds.
- **Accessible.** The card is built and tested to WCAG 2.2 AA: keyboard, screen
  reader, phone widths.

What it does not do: it has no post-purchase or checkout offers, and it stores no
customer names, emails or addresses. The [privacy policy](trimmings/app/routes/privacy/route.tsx)
says exactly what is kept.

**Pricing** (in [`trimmings/app/lib/pricing.ts`](trimmings/app/lib/pricing.ts)): free
for up to 20 orders a month that include a card product. Past that, either the card
pauses until next month, or with Free pay-as-you-go each further order costs 2% of its
card sales, capped. Unlimited plans are $9.99, $19.99 or $39.99 a month, set by the
store's Shopify plan.

## What's here

Only `trimmings/` is code. The rest is the research and business material behind it.

| Path | What |
|---|---|
| [`trimmings/`](trimmings/) | The app. Its own [README](trimmings/README.md) covers how it works in detail |
| [`ENGINEERING.md`](ENGINEERING.md) | The engineering standard: how changes are planned, tested, reviewed and released |
| [`docs/`](docs/) | Design and architecture, the App Store listing draft, the app review checklist |
| [`reports/`](reports/), [`research_notes/`](research_notes/) | Market, cost and technical research |
| [`models/`](models/) | Scripts that build the financial model spreadsheets |
| [`assets/`](assets/) | The app icon |

## Tech stack

- **Admin app:** React 18 and React Router 7 (Shopify's app template), with Polaris
  web components and App Bridge, in TypeScript.
- **Storefront card:** a theme app extension (Liquid) with one small dependency-free
  script, built with esbuild.
- **Data:** Postgres with row-level security, so each store can only reach its own
  rows. Accessed through Prisma 7.
- **Background jobs:** pg-boss, in the same Postgres (order sync, a nightly
  reconcile, a daily best-seller refresh, a retention sweep).
- **Hosting and monitoring:** Railway and Sentry.

## Getting started

You need:

- Node 22.18 or newer (`trimmings/.nvmrc`)
- Docker, for the local Postgres
- A Shopify Partner account and a development store
- [Shopify CLI](https://shopify.dev/docs/api/shopify-cli), installed globally:
  `npm install -g @shopify/cli`

All commands run from `trimmings/`.

```bash
cd trimmings
```

Install the dependencies:

```bash
npm install
```

Start the local database (Postgres on `127.0.0.1:15432`, with the same roles as
production):

```bash
docker compose up -d --wait
```

Create your `.env`. The database URLs in the example already match the local database:

```bash
cp .env.example .env
```

Then replace the `TOKEN_KEYS` placeholder in `.env`, or the app won't start. The command
that generates a key is in the file. Set it as `TOKEN_KEYS=1:<your key>`.

Link the app to your Partner account:

```bash
npm run config:link -- --config dev
```

Run it. This runs the migrations, opens a tunnel and installs the app on your
development store:

```bash
npm run dev
```

More detail, including the database roles, is in
[Run it locally](trimmings/README.md#run-it-locally).

## Configuration

Set in `trimmings/.env` locally and as Railway variables in production.
[`trimmings/.env.example`](trimmings/.env.example) has the notes for each. Never commit
real values.

| Variable | Required | What it is |
|---|---|---|
| `SHOPIFY_API_KEY`, `SHOPIFY_API_SECRET`, `SHOPIFY_APP_URL`, `SCOPES` | Yes | The Shopify app's credentials, URL and scopes. `npm run dev` fills these in locally |
| `APP_DATABASE_URL` | Yes | The app's database role (`app_rw`), held back by row-level security |
| `JOBS_DATABASE_URL` | Yes | The job queue's role (`trimmings_jobs`), which can reach only the queue's schema |
| `DATABASE_URL_UNPOOLED` | For migrations | The owner role. Used by `npm run migrate` and the dev helper `scripts/admin.mjs`, never by the running app |
| `TOKEN_KEYS` | Yes | Keys that encrypt stored Shopify tokens. The example file shows how to generate one |
| `BILLING_TEST` | In production | `true` makes every charge a test charge. Production refuses to start unless it is exactly `true` or `false` |
| `SENTRY_DSN` | No | Turns on error reporting. Leave empty locally |
| `RECONCILE_CRON` | No | Overrides the order reconcile schedule. Development only |

## Scripts

| Do | Command |
|---|---|
| Run locally | `npm run dev` |
| Check everything (format, types, lint, tests, build) | `npm run check` |
| All tests | `npm test` |
| One test file | `node --test tests/pricing.test.ts` |
| Storefront accessibility test (needs Chrome) | `npm run test:a11y` |
| Rebuild the storefront card | `npm run build:storefront` |
| Run the database migrations | `npm run migrate` |
| Production build | `npm run build` |

## Project structure

```text
trimmings/
├── app/
│   ├── routes/       Admin pages (app.*), webhooks (webhooks.*), auth, public pages
│   ├── lib/          Framework-free logic: pricing, money, stats, crypto. Unit-tested
│   ├── models/       Shopify Admin API and database access, per shop
│   ├── jobs/         Background job queues
│   └── components/   Admin React components
├── storefront/       Source of the storefront card (JS and CSS)
├── extensions/       Theme app extension: Liquid blocks and the built card
├── prisma/           Schema and SQL migrations (row-level security lives here)
├── db/               Database roles
├── tests/            node:test tests
└── scripts/          Migration, dependency and screen reader scripts
```

## Testing

On a fresh install, generate the database client once (`npm run dev` also does this):

```bash
npx prisma generate
```

Then run every check:

```bash
npm run check
```

This runs formatting, the typecheck, lint, every test and a production build. The
tests need no network, database or secrets. The storefront accessibility test drives a
local Chrome and is skipped without one, so check the test
summary says `skipped 0`.

Routes, webhooks and jobs have no automated tests yet. They are exercised by hand on a
development store. [ENGINEERING.md §7](ENGINEERING.md#7-testing) says what must be
tested and how.

## Deployment

Changes go from a feature branch into `staging` by pull request, then from `staging`
into `main` in one pull request.

| Branch | Environment | URL |
|---|---|---|
| `staging` | Railway `staging` | <https://trimmings-web-staging.up.railway.app> |
| `main` | Railway `production` | <https://trimmings-web-production.up.railway.app> |

- **Railway deploys on its own.** After CI passes on a push to `staging` or `main`,
  that commit is deployed: migrations first, then the web service, then a health check
  on `/healthz`.
- **Shopify releases are manual.** The theme extension, scopes and webhooks reach
  stores only through `shopify app deploy`.

The full process is in [ENGINEERING.md](ENGINEERING.md#1-project-at-a-glance).

## Contributing

Read [ENGINEERING.md](ENGINEERING.md) before any change. It covers the workflow, code
standards, accessibility, security and the definition of done.

## License

The app began from Shopify's React Router app template, whose MIT licence is kept in
[`trimmings/LICENSE.md`](trimmings/LICENSE.md). The repository has no licence of its
own.
