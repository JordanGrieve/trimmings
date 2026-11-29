# Security threat model and secure-design requirements: post-purchase + thank-you upsell app

Status: design review, 24–25 Nov 2026. Nothing is built yet. This review covers `docs/architecture.md`, `docs/app-review-checklist.md` and `research_notes/Upsell app validation and technical risks/technical_risk_spikes.md`.

Method: the OWASP Top 10 framework (2021 and 2025 lists) plus STRIDE per component, with controls mapped to OWASP ASVS 5.0 chapters. ASVS references are given at **chapter** level (for example "ASVS V9 Self-contained Tokens"). Look up the exact requirement IDs when writing tests.

Labels used throughout:
- **[C]** cited fact (link inline).
- **[I]** inference or design judgement by this review, not stated by a source.
- **[U]** unverified: a source exists but it is secondary or contested.

---

## 0. Context: the October 2026 incident and what Shopify now requires

### What happened
- **13 Oct 2026, 07:47–15:00 UTC.** Logbase, maker of the **Selleasy** upsell app, said "an unauthorised party gained access to an internal Selleasy tool" and "used it to add a malicious script to the Selleasy settings of a number of stores." Shopify confirmed the malicious code delivered through Selleasy was removed by 15:40 UTC. Logbase then locked the abused setting, tightened authentication on its internal tools and hired a third-party security firm. [C] [iTnews, 16–19 Oct 2026](https://www.itnews.com.au/news/shopify-tells-australian-store-to-stay-shut-after-hijacked-extensions-divert-shoppers-629693)
- **The same pattern hit Hulk Product Options (HulkApps).** A script loaded as a "custom JavaScript setting" included a `hijack` function. It cancelled the buyer's checkout click and sent the buyer to a lookalike payment page on domains such as `biliing[.]top` and `checkout-confirm[.]top`. It fired once per browser session, which made it hard to spot. [C] [iTnews](https://www.itnews.com.au/news/shopify-tells-australian-store-to-stay-shut-after-hijacked-extensions-divert-shoppers-629693); [Digismoothie write-up](https://www.digismoothie.com/blog/shopify-checkout-hack)
- **Delistings.** Selleasy, Hulk Product Options and Swym Wishlist Plus were shown as unavailable on the App Store by 16 Oct. Reports put the 15–20 Oct delisting wave at "over 400 apps", but some of those were removed for unsupported API versions rather than the hijack. Another count gives 126. **[U]**: the 400+ figure comes from LinkedIn and blog posts, not from Shopify. A Shopify spokesperson said only that apps must meet security and privacy standards and that delisting is one possible action. [C] [iTnews](https://www.itnews.com.au/news/shopify-tells-australian-store-to-stay-shut-after-hijacked-extensions-divert-shoppers-629693); search summaries of [ecommerceparadise](https://ecommerceparadise.com/shopify-app-security-guidance/) and LinkedIn posts **[U]**
- **Root cause, as published.** The attackers compromised an internal or admin tool that could write **merchant-scoped settings containing executable code**, and Shopify storefronts then served that code to buyers. The Selleasy breach was not an npm dependency compromise. **[I]** The supply-chain lesson for us is broader: anything that can change what our code renders for every buyer (internal tools, CI, the deploy token, npm packages) is a single point of mass compromise.

### What Shopify now requires (dated)

**"Securing your app, together" (20 Oct 2026, effective 21 Oct, updated 4 Nov)** [C] [shopify.dev changelog](https://shopify.dev/changelog/blog/securing-your-app-together.md). It asks every developer, "this week", to:
- run the AI Toolkit security check, which looks for unauthenticated routes, cross-shop data access and unverified webhooks;
- move to expiring tokens;
- scan every endpoint;
- **treat rendered data, including metafields, as untrusted**;
- review Dev Dashboard API logs by client IP;
- turn on 2-step authentication on the Partner account, hosting, CDN, repositories and email;
- remove stale access;
- keep the emergency contact current.

Report suspected issues to `partner-security-reports@shopify.com`. The post also says: "You are accountable to fix the problem and notify affected merchants."

**IP allowlist** [C] [IP allowlist docs](https://shopify.dev/docs/apps/build/dev-dashboard/ip-allowlist); [changelog 5 Nov 2026](https://shopify.dev/changelog/posts/ip-allowlists-are-now-required-for-public-apps):

| Date | What happens |
|---|---|
| 12 Nov 2026 | Bulk operations from public apps without an allowlist fail |
| **20 Nov 2026** | Apps without an allowlist are delisted, blocked from new installs and flagged in merchant Settings > Apps |
| 15 Jan 2027 | Merchants see an admin warning |

- Admin API requests from outside the allowlist get a 403, as do requests whose source address Shopify can't confirm.
- Allowlists can list IP addresses/CIDR ranges or **ASNs**, which suits serverless hosting with dynamic egress.

**`[network_access]` declarations** [C] [changelog 19 Nov 2026](https://shopify.dev/changelog/posts/network-access-declarations-are-now-required-for-apps-that-run-on-the-online-store)
- Required for apps with theme app extensions or embeds, script tags, an app proxy, `write_themes`, or an unsandboxed pixel (`write_open_pixels`).
- Timeline: deploys and submissions are rejected from **1 Dec 2026**; non-compliant apps are delisted from **1 Jan 2027**.
- **Checkout-UI-extension-only apps are unaffected.** Our v1 is exempt. Any theme widget or app proxy added later must declare `allowed_sources` first.

**Expiring offline tokens** [C] [About app security](https://shopify.dev/docs/apps/build/security). Public apps still using non-expiring offline tokens are delisted on 1 Jan 2027. Our design already requires expiring tokens.

**Security guidance hub** [C] [shopify.dev/docs/apps/build/security](https://shopify.dev/docs/apps/build/security). New pages cover:
- "Scope every query to the authenticated shop"
- "Render untrusted content as text"
- "Hold internal tools to the same standard as your app"
- "Don't serve user-written code to storefronts"
- "Keep dependencies and runtimes current"
- "Respond to a security incident"

All of these are used below.

---

## 1. Assets and trust boundaries

### 1.1 Assets, ranked by impact if compromised

| # | Asset | Where it lives | Why it matters |
|---|---|---|---|
| A1 | **App client secret** | Secrets manager → web, worker and CI runtime | One key verifies session tokens and ID tokens ([C] HS256 with the client secret, [ID tokens](https://shopify.dev/docs/apps/build/authentication-authorization/id-tokens)), verifies webhook HMACs ([C] [verify deliveries](https://shopify.dev/docs/apps/build/webhooks/verify-deliveries)) and **signs post-purchase changesets** ([C] HS256 with the client secret, [JWT spec](https://shopify.dev/docs/api/checkout-extensions/post-purchase/jwt-specification)). If it leaks, an attacker can forge merchant sessions, webhooks and changesets for every shop. |
| A2 | Offline access and refresh tokens (per shop) | Postgres `sessions` | Admin API access to orders, products and discounts for each shop. The IP allowlist limits where a leaked token works. |
| A3 | Shopify CLI / app-management deploy credential | CI | Can ship a new extension version that runs in **every merchant's checkout**. This is the Selleasy-class blast radius. |
| A4 | Compiled offer config and copy (`$app:upsell.config`, `upsell.copy`), plus the Redis copy `config:{shop}` | Shopify metafields and Redis | Decides what buyers see and **what price `/pp/sign` signs**. |
| A5 | Usage ledger and billing cycles | Postgres | Money we charge merchants. It carries the product's core trust promise: accurate billing and a hard cap. |
| A6 | App Events API client-credentials token | Workers | Can post billing events (and negative reversals) for any shop. |
| A7 | Protected customer data, Level 1 (order and line data, customer ID, tags, order count, wallet/gateway) | Admin API responses, Redis caches, `offer_events.meta`, frequency-cap keys | Covered by Shopify's protected customer data rules and by GDPR. |
| A8 | Offer analytics and A/B results | `offer_events`, `daily_stats` | Merchants make pricing decisions on them. Integrity matters more than confidentiality. |
| A9 | Internal admin/support tooling and staff accounts | Ops | **This was the Selleasy entry point.** |
| A10 | Source code, npm dependency tree, CI runners | GitHub and the registry | Supply chain. |

### 1.2 Trust boundary diagram

```
                       UNTRUSTED                                 │   SHOPIFY (trusted signer, semi-trusted data)
 ┌──────────────┐  ┌─────────────────────────┐                   │  ┌───────────────────────────────────────────┐
 │ Buyer browser│  │ Merchant staff browser   │                  │  │ Checkout / post-purchase / thank-you host │
 │ (anyone)     │  │ (any staff of any shop)  │                  │  │  ├─ post-purchase ext (web worker, ES5)   │
 └──────┬───────┘  └──────────┬──────────────┘                   │  │  ├─ thank-you / order-status ext (sandbox)│
        │ drives               │ iframe in admin.shopify.com     │  │  └─ issues inputData.token / sessionToken │
        ▼                      ▼                                 │  │ Admin API · Storefront API · Webhooks     │
═══════ TB1: Internet → our public edge (TLS, WAF, rate limits) ═══│═══ App Events API · metafield storage ═══════│
        │ CORS *, Bearer token          │ App Bridge session token │  └───────┬───────────────────▲────────────┘
        ▼                               ▼                          │          │ HMAC-signed      │ Admin API with
 ┌───────────────────┐   ┌──────────────────────────┐              │          │ webhooks         │ shop token, from
 │ Buyer API         │   │ Admin app (React Router) │              │          ▼                  │ allowlisted egress
 │ GET /pp/offer     │   │ OAuth/token exchange,    │              │  ┌────────────────┐         │ IPs only (TB3)
 │ POST /pp/sign     │   │ offer editor, compile,   │              │  │ Webhook ingress │────────┤
 │ POST /events      │   │ preview, billing cap UI  │              │  └───────┬────────┘         │
 └───────┬───────────┘   └───────────┬──────────────┘              │          ▼                  │
═════════│═════ TB2: app tier → data tier (private network, TLS, per-role creds) ══════════════════│═══════
         ▼                           ▼                                        ▼                  │
 ┌──────────────┐  ┌───────────────────────────────┐  ┌────────────────────────────────────────┐ │
 │ Redis cache  │  │ Postgres (multi-tenant,       │  │ Queue → workers: billing reconciler,   │─┘
 │ config:{shop}│  │ shop_id-keyed, RLS)           │  │ rollups, membership sync, redaction    │
 └──────────────┘  └───────────────────────────────┘  └────────────────────────────────────────┘
═══ TB4: staff/ops plane (SSO+passkeys, VPN, JIT, audit) ═══ internal support tool · DB console · cloud console
═══ TB5: build/supply chain ═══ GitHub · npm registry · CI runners · Shopify CLI deploy · secrets manager
═══ TB6: tenant boundary (logical, inside every box above) ═══ shop A must never read or affect shop B
```

### 1.3 Key boundary observations
- **[I] TB1 buyer API: the network is not the boundary, the token is.** The extensions require `Access-Control-Allow-Origin: *` because "the exact origin they run on may change without notice" ([C] [checkout capabilities](https://shopify.dev/docs/apps/build/checkout/capabilities)). Origin checks are therefore impossible, and every request must carry a Shopify-signed token, verified on every call.
- **[I] TB6 tenant boundary: shop identity must come only from a verified token.** That means `dest` in session and ID tokens, the shop bound to the post-purchase input token, or the HMAC-verified webhook shop that is then re-checked through the Admin API. It must never come from a query or body parameter.
- **[I] TB4 is the October 2026 attack path** and gets first-class controls (§4, group G).

---

## 2. STRIDE threats per component

Legend: S = spoofing, T = tampering, R = repudiation, I = information disclosure, D = denial of service, E = elevation of privilege. Risk is H, M or L ([I] judgement: likelihood × impact for this design).

### 2.1 Buyer API: `GET /pp/offer`, `POST /pp/sign`, `POST /events`

| STRIDE | Threat | Risk | Control (requirement IDs in §4) |
|---|---|---|---|
| S | Calls without a valid Shopify token, or with a token minted for another app or shop | H | B1 verify the HS256 signature, `exp`/`nbf`, `iss`, and the `aud`/`dest` app and shop on every call |
| S | **`/pp/offer?token=…` puts the token in the query string.** It ends up in access logs, CDN logs, APM traces and error trackers ([C] Shopify warns that "logs are readable by others", [security hub](https://shopify.dev/docs/apps/build/security)) | M | B2 move the token to `Authorization: Bearer`, as Shopify's own sample does ([C] [build a post-purchase offer](https://shopify.dev/docs/apps/build/checkout/product-offers/build-a-post-purchase-offer)); scrub query strings from logs |
| T | **Client-supplied variant, price, discount, quantity or arm in `/pp/sign`** | **H** | B3 server-side resolution only (abuse case 3.1) |
| T | Buyer jumps straight to a downsell or deeper-discount funnel step, or to an offer it was never shown | H | B4 per-`referenceId` "offer ticket": only offers served to this `referenceId` can be signed |
| T | **Redis cache poisoning.** `/pp/sign` reads price rules from `config:{shop}`, so whoever can write to Redis sets the price | H | D3 MAC the cache entries or verify `config_version`; Redis on a private network with ACLs |
| R | Buyer disputes an upsell charge ("I never accepted") | M | L1 log every sign with `jti`, `referenceId`, offer, arm, the signed `changes` hash and a timestamp |
| I | `/pp/offer` returns other shops' offers, or internal fields such as margin floor or cost | M | B5 response allowlist; shop key taken only from the verified token |
| D | `/pp/sign` flooding, or `calculateChangeset`-driven fan-out | M | B6 rate limits per `referenceId`, per shop and per IP; fail closed (render false) |
| D | Expensive `/events` writes used to exhaust the queue during BFCM | M | B7 batch-size cap, per-shop quota, drop when over the limit (analytics only) |
| E | `/events` data feeding billing or A/B decisions | H | B8 **events never feed billing.** Billing comes only from Admin API order data. A/B results are computed from server-observed `shown` and `accepted` events plus the order attribution metafield, not from client-only events |

### 2.2 Admin app (embedded React Router app with Polaris)

| STRIDE | Threat | Risk | Control |
|---|---|---|---|
| S | Forged or replayed session token; trusting a `shop` query parameter | H | A1 verify session or ID token claims (`exp`, `nbf`, `aud` = client ID, `iss`/`dest` hostnames match) ([C] [ID tokens](https://shopify.dev/docs/apps/build/authentication-authorization/id-tokens)); derive `shop_id` only from `dest` |
| S | OAuth callback with forged `state` or `shop`; open-redirect token theft through `shop=attacker.com` | H | A2 use the official library (token exchange or managed install). If the auth-code grant is ever used: `state` nonce bound to the browser, callback HMAC, and a hostname check `^[a-z0-9][a-z0-9-]*\.myshopify\.com$` **[I]** |
| T | Stored XSS through merchant copy (offer names, banner text, locale copy) in the admin preview, our support tool or reports | H | A3 render as text only; no `dangerouslySetInnerHTML`; strict CSP (abuse case 3.8) |
| T | Clickjacking the admin | M | A4 `frame-ancestors https://{shop}.myshopify.com https://admin.shopify.com` per request ([C] Shopify iframe-protection page, linked from [App Store requirements](https://shopify.dev/docs/apps/build/security/app-store-requirements.md)) |
| T | Two editor saves race | L | Already in the design: `compareDigest` on `metafieldsSet` |
| R | A merchant staff member changes the billing cap or offer prices and denies it later | M | L2 config and billing audit log: actor (`sub` user ID from an online token), old and new values, time |
| I | IDOR: `/offers/:id` loads another shop's offer by UUID | H | A5 every query includes the authenticated `shop_id` ([C] "Look records up by the authenticated shop and the ID together", [security hub](https://shopify.dev/docs/apps/build/security)); Postgres RLS as a backstop (D1) |
| E | Low-permission merchant staff raise the cap or change billing | M | A6 billing-cap changes need a privileged staff role (check through the online token user). **[I]** Confirm on a dev store that the token exposes this |

### 2.3 Webhooks (orders, refunds, products, collections, uninstall, GDPR)

| STRIDE | Threat | Risk | Control |
|---|---|---|---|
| S | Forged webhook, for example a fake `refunds/create` to reduce billing, or a fake `app/uninstalled` / `shop/redact` to wipe a shop | H | W1 HMAC-SHA256 over the **raw body** with the client secret, a timing-safe compare, and 401 on mismatch ([C] [verify deliveries](https://shopify.dev/docs/apps/build/webhooks/verify-deliveries)) |
| T | **Replay of a captured valid webhook.** The HMAC covers the body only. There is no timestamp in the MAC, and `X-Shopify-Webhook-Id` and `X-Shopify-Shop-Domain` are headers outside the HMAC **[I]**, so a replay with a new ID passes the dedupe | M | W2 treat webhooks as **hints**. Re-fetch the order or refund from the Admin API using the stored token for the shop resolved from the payload, and key all effects on business IDs (`order_id`, `refund_id`), not on the webhook ID |
| T | Shop header swapped on a replay, applying shop A's payload to shop B | M | W3 cross-check the header shop against the payload's shop fields where they exist. The Admin API re-fetch with shop B's token returns not-found for A's order **[I]** |
| D | Slow handlers miss the 5-second timeout; subscriptions are deleted after 8 failures ([C] tech-risk note §3) | M | W4 verify, enqueue, then return 200 within 1 second; or deliver through Pub/Sub or EventBridge |
| I | Payloads with customer PII written to logs | M | W5 never log bodies; log topic, shop, ID and hash only |
| E | `shop/redact` deletes the wrong tenant | H | W6 redaction job deletes `WHERE shop_id = <id from verified payload>`; dry-run row counts are logged; uninstalled state is checked |

### 2.4 Workers: billing reconciler, rollups, membership sync, redaction

| STRIDE | Threat | Risk | Control |
|---|---|---|---|
| T | Double charge from retries or concurrent workers | H | K1 deterministic idempotency key ≤ 64 characters ([C] App Events API, tech-risk note §3); `unique(shop_id, idempotency_key)`; outbox pattern |
| T | Cap overshoot from concurrent workers | H | K2 `SELECT … FOR UPDATE` on `billing_cycles` (or an advisory lock per shop) around compute-and-insert (abuse case 3.5) |
| T | Wrong FX rate or rounding inflates fees | M | K3 store the FX rate, its source and timestamp per entry; use decimal maths; property tests |
| R | Merchant disputes a charge | M | K4 per-entry provenance: order ID, line IDs, amount, FX, fee, Shopify response and `Idempotent-Replay` flag |
| I | Worker logs hold order or customer data | M | L3 structured logs with field allowlists |
| D | Reconciler Admin API calls blocked because egress is not in the allowlist after a hosting change | M | K5 Admin API calls only through allowlisted egress (static IPs or ASN); a deploy-time check that egress IPs are in the allowlist |
| E | A worker role with DB superuser or broad cross-tenant write | M | D2 separate DB roles: `ledger_writer` can only INSERT into the ledger; `redactor` can only DELETE |

### 2.5 Postgres and Redis

| STRIDE | Threat | Risk | Control |
|---|---|---|---|
| I | Cross-tenant read through a missing `WHERE shop_id` | H | D1 RLS on every tenant table with `shop_id = current_setting('app.shop_id')::bigint`, set per transaction (`SET LOCAL`); app role is `NOBYPASSRLS` |
| I | Access tokens readable in a DB dump or backup | H | D4 AES-256-GCM envelope encryption (KMS DEK) for `access_token` **and** `refresh_token`. Use AAD = `shop_id‖session.id` so ciphertexts can't be swapped between rows **[I]**. Encrypted backups (Level 2 requirement, [C] [protected customer data](https://shopify.dev/docs/apps/launch/protected-customer-data)) |
| T | Ledger rows edited after the fact | H | D5 ledger is append-only: revoke UPDATE/DELETE from app roles; corrections are new `reversal` rows; optional per-shop hash chain **[I]** |
| T, E | Redis exposed or unauthenticated; attacker rewrites `config:{shop}` | H | D3 private network, TLS, ACL user per service (the buyer API is read-only on `config:*`), MAC on entries; Redis never public ([C] App Store requirement: no public Redis or MySQL ports, [App Store requirements](https://shopify.dev/docs/apps/build/security/app-store-requirements.md)) |
| D | Hot-key or memory exhaustion at BFCM | M | Capacity plan; `maxmemory-policy` that never evicts security state (`jti` set, offer tickets) silently. **[I]** Keep `jti` and tickets in a separate logical database or instance with `noeviction` |
| I | Prod data in staging | M | D6 environment separation; no prod dumps in dev ([C] Level 2 "Keep test and production data separate") |

### 2.6 Extensions (post-purchase, thank-you, order-status)

| STRIDE | Threat | Risk | Control |
|---|---|---|---|
| T | Malicious copy or config rendered to buyers: phishing text, a fake support phone number, links to lookalike domains (the October 2026 pattern without JS) | H | X1 fixed templates only, **no custom JS, HTML or CSS ever** ([C] "Don't let users write JavaScript, HTML, or CSS that your app stores and then supplies to a storefront", [don't serve user-written code](https://shopify.dev/docs/apps/build/security/storefront/dont-serve-user-written-code)); link and URL fields restricted to the shop's own domains or none; product title, price and image always resolved from Shopify ([C] App Store rule 5.8.x in `docs/app-review-checklist.md`) |
| T | A compromised extension bundle (dependency or CI) shows a fake "re-enter your card" UI or exfiltrates checkout data through `fetch` | H | X2 minimal dependencies in extension bundles; bundle diff review; two-person deploy approval (S3, C4) |
| T | Config in a non-app namespace edited by other apps or staff | M | X3 `$app` namespace only ([C] "Store storefront settings where only your app can write them", [security hub](https://shopify.dev/docs/apps/build/security)) |
| S | Thank-you `/events` or any future backend call made without a session token | M | B1 applies; call `shopify.sessionToken.get()` per request (tokens expire in 5 minutes) ([C] [Session Token API](https://shopify.dev/docs/api/checkout-ui-extensions/2026-10/target-apis/platform-apis/session-token-api)) |
| I | Extension logs or stores buyer data in Storage API or `console` | L | X4 no PII in Storage or console |
| D | No fast kill switch for thank-you widgets, which have zero backend calls by design | M | X5 **[I]** a kill-switch runbook: a bulk metafield rewrite setting `upsell.config.enabled=false` for all shops (about 1,000 `metafieldsSet` calls, a few minutes), plus a server flag for `/pp/offer`. Test it quarterly |

### 2.7 Third-party dependencies and supply chain (npm)

| STRIDE | Threat | Risk | Control |
|---|---|---|---|
| T | Malicious package version (worm or maintainer takeover) in the app, worker or **extension bundle** | H | S1 lockfile with frozen installs (`npm ci`); 7-day adoption delay ([C] "Wait until a new package version is at least seven days old", [keep dependencies current](https://shopify.dev/docs/apps/build/security/infrastructure-and-accounts/keep-dependencies-and-runtimes-current)); review maintainer changes and new install scripts; `--ignore-scripts` where possible |
| T | Typosquatted or AI-hallucinated package names | M | S2 confirm a package exists and is the one you meant before installing ([C] same page) |
| T | Compromised GitHub Action | H | C2 pin Actions to a full commit SHA ([C] same page) |
| I | Packages exfiltrating env secrets at build time | H | C3 build jobs have **no** production secrets; deploy is a separate job with OIDC-scoped credentials |
| E | Known-vulnerable runtime or framework | M | S3 critical fixes "within days"; supported versions only; rebuild base images on a schedule ([C] same page) |

### 2.8 CI/CD and secrets

| STRIDE | Threat | Risk | Control |
|---|---|---|---|
| S, E | Stolen Shopify CLI deploy token used to push a malicious extension version to every merchant | **H** | C4 deploy token held only in a protected environment that needs reviewer approval; short-lived where possible; deploys only from `main` with signed commits |
| I | Secrets in bundles, source maps or logs | H | C5 secret scanning in CI and pre-commit; no source maps published for server code; ([C] "Bundles, theme assets, source maps, and logs are readable by others", [security hub](https://shopify.dev/docs/apps/build/security)) |
| T | Branch-protection bypass, self-approved PRs | M | C6 required reviews, CODEOWNERS on `extensions/`, billing and auth code |
| R | Unknown who deployed what | M | C7 deploy audit log; release tags mapped to extension versions |
| — | No scan before release | M | C1 run `shopify app security check` and the AI Toolkit check on every release and in CI ([C] [security hub](https://shopify.dev/docs/apps/build/security), "Check your app on every release") |

### 2.9 Staff access: our team and internal tools

| STRIDE | Threat | Risk | Control |
|---|---|---|---|
| S | Phished staff account (Partner, GitHub, cloud, DNS, email) | **H** | G1 passkeys or security keys on every account that can change code, config, infrastructure or DNS. Email matters most because it resets the others ([C] [protect the accounts](https://shopify.dev/docs/apps/build/security/infrastructure-and-accounts/protect-the-accounts-that-control-your-app)) |
| E | **Internal support tool writes merchant offer, config or copy** (the Selleasy path) | **H** | G2 support tool is **read-only** by default, on a private network or VPN, with SSO plus MFA and per-action authorisation ([C] "An unlisted URL isn't access control", [secure internal tools](https://shopify.dev/docs/apps/build/security/infrastructure-and-accounts/secure-internal-tools)). No write path to storefront- or checkout-rendered settings. Break-glass writes need a second approver and are logged |
| T | Staff use merchant collaborator access to change store settings | M | G3 avoid standing collaborator access; request it per ticket; remove it after |
| I | Staff browse protected customer data | M | G4 least privilege; access log for protected data ([C] Level 2 "Keep an access log"; we apply it at Level 1 too **[I]**) |
| R | No record of staff actions | M | L2 extends to the internal tool: actor, shop, old and new values |
| — | Stale access after someone leaves | M | G5 offboarding checklist covers Partner org, collaborator access, cloud, repos and API tokens they created ([C] protect-accounts page) |

---

## 3. Abuse cases

### 3.1 Price and discount tampering on `/pp/sign`
- **Attack.** The buyer, or a script in their browser, calls `/pp/sign` with `changes: [{type:"add_variant", variantID: <expensive>, quantity: 10, discount:{valueType:"percentage", value:100}}]`. A signer that trusts the client returns a valid HS256 token, and Shopify applies it.
- **Shopify's sample avoids this.** The client sends only the offer ID, and "the server resolves the discount itself" ([C] [build a post-purchase offer](https://shopify.dev/docs/apps/build/checkout/product-offers/build-a-post-purchase-offer)).

Requirements (B3):
1. **Request schema.** `{offerId, arm?, selections:[{variantId, quantity}]}`, validated with zod, with unknown keys rejected. **Never accept `discount`, `price` or `changes` from the client.**
2. **Server builds `changes`.** It uses the offer from the verified shop's config (a MAC'd cache entry or the DB), checks that each `variantId` is in the offer's allowed set (or is a variant of the allowed product when the buyer chooses the variant), checks `1 ≤ quantity ≤ offer_items.quantity` (and the tier maximum), and computes the discount from `discount_kind` (fixed sale price converted to `fixed_amount` server-side, as in the design).
3. **Arm is recomputed server-side** as `hash(referenceId, offer_id) mod 100`. Any client-sent `arm` is ignored or must match.
4. **Guards.** Free-gift `quantity = 1`. Margin floor. **Refuse to sign a zero-total changeset unless `discount_kind = 'free'`** ([C] recommendation in tech-risk note §1; [I] enforcement point).
5. **Pick-any / bundle.** Selections must be a subset of the offer's items: 2–6 for pick-any, exactly the set for bundle.
6. Stock or market checks are advisory; Shopify's `calculateChangeset` and `applyChangeset` are authoritative for inventory and price **[I]**.

### 3.2 Replay and double charge
Shopify's rules:
- `jti` is "used to make sure each token is unique, and prevent potential replay attacks" and is required on partner-issued tokens.
- `sub` = the reference ID of the initial purchase.
- `iat` is required, and changesets signed before the initial purchase completes are rejected.
- `exp` is optional ([C] [post-purchase JWT spec](https://shopify.dev/docs/api/checkout-extensions/post-purchase/jwt-specification)).
- `changeset_already_applied` appears in the `applyChangeset` error list ([C] [post-purchase extension points API](https://shopify.dev/api/checkout-extensions/extension-points/api)). Its trigger is not documented **[U]**.

Requirements (B4, B9):
1. **`sub` comes from the verified Shopify input token, not from the request body.** Shopify's sample uses `body.referenceId` **[I]**; that weakness lets a token issued in one checkout be signed for another `referenceId`.
2. **At most one signed token per (`referenceId`, `offerId`, funnel step).** Enforce it with `SET NX` on `sign:{shop}:{referenceId}:{offerId}` (TTL 2 h) **and** a DB unique constraint written by the async queue. A second request returns the **same** token (idempotent) rather than a new `jti`.
3. **`iat` in seconds** (Shopify's sample uses `Date.now()` in milliseconds **[I]**). Set `exp = iat + 10 min`.
4. **Extension.** Disable the Accept button after the first tap. Never auto-retry `applyChangeset`. Treat `changeset_already_applied` as success-already-happened, not as an error to retry **[I]**.
5. **Reconciler check.** On `orders/updated` plus the hourly reconcile, confirm the order has exactly the expected app-attributed lines. Alert on duplicates.
6. **Billing idempotency key** derived from `(shop, order, line, accept, v1)`, not from `jti`, so a duplicate line from any cause is charged once and flagged.

### 3.3 Cross-tenant data leakage (shop ID from the token, not from parameters)
- **Attack.** An authenticated merchant of shop A calls `/api/offers?shop=B.myshopify.com`, or `/api/offers/<uuid of B's offer>`. A buyer calls `/pp/offer` with a valid shop-A token and `shop=B`.

Requirements (A1, A5, B1, D1):
1. **Shop identity comes only from:**
   - the session or ID token `dest` hostname, mapped to `shops.domain` and then `shop_id`;
   - the post-purchase input token, whose shop binding must be confirmed in the spike (**[I]**: verify which claim carries the shop; if none, map `referenceId` to the shop through the `config` lookup in the token's audience);
   - the HMAC-verified webhook, followed by an Admin API re-fetch.
2. **No route accepts `shop`, `shop_id` or `domain` from the client** except the OAuth or install entry, which is hostname-validated.
3. **Repository layer requires a `TenantContext`.** Postgres RLS is defence-in-depth, and Redis keys are always built as `…:{shop_id}:…` from the context.
4. **Cross-tenant tests in CI.** For every route, a shop-A token against shop-B IDs must return 404.
5. **Analytics and reconciliation jobs** that legitimately span shops run under a separate role and never return data to a merchant-facing path.

### 3.4 Billing ledger manipulation
Attack vectors:
1. a forged `refunds/create` webhook to zero out fees;
2. a forged `/events` "accepted" event to inflate a competitor-installed shop's bill;
3. an insider editing `usage_ledger`;
4. reversal events sent twice;
5. an FX manipulation bug.

Requirements (B8, K1–K4, D5, W1–W2):
- The fee basis is **only** Admin API order and refund data for lines carrying our attribution.
- Webhooks trigger a re-fetch and never post amounts directly.
- The ledger is append-only.
- Reversals are keyed by `refund_id`.
- Daily drift check against the Shopify App Pricing Historical API ([C] tech-risk note §3).
- Merchant-visible per-order ledger (a "why was I charged" page).
- Alert when a shop's fee deviates by more than X% from its 7-day trend **[I]**.

### 3.5 Cap bypass
- **Attack or failure.** Two workers each read `fees_usd = 98`, `cap = 100`, and each send $2, giving $102. A merchant-facing cap edit races with billing. Reversals reopen headroom. A billing cycle boundary is miscomputed so the cap resets early.

Requirements (K2):
- Run "read total → compute `min(value, cap − billed)` → insert ledger row → update total" in **one transaction** with `SELECT … FOR UPDATE` on `billing_cycles(shop_id, cycle)`. Send to Shopify from the outbox **after** commit.
- Cycle boundaries come from the Active Subscription API, not our own clock ([C] tech-risk note §3).
- Cap changes are audited (L2), and decreases take effect immediately.
- Invariant test: `sum(charges) − sum(reversals) ≤ cap` per cycle, asserted nightly. A breach pages someone.

### 3.6 Forged webhooks
Requirements (W1–W6):
- HMAC on the raw body before any parsing middleware ([C] "Place your webhook verification middleware before any body parsing middleware").
- Return 401 on failure. This is mandatory for the GDPR topics ([C] [privacy law compliance](https://shopify.dev/docs/apps/build/compliance/privacy-law-compliance), via tech-risk note §7).
- During client-secret rotation, accept the old **and** new secret for up to 1 hour ([C] "it can take up to an hour for the HMAC digest to be generated using the new secret").
- Destructive topics (`app/uninstalled`, `shop/redact`) confirm state through the Admin API (an uninstall makes the token invalid) or wait for the scheduled 48 h `redact_due_at` **[I]**.

### 3.7 SSRF
Where could server-side fetches happen?
- (a) Building the Admin or Storefront API URL from a shop domain.
- (b) Merchant-entered image or link URLs, if we ever fetch them for preview or thumbnails.
- (c) Future integrations (GA4, Klaviyo, webhooks-out).

Requirements (N1):
- Shopify API base URLs are built only from `shops.domain`, which was validated at install against `*.myshopify.com`. A `shop` parameter must never be used. Otherwise the access token could be sent to `attacker.com` (a token-theft SSRF variant **[I]**).
- **No server-side fetch of merchant-supplied URLs in v1.** Images come from Shopify product media (CDN).
- If outbound fetch is added later: an allowlist of hosts, HTTPS only, block private, link-local and metadata IP ranges after DNS resolution, and no redirects.
- Egress firewall: workers may reach only Shopify, the App Events API, KMS and the queue **[I]**.

### 3.8 XSS in merchant-entered copy (admin preview and extensions)
- **Attack.** Merchant staff, a compromised merchant account or a malicious collaborator enters `<img src=x onerror=…>` into offer copy.
  - In the **admin preview** it would run in the context of other staff of the same shop.
  - In **our internal support tool** it would run in our staff's browser, which is the most dangerous case: it is a pivot into the Selleasy path.
  - Shopify: "Treat rendered data as untrusted: escape and sanitize all data, whether from metafields or your own servers" ([C] [securing your app, together](https://shopify.dev/changelog/blog/securing-your-app-together.md)); use `textContent`, not `innerHTML` ([C] security hub).

Requirements (A3, X1, G2):
- Copy is plain text with a fixed set of tokens (`{product_title}`, `{discount}`) substituted at render, plus optional **limited markdown** (bold, italic) rendered by our own parser into React nodes. Never HTML.
- Validate on save: length limits per field, strip control characters, reject `<`/`>` outright or store them as literal text.
- In checkout extensions, components render strings as text (Remote DOM, no raw HTML) **[I]**: the platform design gives no HTML sink, but URL props (images, links) are still sinks and must be validated.
- Admin and internal tool: React escaping, an ESLint rule banning `dangerouslySetInnerHTML`, strict CSP with nonces, `script-src 'self'`, no `unsafe-inline` for scripts, and Trusted Types where possible **[I]**.
- Escaping covers **all** contexts: CSV exports (formula injection: prefix `= + - @`) and email notifications.

### 3.9 Dependency compromise (the October 2026 lesson, generalised)
Scenario: a malicious version of a transitive npm dependency is pulled into (a) the extension bundle, so it runs in every merchant checkout, or (b) the server build, so it steals the client secret or tokens.

Requirements (S1–S3, C2–C4, X2):
- Extension bundles have near-zero runtime dependencies (Shopify UI extension packages plus Preact only). CI fails if the bundle's dependency list changes without an `extensions/` CODEOWNER approval.
- Frozen lockfile, 7-day cooldown, SHA-pinned Actions, no secrets in build jobs.
- npm provenance or Sigstore checks where available **[I]**.
- SBOM per release **[I]**.

Shopify-level mitigations we rely on:
- the IP allowlist limits a stolen offline token to our egress ([C] "A stolen token can't make GraphQL or REST Admin API requests from anywhere but the places you allow");
- expiring tokens limit their lifetime.

These do **not** protect the client secret. A compromised server build can forge changesets and session tokens, so the secret goes in a secrets manager fetched at runtime, never in env at build time **[I]**.

### 3.10 Token theft
| Token | Theft vector | Control |
|---|---|---|
| Offline access and refresh token | DB dump, backup, logs, SSRF to a non-Shopify host | D4 encryption with KMS; IP allowlist (in place since 20 Nov 2026); expiring tokens with refresh rotation and a single-flight refresh lock per shop (avoids refresh races that invalidate tokens **[I]**); never logged |
| Client secret | Env dump, CI logs, source maps, laptop | Secrets manager; rotation runbook (§5) |
| Session and ID tokens (5 min) | Query-string logging (`/pp/offer?token=`), APM | B2 Bearer header only; log scrubbing |
| App Events client-credentials token (60 min) | Worker logs | Cache in memory only; never persisted |
| CLI deploy token | CI compromise | C4 |
| Staff sessions | Phishing | G1 passkeys |

### 3.11 Additional design-specific abuse cases found in review
- **Thank-you discount-code leakage** (spike item 10). A static code on a checkout permalink can be shared publicly and used on the main store. Requirement: per-order single-use codes (`usageLimit: 1`, `endsAt` ≤ 24 h), **or** a discount Function that validates a server-signed cart attribute. **[I]** The Function route needs a way to verify without a secret in Wasm; prefer single-use codes and test in the spike.
- **A/B and analytics poisoning through `/events`.** A competitor or bot floods "declined" events to bias a merchant's test. Requirement B7/B8: the stats engine counts `shown` from server-side `/pp/offer` logs and `accepted` from Admin API attribution. Client events are advisory and rate-limited per `referenceId`.
- **Frequency-cap identifier.** "One offer per buyer per N days" needs a buyer key, which is protected customer data. Store `HMAC(shop_secret, customer_id)`, purge on `customers/redact`, and never store email.
- **Schema inconsistency.** The `usage_ledger.idempotency_key` comment says ≤ 255 characters, but the App Events API maximum is **64** ([C] tech-risk note §3). Fix before build, or Shopify will reject the events.
- **`sessions.refresh_token`** is not marked "encrypt at rest" in the schema. Extend D4 to it.

---

## 4. Requirements checklist: prioritised and mapped

Priority:
- **P0** = must be done before App Store submission or launch.
- **P1** = before applying for Built for Shopify, or within 90 days of launch.
- **P2** = later or hardening.

OWASP columns: 2021 / 2025 category. ASVS = ASVS 5.0 chapter.

### A. Admin app and auth
| ID | Requirement | Pri | OWASP 2021 / 2025 | ASVS |
|---|---|---|---|---|
| A1 | Verify the session or ID token on every request: HS256 with the client secret; `exp` in the future, `nbf` in the past, `aud` = client ID, `iss`/`dest` hostnames match; reject with 401 ([C] [ID tokens](https://shopify.dev/docs/apps/build/authentication-authorization/id-tokens)). Use the official `@shopify/shopify-app-react-router` auth helpers | P0 | A07 / A07 | V9 Self-contained Tokens, V7 Session |
| A2 | Install or auth: managed install plus token exchange. If the auth-code grant is used, validate the `state` nonce, callback HMAC and shop hostname regex | P0 | A07 / A07 | V10 OAuth & OIDC |
| A3 | Merchant copy rendered as text everywhere; `dangerouslySetInnerHTML` banned by lint; CSP with nonces | P0 | A03 / A05 | V1 Encoding & Sanitization, V3 Web Frontend |
| A4 | Per-shop `frame-ancestors` CSP | P0 | A05 / A02 | V3 |
| A5 | Every query is scoped by the authenticated `shop_id`; cross-tenant route tests in CI | P0 | A01 / A01 | V8 Authorization |
| A6 | Billing-cap and plan changes limited to privileged staff and audit-logged | P1 | A01 / A01 | V8 |
| A7 | Request only the scopes in use ([C] security hub "Request only the access scopes that you use") | P0 | A05 / A02 | V13 Configuration |

### B. Buyer API
| ID | Requirement | Pri | OWASP | ASVS |
|---|---|---|---|---|
| B1 | Verify the Shopify-issued token on `/pp/*` and `/events`: post-purchase input token (`iss` = "shopify", `sub` = referenceId) and checkout session token (5 min); shop derived from the token only | P0 | A07, A01 / A07, A01 | V9, V8 |
| B2 | Token in the `Authorization` header, not the query string; logs scrub `token=` | P0 | A09 / A09 | V14 Data Protection, V16 Logging |
| B3 | Server-side construction of `changes`; strict schema; allowlisted variants, quantities and discounts; zero-total guard | P0 | A04 / A06 | V2 Validation & Business Logic |
| B4 | One token per (referenceId, offer, step); `jti` UUIDv4; `sub` from the verified token; `iat` in seconds; `exp` +10 min; offer ticket required (only served offers can be signed) | P0 | A08 / A08, A10 | V2, V9 |
| B5 | Response field allowlist (no cost, margin or other-shop data) | P0 | A01 / A01 | V4 API |
| B6 | Rate limits on `/pp/sign` and `/pp/offer` per referenceId, shop and IP; fail closed | P0 | A04 / A06 | V2, V4 |
| B7 | `/events` batch cap and per-shop quota; drop when over | P1 | A04 / A06 | V4 |
| B8 | Client events never drive billing; A/B counts are server-observed | P0 | A04 / A06 | V2 |
| B9 | CORS `Access-Control-Allow-Origin: *` **only** on `/pp/*` and `/events`; never `Allow-Credentials`; no cookies on these routes; admin routes keep strict CORS | P0 | A05 / A02 | V3, V4 |
| B10 | Exceptions fail closed (`render:false`), with no stack traces to clients | P0 | A05 / A10 | V16 |

### C. CI/CD and secrets
| ID | Requirement | Pri | OWASP | ASVS |
|---|---|---|---|---|
| C1 | `shopify app security check` plus the AI Toolkit check on every release; SAST; secret scanning | P0 | A06 / A03 | V15 Secure Coding & Architecture |
| C2 | Actions pinned to SHA; least-privilege `GITHUB_TOKEN`; OIDC to cloud (no long-lived keys) | P0 | A08 / A03 | V15 |
| C3 | Build jobs hold no prod secrets; deploy job is separate and gated | P0 | A08 / A03 | V13 |
| C4 | Shopify CLI deploy credential only in a protected environment with required reviewer; extension deploys need 2-person approval | P0 | A08 / A03, A08 | V13 |
| C5 | Client secret in a secrets manager, fetched at runtime; rotation runbook tested | P0 | A02 / A04 | V11 Cryptography, V13 |
| C6 | Branch protection, CODEOWNERS on `extensions/`, billing and auth | P0 | A08 / A08 | V15 |
| C7 | Deploy audit trail mapping release to extension version | P1 | A09 / A09 | V16 |

### D. Data tier
| ID | Requirement | Pri | OWASP | ASVS |
|---|---|---|---|---|
| D1 | Postgres RLS on all tenant tables; `SET LOCAL app.shop_id` per transaction; app role `NOBYPASSRLS` | P0 | A01 / A01 | V8 |
| D2 | Separate DB roles (app, ledger_writer, redactor, migrator, analytics read-only); no superuser at runtime | P0 | A01 / A01 | V8, V13 |
| D3 | Redis private and TLS with ACLs; buyer API read-only; MAC on `config:{shop}` entries checked on read; separate `noeviction` store for `jti` and tickets | P0 | A08, A05 / A08, A02 | V13, V11 |
| D4 | Access and refresh tokens AES-256-GCM encrypted with KMS, AAD bound to row; key rotation supported | P0 | A02 / A04 | V11, V14 |
| D5 | Ledger append-only (revoke UPDATE/DELETE); corrections as reversal rows | P0 | A08 / A08 | V2 |
| D6 | Encrypted backups; prod and test separation; no prod dumps in dev | P0 (Level 1 baseline; Level 2 mandates it) | A02 / A04 | V14 |
| D7 | Parameterised queries only (ORM or `$1`); JSONB filters built from allowlisted keys | P0 | A03 / A05 | V1 |
| D8 | Retention: raw `offer_events` 90 days (already planned); Redis customer-derived keys TTL ≤ 30 days; purge on redact | P0 | A04 / A06 | V14 |

### W. Webhooks
| ID | Requirement | Pri | OWASP | ASVS |
|---|---|---|---|---|
| W1 | HMAC on raw body, timing-safe compare, 401 on failure; dual-secret window during rotation | P0 | A08 / A08 | V4, V11 |
| W2 | Webhooks are hints: re-fetch through the Admin API; effects keyed on business IDs | P0 | A08 / A08, A10 | V2 |
| W3 | Cross-check the header shop against the payload | P1 | A01 / A01 | V8 |
| W4 | Acknowledge within 1 second via queue, or use Pub/Sub or EventBridge | P0 | — / A10 | V16 |
| W5 | Never log bodies | P0 | A09 / A09 | V16 |
| W6 | Redaction is scoped, logged and idempotent; GDPR topics completed within 30 days | P0 | A01 / A01 | V14 |

### K. Workers and billing
| ID | Requirement | Pri | OWASP | ASVS |
|---|---|---|---|---|
| K1 | Deterministic idempotency key ≤ 64 characters; outbox; handle 409 and `Idempotent-Replay` | P0 | A04 / A06, A10 | V2 |
| K2 | Cap enforced under a row lock in one transaction; nightly invariant check | P0 | A04 / A06 | V2 |
| K3 | FX rate, source and timestamp stored; decimal maths | P0 | A04 / A06 | V2 |
| K4 | Per-entry provenance; merchant-visible ledger | P1 | A09 / A09 | V16 |
| K5 | Admin API only from allowlisted egress; deploy check that egress is in the allowlist ([C] required since 20 Nov 2026) | P0 | A05 / A02 | V13 |
| K6 | Flush the outbox within 24 h of uninstall (`PERIOD_CLOSED`), alert if events remain | P0 | — / A10 | V16 |

### X. Extensions
| ID | Requirement | Pri | OWASP | ASVS |
|---|---|---|---|---|
| X1 | Fixed templates; **no custom JS, HTML or CSS fields, ever**; URL fields limited to the shop's domains; product data from Shopify | P0 | A03, A04 / A05, A06 | V1, V3 |
| X2 | Minimal extension dependencies; bundle diff review; 64 KB budget doubles as an attack-surface budget | P0 | A06 / A03 | V15 |
| X3 | Config only in `$app` namespaces | P0 | A01 / A01 | V8 |
| X4 | No PII in extension storage or console | P0 | A02 / A04 | V14 |
| X5 | Kill switch: server flag for `/pp/offer` plus a bulk metafield disable for thank-you; tested quarterly | P1 | A04 / A10 | V16 |
| X6 | If any storefront code is ever added: declare `[network_access]` `allowed_sources` before deploy ([C] required from 1 Dec 2026) | P0 if applicable | A05 / A02 | V13 |

### S. Supply chain
| ID | Requirement | Pri | OWASP | ASVS |
|---|---|---|---|---|
| S1 | Lockfile and `npm ci`; 7-day cooldown in Renovate or Dependabot; review install scripts and maintainer changes | P0 | A06 / A03 | V15 |
| S2 | Verify that a new package is real before adding it | P0 | A06 / A03 | V15 |
| S3 | Critical runtime patches within days; supported versions; scheduled image rebuilds; supported Admin API version | P0 | A06 / A03 | V15 |
| S4 | SBOM per release; provenance checks | P2 | A08 / A03 | V15 |

### G. Staff and internal tools
| ID | Requirement | Pri | OWASP | ASVS |
|---|---|---|---|---|
| G1 | Passkeys or security keys on Partner, GitHub, cloud, DNS, CDN, registry, error tracker and **email**; at least 2 passkeys each; recovery codes offline | P0 | A07 / A07 | V6 Authentication |
| G2 | Internal tool on VPN or private network, SSO plus MFA, read-only, no writes to buyer-rendered config; break-glass with a second approver; every action logged; included in release scans | P0 | A01 / A01 | V8, V16 |
| G3 | No standing collaborator access to merchant stores | P1 | A01 / A01 | V8 |
| G4 | Least-privilege access to protected data; access log | P0 | A01, A09 / A01, A09 | V8, V16 |
| G5 | Offboarding checklist; quarterly access review | P0 | A07 / A07 | V6 |
| G6 | Emergency developer contact current in the Dev Dashboard ([C]) | P0 | — | — |

### N. Network and edge
| ID | Requirement | Pri | OWASP | ASVS |
|---|---|---|---|---|
| N1 | No server fetch of merchant URLs; Shopify URLs only from the stored domain; egress firewall | P0 | A10 / A01 (SSRF folded into A01 in 2025) | V4, V13 |
| N2 | TLS everywhere, no self-signed certificates; only 443 exposed; Redis and Postgres never public ([C] [App Store requirements](https://shopify.dev/docs/apps/build/security/app-store-requirements.md)) | P0 | A02, A05 / A04, A02 | V12 Secure Communication |
| N3 | Public-facing tokens: 128-bit entropy, ≤ 7-day expiry, `Referrer-Policy: no-referrer`, `noindex` ([C] same page) | P0 | A02 / A04 | V11 |
| N4 | WAF or bot rules on `/pp/*` at the edge | P1 | A04 / A06 | V4 |

### L. Logging (details in §5)
| ID | Requirement | Pri | OWASP | ASVS |
|---|---|---|---|---|
| L1 | Security event log (list in §5.2) | P0 | A09 / A09 | V16 |
| L2 | Config, billing and staff change audit log (actor, old and new values) | P0 | A09 / A09 | V16 |
| L3 | Field-allowlisted structured logs; no tokens or PII | P0 | A09 / A09 | V16 |
| L4 | Export Dev Dashboard API logs (30-day window) daily; alert on unknown client IPs | P1 | A09 / A09 | V16 |

---

## 5. Incident response and logging minimums for protected customer data

### 5.1 What Shopify requires
- **Level 1** (our target) ([C] [protected customer data](https://shopify.dev/docs/apps/launch/protected-customer-data)):
  - process only the minimum data;
  - tell merchants what we process and why;
  - limit processing to the stated purposes;
  - respect consent and opt-outs;
  - have privacy or data protection agreements;
  - apply retention periods;
  - **encrypt at rest and in transit**.
- **Level 2 adds** (only if we ever request name, email, phone or address):
  - encrypted backups;
  - test and production separation;
  - a data loss prevention strategy;
  - limited staff access;
  - strong passwords;
  - **an access log to protected customer data**;
  - **a security incident response policy**;
  - data protection reviews.
- **[I] Recommendation:** adopt the Level 2 operational controls now (access log, IR policy, backup encryption, environment separation), even at Level 1. They are cheap at this size, a review can select any app, and the "provable reliability" positioning needs them.

### 5.2 Logging minimums

**Must log** (structured JSON, UTC, `shop_id`, `request_id`, actor):
1. **Auth:** session or ID token verification failures (reason code); OAuth or install events; token refreshes and failures; app-installed and uninstalled.
2. **Buyer API:**
   - every `/pp/sign`: `referenceId`, `offerId`, arm, `jti`, a SHA-256 hash of the signed `changes`, the computed total and discount;
   - rejected sign requests (schema failure, not-served offer, duplicate);
   - rate-limit hits.
3. **Webhooks:** HMAC failures (source IP, topic header); processed webhook ID, topic and business ID; GDPR request receipt and completion timestamps.
4. **Billing:** every ledger insert, outbox send, Shopify response status, `Idempotent-Replay`, cap skips and invariant-check results.
5. **Config:** every offer, copy or cap change (actor user ID, old and new diff), compile and `metafieldsSet` result, and `config_version`.
6. **Staff plane:** internal tool logins, every view of shop or customer-linked data (the protected data access log), break-glass use, DB console sessions.
7. **Infra:** deploys (who, commit, extension version), secret reads from the secrets manager, IAM changes.

**Never log:**
- access, refresh or session tokens;
- the client secret;
- the full input token query string;
- webhook bodies;
- customer email, name, phone or address;
- raw `inputData` payloads.

Customer IDs are logged only as keyed hashes.

**Retention [I]:**
- security and audit logs: 1 year, with 90 days hot;
- application debug logs: 30 days;
- Dev Dashboard API logs only cover 30 days ([C] [respond to an incident](https://shopify.dev/docs/apps/build/security/monitoring-and-response/respond-to-a-security-incident)), so export them daily.
- Logs are write-once (object lock) and readable by a separate role.

**Alerts:**
- HMAC failure spikes;
- token verification failure spikes;
- Admin API calls from IPs outside our egress (Dev Dashboard log review, [C] "filter by client IP");
- config changes across more than N shops within M minutes (the Selleasy signature) **[I]**;
- billing invariant breach;
- `/pp/sign` zero-total attempts;
- new staff break-glass use.

### 5.3 Incident response policy (minimum content)

**Severity scale [I]:**
- **SEV1:** buyer-facing malicious content, client secret or token compromise, or a cross-tenant data leak.
- **SEV2:** billing error affecting more than one shop, or a single-shop data exposure.
- **SEV3:** vulnerability with no evidence of exploitation.

**Roles:** incident lead, communications lead and scribe. At a 1–2 person team one person may hold several roles, but write down who.

**Runbook** (steps from [C] [respond to a security incident](https://shopify.dev/docs/apps/build/security/monitoring-and-response/respond-to-a-security-incident), plus app-specific actions **[I]**):
1. **Contain** "on the first credible sign of a compromise":
   - flip the `/pp/offer` kill switch (render false for all shops);
   - disable `/pp/sign`;
   - run the bulk metafield disable for thank-you widgets;
   - freeze config compiles;
   - revoke internal tool access;
   - pause extension deploys.
2. **Rotate:**
   - client secret (the HMAC dual-secret window lasts up to 1 h);
   - force token refresh;
   - App Events credentials, CLI deploy token, DB, Redis and KMS credentials;
   - staff sessions.
3. **Notify Shopify early.** Contacts: `security@shopify.com` ([C] IR page) and `partner-security-reports@shopify.com` ([C] [securing your app, together](https://shopify.dev/changelog/blog/securing-your-app-together.md)). Shopify: "don't wait for certainty before you tell us."
4. **Notify merchants.** Shopify holds the developer "accountable to fix the problem and notify affected merchants" ([C]).
   - We are the merchant's processor, so notify affected merchants without undue delay, and target under 24 h for SEV1.
   - The merchant (controller) has its own regulator deadline, e.g. 72 h under UK/EU GDPR Art. 33 **[I]**: legal advice needed.
   - Use a prepared template covering what happened, data and time window, actions taken and what the merchant should do.
5. **Preserve evidence** "before they roll off": export Dev Dashboard logs, app logs, DB snapshots and a deploy history snapshot.
6. **Fix the root cause**, then **audit stored data**, since "fixing the path doesn't remove what came through it". Diff every shop's `upsell.config` and `upsell.copy` against the last known-good compile.
7. **Post-incident:** a write-up naming the control that would have caught it; a tabletop exercise **annually and after every incident** ([C]).

**Readiness checklist (P0 before launch):**
- emergency contact set;
- kill switches built and tested;
- secret rotation rehearsed on staging;
- merchant notification template drafted;
- log export running;
- on-call contact defined for BFCM.

---

## 6. Gaps and items for the spike
1. Which claim in the **post-purchase `inputData.token`** carries the shop (the JWT spec page lists `iss`, `sub`, `iat` only). We need it to bind the shop on `/pp/offer` and `/pp/sign` without trusting parameters. **[U]**
2. What triggers `changeset_already_applied`, and does Shopify itself reject a reused `jti`? Test by replaying a token on a dev store. **[U]**
3. Whether the **IP allowlist** also applies to App Events API calls (the docs say GraphQL and REST Admin API). **[U]**
4. Whether online-token user claims expose staff permissions well enough to gate the billing-cap edit (A6). **[U]**
5. A safe mechanism for thank-you discounts (single-use codes compared with a Function plus a signed attribute). **[U]**
6. The source for "400+ apps delisted" is LinkedIn and blogs only. Shopify has not published a number. **[U]**
7. The OWASP Top 10 2025 category names were taken from secondary summaries ([Outpost24](https://outpost24.com/blog/owasp-top-10-2025-what-changed), [Qualys](https://blog.qualys.com/qualys-insights/2026/06/15/what-changed-in-owasp-top-10-2025-and-recommendations-for-each-category)). Confirm against [owasp.org/Top10/2025](https://owasp.org/Top10/2025/0x00_2025-Introduction/) before external use.

## Sources
- iTnews, Selleasy and HulkApps incident: https://www.itnews.com.au/news/shopify-tells-australian-store-to-stay-shut-after-hijacked-extensions-divert-shoppers-629693
- Digismoothie, checkout hack write-up: https://www.digismoothie.com/blog/shopify-checkout-hack
- Shopify, Securing your app, together: https://shopify.dev/changelog/blog/securing-your-app-together.md
- Shopify, IP allowlists required: https://shopify.dev/changelog/posts/ip-allowlists-are-now-required-for-public-apps and https://shopify.dev/docs/apps/build/dev-dashboard/ip-allowlist
- Shopify, network access declarations: https://shopify.dev/changelog/posts/network-access-declarations-are-now-required-for-apps-that-run-on-the-online-store
- Shopify, About app security (hub and deadlines): https://shopify.dev/docs/apps/build/security
- Shopify, App Store security requirements: https://shopify.dev/docs/apps/build/security/app-store-requirements.md
- Shopify, Protect the accounts that control your app: https://shopify.dev/docs/apps/build/security/infrastructure-and-accounts/protect-the-accounts-that-control-your-app
- Shopify, Secure internal tools: https://shopify.dev/docs/apps/build/security/infrastructure-and-accounts/secure-internal-tools
- Shopify, Keep dependencies current: https://shopify.dev/docs/apps/build/security/infrastructure-and-accounts/keep-dependencies-and-runtimes-current
- Shopify, Don't serve user-written code: https://shopify.dev/docs/apps/build/security/storefront/dont-serve-user-written-code
- Shopify, Respond to a security incident: https://shopify.dev/docs/apps/build/security/monitoring-and-response/respond-to-a-security-incident
- Shopify, Post-purchase JWT specification: https://shopify.dev/docs/api/checkout-extensions/post-purchase/jwt-specification
- Shopify, Build a post-purchase offer: https://shopify.dev/docs/apps/build/checkout/product-offers/build-a-post-purchase-offer
- Shopify, Post-purchase extension points API (error codes): https://shopify.dev/api/checkout-extensions/extension-points/api
- Shopify, Checkout extension capabilities (network access, CORS): https://shopify.dev/docs/apps/build/checkout/capabilities
- Shopify, Session Token API (checkout UI): https://shopify.dev/docs/api/checkout-ui-extensions/2026-10/target-apis/platform-apis/session-token-api
- Shopify, ID tokens: https://shopify.dev/docs/apps/build/authentication-authorization/id-tokens
- Shopify, Verify webhook deliveries: https://shopify.dev/docs/apps/build/webhooks/verify-deliveries
- Shopify, Protected customer data: https://shopify.dev/docs/apps/launch/protected-customer-data
- OWASP Top 10 2025: https://owasp.org/Top10/2025/0x00_2025-Introduction/
