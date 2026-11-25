# Review of Cart v1 architecture, hosting and cost notes

Reviewed 2026-11-25. Files reviewed: `architecture_v1.md` (ARCH), `hosting_options.md` (HOST), `cost_breakdown.md` (COST). Context files: `docs/cart-v1-designs.html` (DESIGN) and `research_notes/Cart integration/cart_theme_integration.md` (CTI). I re-read every primary source cited below today. Where I worked something out myself rather than reading it, I say so.

**Bottom line:** the architecture is sound, and Railway + Neon remains a reasonable choice. There are four material problems:
1. **Network access declarations are mandatory from 1 Dec 2026**, six days from now. ARCH treats them as optional and CTI says they don't apply to us. Both are wrong.
2. **Neon will never scale to zero**, because pg-boss polls the database every few seconds. The 10-merchant and pre-launch database costs are therefore understated, and Neon Free runs out of compute partway through each month.
3. **Neon's default role bypasses RLS**, the same footgun HOST says Neon avoids.
4. **The billing cap logic mixes up units.** As written, it can cut off at $79 of *sales* instead of $79 of *fees*, and refunds after the cap is hit can under-charge.

---

## 1. Confirmed

| Claim (file) | Verdict | Source |
|---|---|---|
| IP allowlist: bulk ops blocked 12 Nov 2026; public apps without an allowlist delisted and blocked from new installs **20 Nov 2026**; existing installs keep working; merchant admin warning 15 Jan 2027 (ARCH §5.2, HOST §1) | Confirmed | https://shopify.dev/docs/apps/build/dev-dashboard/ip-allowlist |
| **ASN allowlisting is accepted**: up to 10 ASNs, optionally narrowed by up to 10 countries; up to 250 IPs/CIDRs (IPv4 /16 or narrower, IPv6 /32 or narrower). Shopify: "Allowlist only IP addresses when you can" | Confirmed. So a static IP is strongly preferred, not mandatory | same |
| The allowlist covers **only the GraphQL and REST Admin APIs**. Requests from embedded app pages, admin/POS UI extensions and dev-store previews are never rejected. Flow HTTP actions are rejected | Confirmed. App Events and the Partner API are not mentioned | same |
| App Pricing is "the default when you submit a new public app"; Manual Pricing (Billing API) is "still supported" but "the legacy method" | Confirmed | https://shopify.dev/docs/apps/launch/billing |
| App Pricing: "Usage caps aren't currently supported"; prices are set in USD and local-currency merchants are charged a converted amount; `APP_SUBSCRIPTIONS_UPDATE` stopped on 28 Apr 2026; subscription state comes from Partner API `activeSubscription(appId, shopId)`; once you opt in you can't create new recurring Billing API charges | Confirmed | https://shopify.dev/docs/apps/launch/billing/shopify-app-pricing |
| App Events: negative `value` reverses usage; `202` means received, not billed; timestamp must be inside the current cycle and at most 5 min in the future; idempotency keys ≤64 chars and enforced permanently; fractional values sent as quoted strings, max 6 decimal places; client-credentials token valid 60 min; the docs say both that the `write_global_api_app_events` scope is needed and that it's granted automatically | Confirmed | https://shopify.dev/docs/apps/launch/billing/shopify-app-pricing/subscription-billing/build-billing-event |
| **ARCH marks these UNVERIFIED, but they are confirmed:** events outside the current cycle get **`PERIOD_CLOSED`** (so cross-cycle refunds can't be reversed), and there's a **24 h window after uninstall** to submit usage | Confirmed. Move them out of the unverified list | same |
| **App Events host** (ARCH §5.8 and S5 say UNVERIFIED): token from `POST https://api.shopify.com/auth/access_token`; events go to `POST https://api.shopify.com/app/unstable/events` | Confirmed. Note the version segment is **`unstable`** (see Unverifiable) | same |
| Graduated, volume and fixed usage tiers; at most 6 tiers per meter and 5 meters per plan | Confirmed | https://shopify.dev/docs/apps/launch/billing/shopify-app-pricing/subscription-billing/setup-usage-charges |
| Webhook timeout **5 s**; retried **up to 8 times over 4 hours**; then "the subscription is removed" | Confirmed. The page doesn't say whether removal applies to TOML (app-specific) subscriptions. It only says those don't need re-subscribing after downtime | https://shopify.dev/docs/apps/build/webhooks/troubleshoot |
| Webhook filters can match line-item properties: `line_items.properties.name:_your_custom_property` is the documented example, and an array matches if any element matches; every field the filter references must be in `include_fields`; an invalid field creates the subscription but suppresses all deliveries; needs API 2024-07 or later | Confirmed. Spike S2 is still worth running on `orders/create` and `orders/paid` specifically | https://shopify.dev/docs/apps/build/webhooks/delivery-filtering |
| App-data metafields live on `AppInstallation`, can be accessed only by the owning app via GraphQL "and the `app` object in Liquid", and are hidden from the admin. The Liquid `app` object exposes `metafields` "owned by the app" | Confirmed for the mechanism. Whether `list.product_reference` resolves (S1) is still unverified | https://shopify.dev/docs/apps/build/metafields, https://shopify.dev/docs/api/liquid/objects/app |
| TAE limits: JS ≤10 KB compressed is **suggested**; Liquid ≤100 KB across all files is **enforced** | Confirmed. ARCH's own CSS target of ≤3 KB is fine; Shopify's suggested CSS limit is 100 KB | https://shopify.dev/docs/apps/build/online-store/theme-app-extensions/configuration |
| **Liquid can't sort an arbitrary collection by best-selling.** `sort_by` comes only from the URL (nil otherwise); `default_sort_by` is whatever the merchant set in admin, and `best-selling` is one of its allowed values | Confirmed. One nuance: if the merchant's chosen collection already defaults to best-selling in admin, `collection.products` comes back best-sellers first with no job needed. The daily `BEST_SELLING` job is still the right general approach | https://shopify.dev/docs/api/liquid/objects/collection |
| Expiring offline tokens are mandatory for **public apps created on or after 1 Apr 2026**; access token 3,600 s; refresh token 90 days; delisting 1 Jan 2027, admin warning 15 Jan 2027, 403 from 1 Apr 2027 for non-expiring tokens | Confirmed (ARCH is right) | https://shopify.dev/docs/apps/build/authentication-authorization/authenticate-standalone-apps?lang=node, https://shopify.dev/changelog/app-security-updates-october-2026 |
| Revenue share: 0% on the first **$1M lifetime** (revenue from 1 Jan 2025 onward), 15% above; 15% on everything at ≥$20M prior-year App Store earnings or ≥$100M company revenue; 2.9% processing fee; $19 one-off registration | Confirmed | https://shopify.dev/docs/apps/launch/distribution/revenue-share |
| **UK Regulatory Operating Fee 2%** on public app and theme sales to merchants with a UK business address (IT 3%, ES 3%, TR 5%), since 5 Jan 2022, based on the merchant's location | Confirmed | https://help.shopify.com/en/partners/getting-started/sales-taxes |
| Railway static outbound IPs: **Pro only**; 3 IPv4s per service, load-balanced; IPv4 only; "no guarantee that the IPv4 addresses… are dedicated"; changing region changes the IPs | Confirmed. Price: see Unverifiable | https://docs.railway.com/reference/static-outbound-ips |
| Railway Pro $20/workspace including $20 usage, 30-day logs; Hobby $5; ~$20/vCPU-mo, ~$10/GB-mo, volumes $0.15/GB-mo, egress $0.05/GB. Regions are US West, US East, EU West (Amsterdam) and Singapore. **No London** | Confirmed | https://railway.com/pricing, https://docs.railway.com/reference/deployment-regions |
| Neon: Free has 100 CU-h and 1 GB per project, 6 h history, scale-to-zero always on. **Launch** has no minimum, $0.106/CU-h, $0.35/GB-mo, up to 7 days restore at $0.20/GB-mo, scale-to-zero can be disabled. **Scale** is $0.222/CU-h, 30 days restore, uptime SLA. London (`aws-eu-west-2`) and Frankfurt are available | Confirmed | https://neon.com/pricing, https://neon.com/docs/introduction/regions |
| Companies House digital incorporation £100 and confirmation statement £50 from 1 Feb 2026 | Confirmed | https://www.gov.uk/government/news/companies-house-fees-are-changing-from-1-february-2026 |
| Load arithmetic in ARCH §4: webhooks/day per merchant (5 filtered, 53 unfiltered), inbound requests/day, peak rps, row counts and storage (~2 GB at 1,000 merchants after 24 months) | Re-derived: internally correct | ARCH §4 |
| COST arithmetic: one-off totals, comfortable subtotals, the effective fee take of 3.7–3.9%, and 4,200 merchant-years to reach $1M | Re-derived: correct, except one subtotal (see Inconsistencies) | COST |

---

## 2. Wrong (with correction and source)

1. **Network access declarations are mandatory, and soon.** ARCH §6 marks them "[UNVERIFIED] whether it's mandated… no deadline". CTI §"network_access" says the capability "does not apply to theme app extensions".
   - **Correction:** from **1 Dec 2026**, public apps that use a **theme app extension** (or script tags, an app proxy, `write_themes`, or a pixel with `write_open_pixels`) get their **deploys and App Store submissions rejected** if the app doesn't declare its network access. From 1 Jan 2027, apps that haven't declared are delisted and blocked from new installs.
   - **What to do:** declare `[network_access]` in `shopify.app.toml` before the first `shopify app deploy` after 1 Dec. HOST §1 got this right.
   - Source: https://shopify.dev/docs/apps/build/security/following-security-best-practices

2. **HOST:** "new apps must use expiring offline tokens from 1 Dec 2026."
   - **Correction:** 1 Dec 2026 applies to new custom and merchant-created apps. For **public apps the rule has applied since 1 Apr 2026**, and every existing public app must migrate by 1 Jan 2027.
   - Source: the authenticate-standalone-apps page and the security best-practices page.

3. **HOST:** "One third-party summary claims Admin API calls will 403 from 1 Apr 2027."
   - **Correction:** the 1 Apr 2027 403 applies to **non-expiring offline tokens**, not to missing IP allowlists. The allowlist timeline has no 403 date. Without an allowlist the consequences are delisting and blocked new installs (20 Nov 2026) and a merchant warning (15 Jan 2027).
   - Source: the security best-practices page.

4. **HOST §4 and §7.4:** Neon has "no superuser-by-default RLS footgun".
   - **Correction:** Neon's default role (`neondb_owner`) is a member of `neon_superuser`, which has **`BYPASSRLS`** in projects created after 15 Aug 2023. Every role created through the Neon **Console or API** gets the same privileges.
   - The runtime role `app_rw … nobypassrls` must therefore be created **with SQL**, not in the Console. The app must never connect as `neondb_owner`. Railway Postgres has the same issue: the template's role is a Postgres superuser.
   - Source: https://neon.com/docs/manage/roles

5. **HOST §5A:** at 10 merchants, Neon Launch costs "~$8–12 (scales to zero between webhooks)". Pre-launch uses Neon Free at $0.
   - **Correction (my reasoning):** ARCH puts the job queue in Postgres (pg-boss). pg-boss workers poll the database every few seconds by default, and it also runs its own maintenance and cron checks. The compute therefore **never goes idle for the 5 minutes** that scale-to-zero needs.
   - The minimum compute (0.25 CU, which is my assumption) running all month costs 0.25 × 730 h × $0.106 ≈ **$19.35/mo** in every tier.
   - On **Neon Free**, the same always-on 0.25 CU uses about 180 CU-h a month, against a **100 CU-h** allowance. The free allowance runs out after about 16 days and the database is suspended until the next month. A staging database on Neon would burn compute the same way.
   - Source for the rates and allowances: https://neon.com/pricing

6. **HOST §1 "Implication"** and **ARCH §5.2:** "a leaked token is useless outside our own egress".
   - **Correction:** Railway says there's "no guarantee that the IPv4 addresses… are dedicated". A leaked token could still be used from another Railway tenant that egresses through the same IPs. Railway's allowlist is narrower than an ASN, but it isn't exclusive to us.
   - If a merchant asks for dedicated egress, that means Fly ($3.60/IP) or Cloud NAT.
   - Source: https://docs.railway.com/reference/static-outbound-ips

7. **HOST §3 workload:** webhooks at 1,000 merchants are put at "300–600k/mo", and the migration trigger ">1.5M webhooks/mo (~2–3k merchants)".
   - **Correction:** using ARCH's own model, it's **~150k/mo** if the filter works and **~1.6M/mo** if spike S2 fails. So the 1.5M trigger would be hit at about **950 merchants** if the filter fails, not 2–3k. This doesn't change the cost much, but the trigger as written is wrong.

8. **HOST §3:** DB size "~5–20 GB at 1,000" and webhook payloads "~10–30 KB each".
   - **Correction:** ARCH stores no payloads and trims deliveries with `include_fields`. Its own estimate is **~2 GB after 24 months** at 1,000 merchants. Neon storage at 1,000 is about $1, not $3.50–7.

---

## 3. Unverifiable (today, from primary sources)

- **Can a new public app choose Manual Pricing (Billing API `appSubscriptionCreate` with `appUsageRecordCreate` and `cappedAmount`)?** The docs say App Pricing is "the default when you submit a new public app" and that the Billing API is "still supported", for example for one-time charges. They neither forbid nor allow it for new apps with usage pricing, and the billing page doesn't mention `cappedAmount` at all.
  - This matters: `cappedAmount` gives a **merchant-approved hard cap and local-currency (GBP) pricing**, which directly removes two costs ARCH accepts (no caps, USD only).
  - **Check in the Partner/Dev Dashboard pricing settings before building billing.**
- **Can a graduated App Pricing meter start with a $0 tier?** The docs' examples all use non-zero prices, so the "first $150 free" meter design is unconfirmed. Add it to spike S4.
- **The App Events endpoint path is `/app/unstable/events`.** ARCH cites a `2026-10` reference. Building billing on an "unstable" path is a stability risk; watch the changelog for a versioned path.
- **Railway static IP price.** Railway's docs and pricing page don't mention a fee. Only forum and support-bot replies say it's included in Pro. Treat it as "probably $0" and confirm in the dashboard.
- **Railway Postgres default username** (`postgres` vs `railway`, depending on the template). Whatever the name, the template's role is a superuser and bypasses RLS. The conclusion holds.
- **Whether App Events and Partner API calls are subject to the IP allowlist.** The allowlist docs name only the Admin APIs. Using the same egress makes it moot (S5).
- **Whether "blocked from new installs" also hits an unlisted or draft app being installed on dev stores** during development. To be safe, set up the allowlist (and therefore Railway Pro) before the first install outside a dev store and before submission.
- **App metafield freshness on the storefront (S8).** It isn't documented. Several community threads report app-installation metafields in TAE Liquid staying **cached for hours**, or rendering blank intermittently. Examples: https://community.shopify.dev/t/app-metafields-in-theme-app-extension-are-cached-in-liquid-for-several-hours-before-refreshing/23217, https://community.shopify.dev/t/help-cant-access-app-installation-metafields-in-liquid-block-theme-app-extension/24629. If this is true, layer 1 of the kill switch, the "Go live" step and plan gating may all lag by hours. Raise S8 to the same priority as S1.
- **`collection.products` capped at 50 without `paginate`**: widely reported, but the current collection page only mentions 50 per page under `paginate`. It doesn't affect the design, which only reads ≤25 refs.
- **Not re-checked (low impact, or options not recommended):** Cloud Run, Fly, Render, Vercel, Cloudflare and Supabase prices; Intercom, 1Password, Xero, Crisp, Sentry and Better Stack prices; UKIPO, USPTO and EUIPO fees; ICO £52/£47; the BFS 10-point Lighthouse rule; protected customer data Level 1 for order webhooks.

---

## 4. Inconsistencies across files

| # | Issue | Files | Resolution |
|---|---|---|---|
| 1 | **Region:** ARCH defaults to US East. HOST recommends EU West (Amsterdam) with Neon Frankfurt or London | ARCH §5.4 vs HOST §7 | Use EU West (AMS) for the app and **Neon London or Frankfurt** for the database, about 8–10 ms apart. Run S11 to check admin latency for UK merchants. Update ARCH. |
| 2 | **Instance count at 100 merchants:** ARCH wants 2 instances "for zero-downtime deploys". HOST prices one | ARCH §4 vs HOST §5A | Railway already runs health-checked overlapping deploys, and Shopify retries webhooks for 4 h. One instance is enough at 100. |
| 3 | **Separate worker at 1,000** (ARCH) isn't priced in HOST. On Railway, **static IPs are per service**, so the worker also needs them: 6 IPs to allowlist, not 3 | ARCH §4/§5.2 vs HOST §5A/§7 | Keep web and worker as one service (two processes, or a `ROLE` env var on two replicas of the same service) or enable IPs on both. The cost is about +$3–5/mo. |
| 4 | **Postgres size at 1,000:** ARCH says 1–2 vCPU / 2–4 GB. HOST prices 0.5 CU, which is about 0.5 vCPU / 2 GB (by my CU assumption) | ARCH §4 vs HOST §5A | At about 2 rps peak, 0.25–0.5 CU with autoscaling up to 1–2 CU is enough. ARCH's spec would cost $77–155/mo for compute. |
| 5 | **Neon scale-to-zero vs pg-boss** (see Wrong #5) | ARCH §3 vs HOST §5A | Budget for always-on compute, or move the queue elsewhere (not worth it). |
| 6 | **Webhook volume and DB size** (see Wrong #7 and #8) | HOST §3 vs ARCH §4 | Use ARCH's numbers. |
| 7 | **Pricing model:** DESIGN shows "$3,412 … you paid us $51.18 (1.5%)", which is 1.5% of all sales. ARCH and COST use **"first $150 free"**, which would give $48.93 | DESIGN vs ARCH §1.7, COST header | Decide which is right. If the free tier stays, fix the mock and the "How we count" copy. |
| 8 | **Currency on the merchant's screen:** DESIGN shows `$` amounts. A UK merchant's sales are in GBP, the meter is in USD (ECB conversion), and Shopify then charges a GBP amount converted at *its* rate. The "1.5%" won't reconcile exactly in GBP | DESIGN vs ARCH §1.7 | Show sales in shop currency, the fee in USD plus "≈ £x", and explain the double conversion. Resolve S6 before launch. |
| 9 | **Merchant counts:** COST counts *paying* merchants. HOST and ARCH count *installed* merchants. With a $150 free tier many installs pay $0, so "1,000 paying" could mean 1,500+ installs | COST §2 vs HOST/ARCH | Label the hosting tiers as installs. The infra cost difference is small. |
| 10 | **Expiring tokens date** (Wrong #2) and **network access** (Wrong #1): the three files and CTI disagree | ARCH, HOST, CTI | Use the dates in Wrong #1–3. |
| 11 | **Dev tier on Railway Hobby** has no static IPs, but you need an allowlist before review and installs outside dev stores | HOST §5A | Move to Pro at submission time. "Pre-launch" is $5 early on and $20 or more at submission. |
| 12 | **COST lean subtotal at 1,000:** the stated £386–545 should be **~£346–545**, because the low-end lines add to £346 | COST §2 | Minor. |
| 13 | **Cap units:** `billing_cycles.cap_usd` (the fee cap, $79) is compared with `sent_usd`, which is a sum of *sales units*. As written, `min(units, cap − sent)` stops at $79 of sales instead of $79 of fees | ARCH §1.7 and §2 | Store the cap as **units**: 150 + 79 / 0.015 = **5,416.67 units**. Rename the column `cap_units`. |
| 14 | **Reversals after the cap:** a refund in a cycle that's already capped sends a negative event that drops the bill below the cap even though net sales are still above it (my reasoning) | ARCH §1.7 | Compute billable units as `min(net_units, cap_units)`. Each new event sends the change in that capped figure, which can be negative. Both charges and reversals go through the same locked function. |

---

## 5. Gaps (production needs no file covers)

1. **Backups and restore drills.** Neon PITR (7 days on Launch) is the only backup. There's no off-provider copy and no tested restore.
   - Add a nightly `pg_dump` of the `public` schema, excluding pgboss, encrypted and sent to Cloudflare R2 or Backblaze (≈$0 at this size).
   - Do a quarterly restore drill into a Neon branch and run the RLS CI test against it.
   - Write the RPO and RTO down: ≤24 h / ≤4 h is fine, because webhooks retry for 4 h and nightly reconciliation re-fetches 48 h of orders.
2. **Migrations.**
   - `app_owner` is `NOLOGIN`, so say which role runs `prisma migrate deploy` (a login role that does `SET ROLE app_owner`) and where (Railway pre-deploy command).
   - Policies and grants need to live in SQL migrations, with `FORCE ROW LEVEL SECURITY` decided either way.
   - Use expand/contract, because during a rolling deploy old and new code run against one schema.
   - pg-boss creates and migrates its own schema, so pin its version.
3. **Secrets rotation.** `key_id` exists, but there's no job to re-encrypt tokens onto a new KEK. There's also no procedure for:
   - rotating `SHOPIFY_API_SECRET` / the client secret, which affects webhook HMAC and App Events auth;
   - the DB password;
   - the Partner API token;
   - the deploy token.
   Write a one-page runbook, and do one dry run on the staging app.
4. **Monitoring the storefront integration (the biggest operational blind spot).** By design, nothing tells us when a theme update breaks the drawer injection. Add:
   - a **synthetic check**: a daily Playwright job (GitHub Actions, free) that loads test stores on Dawn, Horizon and the top premium-theme trials, opens the drawer, asserts the card appears and adds an item to the cart;
   - a **per-shop anomaly alert**: upsell orders fall to zero while the shop's `ordersCount` keeps going → email the founder;
   - a **daily theme-version diff** from `themes(roles:[MAIN])` to flag shops whose theme just updated or changed;
   - a daily `app.extensions()`-equivalent check that the embed is still enabled, or at least surfacing it on admin load.
5. **Install and lifecycle edge cases.**
   - `withShop` throws **401 for unknown shops**. A valid-HMAC webhook for a shop with no row (after `shop/redact`, or a race with install) would then return 401. Shopify retries it and can eventually remove the subscription.
   - Return 200 for verified webhooks from unknown shops. Create the `shops` row in the template's `afterAuth` hook, outside `withShop`.
   - Handle reinstalls (clear `redact_due_at`, restore status) and GDPR topics that arrive after deletion.
6. **Staging Shopify app.** HOST mentions it, ARCH doesn't. Specify:
   - a separate app and TOML (`shopify.app.staging.toml`) with its own TAE handle and client ID;
   - its own App Pricing plans for testing billing on dev stores;
   - an ASN allowlist;
   - a staging database that isn't an always-on Neon compute (use a Railway Postgres container, or stop the staging worker when idle).
7. **BFCM readiness.**
   - Freeze code and extension deploys from mid-November to early December.
   - Load-test webhook ingest at 10× the volume.
   - Confirm Admin API rate-limit handling in reconciliation.
   - Check pg-boss backlog alerting.
   - Expect theme vendors to ship updates around the same time.
8. **Support tooling.**
   - A founder-only internal view of any shop's config, recent upsell orders, ledger and theme or registry match. Under RLS that needs a separate audited support role or SECURITY DEFINER read functions.
   - A "request collaborator access" playbook for debugging themes.
   - A public supported-themes page.
   - Crisp is budgeted in COST, but there's no in-app entry point in ARCH.
9. **Billing reconciliation and alerting.**
   - Compare the per-cycle ledger with Partner API usage and with the payout CSV, including the Regulatory Operating Fee lines.
   - Alert on events stuck in `pending` or `failed` close to the end of a cycle, because after the cycle closes they're lost (`PERIOD_CLOSED`).
10. **API version upkeep.** Plan quarterly Admin API version bumps (each version is supported for about 12 months) and a webhook API version upgrade, and watch the App Events path move off `unstable`.
11. **Data retention and the privacy policy.** Decide how long to keep `upsell_orders` and the ledger (HMRC needs 6 years of financial records; keep order IDs only). Name Railway, Neon, Sentry and the email provider as subprocessors in the DPA and privacy policy.
12. **Alerting channel.** As a solo founder you need somewhere alerts actually reach you. Sentry and Better Stack free tiers can email or push. The 403 alerts from the allowlist and the cap-breach alert should page, not just log.

---

## 6. Over-engineering for v1

- **Two web instances at 100 merchants plus a separate worker at 1,000.** One always-on Railway service with an in-process worker is enough until the queue or CPU says otherwise. ARCH's own numbers: <1 rps at 100 merchants, ~2 rps at 1,000. Shopify's 4 h retries and the nightly reconciler cover brief outages.
- **Sizing up to 5,000 merchants with BFCM 100 rps, HA standby and 30-day PITR.** That's fine as a note, but it shouldn't drive v1 choices. Delete the 5,000 row from the sizing table, or mark it "not now".
- **Postgres at 1–2 vCPU at 1,000 merchants.** 0.25–0.5 CU with autoscaling is enough.
- **The `fx_rates` table plus a USD rate on every ledger row, if Manual Pricing turns out to be available.** GBP pricing with `cappedAmount` would remove FX handling, the self-enforced cap and the USD↔GBP confusion. Checking it is worth a day before committing to App Pricing.
- **Envelope encryption with KEK versioning.** Keep AES-GCM. A single key with a version byte is enough until there's a real rotation need. Access tokens expire in 60 minutes anyway, so the 90-day refresh token is the secret worth protecting.
- **RLS with SECURITY DEFINER helpers.** It's defensible because it's a stated requirement, but count the cost honestly: every Prisma query runs inside an interactive transaction, cross-tenant jobs and support views need definer functions, and Prisma needs `pgbouncer=true` on the pooled URL. Keep it, but make it the **only** tenancy mechanism (no extra app-level checks layered on top).

The daily best-seller job, the webhook inbox and the nightly reconciler are **not** over-engineering. Each is cheap and directly protects billing correctness.

---

## 7. Corrected recommendation

**Stack:**
- **Railway Pro (EU West, Amsterdam)** runs one service: React Router app plus pg-boss worker in-process. Static outbound IPs are enabled on that service, and those 3 IPs go into the production app's allowlist.
- **Neon Launch (London `aws-eu-west-2`)**, with scale-to-zero disabled, autoscaling 0.25–1 CU, and 7-day PITR.
  - `app_rw` is created with SQL as `NOBYPASSRLS`; the app never connects as `neondb_owner`.
  - pg-boss and migrations use the direct (unpooled) URL; request traffic uses the pooled URL.
- A **separate staging Shopify app** allowlisted by Railway ASN plus GB/NL, running on Railway with a small Railway Postgres container.
- A nightly encrypted `pg_dump` to R2.
- Sentry free tier, Better Stack free uptime checks, and a daily Playwright theme check in GitHub Actions.
- Billing: **first confirm whether Manual Pricing with `cappedAmount` is allowed for a new public app.** If it is, prefer it: a hard cap and GBP. If not, use App Pricing with the cap stored in units, as in Inconsistency #13.
- **Before 1 Dec 2026**, add the `[network_access]` declaration to the TOML.

**Monthly cost, all-in.** USD; £1 = $1.30. Tools use COST's lean column; hosting is my corrected figure.

| Tier | Hosting (Railway + Neon + backups) | Tools and admin (COST lean, corrected) | **All-in** | Notes |
|---|---|---|---|---|
| Pre-launch | ~$10 while building (Hobby + Railway PG); **~$40** from submission (Pro $20 + Neon ~$20) | ~$46 (£35) | **~$55–85** | Neon Free can't host an always-polling queue |
| 10 installs | ~$40–45 (Pro $20 covers prod and staging compute; Neon ≈ $19.4 + <$1 storage/history) | ~$134 (£103) | **~$175–180** | HOST's ~$30 was too low |
| 100 installs | ~$45–50 (Railway $20–25; Neon ~$20–21) | ~$223 (£171) | **~$270** | One instance |
| 1,000 installs | ~$80–95 (Railway ~$35–45 incl. staging; Neon 0.5 CU avg ≈ $39 + ~$2 storage/history); add ~$40–120 if ARCH's 1–2 CU spec is kept | ~$450–710 (£346–545) | **~$530–800**, or **~$1,330–2,300** including a part-time support VA ($800–1,500) | Support time, not infrastructure, dominates |

Hosting stays under about 1% of MRR at 100 or more merchants (about $48 against about $2,000 MRR). The cost decisions that matter are support time and the 3.7–3.9% Shopify fee take. Infrastructure doesn't.
