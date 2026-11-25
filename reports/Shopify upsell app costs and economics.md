# Code costs little; merchants decide the money

**Yes, it is viable, and the money risk is small. Distribution is the risk.** A solo UK founder who writes the code can launch a post-purchase and Thank-you-page upsell app competing with "Essential Upsell & Cross Sell" for **about $1,500 (£1,150) in one-off cash**. A full first year, including about $7,200 of marketing, costs **roughly $14,000 (£11,000)**, excluding the founder's own living costs. Running costs stay small at every stage: about $300–750/month at 100 merchants and $1,400–3,700/month at 1,000. Shopify takes only **2.9% processing and 0% revenue share on the first $1M of lifetime app revenue** ([shopify.dev](https://shopify.dev/docs/apps/launch/distribution/revenue-share)), so gross margins run near 85–90%. What decides the outcome is how many merchants install, convert and stay. My 24-month model, built on stated assumptions, ranges from a **pessimistic loss of about $8k** (83 paying stores, $2.3k MRR) through a **base case of $64k cumulative operating profit** (351 stores, $13.3k MRR, cash break-even in month 12) to an **optimistic $206k** (797 stores, $36k MRR). Recommended pricing is **free to $349/month on attributed upsell revenue**: close to Essential at the low end, with tiers above Essential's $2,500 ceiling where Zipify and AfterSell charge $99–$999. The numbers face four platform threats. Only about 40–65% of orders can see a post-purchase page (my estimate). Live access to the post-purchase API still needs manual approval. Shopify's own Product Network now monetises post-checkout pages. And the October 2026 delistings show Shopify will remove apps abruptly. Throughout the report, **[S]** marks a sourced figure and **[E]** marks my estimate. Currency conversions use an assumed £1 = $1.30, so check the live rate.

## Building it costs under £2,000 if you write the code yourself

Shopify's own one-off charges are trivial. App Store registration is a **one-time $19** per Partner account **[S]** ([shopify.dev](https://shopify.dev/docs/apps/launch/distribution/revenue-share)). Development stores are free **[S]** ([shopify.dev](https://shopify.dev/docs/storefronts/themes/best-practices/performance/testing-for-performance)). Plus sandbox stores are limited to Plus Partners **[S]** ([community.shopify.dev](https://community.shopify.dev/t/plus-sandbox-stores/1186)). That does not matter for v1, because post-purchase and Thank-you extensions can be built on free dev stores. UK company admin rose in 2026. Digital incorporation is now **£100** and the confirmation statement **£50/yr** from 1 February 2026 **[S]** ([gov.uk](https://www.gov.uk/government/news/companies-house-fees-are-changing-from-1-february-2026)). A UK trade mark is **£205 for one class plus £60 per extra class** from 1 April 2026 **[S]** ([Brodies](https://brodies.com/insights/ip-technology-and-data/uk-intellectual-property-office-to-increase-fees-from-april-2026/)).

The real choice is whether you write the code or pay someone to. Agencies quote **$5k–15k for a basic Shopify app MVP, $10k–25k for mid-complexity and $40k–80k+ for advanced** builds **[S]** ([Identixweb](https://www.identixweb.com/shopify-app-development-cost/)). Developer rates run **$25–50/hr in South Asia** **[S]** ([Ecommerce Fastlane](https://ecommercefastlane.com/how-much-does-it-cost-to-hire-a-shopify-developer/)) and **$60–250/hr in the US** by seniority **[S]** ([Black Belt Commerce](https://www.blackbeltcommerce.com/shopify-custom-development-cost/)). This app needs a one-click post-purchase offer, a Thank-you fallback, holdout testing, attribution, billing and Built for Shopify polish. I put that at **300–600 developer hours [E]**, or about $8k–24k offshore and $27k–90k from a UK or US senior freelancer.

| One-off pre-launch item | You write the code | Outsourced build | Basis |
|---|---|---|---|
| Shopify App Store registration | $19 | $19 | [S] |
| Dev stores | $0 | $0 | [S] |
| MVP development | $0 cash (founder time + $20–200/mo AI tools) | $8k–42k offshore/E. Europe; $27k–120k UK/US | [E] from sourced hourly rates |
| UI/UX design (Polaris admin, offer templates) | $0–500 | $800–6,000 | [E] |
| Listing assets (screenshots, demo video) | $0–300 | $500–2,800 | [E] |
| UK Ltd incorporation | £100 | £100 | [S] |
| Trade mark (classes 9 + 42) | £265 | £265 | [S] |
| Privacy policy, ToS, DPA | £0–300 (generator) | £500–1,500 (solicitor) | [E] |
| ICO data-protection fee | ~£52/yr | ~£52/yr | [E], not verified |
| **Total one-off** | **~$700–2,000 (£540–1,540)** | **~$10k–130k** | [E] |

Four fees come off app revenue. Shopify charges **2.9% processing on all app billing** and **0% revenue share up to $1M lifetime gross, then 15%**. The $1M counts from 1 January 2025, is calculated on gross and never resets **[S]** ([shopify.dev](https://shopify.dev/docs/apps/launch/distribution/revenue-share); [BetaKit](https://betakit.com/shopify-app-developers-will-no-longer-be-exempt-from-sharing-their-first-1-million-usd-in-revenue-every-year/)). Payouts are always in USD, and converting through Hyperwallet costs **0.5%** **[S]** ([Shopify Help](https://help.shopify.com/partners/getting-started/getting-paid)). Shopify adds applicable taxes to payouts and makes the developer responsible for remitting them **[S]** ([Shopify Help](https://help.shopify.com/partners/getting-started/sales-taxes)). Developers in Europe disagree on whether Shopify or each merchant is the VAT customer ([Shopify Community](https://community.shopify.com/t/how-eu-app-devs-are-managing-vat-gst-taxes-on-app-sales/370133)), so get an accountant's view before your first payout. In practice the effective fee is about **3.4% until $1M lifetime revenue, then about 18.4% [E]**. None of the three scenarios below gets near the $1M threshold within 24 months.

## Running costs stay small at every stage

The checkout path carries little traffic. At 100 merchants averaging 300–500 orders a month, the app handles roughly 150k requests a month, under 0.1 requests per second on average **[E]**. Infrastructure prices are low:

- Fly.io's smallest machine is **$2.19/mo** and its Managed Postgres starts at **$38/mo** **[S]** ([Fly.io](https://fly.io/pricing-update/)).
- Neon Postgres bills **$0.106/CU-hour with no minimum** **[S]** ([Neon](https://neon.com/pricing)).
- Upstash Redis costs **$0.20 per 100k commands** **[S]** ([Upstash](https://upstash.com/pricing/redis)).
- Cloudflare Workers start at **$5/mo** **[S]** ([Cloudflare](https://developers.cloudflare.com/workers/platform/pricing/)).

The 500 ms p95 checkout target is mostly an architecture problem, not a spending one: cache offer decisions and queue webhooks. Shopify can deliver webhooks to EventBridge as a buffer **[S]** ([Shopify Partners](https://www.shopify.com/partners/blog/shopify-eventbridge-integration)).

The lines that grow are tooling and, above all, support. Sentry Team is about **$26/mo** **[S]** ([Capterra](https://www.capterra.com/p/165426/Sentry/pricing/)). PostHog is free up to **1M events/month** **[S]** ([PostHog](https://posthog.com/pricing)). Crisp charges per workspace at **$45 / $95 / $295** a month **[S]** ([CostBench](https://costbench.com/changelog/crisp-price-increase-2026-02/)). Intercom costs **$29/seat** plus **$0.99 per Fin AI resolution** **[S]** ([Drag](https://dragapp.com/blog/intercom-pricing/)). An offshore support agent costs **$500–1,800/mo** **[S]** ([VA Masters](https://vamasters.com/outsourcing-cost-by-function-price-guide/)). A UK limited-company accountant runs **£60–150 + VAT/mo** **[S]** ([Sleek](https://sleek.com/uk/resources/cost-of-contractor-accounting/)). Professional indemnity insurance starts around **£92/yr**, with cyber cover as a **£156/yr** add-on **[S]** ([Simply Business](https://www.simplybusiness.co.uk/business-insurance/software-developers-insurance/)).

| Monthly running cost (USD) | Pre-launch | ~100 merchants | ~1,000 merchants | ~5,000 merchants |
|---|---|---|---|---|
| Infra: compute, Postgres, Redis, analytics store, backups | $0–40 | $55–105 | $135–510 | $610–2,350 |
| SaaS tooling: Sentry, logs, PostHog, Crisp, email, docs, status page, AI coding tools | $30–250 | $150–400 | $300–1,250 | $1,000–3,400 |
| Support staff | $0 (founder) | $0 (founder) | $800–1,500 (1 offshore agent) | $2,500–6,000 (2–4 agents) |
| Accountant, insurance, compliance (monthly equivalent) | $70–200 | $100–250 | $150–400 | $300–900 |
| **Subtotal** | **$100–490** | **$305–755** | **$1,385–3,660** | **$4,410–12,650** |
| **GBP** | **£77–377** | **£235–580** | **£1,065–2,815** | **£3,390–9,730** |
| Revenue at $35 blended ARPU [E] | — | ~$3,500 MRR | ~$35,000 MRR | ~$175,000 MRR |
| Costs as % of revenue | — | 9–22% | 4–10% | 3–7% (+15% revenue share once past $1M lifetime) |
| Not included | Founder salary | Founder salary | Founder salary; optional pen test £3k–10k | 1–2 engineers, $10k–40k+/mo payroll [E] |

All rows are **[E]** totals built from the sourced unit prices above. The largest gap is that I found no 2026 founder disclosure of actual costs at 1,000 or 5,000 merchants, so those columns are modelled, not reported. At 5,000 merchants and $35 ARPU you would pass the $1M lifetime threshold within about six months. From then on, Shopify's **15% revenue share becomes the single biggest cost**, far larger than infrastructure.

### Year-one budget (base case)

The base-case year assumes three months of building and nine months live. Marketing follows a lean, founder-led plan: community work, cold email, then App Store ads from month 7 ([acquisition benchmarks](https://moderninbound.com/blog/cold-email-for-shopify-app-developers)).

| Year-one line (months 1–12) | USD | GBP | Basis |
|---|---|---|---|
| One-off setup (Ltd, trade mark, legal templates, listing assets, design) | $1,500 | £1,150 | [S] fees + [E] |
| Infrastructure ($30/mo pre-launch, then ~$40 + $0.30 per paying merchant) | $600 | £460 | [E] |
| Tooling and AI coding tools | $2,300 | £1,770 | [E] |
| Accountant, insurance, ICO, confirmation statement | $1,800 | £1,385 | [S] unit prices |
| Marketing: $400/mo for months 4–6, $1,000/mo for months 7–12 (StoreLeads + Instantly, App Store ads at $10–40/day, 1–2 newsletter tests) | $7,200 | £5,540 | [E] |
| Shopify 2.9% + FX 0.5% + affiliate 25% share on ~12% of revenue | $800 | £620 | [S] rates, [E] volume |
| **Total cash out** | **~$14,200** | **~£10,900** | |
| Base-case revenue in year one | ~$14,800 | ~£11,400 | [E] |
| **Recommended runway** (adds contingency and a 30–50% slower ramp) | **$20,000** | **~£15,000** | [E] |

A "growth-funded" plan would spend **$30k–60k** a year on marketing instead, adding $50–100/day App Store ads, regular newsletter slots and a part-time writer **[E]**. Hold that back until paid channels show CAC payback inside six months.

## Price on attributed revenue, with tiers above Essential's $2,500 cap

The category uses three pricing models.

- **Store order volume:** ReConvert/Upsell.com shows Free up to 50 orders, then **$9.99 / $19.99 / $39.99** for 51–500 orders **[S]** ([App Store](https://apps.shopify.com/reconvert-upsell-cross-sell)). The earlier "from $4.99" figure is outdated.
- **Base fee plus per-order fee:** AfterSell Post-purchase charges **$34.99 + $0.05 per order above 500, capped at $999.99** **[S]** ([AfterSell billing](https://aftersell.mintlify.app/aftersell/aftersell_billing_pricing)).
- **App-attributed upsell revenue:** Essential charges Free up to $100, **$9.99 to $500, $19.99 to $1,000 and $39.99 to $2,500**, with no published tier above that **[S]** ([listing](https://apps.shopify.com/essential-post-purchase-upsell)). Zipify OCU runs **$9.95 to $999**, falling from about a 12% effective take at $200 of upsell revenue to under 1% at the cap **[S]** ([App Store](https://apps.shopify.com/zipify-oneclickupsell)). Kaching caps at **$299** above $50k/mo of added revenue **[S]** ([Kaching listing](https://apps.shopify.com/bundle-deals)).

What merchants will pay depends on the extra revenue they see. At $60 AOV and 1,000 orders a month, a 4–5% take rate gives about $1,000–1,200 a month in upsell revenue **[E]**. Vendor take-rate claims vary about 3x around **ReConvert's 4.7% figure** ([Zipchat](https://www.zipchat.ai/blog/post-purchase-upsell-strategies)). Competitors charge that merchant **$35–60**, which works out to 10–20% of the incremental gross profit **[E]**.

I recommend matching Essential below $1,000 of attributed revenue, so Essential's users have nothing to lose by switching. Then add the tiers Essential lacks, priced well below Zipify and AfterSell at mid-volume.

| Plan | Price/mo | Attributed upsell revenue/mo | Effective take at cap | What's included |
|---|---|---|---|---|
| Free | $0 | up to $150 | — | Thank-you/Order-status offers, 1 post-purchase offer, small "powered by" badge |
| Starter | $19 | up to $1,000 | 1.9% | Unlimited offers on both surfaces, auto-fallback to Thank-you page for wallet and BNPL orders |
| Growth | $49 | up to $4,000 | 1.2% | Downsells, multi-step funnels, A/B and **holdout (incremental-lift) testing** |
| Pro | $99 | up to $10,000 | 1.0% | Rules by segment/market, priority support, CSV/Klaviyo export |
| Scale | $199 | up to $30,000 | 0.7% | Concierge setup, custom offer design |
| High-volume cap | $349 | above $30,000 | <1.2% | Hard cap, so no merchant ever pays more, plus an SLA |

The table carries 14-day trials, a yearly plan at two months free, and a **50% lifetime "founding merchant" discount** for the first 50 stores. That discount must not be tied to reviews: since July 2026 any incentive for a review can get a large share of an app's reviews removed **[S]** ([shopify.dev changelog](https://shopify.dev/changelog/strengthening-trust-in-app-store-reviews)). A plan mix of about 65% Starter, 25% Growth, 7% Pro and 3% above gives a **mature blended ARPU of about $39 [E]**. The base model uses $28 rising to $38.

The billing mechanics affect the price design. Shopify's managed **App Pricing supports up to 8 public plans and usage meters, but does not support usage caps** and prices only in USD **[S]** ([shopify.dev](https://shopify.dev/docs/apps/launch/billing/managed-pricing)). The **Billing API** supports a recurring fee plus a usage line with a `cappedAmount` per 30-day cycle. It sends a webhook at 90% of the cap, and raising the cap requires merchant approval **[S]** ([shopify.dev](https://shopify.dev/docs/apps/launch/billing/subscription-billing/create-usage-based-subscriptions); [update cap](https://shopify.dev/docs/apps/launch/billing/subscription-billing/update-max-charge)). Caps build merchant trust in this category, so use the Billing API with the $349 cap. If App Review insists on App Pricing, ship the six plans above as fixed tiers with in-app upgrade prompts. Before you build, confirm that a new public app can still choose the Billing API.

## Unit economics hold if monthly churn stays near 5%

No Shopify-specific dataset with a stated methodology exists, so these are directional benchmarks. Consultant figures put **billed-trial install-to-paid at 25–35% healthy and under 15% a warning**, with median trial-to-paid at 15–20% ([Taylor Sicard](https://taylorsicard.com/blog/shopify-ecosystem-benchmark-report-2026)). Monthly revenue churn runs **2–4% early, 1–2% for mature sticky apps, and above 5% sustained is a red flag**. The average app loses about 30% of revenue a year ([Taylor Sicard](https://taylorsicard.com/blog/shopify-app-churn-benchmark)). Early uninstalls are brutal: about **14% uninstall within 24 hours and only ~51% are active at day 30** ([Marmeto](https://marmeto.com/blogs/elevate/shopify-app-customer-lifetime-value), unverified). Shopify's own guidance is to keep monthly churn under 5% ([Shopify Partners](https://www.shopify.com/partners/blog/app-metrics)). Expect a January uninstall bump after BFCM, which developers report anecdotally ([community.shopify.dev](https://community.shopify.dev/t/why-did-app-uninstalls-increase-between-december-and-january/6222)).

| Unit metric [E] | Pessimistic | Base | Optimistic |
|---|---|---|---|
| Install-to-paid | 15% | 22% | 28% |
| Blended ARPU (month 4 → month 24) | $22 → $28 | $28 → $38 | $30 → $45 |
| Gross margin after Shopify 3.4%, affiliates, infra and support | ~85% | ~88% | ~90% |
| Monthly paid churn | 7% | 5% | 4% |
| Average paid lifetime | ~14 months | ~20 months | ~25 months |
| **LTV** (ARPU × margin × lifetime) | **~$300** | **~$580** | **~$860** |
| Blended cash CAC in year 2 (marketing ÷ new paid merchants) | ~$100 | ~$65 | ~$55 |
| LTV : CAC | 3 : 1 | 9 : 1 | 16 : 1 |
| CAC payback | ~5 months | ~2 months | ~1.5 months |

The blended CAC looks low because the model assumes most installs come from organic App Store search. That is the most important assumption in the whole report. Paid channels cost far more per merchant, as the table below shows. A single published App Store ads dataset, for a chatbot app, shows **median bids of $1.10–1.40 and a 26.5% click-to-install rate** ([Arvio](https://arvio.a.xyz/blog/shopify-app-store-ads-benchmarks)). "Upsell" is contested by **1,946 ranking apps** ([AppJubilee](https://www.appjubilee.io/tools/shopify-app-keyword-research/upsell)), so I expect head-term CPCs of $2–8.

| Channel | Sourced inputs | CAC per paying merchant [E] | Payback at $29 gross profit/mo [E] |
|---|---|---|---|
| Founder-led community and concierge onboarding | Kaching and WideBundle precedent ([Starter Story](https://www.starterstory.com/kaching-appz-breakdown)) | ~$0 cash, 5–15 hrs/week | Immediate |
| Cold email (StoreLeads $250 + Instantly ~$40–100/mo) | 4–8% reply rate is healthy; one case got 31 paying from 500 emails ([Moderninbound](https://moderninbound.com/blog/cold-email-for-shopify-app-developers); [ColdIQ](https://coldiq.com/blog/storeleads-pricing)) | $15–60 | 0.5–2 months |
| Shopify App Store ads | $5/day minimum; CPC auction weighted by relevance ([Shopify](https://www.shopify.com/partners/blog/app-store-ads)) | $40–200+ | 1.5–7 months |
| Affiliates and agencies | 20–30% recurring is the norm: Bold 20% for 3 years, Candy Rack 25% lifetime ([Bold](https://boldcommerce.com/shopify/bold-apps-affiliate-program-shopify); [Digismoothie](https://www.digismoothie.com/cs/blog/partner-program)) | $90–225, paid out of revenue | No cash risk |
| Newsletter sponsorship | WebRetailer $90 per 1k opens; B2B newsletters $50–150 CPM ([Dupple](https://dupple.com/learn/best-ecommerce-and-retail-newsletters-to-advertise-in)) | $100–500+ | 3–17 months |
| Google or Meta ads | Meta sample: $225 per paying merchant ([Ranksy](https://ranksyapp.com/guides/shopify-app-marketing)) | $150–400 | 5–14 months |

The rule that follows: keep paid spend to channels with payback under six months, roughly CAC below $175 at base ARPU. Fund everything else with time, not cash.

## Three scenarios: a £6k loss, £49k profit or £158k profit in 24 months

The model starts in month 1 with building. The Thank-you-page offer launches in month 4, and post-purchase follows once Shopify grants access. Paying merchants each month equal the previous month's paying merchants × (1 − churn) + installs × install-to-paid. Installs ramp linearly from launch to month 24. Costs follow the stage table. Support staff start at 400 paying merchants. Affiliates take 3% of revenue from month 9. **Founder salary, corporation tax and any outsourced build are excluded**, so "profit" means cash left for the founder before tax. All figures are **[E]**.

| Assumption | Pessimistic | Base | Optimistic |
|---|---|---|---|
| Installs/month, month 4 → month 24 | 15 → 70 | 35 → 180 | 60 → 300 |
| Install-to-paid | 15% | 22% | 28% |
| Monthly paid churn | 7% | 5% | 4% |
| ARPU, month 4 → month 24 | $22 → $28 | $28 → $38 | $30 → $45 |
| Marketing/month: months 4–6 / 7–12 / year 2 | $400 / $1,000 / $800 | $400 / $1,000 / $2,000 | $400 / $1,000 / $3,500 |

| Result [E] | Pessimistic | Base | Optimistic |
|---|---|---|---|
| Paying merchants, month 12 | 28 | 108 | 239 |
| MRR, month 12 | $685 | $3,460 | $8,620 |
| Paying merchants, month 24 | 83 | 351 | 797 |
| MRR, month 24 | $2,325 | $13,330 | $35,860 |
| ARR run-rate, month 24 | $28k (£21k) | $160k (£123k) | $430k (£331k) |
| Monthly costs, month 24 | $1,390 | $3,450 | $7,660 |
| Cumulative revenue, 24 months | $21k | $115k | $298k |
| **Cumulative operating profit, 24 months** | **−$8.0k (−£6.2k)** | **+$63.6k (+£48.9k)** | **+$205.9k (+£158k)** |
| First month with monthly profit | Month 18 | Month 8 | Month 5 |
| **Cumulative cash break-even** | **~Month 30** | **Month 12** | **Month 8** |
| Peak cash hole | −$11.6k (£8.9k) | −$3.7k (£2.9k) | −$2.7k (£2.1k) |

**Operating break-even comes at about $1.3–1.5k MRR, or 45–55 paying merchants.** Covering a modest £36k founder salary (about $3.9k/month) on top of costs needs roughly **$5.5–6k MRR, or 170–200 paying merchants**. The base case gets there around months 16–18, which fits indie precedent:

- WideBundle went from **$3k to $10k MRR in about seven months in 2020** at $16/month ([Starter Story](https://www.starterstory.com/stories/widebundle)).
- Another bundle app reported **$25k MRR within a year** ([IndieHackers](https://www.indiehackers.com/post/how-we-validated-grew-a-shopify-app-to-25k-mo-in-less-than-a-year-159f82699c)).

Those were less crowded times, so I treat WideBundle-like growth as the optimistic case, not the base. With an outsourced build, add $15k–60k to every scenario's cash hole. That turns the base-case break-even into roughly months 16–26, and the pessimistic case never recovers the outlay.

**Exit value** depends on trailing profit, and buyers discount single-platform products. Ecommerce businesses sold on Flippa in H1 2026 went for an **average 1.55x profit** ([Flippa](https://flippa.com/blog/shopify-valuation-multiples-in-2026-real-data-from-sold-deals/)). Bootstrapped SaaS on Acquire.com has a **median of about 4.5x profit for $250k–1M deals**. A Shopify app at $500k ARR is estimated at **3.5–5x ARR** ([Taylor Sicard](https://taylorsicard.com/blog/shopify-app-worth-500k-arr)). A **30–50% platform-dependency discount** is common ([Startupa.ge](https://startupa.ge/blog/how-much-is-my-business-worth)). Applying 3–5x to trailing-12-month profit at month 24 gives:

- **Pessimistic:** about $2k, so essentially only an asset sale.
- **Base:** **$190k–320k (£145k–245k)**.
- **Optimistic:** **$560k–930k (£430k–715k)**. That rises toward $1.2M+ if a further year of run-rate profit is proven.

A clean exit at a higher multiple needs more than two years of history and churn below 3%.

## Platform rules threaten the numbers more than costs do

**The post-purchase page reaches only part of a store's orders.** Shopify does not show it for wallets (Apple, Google and Amazon Pay), installments (Klarna, Affirm, Afterpay), gift cards or "any payment method other than a credit card". It also skips CVV-retaining gateways, duties with multi-currency, local delivery and non-Online-Store orders. **Only one post-purchase app can be active per store** ([shopify.dev](https://shopify.dev/docs/apps/build/checkout/product-offers/post-purchase)). The new notes correct the earlier read on two payment methods:

- **Shop Pay:** regular vaulted-card Shop Pay *is* supported, while Shop Pay Installments is not.
- **PayPal:** PayPal Express works only with Reference Transactions, and then only for the first offer. PayPal Wallet is excluded ([AfterSell docs](https://aftersell.mintlify.app/aftersell/payment_methods)).

Vendors still disagree about the accelerated "Buy with Shop Pay" button ([Avada](https://docs.avada.io/aov-post-purchase-upsell/reference/shopify-limitations-and-considerations-for-post-purchase-checkout-extensions)), so test it on a dev store. Shop Pay GMV grew about 50% year on year in Q3 2026 ([ppc.land](https://ppc.land/shopify-revenue-gains-32-to-3-7bn-as-ai-referred-orders-rise-3-3x/)). Shop Pay is therefore the largest eligible bucket, and I estimate **40–65% of Online Store orders** can see the page **[E]**. That is why the Thank-you/Order-status block, which works on every payment method and on Basic plans and above ([Shopify Help](https://help.shopify.com/en/manual/checkout-settings/customize-checkout-configurations/checkout-upgrade-guide)), is a revenue requirement, not an extra.

**Getting access is a delay, and the risk falls on cash flow.** Live-store post-purchase use still needs an access request ([shopify.dev](https://shopify.dev/docs/apps/build/checkout/product-offers/post-purchase)). In June 2026 one app was rejected repeatedly because the reviewer placed an international order, and it ended up under a **"temporary submission suspension"**. Shopify staff said there was "no guarantee the review can be expedited" ([community.shopify.dev](https://community.shopify.dev/t/post-purchase-extension-review/35217)). Organisations created only in the new Dev Dashboard report that the access card is missing ([community.shopify.dev](https://community.shopify.dev/t/how-to-request-post-purchase-extensions-access-from-the-new-dev-dashboard-no-legacy-partner-dashboard/35924)). Launch the Thank-you product first and write reviewer instructions for a domestic, single-currency card order. Each month of delay costs the base case roughly one month of the ramp.

**Shopify's native threat sits in the ad-revenue layer, not the upsell builder.** Product Network, launched 10 December 2025, places other merchants' products on surfaces including **post-checkout pages** and pays the host merchant commission. It is limited to US/Canadian stores on Shopify Payments with 100+ orders ([ppc.land](https://ppc.land/shopify-launches-cross-merchant-product-network-blurring-store-boundaries/)). The Spring '26 Edition, previewed as "Summer '26", focused on AI and agentic commerce and shipped **no native upsell, bundle, Thank-you or post-purchase builder** ([Shopify](https://www.shopify.com/news/spring-26-edition-merchant)). That corrects third-party claims of native "predictive cross-sell blocks".

Thank-you-page ad networks pay merchants **$0.20–0.50 per transaction**: Rokt claims 20–40 cents ([Rokt](https://www.rokt.com/blog/own-your-commerce-with-rokt-how-shopify-businesses-can-unlock-enterprise-level-revenue-streams)) and Rebuy Monetize $0.20–0.35+ ([Rebuy](https://help.rebuyengine.com/en/articles/11204799-rebuy-monetize-overview-and-faqs-for-shopify-merchants)). AfterSell's "up to $0.80" is a best case. None of these networks discloses the app's share, and they serve only US, Canada and UK shoppers. At the base case's ~351 merchants × ~400 orders, each $0.01 per order the app keeps is worth only about **$1.4k/month [E]**. Treat ads as a later add-on that subsidises the free plan, not as a revenue line. Some rivals, CleanUpsell for example, market "no third-party ads" as a feature ([App Store](https://apps.shopify.com/cleanupsell?src=site)).

**Delistings show how abruptly revenue can vanish.** A fake-checkout script injected through **Selleasy** reportedly led to mass delistings in October 2026. Selleasy was off the App Store from about 23 to 30 October ([Section.store](https://section.store/blogs/store-design-optimisation/selleasy-alternatives)). A competitor blog also lists ReConvert/Upsell.com as delisted on 22 October ([Digismoothie](https://www.digismoothie.com/blog/shopify-checkout-hack)). **That ReConvert claim is unverified.** It comes from one competitor source with no Shopify statement, and the listing still showed live pricing and 3,154 reviews ([App Store](https://apps.shopify.com/reconvert-upsell-cross-sell)). Do not plan around inheriting its base. Order-status script tags stopped running on non-Plus stores on **26 August 2026**, and storefront script injection ends on **1 March 2027** ([shopify.dev](https://shopify.dev/docs/apps/build/online-store/script-tag-deprecation/order-status)). Build only on extensions and inject no scripts near checkout. Checkout X shows the downside: it reportedly reached about **€600k MRR from 6,000 merchants** before platform changes killed it ([LinkedIn](https://www.linkedin.com/pulse/bootstrapping-600k-mrr-getting-killed-shopify-story-x-ruslan-leteyski)).

## Conclusion

Money is not what limits this business. Under £2k of setup and £11k of first-year spend buys a credible attempt, and costs stay below 15% of revenue up to about 5,000 merchants. The swing variable is organic install volume combined with churn. The gap between the pessimistic and optimistic cases comes almost entirely from installs per month and from whether churn lands at 7% or 4%. Spending only changes the shape of each curve, not which scenario you end up in. The financial plan should therefore be built around cheap, fast tests of those two numbers.

Before writing code, get 5+ merchants to commit to a founding price. After launch, set two go/no-go checkpoints:

- **Month 9:** at least 60 paying stores. Below that, you are on the pessimistic path.
- **Month 12:** monthly churn of 5% or less.

If either fails, cut paid marketing to zero and keep the app as a low-cost side business rather than scaling spend. If both pass, the base case's roughly $13k MRR by month 24 is realistic, which means about £50k of cumulative profit and a sellable asset worth an estimated £145k–245k. The tiers above Essential's $2,500 ceiling, priced below Zipify and AfterSell, are where higher ARPU, and the optimistic case, become reachable.
