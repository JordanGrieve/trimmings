# Go-to-Market and Business Economics for a New Shopify Upsell/AOV App (2026)

Research date: 2026-11-24. Sources dated where known. Founder figures are self-reported and unaudited unless noted. IndieHackers pages returned HTTP 403 to direct fetch, so IH figures come from search-result snippets only and are flagged.

## 1. How does Shopify App Store search ranking work, and how important are early reviews?

### Takeaway
Shopify publishes no ranking formula. Official signals are listing relevance and keywords, merchant engagement after searching, traction momentum, and Built for Shopify (BFS) status. BFS got extra placement boosts in Oct 2025. A Sept 2026 community analysis of about 50 searches found that having the exact search phrase in the app title predicts page-one placement better than review count. Reviews still matter for conversion and trust. Since July 2026 they are tightly policed, and any incentive for a review is banned.

### Cited Findings
- Shopify says search folds in data on how merchants interact with results after they search. It also has a mechanism that "dynamically increase[s] the ranking of apps that are gaining traction, especially if they are high quality." Its advice is to write a clear listing and use a thoughtful balance of relevant keywords. — [Shopify Partners blog: search improvements](https://www.shopify.com/partners/blog/search-improvements) (undated in snippet)
- BFS apps rank higher in App Store search, but Shopify says that benefit is not exclusive to BFS. BFS status can be lost if the ongoing criteria are not met. — [About Built for Shopify](https://shopify.dev/docs/apps/launch/built-for-shopify)
- From Oct 30, 2025, BFS apps get the top featured section of the App Store homepage, preferred positioning on some category pages, and clickable badges. This is on top of the existing search boost and BFS search filter. — [Shopify changelog, 2025-10-30](https://shopify.dev/changelog/posts/built-for-shopify-apps-get-priority-visibility-across-the-shopify-app-store.md)
- A community analysis (Sept 3, 2026) by Hamza_Habib read page-one organic results for about 50 merchant search terms over one week. Findings:
  - Ranking behaves like literal string matching more than semantic search.
  - The title carries the ranking. A roughly 17-review "FAQ Page" app held the #2 organic spot above apps with hundreds of reviews.
  - Winning titles use exact multi-word phrases.
  - In about 6 categories, Shopify's own native feature appears above all organic results.
  - The number of competing apps is a weak predictor of difficulty.
  - Recommendation: put the exact merchant search phrase in the title and re-check monthly.
  — [community.shopify.dev thread](https://community.shopify.dev/t/reading-page-one-of-50-app-store-searches-the-ranking-pattern-title-carries-it-not-reviews/37411)
- In a reply on the same thread, a developer reports that 73% of 17TRACK's 4,330 reviews came from stores under a month old. This suggests big review counts are partly harvested from brand-new stores. — [same thread](https://community.shopify.dev/t/reading-page-one-of-50-app-store-searches-the-ranking-pattern-title-carries-it-not-reviews/37411)
- A developer with 60+ reviews and a 4.5+ rating did not get "Best match" placement. Shopify staff said that placement relies on multiple factors, not just BFS. — [community.shopify.dev](https://community.shopify.dev/t/why-cant-i-see-the-best-match-section-on-search-result/18071)
- Review display order favors helpful, recent reviews from merchants who have used the app for an extended period. — [Shopify changelog: review ranking changes](https://shopify.dev/changelog/app-review-ranking-changes)
- **Review rules (posted July 6, 2026, effective July 7, 2026, updated July 27, 2026):**
  - Incentivizing reviews is now a dedicated App Store requirement. It is defined as "offering, unlocking, or withholding app features in exchange for a merchant leaving a review."
  - Allowed: requesting reviews through the Reviews API from merchants who actually use the app, asking at the right moment in neutral language, and replying to negative reviews.
  - Penalty: apps caught incentivizing will have "a significant portion of its reviews" removed.
  - Expanded authenticity signals are being backfilled across existing reviews. Genuine apps can also lose reviews posted by "untrusted reviewers."
  — [Shopify changelog: strengthening trust in App Store reviews](https://shopify.dev/changelog/strengthening-trust-in-app-store-reviews)
- Wider penalties cited in community discussion include demotion, delisting, or Partner account termination. — [search summary of community.shopify.dev threads](https://community.shopify.dev/t/strengthening-trust-in-app-store-reviews/35829)
- Shopify may not notify developers when reviews are removed. — [Shopify review policies](https://help.shopify.com/en/partners/help-support/faq/reviews)
- The July 2026 enforcement caused developer backlash:
  - One partner said its reviews dropped from 37 to 17 with no explanation.
  - Another said almost all of its 5-star reviews were removed at once.
  - Others complain enforcement is uneven, for example the thread "200 AI Credits for a Review: How Is This Allowed?"
  — [community.shopify.dev: mass review removal](https://community.shopify.dev/t/serious-concern-about-mass-review-removal-and-urgent-request-for-manual-review-ticket-68797568/35920); [Review apocalypse thread](https://community.shopify.dev/t/review-apocalypse-a-perfect-example-of-how-to-erode-trust/36136); [200 AI credits thread](https://community.shopify.dev/t/200-ai-credits-for-a-review-how-is-this-allowed/35319); [A Better, Clearer App Store thread, reply 13](https://community.shopify.dev/t/a-better-clearer-app-store-for-everyone/36048/13)
- Legitimate early-review playbook from a founder (WideBundle, older interview, likely 2021): get about 100 users through targeted outreach before listing, then ask those existing users to review once the app is live on the App Store. — via search snippet of the [IndieHackers WideBundle interview](https://www.indiehackers.com/post/how-we-validated-grew-a-shopify-app-to-25k-mo-in-less-than-a-year-159f82699c) (not directly fetched; IH returned 403)

### Inferences
- For a new upsell app, the highest-leverage ranking lever is the title. It should contain the exact phrases merchants search for, such as "Post Purchase Upsell" or "Upsell & Cross Sell". Next comes BFS eligibility, which now unlocks homepage and category placement. Review count looks like a conversion and tiebreak factor more than a primary ranking factor.
- Since July 2026, review-gating tactics are high-risk. Examples are "leave a review to unlock a free month" and in-app credits for reviews. The legitimate path is in-app Reviews API prompts after a measurable win, such as "your first upsell earned $X", plus concierge onboarding that produces delighted users.
- Shopify's native features can sit above organic results in some categories. Check whether "upsell" or "bundles" searches show a native Shopify feature first.

### Gaps
- No official weighting of reviews, installs, or engagement in ranking. The community analysis is one person's one-week snapshot.
- The exact current BFS thresholds (minimum installs, reviews, rating, performance) were not re-verified for 2026. Check [shopify.dev/docs/apps/launch/built-for-shopify](https://shopify.dev/docs/apps/launch/built-for-shopify) directly.
- No data on how many reviews a new upsell app needs to convert listing visits competitively.

## 2. Acquisition channels and their costs: App Store ads, affiliates and agencies, content/SEO, YouTube, cold outreach, Plus agencies

### Takeaway
App Store ads are CPC, first-price auctions with a $5/day minimum and relevance-weighted pricing. No credible public CPC or CPI benchmarks exist for the upsell category. Documented indie success stories lean on community and direct outreach, influencer and affiliate revenue share (about 30% commission in one case), and App Store organic search rather than paid ads.

### Cited Findings
- **How App Store ads work:**
  - All App Store ads are CPC, and cost is calculated with a first-price auction.
  - Relevance counts alongside the bid. Relevance factors include click-through rate, search performance, and whether the app is installable for the merchant. Highly relevant apps pay less and rank higher.
  - Search ads bid per keyword. Homepage and category ads bid per placement.
  — [About Shopify App Store ads](https://shopify.dev/docs/apps/launch/marketing/advertising)
- A Shopify Partners blog states that when several ads bid on the same keyword, the most relevant ad gets the lowest CPC. It recommends tracking cost per install (CPI) rather than CPC. — [Shopify Partners blog: App Store ads](https://www.shopify.com/partners/blog/app-store-ads); [Optimize ads](https://www.shopify.com/partners/blog/optimize-ads)
- Minimum ad budget is $5.00/day. An install is attributed to an ad only if it happens within 30 days of the click. — [App Store ads FAQ](https://shopify.dev/docs/apps/store/advertising/faq); [Check ad performance](https://shopify.dev/docs/apps/launch/marketing/advertising/check-ad-performance)
- A Shopify-published partner testimonial claims App Store ad CPI is three times lower than other ad networks. This is vendor marketing, not independent data. — [Shopify Partners blog: App Store ads](https://www.shopify.com/partners/blog/app-store-ads)
- **WideBundle (bundle app, Starter Story, Apr 2023, so older data):**
  - Initial users came from Facebook groups and DMs to people who commented on a mockup post.
  - Traction came around Aug 2020 from influencers paid about 30% average commission on referred users, through Instagram posts, emails, and YouTube videos.
  - Ongoing channels: App Store listing, word of mouth, Shopify recommendations, App Store search, app partnerships, and Twitter.
  - The founder used no ads and did not focus on SEO.
  — [Starter Story: WideBundle](https://www.starterstory.com/stories/widebundle)
- Example 2026 tactic in the Shopify community: a developer offering a "$8.99/month locked for the first 100 stores" founding-customer price, posted directly in the merchant forum. — [community.shopify.com](https://community.shopify.com/t/i-built-a-kit-shipping-app-8-99-month-locked-for-the-first-100-stores-im-the-developer/717169)
- Incumbent upsell and bundle vendors run heavy "best Shopify upsell apps 2026" content marketing:
  - Kaching publishes "9 Best Shopify Upsell Apps to Increase Sales in 2026".
  - Zipify publishes a "Best Upsell Apps for Shopify (2026)" comparison.
  - CartHook runs many programmatic "X vs Y" comparison pages.
  This means content and SEO in this category is contested by well-resourced players. — [Kaching blog](https://www.kachingappz.com/blog/best-shopify-upsell-apps/); [Zipify blog](https://zipify.com/blog-best-10-shopify-upsell-apps-to-boost-aov-in-2026/); [CartHook compare pages](https://carthook.com/blogs/compare/shopify-upsell-and-cross-sell-apps-shopify-bundles-vs-checkout-engine)
- Referral (store referral) income is excluded from App Store revenue share calculations. It is a separate Partner earning stream. — [Shopify revenue share docs](https://shopify.dev/docs/apps/launch/distribution/revenue-share)

### Inferences
- Treat App Store ads as a test channel. Start near the $5/day minimum on exact-match upsell keywords, then measure CPI against expected LTV. Relevance-weighted pricing means a well-optimized listing directly lowers ad cost.
- The documented indie playbook for the first 100 merchants is:
  1. Hand-recruit early users through communities, DMs, and the founder's own network.
  2. Use founding-customer pricing.
  3. Convert those users into the first reviews.
  4. Rely on App Store organic search, then influencer and affiliate revenue share (about 20-30% recurring).
- Ads and content scale after product-market fit, not before.
- Shopify Plus agency partnerships are plausible for post-purchase and checkout upsells, because checkout extensibility features skew toward Plus. However, no case study was found.

### Gaps
- No public CPC or CPI figures for upsell, cross-sell, or post-purchase keywords. The real number is only visible in the Partner Dashboard ads tool's suggested bid range.
- No 2024-2026 case study found on agency or Shopify Plus partner channels for upsell apps.
- No data on YouTube or cold-outreach conversion rates for Shopify apps. Reddit r/shopifyDev was not surfaced by search.

## 3. Typical metrics: install-to-paid conversion, monthly churn, ARPU, time to $10k MRR

### Takeaway
No authoritative Shopify-wide benchmark exists. Consultant benchmarks (2026) suggest:
- Billed-trial install-to-paid of 25-35% (under 15% is a warning sign). Median trial-install conversion is cited at 15-20%.
- Freemium free-to-paid of 3-5%.
- Monthly churn of 3-5%, with Shopify's own guidance at under 5%.

Founder cases in bundles and upsells show $10k MRR reached in about 7 months (WideBundle, 2020) and $25k MRR in under a year. These are older, lower-competition-era examples.

### Cited Findings
- Taylor Sicard (consultant, 2026 benchmark report). Figures mix public and operator data with no sample sizes:
  - Billed-trial free-to-paid: 25-35% healthy, 50%+ great, under 15% a warning.
  - Freemium free-to-paid: 3-5% healthy, under 2% a warning.
  - ChartMogul figures cited in the report: opt-in trial about 8.9%, card-required trial about 31.4%, freemium about 5.6%.
  - Monthly churn: 3-5% normal, under 3% strong, over 6% a warning. 3% churn implies about a 33-month lifetime.
  - CAC payback under 12 months is healthy.
  - Small apps (under about $1M ARR) value at roughly 3-5x profit.
  — [taylorsicard.com 2026 benchmark report](https://taylorsicard.com/blog/shopify-ecosystem-benchmark-report-2026)
- The same author elsewhere puts median trial-install-to-paying conversion at 15-20%. — via search snippet of [taylorsicard.com](https://taylorsicard.com/blog/shopify-app-economics-one-chart)
- Shopify's Partner blog says ideally churn is under 5% (monthly). — [Shopify Partners blog: app metrics](https://www.shopify.com/partners/blog/app-metrics)
- A Shopify Community thread (Sept 2025) asked for a monthly churn benchmark for an app with about 1,300 users and about 300 new installs per month. It had no replies, which shows how scarce public data is. — [community.shopify.com](https://community.shopify.com/t/what-s-a-reasonable-monthly-churn-rate-for-a-shopify-app/565266)
- **WideBundle (bundle app; Starter Story Apr 2023, older data):**
  - Started May 2020. $3k MRR in Sept 2020, $10k MRR in Dec 2020, over $40k/month by 2023. The page header says $55k/mo, which is inconsistent.
  - Priced at $16/month. About 60 installs/day. Profitable from month 1. Team of 5-6.
  - Founder cites churn of "about 25%" without a clear period, and is focused on churn and ARPU.
  — [Starter Story](https://www.starterstory.com/stories/widebundle)
- A separate profile says WideBundle reached about $37k MRR (about $450k ARR) in 2.5 years with nearly 3,000 paying customers at about $15/mo. This is an unverified aggregator figure. — via search snippet of [first-mrr.com](https://first-mrr.com/tech/Shopify%20App%20API)
- **Other founder reports (IndieHackers search snippets only; pages not fetchable; figures unaudited):**
  - "How we validated & grew a Shopify app to $25k/mo in less than a year." — [IH](https://www.indiehackers.com/post/how-we-validated-grew-a-shopify-app-to-25k-mo-in-less-than-a-year-159f82699c)
  - "I bootstrapped a Shopify app to $78k CAD MRR in 3 years." — [IH](https://www.indiehackers.com/post/i-bootstrapped-a-shopify-app-to-78k-cad-mrr-in-3-years-ask-me-anything-5fbbc2b886)
  - "Shopify micro SaaS to $25k MRR and 20k users in 14 months." Implies low ARPU and a large free base. — [IH](https://www.indiehackers.com/post/how-i-grew-my-shopify-micro-saas-to-25k-mrr-and-20k-users-in-14-months-01c5ce798c)
  - "Shopify app $2,000 MRR in 3 months." — [IH](https://www.indiehackers.com/post/this-week-in-micro-saas-shopify-app-2000-mrr-in-3-months-54f7da5a92)
  - "$100k+ MRR Shopify app portfolio." — [IH](https://www.indiehackers.com/post/qdReVAgLjz6EpW4OrJSI)
- **Kaching Appz (bundle and quantity-break upsell apps, founder Erikas Mališauskas):**
  - Reported 6-figure MRR, from a self-reported IH profile.
  - The founder's earlier app reached $6.5k MRR and sold for $250k.
  - A search result also stated the company has a team of 40 and over 100,000 merchants. The originating page was not verified.
  — via search snippet of [IH profile](https://www.indiehackers.com/malisauskas)
- Mobile subscription data, as a cross-industry reference only: RevenueCat 2026 reports about 2.0% download-to-paid by day 35 (about 10.7% for hard paywalls). Not Shopify-specific. — via search snippet of [RevenueCat State of Subscription Apps 2026](https://revenuecat.com/state-of-subscription-apps-2026-shopping/)

### Inferences
- Reasonable planning assumptions for a new upsell app in 2026:
  - Install-to-paid: 15-30% on a billed-trial model, 3-6% on freemium.
  - Monthly paid churn: 4-8% early. That is worse than the 3-5% "normal" range because of seasonal and new or failing stores.
  - Blended ARPU: about $15-40/mo. Upsell apps commonly price at $10-$50 tiers, with revenue-based or order-based tiers for larger stores.
- Illustrative path to $10k MRR at a $25 ARPU:
  - Requires about 400 paying merchants.
  - At 20% conversion, that takes about 2,000+ installs, plus churn replacement.
  - This would likely take 9-18 months for a solo founder in 2026's crowded category.
  - This is an inference. WideBundle's 7 months came in the 2020 COVID e-commerce boom.
- Revenue-based pricing tied to upsell revenue generated aligns with value. It also raises ARPU from larger stores, offsetting high churn among small stores.

### Gaps
- No verified, category-specific (upsell/AOV) ARPU, conversion, or churn data from 2024-2026.
- No independently verified 2024-2026 founder trajectory for a new upsell app entrant. Most well-documented stories predate 2023.
- Starter Story reported WideBundle's 25% churn without specifying monthly versus annual.

## 4. Shopify revenue share terms and partner program rules (2026)

### Takeaway
Developers keep 100% of the first $1,000,000 USD of lifetime gross App Store revenue, counted from Jan 1, 2025. After that Shopify takes 15%. A 2.9% processing fee plus tax applies to all billing. Large developers (at least $20M in prior-year App Store revenue, or at least $100M company revenue) pay 15% on everything. Registration costs a one-time $19.

### Cited Findings
- 0% on the first $1M USD of lifetime gross app revenue, then 15%:
  - The threshold is lifetime and does not reset annually.
  - Only revenue from Jan 1, 2025 onward counts.
  - It is calculated on gross revenue, with refunds not deducted.
  - Revenue from associated developer accounts must be linked and combined.
  — [Shopify revenue share docs](https://shopify.dev/docs/apps/launch/distribution/revenue-share)
- Eligibility for standard rates: under $20M USD of App Store revenue in the prior calendar year and under $100M gross company revenue. Otherwise 15% applies to all app revenue. — [same](https://shopify.dev/docs/apps/launch/distribution/revenue-share)
- A 2.9% processing fee plus applicable sales tax applies to all billing. Some regions add a Regulatory Operating Fee. — [same](https://shopify.dev/docs/apps/launch/distribution/revenue-share)
- The $19 one-time registration fee is required for public App Store distribution. — [same](https://shopify.dev/docs/apps/launch/distribution/revenue-share)
- History: in 2021 Shopify introduced 0% on the first $1M annually. The change to a lifetime threshold from 2025 reduces long-run benefit for established developers. — [Shopify changelog: update to revenue share](https://shopify.dev/changelog/update-to-shopifys-app-developer-revenue-share); [NBC/CNBC 2021 coverage](https://www.nbcnewyork.com/news/business/money-report/amazon-competitor-shopify-cuts-app-store-fees-for-developers-on-first-1-million-in-revenue/3131103/)
- App billing must go through Shopify's Billing API for App Store apps. Shopify's partner earnings help describes app subscriptions billed through Shopify. — [Shopify Partner earnings](https://help.shopify.com/en/partners/how-to-earn)

### Inferences
- For a new indie app, the effective take rate is about 2.9% plus tax until $1M lifetime revenue. Economics are very favorable compared with mobile app stores (15-30%).

### Gaps
- A search summary mentioned an "August 10, 2026" Partner model change, including 4-year revenue share on certain items, possibly referral-related. It could not be verified from primary Shopify pages. Check the [Partners glossary](https://help.shopify.com/en/partners/partner-program/glossary) and the Partner Program Agreement directly.

## 5. Risks: native Shopify features, policy changes, review crackdowns, support burden, seasonal churn

### Takeaway
The biggest documented risks are:
- Shopify expanding native functionality, such as the free Shopify Bundles app and native features ranking above apps in search.
- Platform and API changes that have killed apps outright (Checkout X, WideBundle founder's earlier app).
- The 2026 review crackdown, which can wipe out review counts with little notice.
- Structurally high churn from small and new stores.

### Cited Findings
- **Checkout X:** a one-page checkout app with upsell capabilities. The founder says it grew to about €/$600k MRR before being "killed by Shopify", through checkout platform changes. This is a founder account; the IH page was not fetchable, so it comes from a search snippet. — [IH: Checkout X story](https://www.indiehackers.com/post/bootstrapping-to-600k-mrr-and-getting-killed-by-shopify-the-story-of-checkout-x-6349ed91ac)
- The WideBundle founder's earlier app reached $1,000 MRR but was shut down after Shopify platform changes. — [Starter Story](https://www.starterstory.com/stories/widebundle)
- Shopify deprecated the "auto added products" feature on its Checkout Blocks app. This is an example of checkout-upsell functionality shifting under apps. — [Shopify changelog](https://changelog.shopify.com/posts/deprecation-of-auto-added-products-on-the-checkout-blocks-app)
- **Shopify Bundles:**
  - It is free and available on all plans, covering fixed bundles and multipacks.
  - Comparisons say it lacks mix-and-match or build-your-own bundles and checkout upsell features.
  - One 2026 review cites a 2.8-star rating as of Oct 2026.
  These are vendor blogs with competing interests. — [eseospace](https://eseospace.com/blog/shopify-upsell-and-cross-sell-apps/); [DelightChat](https://www.delightchat.io/blog/shopify-bundles-vs-bundle-apps-which-is-better-for-growing-stores); [Triple Whale (2023)](https://triplewhale.com/blog/shopify-bundles)
- Native Shopify features appear above all organic app results in about 6 categories, such as abandoned cart recovery and gift cards. — [community.shopify.dev analysis, Sept 2026](https://community.shopify.dev/t/reading-page-one-of-50-app-store-searches-the-ranking-pattern-title-carries-it-not-reviews/37411)
- A consultant argues that a free native baseline compresses app pricing toward the value an app adds beyond native. This is opinion. — [taylorsicard.com: native AI merchandising](https://taylorsicard.com/blog/shopify-native-ai-merchandising-apps)
- Review crackdown (July 2026): partners report losing large shares of reviews (37 to 17; "almost all 5-star reviews"), with no notice of which reviews were removed. — [community.shopify.dev](https://community.shopify.dev/t/serious-concern-about-mass-review-removal-and-urgent-request-for-manual-review-ticket-68797568/35920); [Shopify review policies](https://help.shopify.com/en/partners/help-support/faq/reviews)
- App Store review and approval took 2-5 weeks for WideBundle, often with rejections over minor listing details (older data). — [Starter Story](https://www.starterstory.com/stories/widebundle)
- Spam and duplicate-name competition is an ongoing community complaint, for example the thread "How Can Shopify Stop App Store Spam and Unfair Competition?" (50 replies). — [community.shopify.dev](https://community.shopify.dev/t/a-better-clearer-app-store-for-everyone/36048/13)

### Inferences
- A post-purchase or checkout upsell app is exposed to checkout extensibility API changes and Plus-only limits. A native Shopify upsell feature, for example inside Shopify's own checkout or Sidekick/AI merchandising, is a material platform risk. Build on officially supported extension points only.
- Seasonal and new stores inflate churn: many installs come from stores under a month old (see the 17TRACK review-age data). Expect support load to scale with installs, not paid users. Free plans increase this burden.

### Gaps
- No quantified data on support hours per merchant or seasonal churn amplitude for upsell apps.
- No confirmed 2026 announcement of a native Shopify post-purchase upsell feature was found, but it was not exhaustively searched.

## 6. Differentiation strategies that have worked for recent entrants

### Takeaway
The evidence base is thin and mostly pre-2024. What recurs:
- A niche or specific bundle mechanic (WideBundle: simple bundles at a low flat price).
- Low flat pricing early.
- Founding-customer price locks.
- Affiliate and influencer revenue share.
- A portfolio strategy of several focused upsell and discount apps (Kaching).
- Exact-match listing titles.
- BFS status for visibility.

### Cited Findings
- WideBundle validated with a fake mockup and DMs before building. It priced low at $16/mo flat and grew through influencer revenue share. — [Starter Story](https://www.starterstory.com/stories/widebundle)
- Kaching Appz pursued a portfolio of upsell and discount apps; its flagship "Bundle Quantity Breaks" app reached 6-figure MRR (self-reported). — via search snippet of [IH profile](https://www.indiehackers.com/malisauskas)
- Founding-customer price lock ("$8.99/month locked for the first 100 stores"). — [community.shopify.com](https://community.shopify.com/t/i-built-a-kit-shipping-app-8-99-month-locked-for-the-first-100-stores-im-the-developer/717169)
- Native Shopify Bundles leaves gaps, such as mix-and-match bundles, checkout upsells, and hiding components without Plus. Third-party apps differentiate on these. — [DelightChat](https://www.delightchat.io/blog/shopify-bundles-vs-bundle-apps-which-is-better-for-growing-stores); [community.shopify.com](https://community.shopify.com/t/shopify-bundles-hide-bundles-in-checkout/292459)
- BFS gives homepage and category placement since Oct 2025, which acts as a differentiator for quality-focused entrants. — [Shopify changelog](https://shopify.dev/changelog/posts/built-for-shopify-apps-get-priority-visibility-across-the-shopify-app-store.md)
- Title and keyword precision can let low-review apps outrank incumbents. — [community.shopify.dev](https://community.shopify.dev/t/reading-page-one-of-50-app-store-searches-the-ranking-pattern-title-carries-it-not-reviews/37411)

### Inferences
- Viable 2026 wedges for a new post-purchase upsell entrant:
  1. A narrow niche, such as a vertical or a single placement (post-purchase only), with an exact-phrase title.
  2. A generous free tier or revenue-share pricing, so merchants pay only when upsells convert.
  3. Done-for-you setup to drive fast first value, which leads to legitimate early reviews.
  4. AI-generated offers, though AI is now table stakes in incumbent marketing.
  5. BFS compliance from day 1.
- Competing head-on with Zipify (50k+ brands), ReConvert, AfterSell, and Kaching on breadth is unlikely to work.

### Gaps
- No verified 2024-2026 case study of a new upsell app's differentiation and resulting growth.
- No data on whether free plans or AI features measurably improve conversion or ranking in this category.
