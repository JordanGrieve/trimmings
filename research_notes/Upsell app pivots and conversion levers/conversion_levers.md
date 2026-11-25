# Shopify app conversion levers: install volume and install-to-paid (as of Nov 2026)

Note on evidence quality: Shopify does not publish its App Store ranking formula or funnel benchmarks. Nearly all quantitative figures below come from ASO and growth consultancies that sell services (Convert2x/Prys, Taylor Sicard, Ranksy, App Jubilee). Their denominators differ and their methods are mostly undisclosed. Each item is labelled FACT (primary or official source), REPORTED (a vendor or community figure), or ESTIMATE (an inference).

## 1. App Store listing: elements that affect view-to-install conversion, and the available benchmarks

### Takeaway
Reviews (count, score and recency), a clear value proposition in the name and 100-character intro, and billboard-style visuals are the levers cited most often. Published view-to-install benchmarks disagree by a factor of 3–5: most sources say 3–10%, but Prys reports a 19% average across 400+ apps. I found no controlled A/B data for individual elements such as the BFS badge, "Free plan available", languages or "Works with".

### Cited Findings
- REPORTED: Prys 2026 benchmarks (400+ active apps, method undisclosed) give an average visit-to-install of 19.34%, a top quartile of 30.67%, and "top pages clear 40%". The same set gives average monthly store-page visitors of 644 (top quartile 1,075), average monthly installs of 147 (268), and page visitor value of $9.43 ($13.58) — [Convert2x, Oct 2026](https://convert2x.com/learn/shopify-app-store-page-to-install)
- REPORTED (conflicts with the above): other guides put the typical view-to-install rate at about 5–10%, about 5–8% for marketing apps, and 3–8% for the listing-view-to-install stage — [App Jubilee metrics](https://blog.appjubilee.io/shopify-app-metrics-developers-track/); [Taylor Sicard, listing conversion](https://taylorsicard.com/blog/shopify-app-listing-conversion) (via search summary)
- REPORTED: review count is a large driver. One source gives about 1–2% conversion for apps with fewer than 25 reviews and about 5–8% at 200+ reviews, a 3–4x gap — [Taylor Sicard](https://taylorsicard.com/blog/shopify-app-listing-conversion) (via search summary; not independently verified)
- REPORTED: listing guidance from Convert2x:
  - The app introduction (100 characters, 20–25 words) carries the value proposition.
  - App details (500 characters) cover benefits and what makes the app different.
  - The feature list is 5 bullets of 80 characters.
  - Keywords belong in all three fields.
  - The main image should show the value proposition in a large font.
  - The video thumbnail should be a custom banner, not a video frame.
  - "Few merchants click" the right-hand screenshots, so treat them as billboards.
  - Show low tiers up front and keep any free plan low-profile.
  - Source: [Convert2x](https://convert2x.com/learn/shopify-app-store-page-to-install)
- REPORTED: "One 1-star review 30 minutes after installation can hurt your business for some time" (Boaz Lantsman, 2022, older). He recommends asking for a review after each support interaction and replying publicly to negative reviews — [Convert2x](https://convert2x.com/learn/shopify-app-store-page-to-install)
- REPORTED: vendor case results, with no dates or controls:
  - An untouched listing went from 56 to 154 Shopify search installs per month (3x).
  - A copy rewrite produced 2.5x search visitors and 2.75x search installs.
  - Source: [Convert2x ranking article, Sept 2026](https://convert2x.com/learn/shopify-app-store-ranking-factors)
- REPORTED: detecting a 5% lift in an A/B test of a listing takes about 1,500–3,000 installs per variant. That is out of reach for a new app — [App Jubilee A/B guide](https://blog.appjubilee.io/ab-testing-shopify-app-listings/)
- REPORTED: measurement pitfall. The "Add app" click event overcounts compared with completed installs — [Shopify Community thread](https://community.shopify.com/t/app-listing-installation-tracking-massive-drop-off-in-conversion-funnel/285382)
- REPORTED: Convert2x says Shopify gives apps with a free plan "a bump in search placement" (no evidence given) — [Convert2x free plan vs trial](https://convert2x.com/learn/free-plan-vs-free-trial-shopify-apps)

### Inferences
- ESTIMATE: for a new post-purchase upsell app, model view-to-install at about 3–6% while it has fewer than 25 reviews. Move toward 8–15% once it has 50–200+ recent reviews at 4.8 or higher. The Prys figure of 19% probably reflects mature apps or a different denominator, so it should not be used as the base case for a new app.
- ESTIMATE: in a category of 4.9-rated incumbents (ReConvert/Upsell.com, AfterSell, Zipify, Kaching), review count is likely the main constraint on conversion. The first 30–50 reviews are therefore the highest-value listing asset.

### Gaps
- I found no A/B or controlled data for the BFS badge's effect on conversion (separate from ranking), the "Free plan available" label, the number of languages, the "Works with" field, or video vs no video.
- I could not retrieve the exact Partner Dashboard listing-analytics fields (listing views, install rate, traffic source/keyword). The shopify.dev listing best-practices URL returned 404.
- I found no benchmarks by category for post-purchase or upsell apps.

## 2. Search ranking factors (2025–2026), including the Sept 2026 community analysis

### Takeaway
Shopify officially confirms only a few factors: term relevance, merchant behaviour, Built for Shopify (BFS) status, and penalties for incentivised reviews. The September 2026 community.shopify.dev analysis of about 50 searches found that a literal phrase match in the app title explained page-one placement better than review count. Apps with 9–17 reviews ranked beside apps with 1,000+ when their title contained the exact term.

### Cited Findings
- FACT (community primary source): Hamza_Habib, "Reading page one of ~50 App Store searches — title carries it, not reviews", 3 Sept 2026 — [community.shopify.dev](https://community.shopify.dev/t/reading-page-one-of-50-app-store-searches-the-ranking-pattern-title-carries-it-not-reviews/37411)
  - Method: a manual one-week read of page one (top ~10 organic results, ignoring ads) for about 50 merchant search terms. It is a snapshot with no statistical test.
  - "size chart" (~2,250 apps): apps with 9 and 14 reviews ranked beside apps with 874 and 1,186.
  - "faq page" (~1,400 apps): an app with about 17 reviews and "FAQ Page" at the start of its title held the #2 organic slot.
  - Matching is literal. "email verification" returned access-control apps (Locksmith, Sami B2B Lock, Helium Customer Fields).
  - Compound phrases get "locked". Page one for "ai chatbot" and "live chat" was almost all apps titled "AI Chatbot & Live Chat".
  - In about six categories (abandoned cart, order tracking, gift cards, inventory, product options, customer accounts), a native "Included with Shopify" box sits above all organic results.
  - "Product reviews" (~6,100 apps) is effectively closed, with Judge.me at 44,000+ reviews. "Wishlist" (~316 apps) is winnable with about 35 reviews.
  - Advice: put the exact phrase merchants type into the title, match the existing page-one compound or pick a narrower phrase, and re-check monthly.
  - No Shopify staff replied.
- REPORTED (reply in the same thread, 14 Sept 2026): review counts reflect "support-desk output" and new-store churn. 73% of 17TRACK's 4,330 reviews come from stores less than a month old (53% for AfterShip) — same thread.
- REPORTED: a Ranksy write-up of the same post says the strongest visible pattern was literal title-word matching, ahead of review counts — [Ranksy ASO guide](https://ranksyapp.com/guides/shopify-app-store-optimization)
- REPORTED: Shopify confirms only a handful of factors in writing: BFS status, term matching, merchant behaviour, and demotion or delisting for incentivised reviews. BFS apps "appear higher in App Store search and in Sidekick" and get priority homepage and category placement — [Prys ranking factors](https://prys.io/learn/shopify-app-store-ranking-factors) (via search summary)
- REPORTED: Convert2x lists four factors:
  - title, intro and keyword relevance (app name is limited to 30 characters and the intro to 100, and these are the top-priority fields)
  - reviews and recent ratings
  - install rates
  - BFS
  - Source: [Convert2x, Sept 2026](https://convert2x.com/learn/shopify-app-store-ranking-factors)
- REPORTED (unsourced): BFS certification is associated with "+49% avg. new installs in 14 days". The review recency window "appears to be approximately 90 days". "The keyword in the name carries more weight than keywords anywhere else". About 60% of installs come via App Store search. App counts: 29,245 live apps as of Oct 2026 — [Taylor Sicard SEO 2026](https://taylorsicard.com/blog/shopify-app-store-seo-2026)
- REPORTED: review velocity beats total reviews ("50 reviews in 30 days will outrank 500 static"). Listings refreshed every 30–60 days rank better. Install retention and uninstall velocity are signals. All of these are vendor claims without data — [Ranksy](https://ranksyapp.com/guides/shopify-app-store-optimization); [App Jubilee](https://blog.appjubilee.io/shopify-app-store-seo-rank-higher/)
- REPORTED: keyword difficulty varies 1,189x across 1,210 search terms. The top 10 for the hardest term share 68,985 reviews, against 58 for the easiest — [Shopify Community](https://community.shopify.com/t/app-store-keyword-difficulty-varies-1-189x-across-1-210-search-terms/693100)
- REPORTED: a forum case asks why an app with a 4.8 rating and high retention ranks low. It notes that 65% of its uninstalls came from merchants who had installed more than 90 days earlier — [community.shopify.dev](https://community.shopify.dev/t/why-is-my-shopify-app-s-ranking-low-despite-a-4-8-rating-and-high-retention-do-old-uninstalls-affect-ranking/25426)

### Inferences
- ESTIMATE: for a new upsell app, the highest-ROI ranking move is an exact-match title compound. Candidates are "Post Purchase Upsell", "One Click Upsell" and "Thank You Page Upsell". Pair it with a long-tail phrase where page one has low review counts, because the head term "upsell" is crowded with 4.9-rated apps that have thousands of reviews.
- ESTIMATE: BFS is likely worth +20–50% search installs once achieved. The only number is the unsourced +49%, and BFS requires installs and reviews first, so it is a month 4–9 lever.
- Install velocity and uninstall signals are widely asserted, but no source gives evidence beyond correlation.

### Gaps
- No Shopify-published weights. Nobody has quantified the effect of install velocity or uninstall rate on rank. The 90-day recency window and +49% BFS figure are unsourced.

## 3. Onboarding and activation: time-to-first-value, wizards, templates, AI first offer, concierge calls

### Takeaway
The main conversion lever after install is activation, meaning a live offer showing on the store. A median app activates about 35–40% of installs and the top quartile 60–70%. That gap alone is about 2.5x in paid conversions. The category leader automates the first funnel and AI-generates campaigns.

### Cited Findings
- REPORTED (author's experience, not a dataset; updated June 2026):
  - Install-to-activation is a median 35–40% and top quartile 60–70%.
  - Trial-to-paid is a median 15–20% and top quartile 35–50%.
  - Retention at 60 days after the first paid month is a median 50–60% and top quartile 75–85%.
  - In an illustrative funnel of 1,000 installs, that yields about 93 retained payers at the median against about 340 in the top quartile (3.6x).
  - Merchants who use core features in their first 3 days convert at "approximately four times the rate".
  - Activation taking more than 48 hours signals friction, and more than 72 hours means the path is broken.
  - Source: [Taylor Sicard, onboarding benchmarks](https://taylorsicard.com/blog/shopify-app-onboarding-benchmarks)
- FACT (vendor help docs): Upsell.com (formerly ReConvert) onboarding works like this:
  - The merchant sets the app as the post-purchase app in checkout settings.
  - The merchant adds blocks to the Thank-you and Order-status pages, which must show as "Detected".
  - "Upsell.com will automatically create all the widgets and slots for you in the background."
  - Source: [Upsell.com help](https://help.reconvert.io/en/article/quick-start-with-reconvert-how-to-set-up-your-first-upsell-using-the-current-onboarding-flow-1nzscw0/)
- REPORTED: ReConvert "automatically builds a high converting post-purchase funnel", offers templates, and markets a "5 Minute Setup" with 24/7 chat. Reviewers cite easy setup with AI-generated campaigns — [ReConvert listing](https://apps.shopify.com/reconvert-upsell-cross-sell); [Upsell.com blog](https://upsell.com/blog/shopify-post-purchase-upsell)
- REPORTED: Kaching Bundles reached about $400k MRR with "no marketing" (per the founder in a Starter Story interview), relying on listing keywords and high ratings. Reviews praise hands-on setup help from support ("patiently guided me through setting up my bundles"). The listing reads "Free to install. Free trial available" — [Starter Story](https://www.starterstory.com/kaching-appz-breakdown); [Kaching listing](https://apps.shopify.com/bundle-deals)

### Inferences
- ESTIMATE: for a post-purchase upsell app, define activation as the first live offer showing at checkout or on the thank-you page. Make it auto-generated on install: pick a best-selling or complementary product and apply a default discount, so time-to-first-value is under 5 minutes. Use "first upsell revenue" as the second activation milestone, because it is the moment that predicts paid conversion. These are hypotheses. The only quantitative support is the generic "core features in 3 days = ~4x conversion".
- ESTIMATE: support-led setup (live chat or a setup call, as with Kaching, and Zipify's reputation for this) probably lifts activation and early 5-star reviews, which feeds lever 1. I found no measured data on call-based onboarding.

### Gaps
- I found no published data on Kaching's onboarding steps, Zipify OneClickUpsell's onboarding calls, Essential's onboarding, or any AI-first-offer A/B result.
- I found no Shopify-specific time-to-first-value distribution.

## 4. Trial and plan design: free plan vs free trial vs usage-based; trial length; approval-screen friction

### Takeaway
I found no Shopify-specific study comparing install-to-paid across pricing models. The best available figures are:
- an average install-to-subscribe of about 30% (top quartile about 50%)
- trial-to-paid of 15–20% at the median
- general SaaS data showing opt-out (card or charge-approved upfront) trials convert about 49% of trials, against about 18% for opt-in

On Shopify, charge approval at install effectively makes a trial opt-out.

### Cited Findings
- REPORTED: Prys 2026 (400+ apps) gives an average install-to-subscribe of 29.89% and a top quartile of 49.96%. Apps that ask for subscription right after install reach "50%+ install to subscribe" (claim without a source) — [Convert2x](https://convert2x.com/learn/free-plan-vs-free-trial-shopify-apps)
- REPORTED (general SaaS, not Shopify; First Page Sage, 86 companies, Q1 2022–Q3 2025): opt-out trials convert 2.5% of visitors to trial and 48.8% of trials to paid. Opt-in trials convert 8.5% of visitors to trial and 18.2% of trials to paid — [Convert2x](https://convert2x.com/learn/free-plan-vs-free-trial-shopify-apps)
- REPORTED: freemium converts about 3–5% to paid in self-serve SaaS. Lenny's benchmark puts good freemium conversion at 8–12% and good free-trial conversion at 15–25% — [Altosight](https://altosight.com/freemium-vs-free-trial/); [Lenny's Newsletter](https://www.lennysnewsletter.com/p/what-is-a-good-free-to-paid-conversion)
- REPORTED (unsourced): card-required trials convert about 3–4x the rate of no-card trials, partly through selection bias. No Shopify data exists on 7 vs 14 vs 30 days. 14 days is the most common SaaS trial length — [Taylor Sicard, trial length](https://taylorsicard.com/blog/shopify-app-free-trial-length)
- FACT (per Taylor Sicard's check of shopify.dev, 22 Oct 2026):
  - Trial days are tracked per store over a rolling 180-day window, so reinstalling does not reset the trial.
  - The `appSubscriptionTrialExtend` mutation adds 1–1,000 days (API 2026-10).
  - Shopify's own store trial is now 3 days, then $1/month for 3 months.
  - Source: [Taylor Sicard](https://taylorsicard.com/blog/shopify-app-free-trial-length)
- FACT: Shopify App Pricing (formerly "managed pricing") is the default billing method for new public apps where it supports the pricing model. Shopify hosts the plan selection page, and the app must verify the subscription after the redirect because there are no webhooks for it. Under the Billing API, the merchant approves on a Shopify-hosted confirmationUrl. If they decline, they are returned to the admin with a "declined" notice — [Shopify App Pricing docs](https://shopify.dev/docs/apps/launch/billing/shopify-app-pricing); [Billing API subscription docs](https://shopify.dev/docs/apps/launch/billing/manual-pricing/subscription-billing); [community.shopify.dev announcement](https://community.shopify.dev/t/shopify-app-pricing-the-next-generation-of-app-billing/34221)
- REPORTED: Convert2x advises handling usage-based pricing by putting a capped amount (max fee) in the subscription so approval "doesn't stall the merchant". It gives no data — [Convert2x](https://convert2x.com/learn/free-plan-vs-free-trial-shopify-apps)

### Inferences
- ESTIMATE, for model scenarios:
  - (a) Free trial with charge approval at install: 15–20% install-to-paid as base case, 30–45% best case.
  - (b) Free plan or freemium: 3–8% install-to-paid, with more installs and reviews.
  - (c) "Free until $X upsell revenue" usage-based: hypothesised to land between (a) and (b), with higher volume and conversion tied to value. No published Shopify data supports this.
- ESTIMATE: many post-purchase leaders show a free tier or a revenue-threshold free plan. Free plans may give a search bump (asserted, not proven) and help win early reviews.
- ESTIMATE: drop-off at the approval screen is unmeasured publicly. Developers should instrument it themselves by comparing installs with subscriptions created and subscriptions accepted.

### Gaps
- I found no published drop-off rate for Shopify's charge-approval screen or for conversion on the App Pricing plan-selection page.
- I found no Shopify-specific install-to-paid split by free plan, trial or usage-based model.
- I found no data on trial length for Shopify apps.

## 5. Retention: first-30-day uninstall drivers, and review prompts compliant with the July 2026 rules

### Takeaway
I found no authoritative Shopify uninstall benchmark. The figures that circulate (about 14% uninstall within 24 hours, about 51% of merchants retained at day 30) are unverified. Same-day uninstalls point to onboarding friction. The 6 July 2026 policy update requires review requests to use neutral language, to prefer the Reviews API, and to offer no incentives of any kind. It also unpublishes reviews that fail Shopify's trust standards.

### Cited Findings
- REPORTED (attributed to "Shopify analytics" but I could not trace a primary source): about 14% of merchants uninstall within 24 hours, about 51% remain at day 30, and about 35% at day 90 — [Twinr](https://twinr.dev/blogs/blogs-shopify-app-uninstall-rate/) (via search summary)
- REPORTED: Shopify groups uninstall timing into four buckets: same day, 1–14 days, 15–90 days and 91+ days. Same-day uninstalls point to onboarding friction, and 90+ day uninstalls point to declining value — [Shopify Community / App Jubilee](https://blog.appjubilee.io/shopify-app-metrics-developers-track/) (via search summary)
- FACT: on 6 July 2026 Shopify updated App Store requirement 1.3 ("honest and transparent review practices"):
  - Use the Reviews API when possible.
  - Request reviews only in "neutral language".
  - No incentive of any kind, inside or outside the app.
  - Violations may bring review removal, demotion or delisting, or Partner account termination.
  - Only reviews meeting Shopify's trust standards are published. Others are unpublished, and may be republished once they meet those standards.
  - The update does not set rules on timing or gating.
  - Source: [shopify.dev changelog](https://shopify.dev/changelog/posts/updated-app-store-requirements-13-always-use-honest-and-transparent-review-practices)
- REPORTED: a Good/Bad pre-filter prompt pattern that routes only positive responses to the review page has unclear compliance. Shopify Support did not give a clear answer — [Shopify Community](https://community.shopify.com/t/requesting-app-reviews-from-the-apps-admin/324416)
- REPORTED: existing reviews are also subject to the trust checks, so review counts can drop — [Taylor Sicard review policy](https://taylorsicard.com/blog/shopify-app-review-policy-2026); [LinkLoot](https://linkloot.io/blog/shopify-app-store-review-policy-2026)

### Inferences
- ESTIMATE: the compliant pattern for timing is to trigger the Reviews API prompt with neutral wording after a value moment, such as the first upsell revenue or a resolved support chat. Avoid prompting in the first minutes. Any sentiment pre-filter is a policy risk.
- ESTIMATE: for an upsell app, the main first-30-day uninstall drivers are likely:
  - no live offer (setup or checkout-extension friction)
  - theme or checkout conflicts
  - no visible revenue before the trial ends
  - price surprise when the trial converts
  Fixes are an auto-created first offer, a revenue dashboard showing attributed sales and ROI, and proactive chat. These are inferred from general patterns, not measured.

### Gaps
- I could not find Shopify-published uninstall benchmarks or any measured distribution of uninstall reasons for upsell apps.

## 6. Quantitative funnel benchmarks and ranked levers

### Takeaway
A defensible base-case funnel for a new upsell app has these stages:
- listing view to install: 3–6% before reviews build up, 8–15% when mature (the Prys average is 19%)
- install to activation: about 35–40%, top quartile about 65%
- activation to paid: about 45%, implied by 17% paid out of 37% activated
- install to paid overall: about 15–20%, top quartile 35–50%

### Cited Findings
- REPORTED: view-to-install is 19.34% on average and 30.67% in the top quartile (Prys 2026). Other guides say 3–10% — see section 1.
- REPORTED: install-to-activation is a median 37% and top quartile 65%. Paid out of installs is 17% at the median and 42.5% in the top quartile (illustrative model) — [Taylor Sicard](https://taylorsicard.com/blog/shopify-app-onboarding-benchmarks)
- REPORTED: install-to-subscribe is 29.89% on average and 49.96% in the top quartile (Prys 2026) — [Convert2x](https://convert2x.com/learn/free-plan-vs-free-trial-shopify-apps)
- I found no benchmarks by category.

### Inferences: levers ranked by estimated impact (ESTIMATES unless noted)

The first five levers mainly drive install-to-paid:

| # | Lever | Mainly affects | Estimated impact | Evidence strength |
|---|---|---|---|---|
| 1 | Auto-created first offer, with activation (first offer live) under 5 minutes and no blank-state editor | Install-to-paid | Activation from about 37% to 55–65%. Install-to-paid about 1.5–2.5x | Medium (benchmark gap only, no A/B) |
| 2 | Charge approval at install (opt-out-style trial on Shopify App Pricing) instead of an opt-in upgrade later | Install-to-paid | Trial-to-paid from about 18% to 35–50% of those who start. Installs may fall 10–30% | Medium (general SaaS data) |
| 3 | Visible attributed-revenue and ROI dashboard before the trial ends, plus day-1/3/7 nudges (email or in-app) | Install-to-paid, 30-day uninstalls | +3–8pp install-to-paid | Low |
| 4 | Pricing model "free until $X upsell revenue" (or a free tier) against a 14-day trial | Installs and paid mix | Installs about +20–50%. Paid percentage lower but paid users more value-qualified | Low (no Shopify data) |
| 5 | Support-led onboarding: live chat or an optional setup call for larger stores | Activation, reviews | Activation +5–10pp. Faster early 5-star reviews | Low (anecdotal) |

The remaining levers mainly drive installs:

| # | Lever | Mainly affects | Estimated impact | Evidence strength |
|---|---|---|---|---|
| 6 | Exact-match keyword compound in the 30-character app name, plus an intro and tagline containing the merchant's search phrase; target long-tail terms with weak page-one review counts | Installs (search ranking) | 2–3x search installs from a page-two-to-page-one move (vendor cases: 2.75x, 3x) | Medium (Sept 2026 community analysis, vendor cases) |
| 7 | Getting the first 25 → 50 → 200 reviews at 4.8+ via compliant neutral Reviews API prompts after value moments | Installs (conversion and rank) | View-to-install about 1–2% → 5–8% (3–4x). Also lifts rank | Medium (vendor data) |
| 8 | Built for Shopify badge | Installs | +20–50% search installs (+49% claimed, unsourced) | Low–medium (Shopify confirms a placement boost, not its size) |
| 9 | Listing creative: billboard screenshots, a value-prop banner on the video thumbnail, a plain pricing display with low tiers first | Installs | +10–50% view-to-install (the top-quartile page converts 50%+ more of the same traffic) | Low–medium |
| 10 | Listing refresh every 30–60 days and monthly re-checks of page one | Installs | Small, about +0–10% | Low |

Lowest-confidence items in the table:
- The size of the BFS effect.
- The approval-screen drop-off, which no source has published and which should be instrumented.
- Any comparison of pricing models specific to Shopify.
