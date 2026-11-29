# Paid search cost of acquiring merchants for a new Shopify upsell / post-purchase app (2026)

Research date: 2026-11-24. Every number below is labelled as one of three kinds. **Sourced** means published by a named source. **Vendor claim** means published by a tools vendor or agency with no method given. **Estimate** means my own inference.

Overall finding: no public source gives CPC or CPI for upsell, post-purchase, bundle or cross-sell keywords specifically, whether on the Shopify App Store or on Google. The best public data is (1) Arvio's August 2026 dataset (already known), (2) Ranksy's pooled App Store ads data from June to October 2026, which adds CPI by relevance band and CTR by position, and (3) Ranksy's compiled table of developer-reported CPC and CPI figures. Google Ads for this category is heavily limited by Shopify's Partner Agreement ban on bidding on "Shopify" trademark keywords.

---

## Q1. Shopify App Store ads: how the auction works in 2026, and what clicks and installs cost

### Takeaway
App Store search ads are a **first-price, relevance-weighted CPC auction**: you pay your bid on every click. When data is thin the suggested bid defaults to $1.00, but on competitive terms Shopify's dashboard has recommended $7–$35, and $25–$60 on highly relevant terms. Observed click-to-install is about 25–30%. Real-world CPI ranges from about $4.50 for a niche app bidding below the suggested range to $25–$30+ on medium- or low-relevance terms. Single accounts have reported $250.

### Cited Findings
**Auction mechanics (official / near-official)**
- Ads are sold by keyword auction and charged per click. Shopify describes it as a first-price auction where "the price you pay for a click equals the bid you entered for the... keyword that triggered the ad." Relevance affects both rank and price ("Keywords cost less for highly relevant apps"). A high bid with low relevance can fail to win any of the top 3 slots. An uncontested ad wins the top slot. — [Shopify.dev: About App Store ads](https://shopify.dev/docs/apps/launch/marketing/advertising)
- Search results have 4 ad placements on desktop and 3 on mobile. Only published apps from Partners in good standing can advertise. One ad promotes one app. — [Shopify.dev](https://shopify.dev/docs/apps/launch/marketing/advertising)
- Placement slots (desktop/mobile): search 4/3, category 4/2, homepage 4/4. Minimum daily budget is $5.00. The default suggested bid when data is thin is $1.00. Up to 100 keywords per search ad. Billing runs every 30 days or at $100 balance. Attribution uses a 30-day post-click window for installs and paying customers. Reporting can lag up to 64 days, and Shopify recommends judging results 60 days after the impression. — [Ranksy guide, updated 2026-10-26, citing shopify.dev docs checked 2026-10-22](https://ranksyapp.com/guides/shopify-app-store-ads)
- The original 2020 launch post said "the most relevant ad gets the lowest cost per click," that very irrelevant ads are not shown at any bid, and that about 60% of App Store installs come from search. (Older, 2020.) — [Shopify Partners blog, Feb 2020](https://www.shopify.com/partners/blog/app-store-ads)
- Agency view: "In Shopify, your CPC is a fixed price," not a ceiling as in Google Ads, so a high bid drains budget fast. — [Modo25, updated 2026-04-30](https://modo25.com/blog/news-insights/what-they-dont-tell-you-about-shopify-app-store-ads/)

**Suggested bids / CPC**
- Modo25 reports Shopify-recommended CPCs of **$7–$35 for typical terms and $25–$60 for some highly relevant terms**. It advises a research phase at $1–$5 per click across 10 or more broad-match keywords before moving winners to exact match. (Agency report, not a Shopify publication.) — [Modo25, 2026-04-30](https://modo25.com/blog/news-insights/what-they-dont-tell-you-about-shopify-app-store-ads/)
- Arvio Dataset B (Aug 2026, 7,609 keyword slots): **93.1% of flat bid suggestions were exactly $1.00**, while **7.0% of suggestions were capped at "$75.00+"**. The advertiser bid below the suggested range on 84.5–92.5% of ranged keywords. Ranged-suggestion keywords got 3.2× (7-day) to 8.95× (365-day) more impressions per slot than flat-$1 keywords. — [Arvio, 2026-08-20](https://arvio.a.xyz/blog/shopify-app-store-ads-benchmarks)
- A Shopify community developer reported CPCs from "$1–5 per click" up to "+$50" (single account, 2026-06-15, as compiled by Ranksy). — [Ranksy guide](https://ranksyapp.com/guides/shopify-app-store-ads)

**CTR and click-to-install**
- Arvio Dataset A (sales chatbot, Jun 2025–Jun 2026, 310,520 impressions): CTR 0.594% overall (1.12% very high relevance, 0.31% very low); **click-to-install 26.5% overall** (28.6–31.0% in the top bands, 24.4–25.5% in the lower bands); median bid $1.10, and $1.10–$1.40 among clicked keywords. The CPI gap between top and bottom relevance bands is 1.83×, of which 1.59× comes from CPC rather than install rate. — [Arvio](https://arvio.a.xyz/blog/shopify-app-store-ads-benchmarks)
- Ranksy pooled data (Jun–Oct 2026) on typical CTR by ad position: **P1 4.9%, P2 2.2%, P3 1.1%, P4 0.7%, P5 0.4%.** — [Ranksy guide](https://ranksyapp.com/guides/shopify-app-store-ads)
- Average position by label and bid: a "very high" relevance keyword reaches position 1.3–1.5 at a $2–7 bid. A "medium" keyword needs $7+ to reach position 2.6. A "low" keyword stays at about position 3.2 even at $7+. — [Ranksy](https://ranksyapp.com/guides/shopify-app-store-ads)

**CPI**
- Ranksy pooled data (served keywords, 60 days), CPI by relevance label: **very high $8.88 (CTR 7.7%), high $10.12 (2.8%), medium $25.31 (1.35%), low about $20 (few installs), very low about $31.50 (0.38%).** Sample size not stated. — [Ranksy](https://ranksyapp.com/guides/shopify-app-store-ads)
- Public CPI reports compiled by Ranksy (each from a single account or vendor):
  - AppJubilee vendor claim: CPI $1.50–$8.00 and install-to-paid 2–10% (2026-06-17).
  - Convert2x agency case study: CPI $3.58 on suggested keywords vs $9.98 on the main ad (Sep 2026).
  - Community developer: CPI rose from "under $9" to "over $24" (2026-10-14).
  - "Dhiraj" founder newsletter: **$750 spend, 3 installs = $250 CPI, 0 paying merchants** (2026-07-08).
  - Ranksy: "read the range, not any single row." — [Ranksy guide](https://ranksyapp.com/guides/shopify-app-store-ads). I could not locate the original Dhiraj newsletter or the Convert2x case study, so these are secondhand.
- Another vendor guide says CPI "usually ranges between $1.5 to $8" and install-to-paid "2% to 10%", with no data source given. — [dm-jakaria.com (via search snippet)](https://dm-jakaria.com/shopify-app-store-ads/)
- The Helium agency reported 10,000 installs, 14× ROAS and 764% revenue growth from App Store ads, starting from a $500 test. No CPI was published. — [Shopify Partners blog: optimize ads](https://www.shopify.com/partners/blog/optimize-ads)

**Market-structure side effects**
- Ranksy: on mid-strength results pages, apps reached the organic top 10 about 44% of the time with no ads but only about 10% with 3 or more ad slots, so ads push organic listings down. 2,555 of 2,726 "very high" keywords had zero impressions in 90 days. 89% of relevance-label changes reversed within about 2 days. — [Ranksy](https://ranksyapp.com/guides/shopify-app-store-ads)
- Arvio: 49% of keywords got zero impressions over a full year. — [Arvio](https://arvio.a.xyz/blog/shopify-app-store-ads-benchmarks)

### Inferences
- **"Upsell", "post purchase upsell", "bundle", "frequently bought together" and "cross sell" are likely among the most expensive App Store terms.** The category is crowded (AppJubilee tracks 427 cart-upsell apps alone — [AppJubilee](https://www.appjubilee.io/categories/cart-upsell)), and incumbents with high merchant lifetime value can afford high bids. These are exactly the conditions under which the dashboard gives ranged suggestions in the $7–$60 band rather than a flat $1. Expect the $1-style CPCs in Arvio's data **not** to carry over to head terms. They may carry over to long-tail terms ("post purchase survey upsell", "thank you page upsell", "checkout extension upsell").
- A new app starts with no reviews and low listing conversion. Its relevance labels on head terms like "upsell" will likely sit at medium or low against established apps (AfterSell, ReConvert, Zipify OCU, Rebuy, Frequently Bought Together). That puts it in Ranksy's $20–$31 CPI bands, and pays the CPC penalty Arvio found (up to 1.59×).
- Competitor-name terms ("aftersell alternative", "reconvert alternative") are allowed in App Store ads (Modo25 recommends bidding on competitors offering a genuinely similar service). They should get a "high" relevance label only if the listing clearly matches. Volume is likely small.
- **Arithmetic for App Store CPI (Estimate):** CPI = CPC ÷ click-to-install.
  - Low: $1.50 CPC ÷ 30% = $5 (long-tail, very high relevance).
  - Mid: $5 ÷ 25% = $20 (consistent with Ranksy's medium band of $25 and the community figure of $9–$24).
  - High: $15 ÷ 20% = $75. Outliers reach $250 (Dhiraj).

### Gaps
- No public source gives bids, CPC or CPI for "upsell", "post purchase upsell", "cross sell", "one click upsell", "bundle" or "frequently bought together" specifically. The Partner Dashboard's suggested bids for these terms are visible only to a logged-in Partner. **Action:** create a draft ad in the Partner Dashboard and read off the suggested bids for each target keyword before budgeting. This is the single most valuable missing number.
- How many advertisers bid on "upsell": not answerable. The App Store search page failed to render for automated fetches (apps.shopify.com/search returned "trouble loading your results"), and no third-party tracker publishes ad-slot occupancy per keyword. A manual check of the "Ad" labels on apps.shopify.com/search?q=upsell in a browser would show which of the 3–4 slots are filled.
- The original Dhiraj newsletter and the Convert2x case study could not be found; they are known only through Ranksy's table.

---

## Q2. Google Search ads: CPC and volume for upsell-app keywords

### Takeaway
No public keyword-tool output for these exact terms was found. The binding constraint is a **policy restriction, not price**. Shopify's Partner Agreement bars Partners from buying PPC keywords that contain the "Shopify" trademark, so "shopify upsell app" and "post purchase upsell shopify" are off-limits to a compliant app developer. Generic terms ("upsell app", "one click upsell") are broad and low-intent. A benchmark-based estimate gives $3–$8 CPC and very high cost per install.

### Cited Findings
- Shopify staff (Liam-Shopify, 2025-09-22) on a developer forum: the Shopify Partner Agreement restricts buying or registering PPC keywords (e.g., Google Ads) that use Shopify trademarks or confusingly similar variations. The thread runs to Sept 2026 with **no resolution**. Partners say competitors still bid on "shopify app" terms despite reports. One developer said they avoid Search Ads entirely to stay compliant. Another said they have avoided "Shopify" keywords for over a year and their business has suffered. A third said PPC was their main source of quality traffic and display ads performed worse. One developer said generic "upsell app" PPC is "not workable" because it is too broad and irrelevant. Another warned that using Shopify keywords on Google "might get you banned". — [community.shopify.dev thread #22901](https://community.shopify.dev/t/shopify-app-marketing-using-ppc-ads-using-keywords-like-setup-upsells-on-shopify-allowed/22901)
- WordStream 2025 Google Ads benchmarks: **Business Services average CPC $5.58, cost per lead $103.54, CTR 5.56%** (among the lowest CTRs). All-industry averages are CPC $5.26 (Search Engine Land reports $5.42) and CPL $70.11. The 2026 report (Apr 2025–Mar 2026, 13,000+ campaigns) gives an overall search CPC of $5.42 and says CPL fell for the first time in five years. — [WordStream 2025](https://wordstream.com/blog/2025-google-ads-benchmarks); [WordStream 2026](https://wordstream.com/blog/2026-google-ads-benchmarks); [Search Engine Land](https://searchengineland.com/google-ads-costs-rising-but-conversion-rates-improved-in-2025-477927)
- Modo25 used an illustrative "up to £5 per click" Google Ads ceiling when contrasting Google Ads with App Store ads. — [Modo25](https://modo25.com/blog/news-insights/what-they-dont-tell-you-about-shopify-app-store-ads/)
- The Techtonic 2025 talk "Beyond the App Store: Running Google ads effectively" (Alex Hupfer) covers attribution, conversion tracking and a low-budget playbook, but the public page has no figures. — [Mantle Techtonic 2025](https://heymantle.com/techtonic/2025/beyond-the-app-store)
- Business of Apps puts Google Ads CPI at $0.50–$2.50 (2025), but that is for **mobile consumer apps** and does not apply to B2B Shopify-app installs. — [Business of Apps](https://www.businessofapps.com/ads/cpi/research/cost-per-install/)

### Inferences
- **Estimate for Google CPC:**
  - Generic "upsell app" and "one click upsell": about $2–$6.
  - "post purchase upsell": about $3–$8.
  - Competitor brand terms ("aftersell alternative", "reconvert alternative"): about $1–$4. These are low volume, and bidding on them is allowed as long as the ad text does not use the Shopify mark.
  - Basis: the business-services and software benchmarks above, plus the fact that Zipify, AfterSell, ReConvert and others sell funnel software to e-commerce. These are not sourced keyword-level numbers.
- **Estimate for the Google funnel:**
  - Click to landing page, then to the App Store listing (about 30–50% click through), then to install (about 25%, as on the App Store). That gives roughly 8–12% click-to-install in a good case and 3–5% in a typical case.
  - CPI = $4 ÷ 0.05 ≈ **$80** (mid). Range $25 (low: $2 CPC at 8%) to $200+ (high: $8 CPC at 4%).
  - Generic "upsell" queries are polluted by sales-technique and B2B SaaS intent. That supports the low end of the conversion range.
- Without "Shopify" in the keyword, the audience includes WooCommerce, ClickFunnels and other platforms. Exact-match targeting of "post purchase upsell" will therefore waste a share of clicks, which pushes the estimate up further.

### Gaps
- No public Semrush, Ahrefs, Ubersuggest or WordStream keyword output (volume, CPC) was found for "shopify upsell app", "post purchase upsell", "one click upsell", "upsell app", "frequently bought together app" or "bundle app". These tools need a login. **Action:** run Google Keyword Planner (free with an Ads account) or a Semrush trial on the keyword list.
- No developer-shared Google Ads CPI or cost per paying merchant for any Shopify app was found.

---

## Q3. Meta, LinkedIn and YouTube ads for Shopify-app acquisition

### Takeaway
Essentially no real reported CPA data exists. The only figures are Ranksy's **illustrative** sample: a Meta lookalike campaign at about $29 CPI and $225 per paying merchant. No LinkedIn or YouTube data was found.

### Cited Findings
- Ranksy "illustrative / sample data" attribution table (last 30 days, fictional app "Stockwise"):
  - Meta "Plus stores lookalike": $900 spend, 31 installs, 4 paid, $596 MRR, so about **$29 CPI, $225 per paid, 12.9% install-to-paid**.
  - "inventory sync" App Store ad: $640 spend, 22 installs, 5 paid, so about $29 CPI, $128 per paid, 22.7%.
  - "stock alerts" App Store ad: $410 spend, 18 installs, 1 paid, so about $23 CPI, $410 per paid, 5.6%.
  - Explicitly labelled sample data, not real results. — [Ranksy marketing guide](https://ranksyapp.com/guides/shopify-app-marketing); [Ranksy ads guide](https://ranksyapp.com/guides/shopify-app-store-ads)
- 2020: Firepush said App Store ad CPI was about 3× lower than "other ad networks it had used". — [Shopify Partners blog 2020](https://www.shopify.com/partners/blog/app-store-ads)

### Inferences
- **Estimate:** Meta ads to merchants (lookalikes of installers, interest "Shopify") likely produce a CPI of about $30–$100 and a cost per paying merchant of about $200–$800. Intent is weaker than in-store search, consistent with Firepush's 3× comment. Treat this as an order-of-magnitude guess only.

### Gaps
- No sourced Meta, LinkedIn or YouTube CPA, CPI or CPC for Shopify-app installs (2025–2026) was found.

---

## Q4. Install to trial to paid conversion: ad-sourced vs organic

### Takeaway
The only concrete numbers are vendor claims of **2–10% install-to-paid** and illustrative 5.6–22.7% figures. There is no public ad-vs-organic comparison. Arvio found that lower-relevance clicks install at about 25% vs about 30% for high relevance, so most of the cost penalty is CPC, not install quality.

### Cited Findings
- Install-to-paid of 2–10% (AppJubilee vendor claim, 2026-06-17, via Ranksy; also on dm-jakaria). — [Ranksy](https://ranksyapp.com/guides/shopify-app-store-ads)
- Shopify counts ad-attributed paying customers within a 30-day post-click window. — [Ranksy, citing shopify.dev](https://ranksyapp.com/guides/shopify-app-store-ads)
- Click-to-install: 30.0% for top-two relevance bands vs 24.9% for the bottom three. — [Arvio](https://arvio.a.xyz/blog/shopify-app-store-ads-benchmarks)
- Ranksy's worked example: lifetime value $300 and 20% of installs paying gives a target of about $60 per install. — [Ranksy](https://ranksyapp.com/guides/shopify-app-store-ads)
- Dhiraj case: 3 ad-sourced installs, 0 paying. — [Ranksy](https://ranksyapp.com/guides/shopify-app-store-ads)

### Inferences
- For an upsell app, "paid" depends on the pricing model:
  - With a free plan plus revenue share or volume tiers, few installs convert quickly. Plan for 5–15% reaching meaningful paid status.
  - With a 14-day trial into a flat subscription, plan for 10–25% of installs converting.
  - The model below assumes 15% (mid), 25% (optimistic) and 5% (pessimistic).

### Gaps
- No source compares ad-sourced and organic install-to-paid rates for Shopify apps.

---

## Q5. Competitor ad activity (AfterSell, ReConvert, Zipify OCU, Rebuy, etc.)

### Takeaway
No direct evidence was gathered. The App Store search pages and the Google Ads Transparency Center / Meta Ad Library are JS-rendered and did not load through automated fetch. Indirect evidence: developers say competitors run "shopify app" Google ads despite the ban.

### Cited Findings
- Developers report that competitors use "shopify app" keywords in Google Ads "without consequence" (Feb–Apr 2026). The posts do not name them. — [community.shopify.dev #22901](https://community.shopify.dev/t/shopify-app-marketing-using-ppc-ads-using-keywords-like-setup-upsells-on-shopify-allowed/22901)
- Upsell.com (maker of ReConvert) publishes content on Shop Ads for merchants. Its Sep 2025 post does not say whether it runs App Store ads. — [Upsell.com blog](https://upsell.com/blog/shopify-app-ads)
- apps.shopify.com/search?q=upsell and ?q=post+purchase+upsell returned "We are having trouble loading your results" to the fetcher, so ad slots could not be checked. — [apps.shopify.com search](https://apps.shopify.com/search?q=upsell)

### Gaps
- Which upsell apps currently occupy the "Ad" slots for "upsell", "bundle", "post purchase" and "frequently bought together": requires a manual browser check.
- Google Ads Transparency Center / Meta Ad Library lookups for AfterSell (Rokt), ReConvert (Upsell.com), Zipify, Rebuy, Bold, Frequently Bought Together (Code Black Belt), Kaching Bundles and Fast Bundle: requires a manual browser check.

---

## Final ranges per channel (estimates; sourced anchors noted)

Formulas: CPI = CPC ÷ click-to-install. Cost per paying merchant = CPI ÷ install-to-paid.

### (a) Shopify App Store search ads, upsell / post-purchase / bundle keywords
| Scenario | CPC | Click→install | CPI | Install→paid | Cost per paying merchant | Basis |
|---|---|---|---|---|---|---|
| Low | $1.50 | 30% | **~$5** | 25% | **~$20–$40** | Long-tail and competitor terms with very high relevance. Arvio's $1.10–$1.40 bids and 26.5–31% install rate; Convert2x $3.58 CPI |
| Mid | $5 | 25% | **~$20** | 15% | **~$130–$170** | Ranksy pooled CPI $8.88–$25.31; community $9–$24 |
| High | $15+ | 20% | **~$75** (outliers $250) | 5% | **~$1,500** (Dhiraj: infinite, 0 paid) | Modo25 Shopify-suggested $7–$60 CPC; Dhiraj $250 CPI |

Blended expectation for a new app with few reviews bidding on head terms ("upsell", "bundle", "post purchase upsell"): **CPI about $15–$35, cost per paying merchant about $100–$350**. Long-tail and competitor-alternative terms could be much cheaper but have little volume.

### (b) Google Search ads, generic upsell terms only (no "Shopify" keyword allowed)
| Scenario | CPC | Click→install | CPI | Install→paid | Cost per paying merchant |
|---|---|---|---|---|---|
| Low | $2 | 8% | **~$25** | 25% | **~$100** |
| Mid | $4 | 5% | **~$80** | 15% | **~$530** |
| High | $8 | 3% | **~$270** | 5% | **~$5,300** |

Anchors: WordStream business services CPC $5.58 and CPL $103.54 (2025); developers calling generic "upsell app" PPC unworkable. Every keyword-level figure here is an estimate.

### (c) Meta (and, by extension, LinkedIn/YouTube)
- CPI about **$30–$100**, cost per paying merchant about **$200–$800**. Anchored only on Ranksy's illustrative $29 CPI / $225 per paid, and on Firepush's 2020 claim that App Store ads were 3× cheaper than other networks. LinkedIn and YouTube are likely higher; there is no data.

### Bottom line
App Store search ads are the only paid channel with real 2026 data and clear economics for this category. Google Search is structurally weak for Shopify apps because of the trademark-keyword ban. Before committing any budget, pull the Partner Dashboard suggested bids for the exact keyword list, and run a capped test ($5–$20/day for 60 days, per Shopify's reporting lag).
