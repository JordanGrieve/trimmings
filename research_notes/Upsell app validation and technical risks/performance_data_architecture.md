# Performance-oriented data architecture for a Shopify post-purchase / thank-you / checkout upsell app (as of Nov 2026)

Scope: (1) the app's multi-tenant database, (2) shop-level metafields and metaobjects for config, (3) collections and recommendations for targeting, and (4) a recommended architecture. Most sources are shopify.dev pages retrieved through the Shopify docs search on 2026-11-24, covering API versions 2025-10 to 2027-01-rc. Facts are cited. Inferences are labelled as such.

---

## Q0. What performance bar must the design meet?

### Takeaway
Built for Shopify (BFS) sets three performance bars: checkout requests at p95 ≤ 500 ms with ≤ 0.1% failures (measured once an app has 1,000+ requests in 28 days), storefront Lighthouse impact of 10 points or less, and admin Web Vitals targets. The checkout criterion's text is written for apps that fetch carrier rates, so it is unclear whether Shopify measures an upsell extension's own backend calls against it. Shopify's checkout-extension guidance is plain either way: avoid network calls and use metafields.

### Cited Findings
- BFS 2.3.1: "You need to optimize how your app fetches and stores carrier rates… your app must make a minimum of 1000 requests over the last 28 days. Your requests must have a p95 value of 500ms or less, with a 0.1% failure rate." — [BFS requirements](https://shopify.dev/docs/apps/launch/built-for-shopify/requirements)
- BFS 2.2.1: an app "must not reduce the storefront Lighthouse performance score by more than ten points." Admin targets are LCP, CLS ≤ 0.1 and INP ≤ 200 ms, each assessed once there are at least 100 calls in 28 days. — [BFS requirements](https://shopify.dev/docs/apps/launch/built-for-shopify/requirements)
- The p95 500 ms / 0.1% rule replaced the earlier p99 1000 ms / 0% rule and has been enforced since January 2025 (older item). — [Changelog, Jan 2025](https://shopify.dev/changelog/posts/performance-integration-and-category-specific-requirements-come-into-practice)
- Shopify's checkout performance guide says it "appl[ies] only to apps that provide live shipping rates at checkout." — [Checkout performance](https://shopify.dev/docs/apps/build/performance/checkout)
- The storefront Lighthouse test is a weighted average of Home (17%), Product (40%) and Collection (43%) pages, measured before and after install. — [Storefront performance](https://shopify.dev/docs/apps/build/performance/storefront)
- Checkout UI extension guidance: "Every network call your extension makes at load time adds latency… Store your app's own data in metafields or metaobjects instead of fetching it from your server." If a network call is unavoidable, run requests in parallel with `Promise.all`, set a timeout, and fetch before first paint. `shopify.query()` calls count as network calls too. — [Checkout UI extension performance](https://shopify.dev/docs/apps/build/checkout/extension-performance)

### Inferences
- The p95 metric's wording targets carrier-rate apps. Even so, treat ≤ 500 ms p95 and ≤ 0.1% errors as the design SLO for every buyer-facing endpoint: post-purchase `/offer`, `/sign-changeset`, and any thank-you page fetch. Shopify could extend the measurement, and slow upsells lose conversion anyway.
- Post-purchase and thank-you page UIs run in Shopify-hosted checkout, not the online-store theme. The Lighthouse rule therefore applies only if the app also ships a theme app extension, such as a cart or product-page upsell widget.

### Gaps
- No doc says whether Shopify measures post-purchase or checkout UI extension `fetch()` latency for BFS 2.3.1. Confirm with Shopify Partner support.

---

## Q1. Multi-tenant app database design

### Takeaway
Use Postgres as the system of record, with a `shop_id` column first in every composite index and primary key. Keep sessions in the same database through Prisma (the template default, but switch from SQLite to Postgres in production). Store high-volume view and accept events in an append-only, time-partitioned store, and keep them off the hot path. Firestore works if you follow its hotspot and ramp rules, but nested `shops/{shopId}/…` collections make cross-shop analytics and shop deletion harder.

### Cited Findings
**Shopify template and session storage**
- "By default, the React Router app template uses an SQLite database (through the @shopify/shopify-app-session-storage-prisma package)." Shopify lists the SQLite limits: it needs filesystem access, multiple web containers require a separate volume, it "can be slower than… Postgres or MySQL for very large databases", and some hosts (Fly.io) can wipe it when containers sleep. Shopify recommends encrypting access tokens at rest. — [Deploy to a hosting service](https://shopify.dev/docs/apps/launch/deployment/deploy-to-hosting-service)
- `PrismaSessionStorage(prisma)` is the documented pattern in `shopify.server.ts`. "Other session storage adapters are available." — [shopify-app-react-router](https://shopify.dev/docs/api/shopify-app-react-router/v3); [shopifyApp v4](https://shopify.dev/docs/api/shopify-app-react-router/v4/entrypoints/shopifyapp)
- **Expiring offline access tokens:** session storage must persist `expires`, `refreshToken` and `refreshTokenExpires`. "Public apps that still use non-expiring offline tokens are delisted and blocked from new installs on January 1, 2027, and their GraphQL Admin API requests are rejected from April 1, 2027." — [App security check: expiring offline token](https://shopify.dev/docs/apps/build/security/app-security-checks/expiring-offline-token)

**GDPR and tenant deletion**
- Apps must subscribe to `customers/data_request`, `customers/redact` and `shop/redact`, declared under `compliance_topics` in `shopify.app.toml`. `shop/redact` arrives "48 hours after a store owner uninstalls your app" with `shop_id` and `shop_domain` so you can erase that store's data. Requests with an invalid HMAC must get a 401. — [Privacy law compliance](https://shopify.dev/docs/apps/build/compliance/privacy-law-compliance); [Missing compliance webhooks check](https://shopify.dev/docs/apps/build/security/app-security-checks/missing-compliance-webhooks)

**Firestore scaling rules** (relevant if you choose Firestore)
- 500/50/5 rule: "We recommend starting with a maximum of 500 operations per second to a new collection and then increasing traffic by 50% every 5 minutes", with operations spread evenly across the key range. — [Firestore best practices (search excerpt)](https://firebase.google.com/docs/firestore/best-practices); empirical test: [DoiT, 500/50/5](https://www.doit.com/blog/firestore-scaling-the-500505-rule-and-how-to-test-it), where ignoring the rule (2,000→2,500 rps) gave under 5% success.
- Sequential IDs or monotonically increasing indexed fields, such as timestamps, cause hotspots. An indexed sequential field caps a collection at about "500 writes per second" unless you exempt it. Auto-IDs use a "scatter algorithm". Each document can have at most 40,000 index entries. Per-document write rate: the current page says it "depends highly on the workload" and gives no fixed number. — [Firestore best practices (fetched)](https://firebase.google.com/docs/firestore/best-practices)
  - *Conflict note:* the commonly quoted "1 sustained write/sec per document" figure is not on the current best-practices page. It came from older Firestore limits docs. Treat it as a conservative rule of thumb, not a current hard limit.

### Inferences
- **Postgres with `shop_id`** (recommended):
  - Tables: `shops`, `sessions` (Prisma), `offers`, `offer_rules`, `offer_products`, `collection_membership_cache`, `config_versions`, and `events` (or ship events to an OLAP store).
  - Every PK and index starts with `shop_id`, for example `(shop_id, status, priority)` on offers. This makes per-shop reads cheap.
  - `DELETE … WHERE shop_id=$1` handles `shop/redact`. With list or hash partitioning by `shop_id`, it can be a partition drop, but that is only worth it at large tenant counts.
  - Row-level security (`SET app.shop_id`) adds defense in depth against cross-tenant leaks. It costs a little per connection when you use a pooler such as PgBouncer in transaction mode, where `SET LOCAL` is needed.
- **Firestore nested** (`shops/{shopId}/offers/{offerId}`) vs **top-level** (`offers` with a `shopId` field):
  - Nested gives natural per-tenant paths and security rules. Cross-shop analytics need collection-group queries, which require a collection-group index.
  - Deleting a shop's subcollections requires recursive deletes, because Firestore doesn't cascade.
  - Top-level with `shopId` makes analytics and deletion-by-query simple, but every query needs `shopId` in a composite index.
  - Either way, never write per-event counters to one offer document. At BFCM, a single "views" counter doc becomes a hotspot. Use sharded counters or an event stream.
  - *(Inference; the trade-offs are from general Firestore knowledge, not fetched docs.)*
- **MongoDB:** same shape as Postgres. Use a `shopId` prefix on compound indexes, and use `shopId` as the shard key if you shard. Watch out for hot shards on very large merchants. *(Inference.)*
- **Event and analytics storage at BFCM:**
  - Write views and accepts asynchronously, through a queue or a fire-and-forget beacon, into an append-only table partitioned by month or day (Postgres native partitioning, or a time-series extension).
  - Or stream to an OLAP store: ClickHouse or Tinybird for low-latency merchant dashboards, BigQuery for batch.
  - The hot path should never block on an analytics write.
  - Keep a rollup table `(shop_id, offer_id, day, views, accepts, revenue)` for the admin dashboard so it meets the INP and LCP bars.
  - *(Inference; no primary sources fetched for ClickHouse, BigQuery or Tinybird.)*
- **Cache:** keep a per-shop compiled "offer bundle" in Redis or edge KV, keyed `offers:{shopId}:v{configVersion}`. This keeps backend p95 well under 500 ms when the post-purchase endpoint must run. *(Inference.)*

### Gaps
- I did not fetch benchmark sources comparing ClickHouse, BigQuery, Tinybird and Postgres for this workload. The recommendations above are engineering judgement.
- I didn't source current Firestore pricing (per read/write) or collection-group index limits.

---

## Q2. Shop-level metafields and metaobjects for config

### Takeaway
Checkout UI extensions, including thank-you page targets, can read app-owned (`$app`) shop, product, variant and cart metafields declared in `shopify.extension.toml`, with no network call. Shopify recommends this over `fetch()`. Functions can read metafields and app-owned metaobjects, but metafield values over 10,000 bytes come back as null, and the input query costs at most 30. Post-purchase extensions are the exception. Shopify's documented pattern fetches offers from the app server in `ShouldRender`, and accepting an offer always requires a server-signed changeset. Precomputing config in metafields therefore removes network calls for checkout and thank-you UIs, but not for post-purchase.

### Cited Findings
**Size, count and write limits**
- Each app can create up to 256 metafield definitions per resource type, and merchants another 256. Global value limit: 2 MB. Most types are limited to 64 KB, `json` to 128 KB, and `id`/`url` to 2 KB.
- "Apps that used JSON fields before April 1, 2026 are grandfathered" for larger JSON. New apps must request an exception.
- "Shopify Functions input queries don't return metafield values larger than 10,000 bytes… a function receives null for it."
- — [Metafield limits](https://shopify.dev/docs/apps/build/metafields/metafield-limits)
- Metaobjects: up to 1,000,000 entries per definition (since Oct 2025, replacing the 64k non-Plus / 128k Plus limits), 40 fields per definition, and list metafields can reference up to 1,024 metaobjects. — [Metaobject limits](https://shopify.dev/docs/apps/build/metaobjects/metaobject-limits); [Changelog Oct 2025](https://shopify.dev/changelog/posts/increased-limits-for-metafields-and-metaobjects)
  - *Conflict:* the limits page says 128 app metaobject definitions per app. The Oct 2025 changelog says 256.
  - TOML-declared (`$app`) metaobject definitions: 32 definitions, 64 fields each, and 25 changes per deploy. They are read-only through the Admin API. — [Manage metaobject definitions](https://shopify.dev/docs/apps/build/metaobjects/manage-metaobject-definitions)
- `metafieldsSet` sets at most 25 metafields per call and is atomic. Since 2024-07 it supports compare-and-set through `compareDigest`, which lets you guard against concurrent overwrites. — [metafieldsSet](https://shopify.dev/docs/api/customer/2026-04/mutations/metafieldsSet) (this is the Customer API reference page; the Admin mutation shares the same semantics, but I didn't fetch it separately.)
- Admin GraphQL rate limits are per app and store: Standard plans get 100 points/s, Advanced 200, Plus 1,000, Enterprise 2,000, using a leaky bucket. Mutations cost 10 points. — [GraphQL Admin rate limits](https://shopify.dev/docs/apps/build/apis/graphql-admin/rate-limits)

**Checkout and thank-you UI extensions reading metafields**
- Declare `[[extensions.metafields]]` (all targets) or `[[extensions.targeting.metafields]]` (one target) with `namespace` and `key`. Use `namespace = "$app"` for app-owned data.
- From 2026-10, `owner_type` (for example `PRODUCT` or `CUSTOMER`) is optional. **From 2027-01 it is required.**
- — [Using metafields in checkout](https://shopify.dev/docs/apps/build/checkout/metafields)
- `useAppMetafields` / `shopify.appMetafields` filter types: `customer | product | shop | shopUser | variant | company | companyLocation | cart`. The fully qualified `app--{id}` namespace is not supported, so use `$app`. Values update when the merchandise in checkout changes. The docs note "Requires access to protected customer data." — [Metafields API 2026-10](https://shopify.dev/docs/api/checkout-ui-extensions/2026-10/target-apis/platform-apis/metafields-api)
- "Thank you page targets can read metafields through the Metafields API, but don't have write access." Checkout targets can write cart metafields. — [Checkout UI extensions 2026-04](https://shopify.dev/docs/api/checkout-ui-extensions/2026-04)
- Alternative to network access: "Your app may be able to use the GraphQL Admin API to write metafields on the shop, product, or customer ahead of checkout. Retrieving data from metafields during checkout is faster… rely on Shopify for the uptime, scaling, and durability." Requirements for `network_access`:
  - It is granted on request in the Dev Dashboard.
  - The server must return `Access-Control-Allow-Origin: *`, because extensions run in a Web Worker.
  - App Proxy calls from extensions don't work on password-protected shops.
  - — [Checkout capabilities](https://shopify.dev/docs/apps/build/checkout/capabilities)

**Post-purchase**
- Flow: `ShouldRender` may make a network call to the app server and save the result with `storage.update()`. "Any stored data is directly available to the render extension point." — [About product offers](https://shopify.dev/docs/apps/build/checkout/product-offers)
- Accepting an offer: the extension POSTs to the app server `/api/sign-changeset` with `inputData.token`. The server signs the changeset with the app secret, then the extension calls `applyChangeset(token)` and `done()`. The backend authenticates with `authenticate.public.checkout`. — [Build a post-purchase offer](https://shopify.dev/docs/apps/build/checkout/product-offers/build-a-post-purchase-offer)
- Post-purchase limitations (BFCM-relevant):
  - Shown only for credit-card purchases. It is not shown for wallets (Apple Pay, Google Pay, Amazon Pay), installments (Klarna, Affirm, Afterpay), gift cards, or orders with duties and multiple currencies.
  - Only one post-purchase app per shop.
  - "In scenarios such as flash sales where the Shopify Platform is under extreme load… post-purchase pages won't be surfaced."
  - — [About product offers](https://shopify.dev/docs/apps/build/checkout/product-offers)

**Functions**
- Input query limits: 3,000 bytes, a calculated cost of at most 30, and list arguments of at most 100 elements. Costs: `metafield` 3, `metaobject(handle)` 1, `field(key:)` 3, `inAnyCollection` 3, `hasAnyTag` 3, other leaf fields 1. — [Function APIs 2026-07](https://shopify.dev/docs/api/functions/2026-07)
- Input query variables (sourced from a metafield on the function owner) make `inAnyCollection(ids: $ids)` configurable per shop or discount without redeploying. Requires Shopify CLI 4.9.0+. — [Use variables in input queries](https://shopify.dev/docs/apps/build/functions/input-queries/use-variables-input-queries)
- Functions can read metafields and "Metaobjects must be app-owned metaobjects." — [Metafields for input queries](https://shopify.dev/docs/apps/build/functions/input-queries/metafields-for-input-queries)

**Theme app extensions**
- Read with `product.metafields["$app:settings"].badge_text.value`. The prefix resolves only inside the extension. Shopify recommends app-owned namespaces so that merchants and other apps can't inject values. — [Store storefront settings in app-owned metafields](https://shopify.dev/docs/apps/build/security/storefront/store-settings-in-app-owned-metafields)

### Inferences
- **What to precompute into metafields** (the "compiled config" pattern):
  1. Shop metafield `$app:upsell.config` (json, kept well under 128 KB, ideally under 10 KB if Functions read it) holding:
     - global toggles and design tokens
     - the active offer list, with trigger collection IDs, trigger product IDs, offer variant IDs, discount %, priority, and schedule window
     - `configVersion` and `updatedAt`
  2. Optional product metafield `$app:upsell.offers` (json, small) on trigger products, mapping to offer IDs. This lets checkout and thank-you extensions resolve "which offer for this cart line" through `appMetafields` with no lookup.
  3. A Function owner metafield (discount or validation) holding `$ids` for `inAnyCollection`, kept to ≤ 100 IDs.
- **Limits that prevent fully backend-free rendering:**
  - Post-purchase needs a server-signed changeset to accept. The documented render path also fetches from the server.
  - I found no doc showing that post-purchase `inputData` exposes `appMetafields`, so assume it doesn't (see Gaps).
  - Per-buyer personalization (order history, ML recommendations) can't live in shop metafields.
  - Live inventory and price checks need the Storefront API (`api_access` → `shopify.query`, which is itself a network call) or the post-purchase `calculateChangeset`.
  - Metafield size limits cap catalog-scale rule tables, so precompute a compact rule set, not full membership lists.
- **Sync strategy:**
  - On merchant save, write the DB first (source of truth), then compile and `metafieldsSet` the bundle with `compareDigest`, and include `configVersion` inside the JSON.
  - Batch up to 25 metafields per call and respect the 100 points/s Standard plan budget (each mutation costs 10 points).
  - Retry failed writes from a job queue, and reconcile nightly by reading the metafield back and comparing versions.
  - Bust the Redis/KV key `offers:{shopId}:v{n}` on the same transaction.
  - When an extension sees a schedule window that has expired, it hides the offer rather than trusting stale data.

### Gaps
- **Whether post-purchase extensions (`Checkout::PostPurchase::*`) can read app metafields:** the searches returned only the `fetch` + `storage` pattern. Older post-purchase docs mentioned `inputData.shop.metafields` declared in the extension config, but I couldn't confirm that for the 2026 docs. Verify before relying on it.
- No documented per-shop metafield **write** rate limit beyond the GraphQL cost limits.
- I didn't verify whether reading a *shop* `$app` metafield (not customer data) actually triggers the "protected customer data" requirement noted on the Metafields API page.

---

## Q3. Collections and recommendations for targeting and offer pools

### Takeaway
Use collection IDs as triggers and pools, but resolve membership ahead of time:
- In Functions, use `inAnyCollection` (3 cost points, ≤ 100 IDs).
- In the backend, cache membership from a bulk query and keep it fresh with webhooks.
- In thank-you or checkout UIs, use precomputed product metafields or Storefront API queries (network cost).

Shopify's native recommendations (`productRecommendations` with `COMPLEMENTARY`/`RELATED` intents) are available through the Storefront API, including inside checkout and thank-you extensions with `api_access`.

### Cited Findings
- Bulk queries (`bulkOperationRunQuery`) export connections such as products as JSONL without pagination. Wait for completion with the `bulk_operations/finish` webhook or by polling `bulkOperation(id:)` (2026-01+). — [Bulk operations](https://shopify.dev/docs/apps/build/apis/graphql-admin/bulk-operations/queries); [bulkOperationRunQuery](https://shopify.dev/docs/api/admin-graphql/2026-10/mutations/bulkOperationRunQuery)
- Functions: `inAnyCollection` and `inCollections` cost 3 each. Lists are limited to 100 elements and the query cost to 30. Use input variables to avoid hard-coding shop-specific collection IDs. — [Function APIs](https://shopify.dev/docs/api/functions/2026-07); [Input query variables](https://shopify.dev/docs/apps/build/functions/input-queries/use-variables-input-queries)
- Storefront API `ProductRecommendationIntent`:
  - `COMPLEMENTARY` returns "add-on products that display in a Pair it with section."
  - `RELATED` returns "a mix of products that are similar or complementary… You may also like."
  - — [ProductRecommendationIntent 2026-10](https://shopify.dev/docs/api/storefront/2026-10/enums/ProductRecommendationIntent)
- Checkout UI extensions with the `api_access` capability can query the Storefront API. Documented uses include "Fetch product recommendations", "Load collection metadata", and "Access inventory or variant data". Thank-you targets get the Storefront API through `query`. — [Storefront API in checkout extensions](https://shopify.dev/docs/api/checkout-ui-extensions/2026-04/target-apis/platform-apis/storefront-api); [Thank-you order summary target](https://shopify.dev/docs/api/checkout-ui-extensions/2026-10/targets/thank-you/order-summary)
- Shopify treats `shopify.query()` as a network call that adds latency. — [Extension performance](https://shopify.dev/docs/apps/build/checkout/extension-performance)
- Admin GraphQL cost: connections are sized by `first`/`last`, objects cost 1 and scalars 0. Limits by plan: Standard 100/s up to Enterprise 2,000/s. — [Rate limits](https://shopify.dev/docs/apps/build/apis/graphql-admin/rate-limits)

### Inferences
- **Membership cache:**
  - On install, and nightly, run a bulk query `collections { products { id } }` (or per-trigger collection) into a `collection_membership(shop_id, collection_id, product_id)` table.
  - Keep it fresh incrementally from `products/update`, `collections/update` and `collections/delete` webhooks, re-querying the affected collection.
  - Smart collections can change membership without a `collections/update` event (for example, when a product's tag or price changes). Treat `products/update` as a trigger to re-evaluate, and keep the nightly bulk reconcile as the backstop.
  - Only cache the collections your offers use. For large catalogs, never mirror every collection.
  - *(Inference; webhook semantics for smart-collection membership not verified in docs.)*
- **Server-side checks:** use `product.inCollection(id:)` on the Admin API for a cheap one-off check (not fetched here; verify the field exists in 2026-10).
- **Offer pools:** pick 1–3 candidate variants per trigger at config-compile time and store them in the metafield bundle. At render time, check availability only for those candidates through Storefront `query` (thank-you page) or `calculateChangeset` (post-purchase), which re-prices and fails if the item is unavailable.
- **Multi-market:**
  - Storefront API queries need the `@inContext(country:)` directive to get market-correct price and availability.
  - Post-purchase offers aren't shown on duties or multi-currency orders anyway.
  - Precomputed prices in metafields go stale across markets. Store discount %, not absolute prices. *(Inference, partly from [About product offers](https://shopify.dev/docs/apps/build/checkout/product-offers).)*
- **Recommendations as a pool source:** call `productRecommendations(productId, intent: COMPLEMENTARY)` from the backend (cached per shop and product for hours) or from the thank-you extension. Search & Discovery app complementary products feed the `COMPLEMENTARY` intent (general knowledge; not fetched). Cache results; don't call per buyer at BFCM.

### Gaps
- I didn't fetch docs for the `collections/update` and `products/update` webhook payloads, smart-collection membership-change events, or `product.inCollection`.
- I didn't fetch Storefront API rate limits for checkout-extension `query` calls.
- I didn't confirm that Search & Discovery "complementary products" drive the `COMPLEMENTARY` intent.

---

## Q4. Recommended architecture

### Takeaway
Compile merchant config into `$app` metafields so checkout and thank-you UIs render with zero backend calls. Keep one fast, cached backend path for post-purchase, where the offer fetch and the changeset signing are unavoidable. Write analytics asynchronously and keep them off every hot path.

### Diagram (text)
```
 MERCHANT ADMIN (embedded React Router app)
   save offer ──► Postgres (source of truth; shop_id-first indexes)
                     │  tx: bump config_version
                     ├─► compile bundle ──► metafieldsSet ($app shop + product metafields, compareDigest)
                     ├─► Redis/edge KV  offers:{shopId}:v{n}   (compiled bundle + candidate variants)
                     └─► Function owner metafield ($ids for inAnyCollection ≤100)

 CATALOG SYNC
   bulkOperationRunQuery (install/nightly) + products/collections webhooks
        └─► collection_membership cache (Postgres) ─► recompile affected bundles

 BUYER PATHS
   Checkout UI ext ── reads appMetafields (shop/product) ─► render       [0 app network calls]
                  └─ optional shopify.query (inventory/recs, @inContext)  [Shopify network]
   Functions ──────── input query: inAnyCollection($ids), $app metafield ≤10KB  [no network]
   Post-purchase
     ShouldRender ─► POST /pp/offer (token, referenceId)
                      edge/regional API → Redis hit → pick offer → return  [target p95 <150 ms]
                      timeout 1–1.5 s client-side → render:false on miss (fail closed)
     Render ───────► calculateChangeset (Shopify) → buyer accepts
                      POST /pp/sign (JWT sign with app secret, stateless)   [target p95 <100 ms]
                      applyChangeset(token) → done()
   Thank-you ext ─── appMetafields + optional shopify.query(productRecommendations) [no app backend]

 ANALYTICS (async)
   extension beacon / backend enqueue ─► queue ─► events (time-partitioned) / ClickHouse|BigQuery
        └─► daily rollups (shop_id, offer_id, day) ─► admin dashboard
```

### What lives where
| Layer | Contents |
|---|---|
| `$app` metafields (shop) | Compiled offer bundle: rules, trigger collection/product IDs, candidate variant IDs, discount %, schedule, `configVersion`, UI copy and tokens. Keep under 128 KB (json limit), and under 10 KB for anything Functions read. |
| `$app` metafields (product) | Small per-trigger-product offer pointers, for constant-time lookup in checkout and thank-you UIs. |
| Function owner metafield | `$ids` input variables and discount parameters. |
| Postgres | Shops, sessions (Prisma, with expiring-token fields), offers, rules, config versions, membership cache, audit, rollups. |
| Redis / edge KV | Compiled bundle per shop and version, recommendation cache per (shop, product), idempotency keys for signing. |
| OLAP / partitioned table | Raw view, accept and decline events. |
| Request time | Post-purchase offer selection (read from cache), changeset signing, Shopify-side `calculateChangeset`, optional Storefront availability checks. |

### Expected latencies (inference; no measured sources)
- Checkout and thank-you UI metafield reads: no app round-trip. Render time is bounded by extension bundle load.
- `shopify.query` adds roughly one Shopify Storefront round-trip. Use it only when needed.
- Post-purchase `/offer` on a Redis hit: about 20–80 ms server time plus RTT. Target p95 < 200–300 ms end to end, leaving headroom under 500 ms. `/sign`: under 50 ms server time (pure JWT signing).
- Functions: no network. Cost is bounded by the ≤ 30 input-query budget.

### BFCM scaling notes
- **Shopify can suppress the post-purchase page.** Under extreme load ("flash sales") it may not show at all, and it's skipped for wallets, BNPL and gift cards. Expect a materially lower show rate at peak, and avoid building revenue forecasts on 100% coverage. — [About product offers](https://shopify.dev/docs/apps/build/checkout/product-offers)
- Pre-warm the cache for every active shop before BFCM. Deploy `/offer` and `/sign` as stateless, horizontally scaled endpoints (serverless or edge where the JWT secret can be held), and make them independent of Postgres when the cache is warm.
- Fail closed: on a timeout or error, `ShouldRender` returns `render:false`. A failed upsell must never block or slow order confirmation.
- Never update counters synchronously. Buffer events, and batch-insert into partitions, ClickHouse or BigQuery.
- If using Firestore: follow 500/50/5 when traffic ramps, avoid indexed monotonically increasing timestamps in event collections, and use sharded counters. — [Firestore best practices](https://firebase.google.com/docs/firestore/best-practices); [DoiT](https://www.doit.com/blog/firestore-scaling-the-500505-rule-and-how-to-test-it)
- Freeze config writes (metafield recompiles) during peak hours, or rate-limit them to stay inside the 100–1,000 points/s Admin API budget. — [Rate limits](https://shopify.dev/docs/apps/build/apis/graphql-admin/rate-limits)
- Migrate to expiring offline tokens before 1 Jan 2027. Background jobs (bulk sync, metafield writes) must refresh tokens. — [Expiring offline token check](https://shopify.dev/docs/apps/build/security/app-security-checks/expiring-offline-token)

### Gaps
- No primary source gives real-world latency numbers for post-purchase extension fetches or for `shopify.query` from checkout. The latency figures above are engineering estimates and should be load-tested.
- I couldn't confirm post-purchase metafield access; this determines whether `ShouldRender` could skip the `/offer` call.
