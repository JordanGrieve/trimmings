# Cart upsell v1: architecture, hosting, costs and name

As of 25 Nov 2026. This is the summary of 5 research agents plus 2 independent reviewers. Where a reviewer corrected a researcher, the corrected figure is used here.
- Detail: `research_notes/Cart v1 architecture/` (architecture_v1.md, hosting_options.md, cost_breakdown.md, review.md)
- Naming detail: `research_notes/Naming/` (app_store_taken_names.md, name_candidates.md, trademark_and_handles.md, review.md)

## 1. Architecture (one page)

```
Shopper's browser ──> theme (Liquid) reads OUR settings from app-owned metafields ──> card renders
      │                (no call to our server; our JS is served by Shopify's CDN)
      └─ "Add" ──> Shopify cart (line property _upsell=<offerId>)
                                   │ order placed
Shopify ──webhooks──> our app (Railway, always on) ──> Postgres (Neon) ──> Home dashboard
Merchant ──admin (embedded)──> our app ──writes settings──> Shopify metafields
Daily job ──> Admin API: collection sorted by best-selling ──> top 25 written to a metafield
Hourly job ──> usage (1.5% of net upsell sales) ──> Shopify billing
```

- **Storefront:**
  - A theme app extension: an app embed (finds the drawer with per-theme selectors) plus a cart-page app block (added by deep link).
  - It never calls our backend, so a traffic spike on a merchant's store costs us nothing.
- **Backend:** Node (Shopify React Router template). Its only jobs are the admin, webhooks and two cron jobs.
- **Webhooks:**
  - Topics: `orders/create`, `orders/paid`, `orders/cancelled`, `refunds/create`, `app/uninstalled`, plus the 3 GDPR topics.
  - Each one is acknowledged in under 300 ms and queued in Postgres (pg-boss).
  - The job re-fetches the order from Shopify before counting it.
- **No Redis.** Postgres handles the queue and cron.
- **Database:**
  - 8 small tables, every row keyed by `shop_id`.
  - Postgres row-level security returns zero rows unless the request has set its shop.
  - Store tokens are encrypted per shop.
- **Data volume:** about 80k rows a month at 1,000 merchants, around 2 GB in total.

### Reviewer corrections that change the plan
1. **Network access declaration** (`[network_access]` in the app config) is **mandatory from 1 Dec 2026** for public apps with a theme app extension. Deploys and submissions are rejected without it, and listings are delisted from 1 Jan 2027. This contradicts the earlier notes, which said it didn't apply to us.
2. **IP allowlist** has been required since 20 Nov 2026. Shopify also accepts a hosting provider's network number (ASN), but recommends fixed IPs. Railway Pro includes outbound IPs, but they aren't guaranteed to be ours alone.
3. **Row-level security can be bypassed** by Neon's default owner role. The app must connect as a separate role created with SQL that cannot bypass it.
4. **Billing cap bug:** the cap is in fees ($79) but was compared with sales. Store it as sales (≈ $5,417), and handle refunds that arrive after the cap is hit.
5. **One pricing rule everywhere:** pick either "1.5% of all upsell sales" or "first $150 free". The design mockup and the notes currently disagree.
6. **Region:** EU West for both app and database. Most early merchants are expected to be UK/EU, and it keeps data in Europe.
7. **Billing path is still unverified.**
   - **App Pricing** (Shopify's default) has no native cap, bills in USD only, and its events endpoint is still `unstable`.
   - **The legacy Billing API** gives a merchant-approved hard cap and pricing in pounds.
   - Check in the Partner Dashboard whether a new public app can still choose the legacy API **before building billing**.

### Spikes to run on a dev store first (in order)
1. Does an app-owned product-list metafield resolve to real products in theme Liquid? The whole "no backend on the storefront" design depends on it.
2. Does `_upsell` survive into the order, including express checkout (Shop Pay) from the drawer?
3. Can webhooks be filtered to orders with an `_upsell` line? If not, volume is about 10× higher (about 1.6M a month at 1,000 merchants), and the move to a bigger host comes at about 950 merchants.
4. How long until app metafield changes show on the storefront? Community reports say hours of caching.
5. Which billing path is allowed (point 7 above).

## 2. Hosting: Railway Pro + Neon Postgres

| Stack (USD/month, hosting only) | Pre-launch | 10 merchants | 100 | 1,000 | Fixed IP |
|---|---|---|---|---|---|
| **Railway Pro + Neon (recommended)** | ~$6–40 | ~$40 | ~$55 | ~$90 | Included in Pro (may be shared) |
| Fly.io London + Postgres (runner-up, cheapest) | ~$6 | ~$16 | ~$23–57 | ~$61 | $3.60/IP |
| Cloud Run + Cloud NAT + Cloud SQL | ~$1 | ~$25 | ~$43 | ~$83 | Dedicated; most setup |
| Render Pro + Render Postgres | $0 | ~$138 | ~$153 | ~$221 | $100 per IP set |
| Vercel Pro + Neon | $0 | ~$130 | ~$140 | ~$166 | $100/project |

These are the researchers' estimates with Neon's minimum raised to about $19/month. Neon never sleeps, because the job queue polls it every few seconds.

**Why Railway:**
- It's always on, so there are no cold starts against Shopify's 5-second webhook deadline.
- Fixed outbound IPs come with the $20 plan.
- It gives a preview environment per pull request, built-in cron, logs and zero-downtime deploys. Simplest for one developer.

**Why Neon** rather than Railway's own Postgres: point-in-time restore and branching. Railway Postgres has no point-in-time restore, and its default user also bypasses row-level security.

**Why not Cloud Run:** it works, but scaling to zero risks missing the 5-second webhook deadline. Fixed IPs also need Cloud NAT, which is more setup for no gain at this size.

**When to move:**
- A merchant contract needs UK-only data, an SLA or a dedicated IP.
- Or you go over about 1.5M webhooks a month.

Everything is Docker plus standard Postgres, so moving to Cloud Run London is a few days' work.

## 3. Total running cost (hosting + tools, reviewer-corrected)

| Stage | All-in per month (USD) | Notes |
|---|---|---|
| Pre-launch | **~$55–85** | Railway Pro, Neon minimum, Google Workspace, insurance; most tools on free tiers |
| 10 merchants | **~$175** | Adds an accountant and paid email/monitoring as needed |
| 100 merchants | **~$270** | |
| 1,000 merchants | **~$530–800** | **$1,330–2,300** with a part-time support assistant |

**One-off costs:**
- **Lean: £330–680.** Covers a Ltd company (£100), a UK trade mark in one class (£205), and the $19 App Store registration. Dev stores are free, and paid themes can be trialled free (up to 19 at once).
- **Comfortable: £3,850–8,100.** Adds US/EU trade marks, buying the Impulse, Prestige and Turbo themes (~$1.2k), a solicitor for legal docs, and design.

**Shopify's cut:**
- 0% revenue share on the first $1M lifetime, then 15%.
- 2.9% processing, about 0.5% currency conversion, and a **2% UK Regulatory Operating Fee** on sales to UK merchants.
- That comes to roughly **3.7–3.9% in total**.
- Payouts are in USD, twice a month, so expect **30–50 days** from an upsell sale to cash in the bank.

**Per paying merchant:** about $2.50–8 a month. Fees and email are tiny; support time is the real cost, because every theme's drawer behaves differently.

**Open question: VAT.** Is your customer Shopify (Canada) or the merchant? The answer decides whether App Store revenue counts toward the £90k UK VAT threshold. Get an accountant's view before the first payout.

## 4. Name

683 existing upsell, cart and bundle apps were mapped.
- **Overused words:** Upsell (223 apps), Cart (~216), Bundle (165), AI, Smart, Easy, Pro, and "-ly"/"-ify" endings.
- **Open lane:** warm, real English words. Short distinctive words do well in this category (Kaching, Rebuy, Candy Rack).

**Taken or conflicting** (don't use):
- **Direct competitor:** Nudge, a cart upsell app.
- **Taken by apps in this category:** Cartwise, Addly, PlusOne, Encore, Cartly, Trolley, TagAlong, Companion, Cartful, Goes Well With, Duet, PairUp.
- **Trademark conflicts:** Addsy (ADSY mark), Nextup (US software mark), Truecart (an existing Shopify developer and TrueCar's marks).

| Rank | Listing name (≤ 30 chars) | Why | Domain to buy |
|---|---|---|---|
| **1** | **Trimmings: Cart Drawer Upsell** (29) | "With all the trimmings" means the extras that go with the main thing. No Shopify app, software brand or US trade mark in classes 9, 35 or 42. Best domain position. | `trimmings.app` + `gettrimmings.com` |
| 2 | Cherrytop: Cart Drawer Upsell (29) | "Cherry on top". Clear on the App Store and in the US register. The phrase marks found are retail shops, but a light EU risk remains. | `cherrytop.app` |
| 3 | Moreish: Cart Drawer Upsell (27) | "Makes you want more". Very British, so many US merchants won't know it. | `usemoreish.com` |
| ✗ | Garnish | Crowded (Garnish Health and others). Wage garnishment is a bad meaning for a payments brand. | n/a |

**Listing name:** the reviewer changed it from "In-Cart Upsell" to **"Cart Drawer Upsell"**, the phrase top results use. "In Cart Upsell" is also very close to an existing app ("ICU• In Cart Upsell Cross Sell").

**Risks with Trimmings:**
- "Trim" can mean "reduce", so the tagline has to make it clear we add, e.g. "Everything goes better with the trimmings."
- It's 9 letters with a double "m", so expect typos.
- The plain `@trimmings` handle is taken on TikTok; use `@trimmingsapp`.

**Before committing (founder checklist):**
1. Check Instagram and X by hand for `@trimmingsapp`.
2. Search the UK register (UKIPO) and the EU register (EUIPO) by hand. The automated searches were blocked.
3. Get an attorney clearance search before filing a trade mark. **This research is not legal advice.**
4. Check registrar prices, then buy `trimmings.app` and `gettrimmings.com`.
5. Test the name and tagline in merchant interviews.
6. Run a final App Store search on launch day.
