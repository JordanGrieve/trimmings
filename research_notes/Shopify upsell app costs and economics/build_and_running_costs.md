# Cost to BUILD and RUN a Shopify Upsell App (post-purchase + thank-you page offers, admin dashboard, analytics) — 2026

Research date: 2026-11-24. Prices in USD unless stated; GBP given where the cost is UK-native. Where a GBP/USD conversion is shown, it uses an **assumed** rate of £1 ≈ $1.30 (not sourced; check the live rate).
Convention: lines marked **[SOURCED]** carry a cited price; lines marked **[ESTIMATE]** are my modelling and have no direct source. Many vendor figures came via third-party aggregators rather than the vendor's own page; this is flagged where it applies.

---

## 1. Hosting/infra: platform comparison, Postgres, Redis/queues, webhook/checkout load, and realistic monthly bills per stage

### Takeaway
Infra is a small line item for an upsell app. A Shopify React Router app plus Postgres runs on roughly **$0–$30/mo pre-launch**, **~$40–$120/mo at 100 merchants**, **~$150–$500/mo at 1,000**, and **~$600–$2,500/mo at 5,000** (my estimates). That stays true unless you store raw order or event data at high volume or run heavy analytics in Postgres. The main cost drivers are the managed Postgres tier and analytics storage, not compute. Latency (p95 <500ms on the checkout offer path) is mostly an architecture problem: cache offer config at the edge or in Redis, keep the DB off the hot path, and queue webhooks. Spending more does not solve it.

### Cited Findings

**Compute / PaaS**
- [SOURCED] Fly.io: 2026 pricing update effective **1 Oct 2026**. shared-cpu-1x 256MB = **$2.19/mo**; extra RAM **$6.00/GB/mo** (up from $5). Third-party sources put shared-cpu-1x 1GB at ~$6.70/mo, which matches $2.19 + 0.75GB × $6. That figure is not confirmed on Fly's own page — [Fly.io 2026 Pricing Update](https://fly.io/pricing-update/); [Fly.io pricing docs](https://fly.io/docs/about/pricing/)
- [SOURCED] Fly.io Managed Postgres Basic (shared-2x, 1GB) = **$38/mo** plus storage; one third-party guide cites ~$0.28/GB storage — [Fly.io 2026 Pricing Update](https://fly.io/pricing-update/); [Fly community: Managed Postgres pricing](https://community.fly.io/t/managed-postgres-pricing/25734)
- [SOURCED, third-party, May 2026] Render: Starter web service **$7/mo**, Standard **$25/mo**, Postgres from ~$6–7/mo. Render overhauled its workspace pricing on **1 Aug 2026**, so workspace-tier fees may now add to the instance price — [Encore: Render vs Railway (Nov 2026)](https://encore.dev/articles/render-vs-railway); [Fly.io: PaaS pricing compared](https://fly.io/learn/paas-pricing-compared/)
- [SOURCED, third-party] Railway Pro: **$20/mo minimum** (usage credits included), usage-based beyond that; described as "unpredictable at scale" — [devtoolpicks: Railway vs Render vs Fly (2026)](https://devtoolpicks.com/blog/railway-vs-render-vs-fly-io-solo-developers-2026); [Railway blog: usage-based vs fixed pricing 2026](https://blog.railway.com/p/usage-based-vs-fixed-pricing-2026)
- [SOURCED, third-party] Vercel Pro: **$20/seat/mo**, ~$0.10/GB egress. Vercel moved toward credit-based pricing (Jan 2026). I found no source for 2026 function pricing — [devtoolpicks: Vercel alternatives 2026](https://devtoolpicks.com/blog/best-vercel-alternatives-indie-hackers-2026)
- [SOURCED, official] Cloudflare Workers Paid: **$5/mo minimum**, 10M requests included then **$0.30/M**; 30M CPU-ms included then $0.02/M CPU-ms — [Cloudflare Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/)
- [SOURCED, third-party] DigitalOcean App Platform: **$5/mo** container (512MiB), cited as the cheapest flat managed always-on option — [devtoolpicks: Fly alternatives 2026](https://devtoolpicks.com/blog/best-fly-io-alternatives-indie-hackers-2026)
- AWS (App Runner/ECS/RDS): no 2026 pricing was collected in this session (see Gaps).

**Postgres**
- [SOURCED, official] Neon Launch: **$0.106/CU-hour** compute, **$0.35/GB-month** storage, no monthly minimum. Example: 120 CU-hours = $12.72. Scale plan is $0.222/CU-hour. Older figures ($0.14 or $0.16/hr) are outdated — [Neon pricing](https://neon.com/pricing); [Neon FAQ](https://neon.com/faqs/affordable-managed-postgres-options-startups)
- [SOURCED, third-party 2026] Supabase Pro: **$25/mo** per org, 8GB DB per project, $10 compute credit; extra projects ~$10/mo; storage overage $0.125/GB-mo; egress $0.09/GB — [Makerkit: Supabase pricing 2026](https://makerkit.dev/blog/saas/supabase-pricing); [Supabase pricing](https://supabase.com/pricing)
- [SOURCED] Fly Managed Postgres from $38/mo (see above). Render Postgres from ~$6–7/mo (see above).
- RDS: not priced in this session (Gap).

**Redis / queues**
- [SOURCED, official] Upstash Redis pay-as-you-go: **$0.20 per 100K commands**, storage $0.25/GB-mo (first 1GB free); free tier 500K commands/mo; fixed plans from **$10/mo** — [Upstash Redis pricing](https://upstash.com/pricing/redis); [Upstash billing docs](https://upstash.com/docs/redis/overall/billing)

**Webhooks and checkout load**
- [SOURCED] Webhook bursts (orders/create, inventory updates) during sales can overwhelm DB connection pools. The recommendation is a buffer or queue layer — [DEV: Scaling Shopify webhooks](https://dev.to/masadashraf/scaling-shopify-webhooks-to-handle-millions-of-events-a-practical-guide-5919); [Hookdeck: handling Shopify webhook spikes](https://hookdeck.com/blog/handling-webhook-spikes-shopify-store)
- [SOURCED] Shopify supports delivering webhooks to **Amazon EventBridge**, which acts as a near-infinite buffer between Shopify and your app — [Shopify Partners blog: EventBridge](https://www.shopify.com/partners/blog/shopify-eventbridge-integration); [shopify.dev EventBridge](https://www.shopify.dev/apps/webhooks/eventbridge)
- [SOURCED, dated 2020] Rewind reported that API Gateway + queue processing cost about **$0.01 per 10,000 webhooks** at scale — [Rewind/Medium: Handle Shopify webhooks without a server](https://medium.com/@mike_potter/handle-shopify-webhooks-without-a-server-ccd2ada62ece)
- [SOURCED] Webhook delivery is at-least-once and unordered, so handlers must be idempotent — [Leggett: Reliably handling webhooks at scale](https://noti.st/leggetter/RqpGVK/slides)
- [SOURCED] Built for Shopify: apps must not cut storefront Lighthouse scores by more than 10 points, and must meet the admin and checkout performance criteria. Admin LCP target cited as <2.5s. I found no exact checkout-extension latency threshold — [shopify.dev: performance](https://shopify.dev/docs/apps/build/performance); [Shopify changelog: performance requirements](https://shopify.dev/changelog/performance-integration-and-category-specific-requirements-come-into-practice)

**Founder disclosures (sparse, mostly undated forum posts)**
- [SOURCED] One founder said a Shopify app costs "about **$40 per month**" to host. Another found $10–20/mo "excessive for something this basic." A third found Fly.io "very expensive for [a] basic and free app" — [Shopify Community: affordable hosting for Remix app](https://community.shopify.com/t/what-are-the-affordable-hosting-for-shopify-app-remix/334800); [Shopify Community: cost-effective hosting](https://community.shopify.com/t/what-is-the-most-cost-effective-way-to-host-a-shopify-custom-app/375179); [IndieHackers: first Shopify app hosting stack](https://www.indiehackers.com/post/building-my-first-shopify-app-whats-the-best-hosting-stack-before-getting-my-first-paying-customers-457f052513)
- [SOURCED] A typical indie stack (web + worker + Postgres) runs ~$25–50/mo on Render — [devtoolpicks 2026](https://devtoolpicks.com/blog/railway-vs-render-vs-fly-io-solo-developers-2026); [Flavio Copes: hosting costs 100→100k users](https://flaviocopes.com/hosting-costs)

### Inferences
**[ESTIMATE] Load model.** Assumptions: an average installed merchant does ~300–500 orders/mo, which is skewed small (median Shopify stores are small). Each order produces about one orders/create webhook, about 1–3 post-purchase or thank-you extension calls (offer fetch, accept/sign, analytics beacon), and about 1 analytics event.
- 100 merchants ≈ 30–50k orders/mo → ~150k requests/mo. Trivial: averages <0.1 req/s, with BFCM peaks maybe 10–20× that.
- 1,000 merchants ≈ 300–500k orders/mo → ~1.5–2M requests/mo, ~1 req/s average, with peaks of tens of req/s.
- 5,000 merchants ≈ 1.5–2.5M orders/mo → ~8–10M requests/mo, plus BFCM peaks of 100+ req/s. A handful of Plus merchants can dominate the volume.
- Conclusion: request volume alone is cheap on every platform. The 500ms p95 target depends on (a) region proximity to Shopify's checkout edge (US-East is commonly used), (b) a cached offer-decision path (Redis, KV or in-memory), and (c) async writes for analytics. A single cold-start-prone serverless function plus a DB round trip per request is the main p95 risk.

**[ESTIMATE] Monthly infra bill by stage (USD)**

| Item | Pre-launch | ~100 merchants | ~1,000 merchants | ~5,000 merchants |
|---|---|---|---|---|
| App compute (Fly/Render/Railway/DO) | $0–7 | $15–40 (2 small instances for HA) | $50–150 (2–4 × 1–2GB) | $200–600 (autoscaled, workers split) |
| Postgres (Neon Launch / Supabase Pro / Render) | $0–25 | $25–40 | $50–150 (larger compute + storage growth) | $200–800 (dedicated/HA, read replica, or move analytics out) |
| Redis/queue (Upstash) | $0 | $0–10 | $10–40 | $40–150 |
| Analytics/event store (in-DB, or ClickHouse/Tinybird/R2) | $0 | $0 | $0–100 | $100–500 |
| Edge/CDN/Workers (optional) | $0–5 | $5 | $5–20 | $20–100 |
| Backups, staging env, misc egress | $0 | $10 | $20–50 | $50–200 |
| **Infra total (est.)** | **$0–40** | **~$55–105** | **~$135–510** | **~$610–2,350** |
| GBP (@1.30) | £0–31 | £42–81 | £104–392 | £470–1,810 |

- On a Fly stack, Fly Managed Postgres at $38/mo sets a floor from launch. Neon or Supabase are cheaper floors at low scale.
- AWS EventBridge plus SQS for webhooks is effectively pennies at these volumes, based on Rewind's ~$0.01/10k figure (2020, so treat as directional).

### Gaps
- No 2026 AWS (App Runner/ECS/Lambda/RDS) or DigitalOcean managed Postgres prices were collected. RDS pricing was not checked.
- Render's post-Aug-2026 workspace fees were not verified. Vercel's 2026 function/CPU pricing was not found.
- The Fly.io RAM increase to $6/GB is confirmed on Fly's own update page. The $6.70 shared-1x-1GB figure is third-party arithmetic.
- I found no credible 2026 founder disclosure of infra costs at 1,000 or 5,000 merchants for a checkout/upsell app. The stage table is modelled, not reported.
- I found no official Shopify p95 latency SLA for post-purchase or thank-you extension backend calls. The <500ms target comes from the brief, not Shopify.

---

## 2. SaaS tooling (monitoring, logging, analytics, support, email, docs, status page, domain, design, AI coding)

### Takeaway
A lean stack can be **~$0–50/mo pre-launch**, **~$150–300/mo at 100 merchants**, **~$400–900/mo at 1,000**, and **~$1,000–2,500/mo at 5,000** (estimates). Support tooling (per-seat helpdesk or chat, plus AI resolution fees) is the line that grows fastest.

### Cited Findings
- [SOURCED, aggregators] **Sentry**: Developer $0 (5K errors); Team **$26/mo annual** (~$29 monthly), 50K errors; Business ~$80–89/mo — [Capterra: Sentry pricing 2026](https://www.capterra.com/p/165426/Sentry/pricing/); [Sentry pricing](https://sentry.io/pricing/)
- [SOURCED, official] **PostHog**: free each month for 1M analytics events, 5K session replays and 1M feature-flag requests. Beyond that, from $0.00005/event (1–2M tier, anonymous). One teardown cites $0.000198/event for identified events. Unused allowance does not roll over — [PostHog pricing](https://posthog.com/pricing); [DEV: PostHog pricing teardown 2026](https://dev.to/beton/posthog-pricing-teardown-2026-57oo)
- [SOURCED, aggregators] **Crisp** (per workspace, not per seat): Free, Mini **$45/mo**, Essentials **$95/mo**, Plus **$295/mo**. Plus rose to $295 in Feb 2026 — [CostBench: Crisp price increase Feb 2026](https://costbench.com/changelog/crisp-price-increase-2026-02/); [Featurebase: Crisp pricing 2026](https://www.featurebase.app/blog/crisp-pricing)
- [SOURCED, third-party] **Intercom**: Essential **$29/seat/mo** annual ($39 monthly), Advanced $85 ($99), Expert $132 ($139). Fin AI costs **$0.99 per resolution**, with a 50-resolution monthly minimum — [Drag: Intercom pricing 2026](https://dragapp.com/blog/intercom-pricing/)
- [SOURCED, third-party] **Help Scout**: from **$25/user/mo**. Its 2025 contact-based pricing was reversed back to per-user — [eesel: Help Scout pricing 2026](https://www.eesel.ai/blog/helpscout-pricing)
- [SOURCED, third-party] **Gorgias**: Pro **$360/mo for 2,000 tickets**, then $0.36/ticket. It is built for merchants and is a poor fit for app-developer support. Sources disagree on tier details — [Drag: Gorgias pricing 2026](https://www.dragapp.com/blog/gorgias-pricing/)
- [SOURCED, third-party, Mar 2026, unverified] **Resend** ~$20/mo for 50K emails; **Postmark** ~$15/mo for 10K emails — [stackdata dev-tools pricing 2026](https://greg-rg-git.github.io/stackdata-store/blog/dev-tools-pricing-comparison-2026/)

### Inferences
**[ESTIMATE] Typical tooling stack per stage (USD/mo).** Prices for items without a citation above are from my general knowledge and were **not verified in this session**.

| Tool | Pre-launch | ~100 | ~1,000 | ~5,000 |
|---|---|---|---|---|
| Sentry | $0 | $26 | $26–89 | $89–300 |
| Logging (Better Stack/Axiom/Logtail) [unverified] | $0 | $0–25 | $25–100 | $100–300 |
| PostHog | $0 | $0 | $0–50 | $50–300 |
| Support chat/helpdesk (Crisp Mini → Essentials, or Help Scout/Intercom seats) | $0 | $45 | $95–200 | $300–800 (incl. AI resolutions) |
| Transactional/lifecycle email (Postmark/Resend; Customer.io for lifecycle [unverified, ~$100+/mo]) | $0 | $15–20 | $20–150 | $150–400 |
| Docs site (Mintlify/GitBook/HelpScout Docs or self-host) [unverified] | $0 | $0–20 | $0–150 | $150–300 |
| Status page (Better Stack/Instatus, free tiers exist) [unverified] | $0 | $0–20 | $20–30 | $30–100 |
| Domain + Google Workspace [unverified] | ~$1–2 + $7–14/user | same | same | same × team |
| Figma (Professional, 1 editor) [unverified] | $0–16 | $16 | $16–45 | $45–90 |
| AI coding tools (Claude/Cursor/Copilot) [unverified] | $20–200 | $20–200 | $40–400 | $100–800 |
| **Tooling total (est.)** | **~$30–250** | **~$150–400** | **~$300–1,250** | **~$1,000–3,400** |

- Gorgias suits merchants. For an app vendor, Crisp's per-workspace pricing is usually cheaper at small team sizes than per-seat Intercom.

### Gaps
- I did not fetch 2026 prices for Mixpanel, Customer.io, Better Stack, Axiom, Instatus, Mintlify, GitBook, Figma, Cursor, GitHub Copilot or Claude plans. Values marked [unverified] are estimates.
- Sentry, Crisp and Intercom figures come from aggregators, not the vendors' own pages.

---

## 3. Shopify-specific one-off costs (Partner fee, dev stores, Plus sandbox, listing assets)

### Takeaway
Shopify's own one-off costs are tiny: the **$19 one-time App Store registration fee**, plus free development stores. The real one-off cost is listing creative (video and screenshots), which ranges from ~$0 (DIY) to a few thousand dollars (estimate).

### Cited Findings
- [SOURCED, official] App Store registration: **one-time $19 USD per Partner account**, required to access the revenue-share plan — [shopify.dev: Revenue share](https://shopify.dev/docs/apps/launch/distribution/revenue-share)
- [SOURCED] Development stores are created free in the Partner Dashboard — [shopify.dev: Testing for performance](https://shopify.dev/docs/storefronts/themes/best-practices/performance/testing-for-performance)
- [SOURCED, dated forum] Plus sandbox stores are only available to Shopify **Plus Partners**, not to all partners — [community.shopify.dev: Plus Sandbox stores](https://community.shopify.dev/t/plus-sandbox-stores/1186)

### Inferences
- [ESTIMATE] Post-purchase and thank-you/order-status extensions can be built and tested on free dev stores (checkout extensibility preview). A Plus sandbox matters mainly for testing checkout UI extensions in Plus-only placements, and Plus partner status may not be available to a new solo developer.
- [ESTIMATE] Listing assets: a DIY Loom/Screen Studio demo plus Figma screenshots costs ~$0–100. A freelance app-store screenshots pack runs ~$200–800, and a short (30–90s) promo video from a freelancer ~$300–2,000. No sourced 2026 data.
- [ESTIMATE] Optional paid test traffic or BFCM load-test tooling: ~$0–200 one-off.

### Gaps
- I did not verify current Shopify help-centre wording on dev store limits or Plus sandbox eligibility in 2026.
- I found no sourced 2026 price data for app-listing video or screenshot freelancers.

---

## 4. Outsourcing costs (freelance devs, agencies, designers, support staff)

### Takeaway
Sourced ranges put a basic custom Shopify app MVP at **$5k–$15k** and mid-complexity at **$10k–$25k**. These numbers come from agencies marketing their services. A product-grade upsell app with post-purchase and thank-you extensions, an offer engine, A/B testing, an analytics dashboard, billing and Built-for-Shopify polish is realistically mid-to-advanced: **~$15k–$60k** (estimate). Offshore support costs **~$600–1,800/mo** per full-time agent.

### Cited Findings
- [SOURCED, vendor/agency] Hourly rates: junior $25–45, mid $45–90, senior $90–160+ — [CartCoders: Shopify developer cost 2026](https://cartcoders.com/blog/shopify-development/shopify-developer-cost-hourly-rate-project-pricing/)
- [SOURCED] US rates: junior $60–90/hr, mid $100–150, senior $150–250 — [Black Belt Commerce: custom dev cost 2026](https://www.blackbeltcommerce.com/shopify-custom-development-cost/)
- [SOURCED] Freelance Shopify developers **$49–127/hr** — [Second Talent: cost to hire Shopify developer 2026](https://www.secondtalent.com/cost-to-hire/shopify-developer/)
- [SOURCED] South Asian developers ~**$25–50/hr** — [Ecommerce Fastlane: cost to hire a Shopify developer](https://ecommercefastlane.com/how-much-does-it-cost-to-hire-a-shopify-developer/)
- [SOURCED] Freelance mid-level $62–100/hr; agency mid-level $120–205/hr — [Storetasker: Shopify developer rates](https://resources.storetasker.com/blog/shopify-developer-rates-the-real-cost-of-hiring-a-shopify-freelancer-or-agency-in-2025) (2025 data)
- [SOURCED] App build cost: basic $5–10k, mid $10–25k, advanced **$40–80k+**. MVP (simple UI, API connection, basic analytics) $5–15k over 1–3 months — [Identixweb: app dev cost 2026](https://www.identixweb.com/shopify-app-development-cost/); [Jotform: Shopify app dev cost](https://www.jotform.com/blog/shopify-app-development-cost/)
- [SOURCED, vendor] Philippines customer-support VA: **$500–900/mo** basic email/chat; $1,000–1,800/mo "sweet spot"; agency $6.50–17/hr; email/chat rep $7–9/hr ($1,120–1,440/mo); median asking salary ~$714–800/mo — [VA Masters: outsourcing cost by function](https://vamasters.com/outsourcing-cost-by-function-price-guide/); [Outsource Accelerator: Filipino VA salary report](https://news.outsourceaccelerator.com/filipino-va-salary-report/); [Kinetic Staff 2026](https://www.kineticstaff.com/how-much-does-it-cost-to-hire-a-filipino-virtual-assistant-in-2026-complete-rates-hidden-costs-roi-examples-and-strategic-guide/)

### Inferences
- [ESTIMATE] MVP effort for this scope is ~300–600 developer hours. By region:
  - India or Pakistan freelancer ($25–40/hr): **~$8k–24k**
  - Eastern Europe ($40–70/hr): **~$12k–42k**
  - UK/US senior freelancer ($90–150/hr; ~£70–115/hr): **~$27k–90k**
  - UK/US agency ($120–205/hr): **~$36k–120k**
- [ESTIMATE] For a solo founder who builds the product, AI coding tools at $20–200/mo replace most of this outsourcing spend.
- [ESTIMATE] Designer (Polaris admin and offer templates): a freelance UI designer at ~$40–100/hr for ~20–60 hours = **$800–6,000** one-off. No sourced data.
- [ESTIMATE] Support staffing:
  - Pre-launch to 100 merchants: founder handles support.
  - ~1,000 merchants: 1 offshore agent (~$800–1,500/mo), often with partial-shift cover for US hours.
  - ~5,000 merchants: 2–4 agents across time zones (~$2.5k–6k/mo), plus a support lead or onboarding specialist.

### Gaps
- No Upwork-published or Toptal-published 2026 Shopify-specific rate data was retrieved. Toptal rates were not found.
- I found no Clutch-verified quote for an upsell or post-purchase app specifically.
- Designer rate data was not sourced.

---

## 5. Legal/admin (UK Ltd, accountant, privacy/DPA/GDPR, insurance, trademark)

### Takeaway
UK legal and admin is **~£500–1,500 one-off** to get set up and **~£1,200–3,500/yr** ongoing (estimate built from sourced unit prices). Companies House fees rose on 1 Feb 2026 and UK IPO fees on 1 Apr 2026.

### Cited Findings
- [SOURCED, official] Companies House from **1 Feb 2026**: digital incorporation **£100**; digital confirmation statement **£50/yr** — [gov.uk: Companies House fees are changing from 1 Feb 2026](https://www.gov.uk/government/news/companies-house-fees-are-changing-from-1-february-2026); [gov.uk: Companies House fees](https://www.gov.uk/government/publications/companies-house-fees/companies-house-fees)
- [SOURCED, third-party] Paper incorporation £124; same-day digital £156; paper confirmation statement £110 — [ANNA: Companies House fees 2026](https://anna.money/blog/guides/companies-house-filing-fees/)
- [SOURCED] UK IPO trade mark from **1 Apr 2026**: **£205 for one class** (was £170), **+£60** per extra class; renewal £245 — [Brodies: UKIPO fees April 2026](https://brodies.com/insights/ip-technology-and-data/uk-intellectual-property-office-to-increase-fees-from-april-2026/); [CITMA](https://www.citma.org.uk/resources/the-countdown-to-new-uk-ipo-fees-mb26.html). One source (ssrana.in) conflicts; the £205 figure is corroborated by several UK law firms.
- [SOURCED, vendor] Limited-company accountant: **£60–150 + VAT/mo** (Sleek, Accotax); £80–200/mo (Accounts-OS); Mighty from £60/mo annual — [Sleek: contractor accounting cost](https://sleek.com/uk/resources/cost-of-contractor-accounting/); [Accounts-OS 2026](https://accounts-os.com/blog/contractor-accountant-cost-uk-2026); [Accotax 2026/27](https://accotax.co.uk/how-much-does-an-accountant-cost-per-month-in-the-uk/)
- [SOURCED, broker] Professional indemnity for software developers: from **£7.68/mo** for £1M cover; 10% of customers paid ≤£92.11/yr (Oct 2025–Mar 2026). A 2-person Leeds software company example was £532.42/yr — [Simply Business: software developer insurance](https://www.simplybusiness.co.uk/business-insurance/software-developers-insurance/). PolicyBee quotes from £8.14/mo for £100k cover — [PolicyBee: SaaS developers](https://www.policybee.co.uk/insurance-for-saas-developers)
- [SOURCED] Cyber cover: Simply Business add-on **£155.84/yr**, available only alongside PI or public liability. A vendor estimate puts small-business cover at £500–1,500/yr for £500k. Insurers commonly bundle PI and cyber for tech firms — [Simply Business: cyber](https://www.simplybusiness.co.uk/?p=49567); [Connection Technologies: cyber insurance UK 2026](https://connection-technologies.co.uk/blog/cyber-insurance-uk-2026); [GetIndemnity: SaaS insurance](https://getindemnity.co.uk/saas-insurance)
- [From general knowledge, not re-fetched this session] Shopify requires public apps to implement the three mandatory privacy/compliance webhooks (`customers/data_request`, `customers/redact`, `shop/redact`) and to provide a privacy policy — [shopify.dev: privacy law compliance](https://shopify.dev/docs/apps/build/compliance/privacy-law-compliance)

### Inferences
- [ESTIMATE] UK one-off costs:
  - Incorporation £100 (or £0 extra beyond the gov fee via a formation agent's basic package)
  - Trademark £205–265 (1–2 classes, typically 9 and 42)
  - Privacy policy, ToS and DPA via template generators (Termly/iubenda, ~£10–30/mo) or a solicitor fixed fee (~£500–1,500)
  - ICO data protection fee: tier 1 is ~£52/yr per my knowledge; not verified this session (UK GDPR requires it for most controllers)
  - Business bank account (free tiers exist)
- [ESTIMATE] UK ongoing per year:
  - Accountant £720–1,800 (+VAT)
  - Confirmation statement £50
  - PI + cyber £250–1,000 at an early stage, rising to £1,500–5,000 at 5,000 merchants as turnover and contract limits grow
  - Policy generator £0–360
  - ICO fee ~£52 (tier 2 ~£78 at higher turnover or headcount; unverified)
- [ESTIMATE] At 1,000–5,000 merchants, larger or Plus merchants will send security questionnaires and DPAs. Budget ~£1,000–5,000/yr for legal review and possibly a SOC2-lite or pen test (pen test ~£3k–10k one-off; unsourced).

### Gaps
- The ICO data protection fee and solicitor fees for SaaS T&Cs/DPA were not verified in this session.
- The Shopify mandatory-webhook requirement is cited from known docs, but the page was not fetched in this session.
- I found no 2026 SaaS-specific UK cyber insurance quote; figures are broker "from" prices.

---

## 6. Payment fees on app revenue (processing, revenue share, VAT/sales tax, merchant of record, payout FX)

### Takeaway
Through Shopify Billing, the developer pays a **2.9% processing fee** on all app billing, plus **0% revenue share on the first $1M of lifetime gross app revenue** (counted from 1 Jan 2025) and **15% above that**. The $1M exemption is lifetime, not annual. Payouts are in USD; converting to GBP via Hyperwallet costs **0.5%**. Tax handling is ambiguous. Shopify adds tax to payouts in some jurisdictions and makes the developer responsible for remitting it, and EU/UK developers disagree on whether Shopify is effectively the customer for VAT. A UK founder needs an accountant's view.

### Cited Findings
- [SOURCED, official] Revenue share is **0% on first $1,000,000 USD lifetime gross app revenue**, 15% above. Revenue earned before 1 Jan 2025 does not count. All billing carries a **2.9% processing fee** plus applicable sales tax, charged separately from revenue share. Revenue share is calculated on gross, not net (refunds are not deducted). Developers making over $20M/yr pay 15% on everything — [shopify.dev: Revenue share](https://shopify.dev/docs/apps/launch/distribution/revenue-share); [shopify.dev changelog: update to revenue share](https://shopify.dev/changelog/update-to-shopifys-app-developer-revenue-share)
- [SOURCED] The 2025 change replaced the annual $1M reset with a lifetime threshold — [BetaKit](https://betakit.com/shopify-app-developers-will-no-longer-be-exempt-from-sharing-their-first-1-million-usd-in-revenue-every-year/); [Barchart](https://www.barchart.com/story/news/32186933/shopify-developers-lose-annual-revenue-share-break-as-program-moves-to-lifetime-model)
- [SOURCED, official] Applicable taxes are added to the payout and shown on the payout invoice, and **the developer is responsible for remitting them**. The merchant's jurisdiction may require the developer to remit tax on app sales — [Shopify Help: Taxes on Partner sales](https://help.shopify.com/partners/getting-started/sales-taxes)
- [SOURCED, forum, unverified] EU developers report confusion. One was told Shopify acts as merchant of record, but payout slips lack per-customer VAT detail. A German tax adviser argued each merchant is the real customer. Shopify reportedly adds Canadian HST for partners who provide a business number — [Shopify Community: EU app devs VAT](https://community.shopify.com/t/how-eu-app-devs-are-managing-vat-gst-taxes-on-app-sales/370133); [community.shopify.dev: VAT/GST on payouts](https://community.shopify.dev/t/how-should-we-handle-vat-gst-on-shopify-partner-payouts/16592); [community.shopify.dev: tax payouts](https://community.shopify.dev/t/tax-payouts-by-shopify-for-our-shopify-app-using-your-built-in-simple-shopify-app-pricing/36845)
- [SOURCED, official] Partner payouts are always issued in USD. Non-USD payouts go through **Hyperwallet at a 0.50% fee**. If you take USD and convert yourself, your bank's or PayPal's rates apply — [Shopify Help: Getting paid (Partners)](https://help.shopify.com/partners/getting-started/getting-paid)

### Inferences
- [ESTIMATE] Effective take on $10k MRR under $1M lifetime: 2.9% processing ($290) + 0% share + 0.5% FX ($50) ≈ **3.4%**, about **$340/mo**. Above $1M lifetime it becomes 2.9% + 15% + 0.5% ≈ **18.4%**. Founders should model the crossover:
  - At ~$7k MRR (~1,000 merchants × ~$7 ARPU, illustrative) you pass $1M lifetime in about 12 years.
  - At ~$100k MRR (~5,000 merchants × $20 ARPU) you pass it in under a year, after which 15% becomes the largest single cost line, far above infra.
- [ESTIMATE] A USD account at Wise or Airwallex may convert for less than Hyperwallet's 0.5%, depending on tier. Not verified for 2026.
- [ESTIMATE] UK VAT: if Shopify (Canada) is treated as the customer, sales are likely B2B outside the UK scope (reverse charge or outside scope), so UK VAT registration may be needed only at the £90k threshold (threshold not verified this session) or voluntarily. Needs professional advice.

### Gaps
- I found no authoritative Shopify or HMRC statement on the VAT treatment of app revenue for UK developers. Shopify's Partner Program Agreement tax clauses were not fetched.
- The UK VAT registration threshold was not re-verified for 2026.
- Hyperwallet GBP availability for UK partners was not confirmed; the help page says methods vary by region.

---

## Summary cost sheet (all [ESTIMATE] unless a line above is sourced; USD, £ @1.30)

**One-off (pre-launch)**

| Item | Solo founder builds (DIY) | Outsourced build |
|---|---|---|
| Shopify App Store registration | $19 [SOURCED] | $19 |
| Dev stores | $0 [SOURCED] | $0 |
| MVP development | $0 cash (founder time) + AI tools | $8k–42k offshore/EE; $27k–120k UK/US |
| UI/UX design | $0–500 | $800–6,000 |
| Listing assets (screenshots, video) | $0–300 | $500–2,800 |
| UK Ltd incorporation | £100 (~$130) [SOURCED] | same |
| Trademark (UK, 1–2 classes) | £205–265 [SOURCED] | same |
| Legal docs (privacy policy, ToS, DPA) | £0–300 (generators) | £500–1,500 (solicitor) |
| **One-off total** | **~$700–2,000** | **~$10k–130k** |

**Monthly running costs by stage**

| Category | Pre-launch | ~100 merchants | ~1,000 merchants | ~5,000 merchants |
|---|---|---|---|---|
| Infra (section 1) | $0–40 | $55–105 | $135–510 | $610–2,350 |
| SaaS tooling (section 2) | $30–250 | $150–400 | $300–1,250 | $1,000–3,400 |
| Support staff | $0 | $0 | $800–1,500 | $2,500–6,000 |
| Accountant + insurance + compliance (monthly equivalent) | $70–200 | $100–250 | $150–400 | $300–900 |
| **Subtotal excl. Shopify fees** | **~$100–490** | **~$305–755** | **~$1,385–3,660** | **~$4,410–12,650** |
| GBP | ~£77–377 | ~£235–580 | ~£1,065–2,815 | ~£3,390–9,730 |
| Shopify fees on revenue | n/a | 2.9% + 0.5% FX | 2.9% + 0.5% FX | 2.9% + 0.5% FX; +15% once lifetime >$1M |

These exclude founder salary and any developer hires beyond the outsourced MVP. At 5,000 merchants, a realistic team (1–2 engineers, plus support) would add $10k–40k+/mo in payroll depending on location; this is not sourced.
