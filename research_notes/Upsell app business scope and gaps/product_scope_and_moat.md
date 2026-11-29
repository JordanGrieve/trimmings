# Product Scope, Operations, and Defensibility for a Shopify Post-Purchase + Thank-You Page Upsell App (2026)

Research date: 2026-11-24. App Store listing data was fetched live on this date, so ratings, review counts and prices are a snapshot. Third-party blog figures are marked as such. Anything not sourced is in Gaps or labelled as an inference.

## Q1. Feature matrix across the leading post-purchase apps (to define MVP / v2 / later)

### Takeaway
The leaders are no longer post-purchase-only apps. AfterSell (now Rokt), Zipify OCU, Upsell.com (ex-ReConvert) and Candy Rack all bundle cart drawer, product-page, checkout (Plus), post-purchase and thank-you page placements, plus AI recommendations and A/B testing. The low-price challengers Essential and Kaching are narrower, with A/B testing only partly present. Two things are close to table stakes now: AI or "agent" setup (ChatGPT, Claude, Sidekick), and third-party ad offers on the thank-you page (Rokt Thanks, Zipify PostProfit). None of the listings mentions a holdout or incrementality test, which makes it the clearest open slot.

### Cited Findings

**AfterSell (Rokt)**: 4.9 from 1,139 reviews. Launched 2019-12-31. Plans are Post-Purchase $34.99/mo, Pre-Purchase $59.99/mo, and Complete $79.99/mo with a 30-day trial; the free plan is for dev stores only — [Shopify App Store: AfterSell](https://apps.shopify.com/aftersell)
- Post-purchase one-click upsells, downsell funnels, and "Smart Funnel AI" for choosing offers. Checkout upsells (Plus only). Thank-you page upsells, cross-sells and reviews. "Rokt Thanks" third-party offers on the thank-you page, earning "up to $0.80 per order" — [AfterSell listing](https://apps.shopify.com/aftersell)
- AI cart builder with 18+ blocks, rewards bar, free gifts, subscription upgrades, FBT, multi-currency, multi-language, custom CSS/HTML, A/B and multivariate testing, and "optimization suggestions" — [AfterSell listing](https://apps.shopify.com/aftersell)
- Integrations: Shopify Flow, Klaviyo, Nosto, ReCharge, Skio, UpCart, Yotpo, and checkout and customer-account extensions — [AfterSell listing](https://apps.shopify.com/aftersell)
- Support is provided by Rokt through an Intercom help center. The listing language is English only — [AfterSell listing](https://apps.shopify.com/aftersell)

**Zipify One Click Upsell (OCU)**: 4.6 from 580 reviews (5% one-star). Launched 2020-10-09. Built for Shopify — [Shopify App Store: Zipify OCU](https://apps.shopify.com/zipify-oneclickupsell)
- Six placements: post-purchase, pre-purchase, product page, in-cart, checkout (Plus), and thank-you page — [Zipify OCU listing](https://apps.shopify.com/zipify-oneclickupsell)
- Funnels can be built "by chatting with ChatGPT or Claude", and Shopify Sidekick, ChatGPT or Claude can set up and optimize upsells — [Zipify OCU listing](https://apps.shopify.com/zipify-oneclickupsell)
- "PostProfit" puts partner-brand offers on the thank-you page (Disney+, Hulu), claimed at up to $0.80 profit per order — [Zipify OCU listing](https://apps.shopify.com/zipify-oneclickupsell)
- Also included: cart drawer, countdown timers, shipping estimator, free-shipping bar, tiered rewards, dynamic AI offers, subscription upgrade offers, A/B testing and funnel analytics. Integrations: Klaviyo, Omnisend, Recharge, Skio, Zipify Pages — [Zipify OCU listing](https://apps.shopify.com/zipify-oneclickupsell)
- Pricing is based on upsell revenue: $9.95/mo up to $200 of upsell revenue; $25–$99 for $200–$2,500; $149 above $2,500, capped at $999/mo. "Never pay for order volume" — [Zipify OCU listing](https://apps.shopify.com/zipify-oneclickupsell)
- The listing claims 24/7 support on all plans including the trial — [Zipify OCU listing](https://apps.shopify.com/zipify-oneclickupsell)

**Upsell.com (ex-ReConvert)**: 4.8 from 3,154 reviews. Launched 2018-09-26 — [Shopify App Store: Upsell.com](https://apps.shopify.com/reconvert-upsell-cross-sell)
- Placements: product page, cart, thank-you page, order status page, and checkout (Plus). One-click post-purchase funnels — [Upsell.com listing](https://apps.shopify.com/reconvert-upsell-cross-sell)
- AI recommendations, FBT, bundles, quantity breaks, warranties, shipping protection, gift wrap, countdown timers, A/B testing, segmentation, and a drag-and-drop editor. Works with Shopify Subscriptions and supports multiple languages. Integrations: Flow, Klaviyo, Loox, Stamped, Ali Reviews — [Upsell.com listing](https://apps.shopify.com/reconvert-upsell-cross-sell)
- Migration tools for switching from Rebuy, Aftersell, Selleasy or Upcart — [Upsell.com listing](https://apps.shopify.com/reconvert-upsell-cross-sell)
- Free up to 50 orders or $50 of upsell revenue, then $9.99 / $19.99 / $39.99 for 51–100 / 101–200 / 201–500 orders — [Upsell.com listing](https://apps.shopify.com/reconvert-upsell-cross-sell)
- The listing does not mention surveys, reorder or birthday widgets (ReConvert's historical thank-you page features), or multi-currency. This may be a listing omission rather than a missing feature — [Upsell.com listing](https://apps.shopify.com/reconvert-upsell-cross-sell)

**Essential Upsell & Cross Sell**: 5.0 from 2,524 reviews. Launched 2024-06-10. Developer is Essential Bundles & Upsells (Vilnius address) — [Shopify App Store: Essential](https://apps.shopify.com/essential-post-purchase-upsell)
- Product page, cart drawer and cart page, and post-purchase upsells and add-ons. FBT bundles, BOGO, volume discounts, AI recommendations, multi-currency, translations, drag-and-drop editor, analytics. The listing does not mention downsells, thank-you page, order status, A/B testing, timers or subscriptions — [Essential listing](https://apps.shopify.com/essential-post-purchase-upsell)
- Pricing is capped by revenue: Free up to $100; $9.99 up to $500; $19.99 up to $1,000; $39.99 up to $2,500. App UI in 20 languages — [Essential listing](https://apps.shopify.com/essential-post-purchase-upsell)
- Only one post-purchase app can be active at a time; the merchant selects it under Settings > Checkout — [Essential help center](https://essentials-docs.helpscoutdocs.com/article/86-post-purchase-page-setup-guide)

**Kaching Post Purchase Upsell**: 5.0 from 458 reviews. Launched 2024-02-28. Same Vilnius-based group as Essential/Kaching Bundles — [Shopify App Store: Kaching PP](https://apps.shopify.com/kaching-post-purchase-upsell)
- Post-purchase upsell and downsell funnels, checkout upsells, and thank-you page upsells. Targeting by minimum order value and UTM tags. AI recommendations. A/B tests (shown in screenshots). 11 UI languages. Integrations: Kaching Bundles, Kaching Subscriptions, Sidekick, ChatGPT, Claude — [Kaching PP listing](https://apps.shopify.com/kaching-post-purchase-upsell)
- Pricing is $4.99 / $7.99 / $19.99 per month for 99 / 199 / 499 orders — [Kaching PP listing](https://apps.shopify.com/kaching-post-purchase-upsell)
- A 2026 reviewer said an update removed many features from the previous version and called the thank-you page options limited — per search summary of [Kaching reviews](https://apps.shopify.com/kaching-post-purchase-upsell) (not independently verified)

**Candy Rack (Digismoothie)**: 5.0 from 269 reviews. Launched 2018-10-17. Based in Prague — [Shopify App Store: Candy Rack](https://apps.shopify.com/candyrack)
- Eight placements including post-purchase, checkout and thank-you page. Cart drawer, volume bundles, "Candy Rack AI or Google Gemini" offer selection. A/B testing only via the Intelligems integration. Multi-currency, 13 UI languages, integrations with Translate & Adapt, PageFly, Flow and Sidekick. Subscriptions are not mentioned — [Candy Rack listing](https://apps.shopify.com/candyrack)
- Lite $29.99 (0–50 orders), Starter $39.99 (51–200), Growth $59.99 (201–500). 8-day trial plus 60-day money-back guarantee. 24/7 chat and email on paid plans — [Candy Rack listing](https://apps.shopify.com/candyrack)
- A third-party tracker reports Candy Rack installs down 22.2% year over year — [StoreLeads](https://storeleads.app/reports/shopify/app/candyrack) (third-party estimate)

**Rebuy (post-purchase part)**: When fetched on 2026-11-24, the `apps.shopify.com/rebuy` listing said "This app is not currently available on the Shopify App Store" and showed no rating or features — [Shopify App Store: Rebuy](https://apps.shopify.com/rebuy). A separate review page shows 818 reviews — [Rebuy reviews](https://apps.shopify.com/reviews/2208550). The listing status is unclear; the URL may have moved.
- Rebuy's BFCM 2025 recap reports $2.98M of post-purchase revenue and $2.09M of new subscription revenue on Black Friday. These are gross attributed figures, not holdout-based — [Rebuy BFCM 2025](https://www.rebuyengine.com/blog/bfcm-2025)
- Rebuy's A/B testing covers its own surfaces (Smart Cart, recommendations, flows), according to a competitor comparison page (vendor-written) — [Intelligems vs Rebuy](https://www.intelligems.io/compare/rebuy)

**Platform constraints that shape every product**
- A customer can accept at most three post-purchase offers per checkout — [Shopify dev: product offers](https://shopify.dev/docs/apps/build/checkout/product-offers)
- Post-purchase extension network calls must complete within 2 seconds. Pre-render data should be fetched and cached in ShouldRender through the storage API — [Shopify dev: UX for post-purchase offers](https://shopify.dev/docs/apps/build/checkout/product-offers/ux-for-post-purchase-product-offers)
- Checkout UI extensions load JS bundles on every checkout pageview, even when not placed on an active surface. An extension that targets both checkout and the thank-you page runs on both — [Shopify dev: optimize checkout extensions](https://shopify.dev/docs/storefronts/themes/best-practices/performance/optimize-checkout-extensions.md)

### Condensed matrix (Y = listed; ~ = partial or via integration; ? = not mentioned on listing)

| Feature | AfterSell | Zipify OCU | Upsell.com | Essential | Kaching PP | Candy Rack |
|---|---|---|---|---|---|---|
| Post-purchase one-click | Y | Y | Y | Y | Y | Y |
| Downsell / multi-step funnel | Y | ? | Y (funnels) | ? | Y | ? |
| Thank-you page offers | Y | Y | Y | ? | Y | Y |
| Order status page | ? (cust. accounts ext.) | ? | Y | ? | ? | ? |
| Third-party ad offers on TY page | Y (Rokt Thanks) | Y (PostProfit) | ? | ? | ? | ? |
| AI recs / AI funnel | Y | Y (LLM-built funnels) | Y (1-click AI setup) | Y | Y | Y (Gemini) |
| LLM / Sidekick agent setup | ? | Y | ? | ? | Y | Y (Sidekick) |
| A/B testing | Y (+multivariate) | Y | Y | ? | Y | ~ (Intelligems) |
| Holdout / incrementality | ? | ? | ? | ? | ? | ? |
| Targeting rules | Y | Y | Y (segmentation) | Y | Y (AOV, UTM) | Y |
| Subscriptions | Y (Recharge, Skio) | Y (Recharge, Skio) | Y (Shopify Subs) | ~ (own subs app) | ~ (Kaching Subs) | ? |
| Multi-currency | Y | ? | ? | Y | ? | Y |
| Translations | Y | Y | Y | Y (20 UI langs) | Y (11) | Y (13) |
| Countdown timers | ? | Y | Y | ? | ? | ? |
| Cart drawer | Y | Y | Y | Y | N (separate app) | Y |
| Klaviyo | Y | Y | Y | ? | ? | ? |
| Page builders | ? | Y (Zipify Pages) | ? | Y (PageFly) | ? | Y (PageFly) |
| Entry paid price | $34.99 | $9.95 | $9.99 (free ≤50 orders) | $9.99 (free ≤$100) | $4.99 | $29.99 |

### Inferences
- **MVP (to be credible against Kaching/Essential at $5–20):** one-click post-purchase offers with a downsell step; rules on cart contents, AOV, tags and UTM; product-based and "bought-together" recommendations; thank-you page and order status page upsell widget; multi-currency (Markets) and translations; discount per offer; templates; basic analytics; Klaviyo event push. Respect the 3-offer cap and the 2-second network budget.
- **v2:** native A/B testing, then a **holdout / incrementality** report. That is the wedge nobody advertises. Next would be thank-you page survey and reorder widgets, subscription-upgrade offers (Recharge, Skio, Shopify Subscriptions), LLM or Sidekick-driven funnel setup, and migration importers. Upsell.com already ships importers.
- **Later:** a cart drawer (crowded), checkout upsells (Plus only), a third-party ad network on the thank-you page. Rokt and Zipify already monetize that slot, and a new entrant lacks advertiser demand.
- Shopify POS support: no listing mentions POS for post-purchase. It looks irrelevant to this category (inference).

### Gaps
- Exact feature lists for downsells and order status in Zipify, Essential and Candy Rack come from listings only. Help docs and changelogs were not fetched because of the tool budget, and "?" may mean the feature exists but isn't listed.
- Rebuy's current listing status and its post-purchase feature list could not be confirmed.
- No source confirmed GA4 integration for any of these apps.

## Q2. Onboarding flow and time-to-first-offer

### Takeaway
The leaders compete on "minutes to live": a stated 5-minute setup, one-click AI generation of several campaigns, and LLM- or Sidekick-built funnels. Merchants most often praise easy setup and hands-on help from support (guided calls, migration help).

### Cited Findings
- Upsell.com lists a "5 minute setup". A reviewer said AI setup created about six upsell campaigns in one click — [Upsell.com listing](https://apps.shopify.com/reconvert-upsell-cross-sell)
- Zipify reviewers praise easy setup and a "guided onboarding call" — [Zipify OCU listing](https://apps.shopify.com/zipify-oneclickupsell)
- AfterSell merchants say setup is easy and support helps with complex setups and migrations (Shopify-generated summary). One merchant reported an AOV lift within 7 days — [AfterSell listing](https://apps.shopify.com/aftersell)
- Essential's setup requires the merchant to pick it as the single active post-purchase app under Settings > Checkout. Its guide suggests 15–30% discounts on complementary products — [Essential help center](https://essentials-docs.helpscoutdocs.com/article/86-post-purchase-page-setup-guide)
- Built for Shopify requires onboarding to be "concise and easy to find" and not to imply that another app must be installed — [BFS requirements](https://shopify.dev/docs/apps/launch/built-for-shopify/requirements)

### Inferences
- Target a first live offer in under 5 minutes, using an auto-generated default funnel and a deep link to the post-purchase setting in Settings > Checkout, since only one app can be active. The "switch your active post-purchase app" step is the key friction point and the switching moment.

### Gaps
- No measured time-to-first-offer data is published by any vendor.

## Q3. Support expectations (24/7 chat, response times, languages, staffing)

### Takeaway
24/7 live chat is the advertised norm: Zipify on all plans, Upsell.com, and Candy Rack on paid plans. Review summaries repeatedly name "fast, hands-on support" as a reason for 5-star ratings. Support languages are rarely listed, but the low-cost Lithuanian apps localize the UI heavily (11–20 languages).

### Cited Findings
- Zipify: 24/7 support on all plans including the trial — [Zipify OCU listing](https://apps.shopify.com/zipify-oneclickupsell)
- Upsell.com: 24/7 live chat — [Upsell.com listing](https://apps.shopify.com/reconvert-upsell-cross-sell)
- Candy Rack: 24/7 chat and email on paid plans — [Candy Rack listing](https://apps.shopify.com/candyrack)
- Essential: UI in 20 languages; reviewers call support "responsive and hands-on" — [Essential listing](https://apps.shopify.com/essential-post-purchase-upsell)
- Kaching PP: live chat listed as a feature; reviewers cite fast support — [Kaching PP listing](https://apps.shopify.com/kaching-post-purchase-upsell)
- A critical Upsell.com reviewer claimed the in-app feedback form blocked low ratings. That points to review-gating pressure in the category — [Upsell.com listing](https://apps.shopify.com/reconvert-upsell-cross-sell)
- BFS requirements do not specify support response times or channels — [BFS requirements](https://shopify.dev/docs/apps/launch/built-for-shopify/requirements)

### Inferences
- A new entrant needs near-24/7 chat coverage from launch, probably through follow-the-sun contractors or offshore support. Fast support is effectively the main lever for reviews in this category.

### Gaps
- No public data on headcount or support staffing at Essential/Kaching, or on median response times for any vendor.

## Q4. BFCM readiness: traffic spikes, incidents, Shopify performance requirements

### Takeaway
Shopify's hard constraints are a 2-second network budget for post-purchase calls, checkout extension bundle weight, and BFS Web Vitals for the admin and storefront. Post-purchase volume concentrates on Black Friday: Rebuy alone attributed about $3M of post-purchase revenue on a single day. No public incident reports for upsell apps during BFCM were found.

### Cited Findings
- Post-purchase network calls must complete in ≤2 seconds; cache in ShouldRender — [Shopify dev](https://shopify.dev/docs/apps/build/checkout/product-offers/ux-for-post-purchase-product-offers)
- BFS performance thresholds:
  - Admin LCP ≤2.5s, CLS ≤0.1, INP ≤200ms (p75)
  - The app may not reduce storefront Lighthouse score by more than 10 points
  - Checkout carrier-rate p95 ≤500ms with a 0.1% failure rate (carrier apps only)

  No thresholds specific to post-purchase extensions are listed — [BFS requirements](https://shopify.dev/docs/apps/launch/built-for-shopify/requirements)
- Rebuy BFCM 2025: $17.9M of extra revenue on Black Friday, of which $2.98M was post-purchase (attributed, not incremental) — [Rebuy BFCM 2025](https://www.rebuyengine.com/blog/bfcm-2025)
- Au Vodka's post-purchase offers converted at 10.57% on Black Friday (2024 data, older) — [Rebuy case study](https://rebuyengine.com/case-studies/au-vodka)

### Inferences
- BFCM readiness means:
  - Precomputing offers per shop and serving them from an edge cache
  - Making the extension fail closed, so the order proceeds with no offer if the backend is slow
  - Load testing to about 10–20x normal peak (an estimate, not sourced)
  - A code freeze and on-call rota from mid-November

### Gaps
- No public BFCM outage or incident reports for AfterSell, Zipify, ReConvert or others were found. Shopify-published BFCM peak request rates for app extensions were not retrieved.

## Q5. Defensibility, switching costs, and incumbent response

### Takeaway
The moat is weak. Only one post-purchase app can be active per store, so switching is a single setting change, and incumbents already ship migration importers. Features copy fast: Kaching and Essential went from launch in 2024 to downsells, A/B tests, AI and LLM integrations within about 2 years. The defensible assets are configured funnels and results history, measurement credibility (holdout-proven lift), and demand-side partnerships such as Rokt's ad network.

### Cited Findings
- Only one post-purchase app can be active at a time — [Essential help center](https://essentials-docs.helpscoutdocs.com/article/86-post-purchase-page-setup-guide)
- Upsell.com ships tools for switching from Rebuy, Aftersell, Selleasy or Upcart — [Upsell.com listing](https://apps.shopify.com/reconvert-upsell-cross-sell)
- Kaching PP launched Feb 2024 and Essential in Jun 2024. Both now list AI recommendations, and Kaching lists downsell funnels, A/B tests and ChatGPT/Claude/Sidekick integrations — [Kaching PP](https://apps.shopify.com/kaching-post-purchase-upsell); [Essential](https://apps.shopify.com/essential-post-purchase-upsell)
- Rokt bought AfterSell (Jan 2024) to extend Rokt Ecommerce to SMBs, reaching 20,000+ SMB merchants. Terms were not disclosed — [PYMNTS](https://www.pymnts.com/partnerships/2024/rokt-to-acquire-aftersell-provide-more-tools-to-ecommerce-merchants/); [The Paypers](https://thepaypers.com/payments/news/rokt-acquires-aftersell)
- Rokt Thanks and Zipify PostProfit monetize the thank-you page with third-party offers at up to $0.80 per order — [AfterSell](https://apps.shopify.com/aftersell); [Zipify OCU](https://apps.shopify.com/zipify-oneclickupsell)
- Intelligems positions itself as owning cross-surface experiments, including post-purchase, plus profit analytics, and integrates with Candy Rack — [Intelligems vs Rebuy](https://www.intelligems.io/compare/rebuy) (vendor-written); [Candy Rack](https://apps.shopify.com/candyrack)

### Inferences
- **Copy speed:** Essential and Kaching ship fast, and Kaching already lists A/B tests. A basic holdout toggle could be copied within roughly 1–3 months of it showing traction (estimate). Rigorous incrementality (significance, profit-based lift, BFCM-aware holdouts) is harder to copy credibly, but is still not a durable moat on its own.
- **Network or data effects:** cross-store co-purchase data could improve cold-start recommendations, but every major competitor already claims AI recommendations, and Shopify provides native recommendation APIs. This data effect is weak (inference; no source quantifies it).
- **Stickiness:** configured funnels, A/B history and holdout-proven lift reports for finance-minded merchants raise the cost of switching more than features do. So do integration depth with subscriptions (Recharge, Skio) and with Klaviyo.
- **Incumbent response:**
  - Price cuts from Kaching/Essential, which already sit at $4.99–$9.99
  - Bundling, with post-purchase sold as part of a cart or bundle suite
  - Rokt and Zipify subsidizing the thank-you page through ad revenue, so the merchant's app becomes "free" or net-positive. That is a hard economic counter.

### Gaps
- No churn or retention data for any post-purchase app. No evidence on how much cross-store data actually improves offer conversion.

## Q6. Adjacent expansion paths

### Takeaway
The cart drawer, bundles and volume discounts are saturated: every leader has them, and the Kaching/Essential families dominate bundles. The paths with more room are measurement (holdout and profit analytics), subscription-upgrade post-purchase offers, thank-you page surveys and reorder flows (Upsell.com no longer foregrounds them), and order status page and customer-account surfaces.

### Cited Findings
- The cart drawer is offered by AfterSell, Zipify, Upsell.com, Essential and Candy Rack — [listings above](https://apps.shopify.com/candyrack)
- Subscription upgrade offers are offered by AfterSell and Zipify, with integrations to Recharge and Skio — [AfterSell](https://apps.shopify.com/aftersell); [Zipify OCU](https://apps.shopify.com/zipify-oneclickupsell)
- Recharge acquired Skio (Apr 2026) for a reported $105M, about 3.3x ARR. Subscription tooling is consolidating — [Taylor Sicard acquisitions tracker](https://taylorsicard.com/the-index/shopify-app-acquisitions-tracker-2026) (secondary aggregator, citing TechCrunch)
- Post-purchase experience consolidation in adjacent spaces: Loop bought Wonderment (Dec 2024), and Redo bought Malomo (Jan 2026), both for order tracking — [Tracker](https://taylorsicard.com/the-index/shopify-app-acquisitions-tracker-2026)

### Inferences
- The best-fit adjacencies are the order status page and post-purchase survey (attribution) and reorder flows, which are lightly served by the leaders' listings. B2B post-purchase is unaddressed by any listing but is likely a small market (inference).

### Gaps
- Market sizing for post-purchase surveys versus incumbents such as KnoCommerce and Fairing was not researched.

## Q7. Potential acquirers and recent Shopify app M&A (2023–2026)

### Takeaway
Upsell-category M&A is rare and undisclosed; Rokt/AfterSell is the only clear precedent. Disclosed adjacent deals in 2026 priced at about 3.3–7.5x ARR. Plausible buyers are Rokt, Zipify, Rebuy, Recharge, post-purchase platforms (Loop, Redo), and roll-ups such as Shop Circle/Circeus, AppHub, Pantastic, StarApps and SureSwift.

### Cited Findings
- Rokt → AfterSell, Jan 2024, undisclosed — [PYMNTS](https://www.pymnts.com/partnerships/2024/rokt-to-acquire-aftersell-provide-more-tools-to-ecommerce-merchants/); [WWD](https://wwd.com/business-news/technology/rokt-acquires-aftersell-ai-technology-retail-1236121988/)
- Dotdigital → Alia (pop-ups), Mar 2026: $30M upfront plus up to $30M earnout, about 3.75x forward ARR (7.5x with the full earnout) — [Tracker](https://taylorsicard.com/the-index/shopify-app-acquisitions-tracker-2026)
- Recharge → Skio, Apr 2026: about $105M, about 3.3x on roughly $32M ARR (founder figure via TechCrunch) — [Tracker](https://taylorsicard.com/the-index/shopify-app-acquisitions-tracker-2026)
- Shopify → Vantage Discovery, Mar 2025: $59M cash (10-Q) — [Tracker](https://taylorsicard.com/the-index/shopify-app-acquisitions-tracker-2026)
- Other 2024–2026 deals, all undisclosed — [Tracker](https://taylorsicard.com/the-index/shopify-app-acquisitions-tracker-2026):
  - Klaviyo → Gatsby (Aug 2025)
  - Circeus/Shop Circle → Dondy (Jul 2026)
  - StarApps → AppMaker (Jul 2026)
  - Loop → Wonderment (Dec 2024)
  - Redo → Malomo (Jan 2026)
- AMP acquired Back in Stock from SureSwift Capital — per search summary; [Hahnbeck aggregator list](https://www.hahnbeck.com/saas-aggregators) (older page)
- Roll-up buyers named: AppHub, Pantastic, Assembly, ShopCircle, Threecolts, Tiny, SureSwift — [Hahnbeck](https://www.hahnbeck.com/saas-aggregators) (date unclear, possibly outdated)
- Buyer and broker resources for small app exits — [Array Capital](https://www.arraycapital.com/sell-shopify-app/); [Searchfunder: Appregator rollup](https://searchfunder.com/post/18m-saas-rollup-platform-in-the-shopify-app-ecosystem-appregator)
- No reports were found of Candy Rack/Digismoothie, Kaching, Essential, Zipify or Upsell.com being acquired — [search, see Digismoothie partner post](https://www.digismoothie.com/blog/shopify-premier-partner)

### Inferences
- Rokt is the most strategic acquirer, because it monetizes the thank-you page with ads and has bought in this category before. Small apps (under about $1–2M ARR) most likely exit to roll-ups at lower multiples than the 3–4x ARR of the scaled 2026 deals (inference; small-app multiples were not sourced).

### Gaps
- No disclosed price for any upsell-specific app deal. Small-app (sub-$1M ARR) multiples were not found from primary sources. The tracker is a secondary aggregator and should be checked against original press releases.
