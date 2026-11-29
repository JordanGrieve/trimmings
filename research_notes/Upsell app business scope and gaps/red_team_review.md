# Red-team / due-diligence review: Shopify post-purchase upsell app business plan

Scope: a skeptical investor's review of three reports and the 24-month model. The reports are "Shopify post purchase upsell viability" (VIA), "Shopify upsell app costs and economics" (ECON) and "Shopify upsell app ad costs" (ADS); the model is "Upsell app 24 month model.xlsx" (XLSX). Source links of the form `../../reports/...` point to those files. Sensitivity figures come from a Python replica of the XLSX "Scenario ramp" logic. The replica reproduces the published Base case exactly: 351 paying merchants at month 24, $13,328 MRR, +$63,616 cumulative operating profit, first profitable month 8, cumulative break-even in month 12. It also reproduces Pessimistic (−$8.0k) and Optimistic (+$205.9k). Web checks run: 9 searches/fetches. Review date: 24 Nov 2026.

## Q1. Prioritized weakness register (Critical / Major / Minor)

### Takeaway
The plan is a good cost study wrapped around an unvalidated demand assumption. Five problems could each turn the Base case into a loss:
- install volume is assumed, not derived;
- the conversion benchmark does not fit the freemium pricing;
- founder time is priced at zero;
- the claimed differentiator (A/B and holdout testing in post-purchase) is already shipping from a funded rival and a solo indie;
- the pricing model contradicts the differentiator.
None of this kills the idea as a cheap experiment. It does kill the Base case as a planning anchor.

### Cited Findings
**CRITICAL**

- **C1. Installs are an input, not an outcome, and the model makes marketing spend causally irrelevant.**
  - *What the model does:* in "Scenario ramp" mode (the default, Inputs!B42), installs = launch installs + (month-24 installs − launch installs) × ramp. The marketing row (Monthly Model row 43) is only a cost and feeds nothing ([XLSX Monthly Model rows 25, 43](../../reports/Upsell%20app%2024%20month%20model.xlsx)).
  - *Why it matters:* ECON's conclusion that "Spending only changes the shape of each curve, not which scenario you end up in" is therefore an artefact of how the model is built, not a finding ([ECON Conclusion](../../reports/Shopify%20upsell%20app%20costs%20and%20economics.md)). ECON itself admits organic installs are "the most important assumption in the whole report" ([ECON Unit economics](../../reports/Shopify%20upsell%20app%20costs%20and%20economics.md)). Yet no source supports 35 installs/month in launch month for a zero-review listing.
  - *Evidence of fragility:* the Base case needs about 2,258 installs in 21 months. Halving installs cuts 24-month profit from $63.6k to $10.9k and pushes break-even from month 12 to month 21 (sensitivity table in Q2).
  - *What to do:* rebuild the install line as organic(reviews, title rank) + Σ channel spend ÷ CPI. Before building, record App Store search-result positions for target phrases. Treat the first 60 days post-launch as the measurement of organic installs/week. Use VIA's suggested pre-sale (5+ founding commitments) as a hard gate, not a nice-to-have.

- **C2. A 22% install-to-paid rate is a billed-trial benchmark applied to a freemium, revenue-gated price list.**
  - *Benchmarks:* the same consultant source gives 25–35% for billed trials and **3–5% for freemium** ([VIA](../../reports/Shopify%20post%20purchase%20upsell%20viability.md), citing [Taylor Sicard](https://taylorsicard.com/blog/shopify-ecosystem-benchmark-report-2026)).
  - *The pricing:* the recommended price list has a Free plan up to $150 of attributed revenue ([ECON pricing table](../../reports/Shopify%20upsell%20app%20costs%20and%20economics.md)). So "paid" requires the merchant to generate >$150/month of attributed upsell revenue, which most small organic installers will not.
  - *Inconsistency:* ADS uses 18% mid and 8% high, and the XLSX Channels sheet uses 15% for paid channels ([ADS](../../reports/Shopify%20upsell%20app%20ad%20costs.md); [XLSX Channels F10–F19](../../reports/Upsell%20app%2024%20month%20model.xlsx)).
  - *Sensitivity:* at 10% conversion the 24-month profit falls to $6.1k. At 5% it is −$17.8k with no break-even.
  - *What to do:* model conversion as P(merchant's attributed revenue > $150) × P(stays past trial). Estimate it from the order-volume distribution of the install base you actually get, using StoreLeads data on stores that install competitor apps.

- **C3. Founder time is priced at zero, so "profit" means founder wages, not return on capital.**
  - *What the reports exclude:* ECON and the XLSX leave out founder salary by default ([ECON Three scenarios](../../reports/Shopify%20upsell%20app%20costs%20and%20economics.md); XLSX Inputs!B40 = "No").
  - *Effect of including a salary:* with ECON's own "modest £36k" salary switched on, the Base case is **−$30.0k cumulative at month 24** with a −$52.9k peak cash hole, and it never breaks even within 24 months. Using a UK senior-developer opportunity cost of ~£65k/yr gives −$105k (replica).
  - *Hidden hours:* ADS adds 5–15 hrs/week of unpaid community work on top of building, support and cold email ([ADS](../../reports/Shopify%20upsell%20app%20ad%20costs.md)).
  - *What to do:* state the plan as "trade ~£70–130k of foregone salary for a ~15% chance at a £145–245k asset". Set a personal kill criterion in hours as well as cash. Consider keeping part-time employment through month 9.

- **C4. The differentiation (funnels + A/B/holdout + Thank-you fallback) is already on the market.**
  - *Funded rival:* Intelligems, a well-known Shopify testing company, launched **Post-Purchase Upsells** with A/B testing, a rule builder, Klaviyo-segment targeting and "profit per visitor on every post-purchase test". It "works on every Shopify plan" and is free through 31 Dec ([Intelligems blog](https://www.intelligems.io/resources/blog/introducing-intelligems-post-purchase-upsells); article dated Jul 13 2026, although page metadata shows Nov 2026).
  - *Solo indie with the same product:* a solo developer launched "Post Purchase Upsell Abakira" in Aug 2026. It has one-click post-purchase, downsell branches, a Thank-you block fallback for Apple Pay/PayPal, 3PL syncing, a free plan and "no third-party ads", which is nearly the recommended MVP. The launch thread got **no merchant replies** ([Shopify Community](https://community.shopify.com/t/new-app-upsell-on-the-same-order-after-payment-in-the-plus-checkout-and-on-the-thank-you-page-past-august-26-feedback-welcome/668293)).
  - *Incumbents:* AfterSell already A/B tests up to five post-purchase variants and runs multivariate tests ([AfterSell docs](https://aftersell.mintlify.app/aftersell/post_purchase_a_b_testing)). Upsell.com/ReConvert has A/B testing ([Upsell.com](https://www.upsell.com/blog/a-b-testing-reconvert)).
  - *What the reports missed:* none of the three reports mentions Intelligems or Abakira. VIA's gap analysis compares only against Essential.
  - *What to do:* do a fresh competitor sweep of every app with "post purchase" in its title listed since 2025. Install the top 5 on a dev store and build a feature matrix. Pick a wedge that no one ships yet: a vertical, a geography, a fulfilment/3PL edge case, or subscription stores.

- **C5. Billing on attributed revenue while selling "incremental lift" undermines itself, and the low tier is not cheaper than Essential.**
  - *The conflict:* the recommended price is a fee on *attributed* upsell revenue ([ECON](../../reports/Shopify%20upsell%20app%20costs%20and%20economics.md)), but the headline differentiator is a report showing *incremental* revenue below attributed ([VIA Conclusion](../../reports/Shopify%20post%20purchase%20upsell%20viability.md)). If the holdout works, it tells merchants the bill overstates value, which pushes them to downgrade or churn.
  - *Price comparison:* ECON claims Essential users "have nothing to lose by switching". But Essential's Starter is **$9.99 up to $500** of attributed revenue ([Essential listing](https://apps.shopify.com/essential-post-purchase-upsell), confirmed Nov 2026), while the proposed Starter is $19 for $150–1,000. Merchants generating $150–500 would pay about twice as much.
  - *What to do:* either price on incremental (measured) revenue, which is a real differentiator but has billing complexity, or drop "incrementality" as the headline. Re-cut the low tiers so the price at every revenue point is ≤ Essential's.

**MAJOR**

- **M1. Launch sequencing: the product that ships first is the weakest one.**
  - *The sequence:* ECON says to launch the Thank-you-page product first because post-purchase API access is manual, can lead to "temporary submission suspension", and the access card is missing for Dev-Dashboard-only orgs ([ECON](../../reports/Shopify%20upsell%20app%20costs%20and%20economics.md)).
  - *Why it is weak:* Thank-you offers are not one-click. They compete with Rokt Thanks and Rebuy Monetize, which *pay* merchants $0.20–0.50/order, and with Shopify Product Network on post-checkout pages ([ECON](../../reports/Shopify%20upsell%20app%20costs%20and%20economics.md)). AfterSell's docs note it has no A/B testing on Thank-you offers ([AfterSell](https://aftersell.mintlify.app/aftersell/post_purchase_a_b_testing)), which shows how much less mature that surface is.
  - *The model ignores this:* it applies full ARPU and conversion from month 4. A 3-month launch slip alone cuts Base profit from $63.6k to $40.4k (break-even month 18).
  - *What to do:* submit the post-purchase access request in week 1 using a skeleton extension. Model Thank-you-only conversion and ARPU separately at roughly half the Base levels until access is granted.

- **M2. The cross-report CAC and budget figures are mutually inconsistent, and the model's year-1 merchants leave no room for "organic".** See Q3. Key point: ADS says its full $14,250 year-1 plan buys "roughly 100–140 paying merchants". The XLSX Base creates ~127 new paid merchants in months 4–12 from $7,200 of marketing. If the paid plan accounts for ~127, organic contributes ~0 in year 1. Alternatively the $7,200 budget is under-costed by $1k–7k.

- **M3. Churn is optimistic, and the 24-month window hides how much it matters.**
  - *Benchmarks:* vendor ranges put Shopify-app monthly churn at 5–12% ([Marmeto](https://marmeto.com/blogs/elevate/shopify-app-customer-lifetime-value) via search summary) or 3–5% "normal" ([Taylor Sicard](https://taylorsicard.com/blog/shopify-app-churn-benchmark)). Only ~51% of installs are active at day 30 and ~35% at day 90 ([Marmeto](https://marmeto.com/blogs/elevate/shopify-app-customer-lifetime-value), unaudited).
  - *Why the window misleads:* raising churn from 5% to 10% only cuts 24-month profit from $63.6k to $42.1k, because the cohort is young. But the steady-state ceiling is installs × conversion ÷ churn: 180 × 0.22 ÷ 0.05 = **792** merchants at 5% versus 396 at 10%. Exit value (3–5× TTM) halves accordingly.
  - *Missing effects:* January post-BFCM uninstalls ([ECON](../../reports/Shopify%20upsell%20app%20costs%20and%20economics.md)) and automatic tier *downgrades* in low-revenue months under revenue-capped pricing are not modelled.
  - *What to do:* add seasonality and revenue-tier downgrade (contraction) to the model. Report logo and revenue churn separately.

- **M4. The target segment is unsized and contradicts the ARPU/plan mix.** See Q6.

- **M5. Support, BFCM and key-person risk are not costed.**
  - *Support:* support staff are only hired at 400 paying merchants (XLSX Inputs!B19), so the solo founder supports ~350 merchants through month 24 while also coding and selling. Essential's 5.0 rating reflects "easy onboarding and fast support" from a 14-app team ([VIA](../../reports/Shopify%20post%20purchase%20upsell%20viability.md)).
  - *BFCM:* the app sits in the checkout payment path, and BFS requires p95 ≤ 500 ms and ≤ 0.1% failures ([VIA](../../reports/Shopify%20post%20purchase%20upsell%20viability.md)). The first BFCM falls around model month 12 (Nov 2027 if the build starts now). It is a single on-call engineer's worst week of the year, and a failure costs merchants revenue and can cost the app its BFS badge.
  - *What to do:* budget a contractor on-call retainer for Nov–Dec. Run load tests at 20× normal throughput. Add a hard kill switch that skips offers rather than blocking orders.

- **M6. Merchant liability and refunds are absent.**
  - *How the money moves:* `applyChangeset` charges the buyer's card a second time and edits the order after payment ([VIA](../../reports/Shopify%20post%20purchase%20upsell%20viability.md)). VIA lists "order-edit side effects on 3PLs" as a hard part, and Abakira ships "fulfillment holds" for that reason ([Community](https://community.shopify.com/t/new-app-upsell-on-the-same-order-after-payment-in-the-plus-checkout-and-on-the-thank-you-page-past-august-26-feedback-welcome/668293)).
  - *Gaps in the plan:* none of the reports covers duplicate or failed charges, impulse-purchase refund rates, chargebacks, or whether billing nets out refunded upsells. Nor does it cover who is liable when an upsold item ships late or separately. The £92/yr PI insurance quote ([ECON](../../reports/Shopify%20upsell%20app%20costs%20and%20economics.md)) is a starter-tier figure that may not cover payment-path software. Indemnity caps in the ToS need a solicitor, not a generator.

- **M7. The platform risk is acknowledged but not priced.** The post-purchase API is a "permanent beta with a manual review gate" ([VIA](../../reports/Shopify%20post%20purchase%20upsell%20viability.md)). Only one post-purchase app can be active per store, so every sale is a displacement. Selleasy-style delistings happen ([ECON](../../reports/Shopify%20upsell%20app%20costs%20and%20economics.md)), and 100% of revenue comes from one platform and one Partner account. No scenario includes a platform shock, even though Checkout X is cited as the precedent ([VIA](../../reports/Shopify%20post%20purchase%20upsell%20viability.md)).

- **M8. The exit valuation is optimistic.**
  - *What ECON applies:* 3–5× TTM profit at month 24, giving $190k–320k for Base ([ECON](../../reports/Shopify%20upsell%20app%20costs%20and%20economics.md)).
  - *Why that is generous:* the same section cites Flippa ecommerce at **1.55× profit** and a 30–50% platform-dependency discount, then does not apply them. Month-24 TTM profit comes from a ramp, with month 13 at about $1.9k profit and month 24 at about $9k. Buyers will also want cohort churn data a 2-year-old app barely has, and will discount for a solo key person.
  - *Recut:* a realistic Base exit is probably 2–3.5× TTM, about $125k–220k, and only if churn data supports it.

- **M9. The case studies suffer from survivorship bias.** See Q7.

**MINOR**

- **m1. Tax is excluded.** UK corporation tax (19% small-profits rate up to £50k, marginal to 25% at £250k), VAT treatment of Shopify payouts (ECON flags the dispute but does not resolve it), US sales-tax remittance on payouts ([ECON](../../reports/Shopify%20upsell%20app%20costs%20and%20economics.md)), and the UK VAT registration threshold (£90k) at the Optimistic run-rate. Possible upside: R&D tax relief. Get an accountant's view before the first payout. (Rates are from general knowledge and were not re-verified in this review.)
- **m2. FX.** Revenue is in USD and costs are in GBP, at a fixed £1 = $1.30 with no sensitivity.
- **m3. Model mechanics.**
  - Installs convert to paid in the same month, which ignores the 14-day trial lag.
  - No free-plan users are modelled, so there is no infra or support cost for them.
  - LTV uses 88% margin while the model's own cross-check gives ~92% ([XLSX Notes A35](../../reports/Upsell%20app%2024%20month%20model.xlsx)).
  - The Channels sheet's "Organic 60 installs/mo" is flat from launch day.
- **m4. Reviews and BFS timing.** BFS needs 50 net paid installs plus 5 reviews. Since July 2026, reviews can only be requested neutrally, after real use ([VIA](../../reports/Shopify%20post%20purchase%20upsell%20viability.md)). The model gives no ranking penalty for months 4–9 without a badge.
- **m5. Cold-email compliance.** Compliance is uncosted; ADS flags PECR for sole traders, and GDPR applies to EU recipients. The protected-customer-data application and GDPR mandatory webhooks add review time.
- **m6. Small factual inconsistencies.**
  - Checkout X is "$600k MRR" in VIA but "€600k MRR from 6,000 merchants" in ECON.
  - Shop Pay express is "excluded" in VIA, while ECON says vaulted Shop Pay is supported.
  - VIA reports native Summer '26 "predictive cross-sell blocks", which ECON later contradicts.

### Inferences
- The plan's real asset is its cost discipline: the year-1 downside is about £11–15k of cash. Its weakness is that every revenue driver is an [E] estimate, and the three most powerful ones (installs, conversion and launch timing) have no primary evidence at all.
- C4 and C5 together mean the "post-purchase specialist with provable lift" positioning needs a rethink before any code is written, not after launch.

### Gaps
- No primary data on organic installs for a new upsell listing in 2026. Only the founder's own launch can produce it.
- The traction of Intelligems Post-Purchase and of Abakira is unknown (no install counts were checked).

## Q2. Which assumptions do the most work, and how sensitive is the model?

### Takeaway
Installs and conversion dominate the outcome. Any two moderate misses together (installs halved plus conversion at 15%) produce a loss over 24 months. Churn looks harmless inside 24 months but drives the steady-state ceiling and the exit value.

### Cited Findings
- Model logic: paying(m) = paying(m−1) × (1 − churn) + installs(m) × conversion. Installs and ARPU ramp linearly from month 4 to month 24 ([XLSX Notes A12](../../reports/Upsell%20app%2024%20month%20model.xlsx)).
- Base inputs: installs 35→180/month, conversion 22%, churn 5%, ARPU $28→$38, marketing $400 / $1,000 / $2,000 per month, launch in month 4 ([XLSX Inputs C8–C18](../../reports/Upsell%20app%2024%20month%20model.xlsx)).
- Sensitivity results, all [E] from the model replica (one change at a time unless marked combined):

| Case | Paying m12 | MRR m24 | Paying m24 | Cum. profit 24m | Peak hole | Cash break-even |
|---|---|---|---|---|---|---|
| Base (replica = report) | 108 | $13,328 | 351 | **+$63.6k** | −$3.9k | m12 |
| Installs halved (17.5→90) | 54 | $6,664 | 175 | +$10.9k | −$7.1k | m21 |
| Installs 10→90 (review-less start) | 45 | $6,327 | 166 | +$5.4k | −$9.6k | m23 |
| Install-to-paid 15% | 74 | $9,087 | 239 | +$30.1k | −$5.2k | m17 |
| Install-to-paid 10% | 49 | $6,058 | 159 | +$6.1k | −$8.3k | m22 |
| Install-to-paid 5% (freemium benchmark) | 25 | $3,029 | 80 | **−$17.8k** | −$18.4k | never |
| Churn 7% | 102 | $11,778 | 310 | +$54.0k | −$3.9k | m13 |
| Churn 10% | 93 | $9,936 | 261 | +$42.1k | −$4.1k | m14 |
| Launch ARPU $19.50 (founding 50% discount) | 108 | $13,328 | 351 | +$55.9k | −$4.8k | m15 |
| ARPU 22→30 | 108 | $10,522 | 351 | +$40.9k | −$4.7k | m15 |
| Launch slips to month 7 | 67 | $12,005 | 316 | +$40.4k | −$6.8k | m18 |
| Combined: installs halved + 15% conversion | 37 | $4,544 | 120 | −$5.8k | −$12.0k | never |
| Combined: + 7% churn | 35 | $4,015 | 106 | −$9.1k | −$13.1k | never |
| "Skeptic" (halved, 15%, 7%, launch m6, ARPU 20→34) | 26 | $3,393 | 100 | **−$17.4k** | −$18.8k | never |
| Base + £36k founder salary | 108 | $13,328 | 351 | **−$30.0k** | −$52.9k | never |
| Skeptic + £36k salary | 26 | $3,393 | 100 | −$111.0k | −$111.0k | never |

- Installs needed to rescue the Base result at 15% conversion and 7% churn: 1.5× the Base installs (52→270/month) gives +$56k; 1.0× gives only +$23.6k (replica).
- Base cumulative installs over months 4–24 come to about 2,258. Base reaches $10k MRR in month 21, not the 9–18 months VIA suggests for $10k MRR at $25 ARPU ([VIA](../../reports/Shopify%20post%20purchase%20upsell%20viability.md)).

### Inferences
- The Pessimistic scenario is not pessimistic. It holds conversion at 15% and assumes 15 installs in launch month. A freemium-style conversion of 5–10%, or a 3-month API delay, would land below it. The scenario set is therefore skewed upward.
- The month-9 gate in ECON (≥60 paying merchants) equals the Base trajectory: the replica has 63 at month 9. That is a reasonable test of the Base case but gives no early warning. Add a month-6 gate of ≥40 installs/month organic plus ≥15% trial-to-paid.

### Gaps
- No data on the real install-to-paid rate for revenue-gated freemium upsell apps. Only the founder's own funnel can provide it.

## Q3. Contradictions between the three reports and between the reports and the spreadsheet

### Takeaway
The three reports were written in sequence and each "corrected" the last, but neither the XLSX nor ECON's headline scenarios were updated with ADS's higher costs. The model therefore uses the cheapest version of each number.

### Cited Findings
| Item | VIA | ECON | ADS | XLSX |
|---|---|---|---|---|
| App Store ads CPC | "no public CPI benchmarks" | $2–8 head-term CPC | $7–35, up to $25–60; CPI $25 for "medium" relevance | CPI $20 |
| App Store ads CAC | — | $40–200+ | long-tail $20/$56/$250; head-term $60/**$139**/$938 | $133 (at 15% conversion); note says "$100–350" |
| Cold email CAC | — | $15–60 | $24/**$67**/$288 | $35 (CPI $7, 20% conversion) |
| Cold email tooling | — | inside $400/month total marketing | $350/month (StoreLeads Pro $250 + Instantly) | **$150/month**, less than StoreLeads Pro alone |
| Google CAC | — | $150–400 | mid **$444** | note says $100/**$530**/$5,300 |
| Meta CAC | — | $150–400 | $120/$306/$1,250 | note says $200–800 |
| Year-1 marketing | — | **$7,200** (model months 4–12) | **$8,200–14,250** (12 months from launch) | $7,200 |
| Install-to-paid | 25–35% billed / 3–5% freemium | 22% Base | 25% / **18%** / 8% | 22% organic, 15% paid |
| ARPU | $25 blended example | $28→38; mature $39 | $33 flat | avg $33 in Channels |
| Year-2 blended CAC | — | $65 | "achievable only if most installs stay organic" | $65 (spend ÷ assumed installs) |
| Launch-first surface | post-purchase-first | Thank-you first (access delay) | Thank-you first | not distinguished |
| Checkout X | $600k MRR | €600k MRR, 6,000 merchants | — | — |
| Native Shopify threat | Summer '26 native cross-sell blocks (unverified) | Spring '26 shipped no native upsell; Product Network on post-checkout | — | not modelled |

Sources: [VIA](../../reports/Shopify%20post%20purchase%20upsell%20viability.md); [ECON](../../reports/Shopify%20upsell%20app%20costs%20and%20economics.md); [ADS](../../reports/Shopify%20upsell%20app%20ad%20costs.md); [XLSX Inputs/Channels](../../reports/Upsell%20app%2024%20month%20model.xlsx).

- Month numbering differs. ADS "Month 1" is the launch month, which is XLSX month 4. ADS's year 1 therefore covers XLSX months 4–15, and its month-5 spike of $1,850 (newsletter) falls in XLSX month 8, where the model budgets $1,000 ([ADS](../../reports/Shopify%20upsell%20app%20ad%20costs.md)).
- The founding 50% lifetime discount for 50 stores is "not modelled separately" ([XLSX Pricing G19](../../reports/Upsell%20app%2024%20month%20model.xlsx)). At the Pricing-sheet mix it is worth roughly $975/month of forgone MRR. It also makes the $28 launch ARPU inconsistent, since a founder on the blended mix pays ~$19.50.
- Gross margin: LTV uses 88%, while the model's cross-check gives ~92% ([XLSX Notes A35](../../reports/Upsell%20app%2024%20month%20model.xlsx)).

### Inferences
- If ADS's mid-case CACs are right and organic installs are modest, the realistic year-2 blended CAC is $100–140, not $65. LTV:CAC then falls from 9:1 to about 4–6:1, which is still fine. The binding constraint is therefore *volume of installs purchasable at that CAC* (ADS notes 49% of long-tail keywords got zero impressions), not CAC itself.
- Fix: one source of truth. Make the XLSX "Channel-driven" mode the default, using ADS's mid-case numbers, and treat organic as an explicit, separately-evidenced line.

### Gaps
- None of the reports reconciles the month numbering or re-runs the scenarios with ADS costs.

## Q4. Business areas missing entirely or treated superficially

### Takeaway
The plan is a market-plus-cost study. The operating, legal and personal-risk layers of running payment-path software alone are mostly absent.

### Cited Findings
- **Founder time and opportunity cost:** excluded by design ([ECON](../../reports/Shopify%20upsell%20app%20costs%20and%20economics.md)). Build estimates are 6–10 weeks ([VIA](../../reports/Shopify%20post%20purchase%20upsell%20viability.md)) or 300–600 hours ([ECON](../../reports/Shopify%20upsell%20app%20costs%20and%20economics.md)), plus 5–15 hours a week of unpaid community work ([ADS](../../reports/Shopify%20upsell%20app%20ad%20costs.md)).
- **Support load:** no tickets-per-merchant assumption; one hire at 400 merchants (XLSX).
- **BFCM peak:** not modelled. The only mention is a January uninstall bump ([ECON](../../reports/Shopify%20upsell%20app%20costs%20and%20economics.md)).
- **Refunds, chargebacks, failed second charges, 3PL order-edit conflicts:** VIA mentions the 3PL issue only as a build difficulty. No financial or legal treatment anywhere.
- **Platform and single-platform risk:** described but not priced (see M7).
- **Competitive response:** not analysed.
  - Essential already sells A/B testing as a separate sister app ("Essential CRO Split AB Testing") ([VIA](../../reports/Shopify%20post%20purchase%20upsell%20viability.md)), so bundling testing into the upsell app is a small step for a 14-app team.
  - AfterSell is owned by Rokt.
  - Intelligems has launched post-purchase upsells ([Intelligems](https://www.intelligems.io/resources/blog/introducing-intelligems-post-purchase-upsells)).
- **Switching costs:** only one post-purchase app per store ([VIA](../../reports/Shopify%20post%20purchase%20upsell%20viability.md)). Switching costs work against the newcomer when acquiring and for it once installed. The plan has no displacement playbook (migration import, side-by-side comparison).
- **Differentiation durability:** none of the features (funnels, A/B, Thank-you fallback, lean scopes) is defensible IP. Only execution, support and reviews are.
- **Key-person risk:** no backup, no runbook, no on-call cover. This affects both reliability and exit value.
- **Tax, legal and insurance:** listed as costs only ([ECON](../../reports/Shopify%20upsell%20app%20costs%20and%20economics.md)). There is no corporation tax, a VAT position is still to be determined, liability caps are not addressed, and the protected-customer-data application is not planned.
- **Exit realism:** see M8.

### Inferences
- Missing area by area, the cheapest fixes are:
  - a one-page ops plan covering the BFCM freeze, kill switch, status page and a contractor on retainer at about £500–1,500 per peak;
  - a solicitor-reviewed ToS and DPA at £500–1,500 instead of a generator;
  - PI and cyber cover quoted specifically for "software in the payment flow";
  - an accountant's VAT opinion.
- Together these are probably £2–4k a year. That is small, but it is not in the model.

### Gaps
- Return and refund rates for post-purchase upsold items. No source was found or searched. Ask 5 merchants during validation.

## Q5. Is incremental-lift / holdout testing a real differentiator merchants pay for?

### Takeaway
There is no evidence merchants pay for it, and it is statistically impractical for most of the target segment. Profit-aware A/B testing of post-purchase offers is already shipped by Intelligems, and AfterSell offers 5-variant A/B testing.

### Cited Findings
- A search found no Shopify app explicitly offering a no-offer holdout for post-purchase. Apps offer variant-versus-variant A/B tests. Intelligems reports "profit per visitor" but does not mention a holdout ([search summary](https://www.intelligems.io/resources/blog/introducing-intelligems-post-purchase-upsells); [Smart Post-Purchase](https://apps.shopify.com/post-purchase-6); [Upsell Logic](https://apps.shopify.com/upsell-logic)). A general-purpose "Holdout – A/B Testing & CRO" app exists ([listing](https://apps.shopify.com/holdout-a-b-testing-cro)).
- AfterSell compares up to five versions of a post-purchase offer, but has no A/B testing on Thank-you offers ([AfterSell docs](https://aftersell.mintlify.app/aftersell/post_purchase_a_b_testing)).
- The only merchant-facing reply to the indie launch most like this plan focused on separating "eligibility, acceptance, and contribution margin" metrics, which is an expert-developer view, not a buying signal ([Community](https://community.shopify.com/t/new-app-upsell-on-the-same-order-after-payment-in-the-plus-checkout-and-on-the-thank-you-page-past-august-26-feedback-welcome/668293)).
- Essential's 5.0 rating rests on onboarding and support, not proven ROI ([VIA](../../reports/Shopify%20post%20purchase%20upsell%20viability.md)). That suggests the mass market buys ease, not measurement rigour.

### Inferences
- **Why a holdout matters less here than pitched.** A post-purchase offer appears *after* payment, so the immediate order cannot be cannibalised. Incremental lift on the order is close to 100% of the accepted value, minus refunds. Real non-incrementality appears only in (a) returns of impulse items and (b) displaced future repeat purchases. Measuring (b) needs 60–180 day windows. Holdouts matter more for Thank-you-page discount codes, which do cannibalise future orders.
- **Statistical power (my arithmetic, stated assumptions).** Detecting a $1.20 per-order revenue lift (2% of a $60 AOV) with per-order revenue SD ≈ $50 at α = 0.05 and 80% power needs about 27k orders per arm. With a 10% holdout that is ~270k orders, or more than 20 years for a 1,000-order/month store. Even variant tests on acceptance rate (4% versus 5%) need ~6,700 orders per arm, about 13 months for that store. Only stores with roughly 5k+ orders/month get answers inside a quarter, and those are usually on Plus or use Rebuy/Intelligems.
- **What to do instead:**
  - Sell "honest attribution": net of refunds and with contribution margin, which merchants can understand immediately.
  - Offer holdouts only on the top tiers, with pooled cross-store benchmarks.
  - Validate willingness to pay in the 15–20 interviews by asking which report would justify $49 versus $19.

### Gaps
- No survey or data was found on merchants' willingness to pay for incrementality reporting in SMB upsell apps.

## Q6. Is the target segment (non-Plus, $50k–$1M/month) correctly sized and reachable?

### Takeaway
It is not sized at all, and the price list targets a smaller merchant than the stated segment. The top of the band ($300k–1M/month, or $3.6–12M a year) is mostly on Shopify Plus. The realistic non-Plus pool is probably tens of thousands of stores, many of which already hold the one post-purchase slot.

### Cited Findings
- **Plus counts:** third-party estimates put distinct Shopify Plus merchants at roughly 37k–45k (80k–115k domains). Plus targets merchants from about $1M a year upward ([search summary citing StoreLeads/DemandSage/BuiltWith](https://www.demandsage.com/shopify-statistics/)).
- **High-revenue store counts conflict wildly.** Estimates of stores at "$1M+" range from 609 to 2,860+, depending on monthly versus annual definitions and method ([DemandSage](https://www.demandsage.com/shopify-statistics/); [Exploding Topics](https://explodingtopics.com/blog/shopify-stats); [Capital One Shopping](https://capitaloneshopping.com/research/shopify-statistics/)). No reliable public count of non-Plus stores at $50k–$1M/month was found.
- **Detected upsell-app penetration** is about 6% of ~2.37M tracked stores, about 146k installs across the top 25 apps ([VIA citing StoreCensus](../../reports/Shopify%20post%20purchase%20upsell%20viability.md)).
- **The plan mix contradicts the segment.**
  - The XLSX/ECON mix of 65% Starter (≤$1,000 attributed upsell revenue) gives $39 ARPU ([XLSX Pricing](../../reports/Upsell%20app%2024%20month%20model.xlsx)).
  - A $50k/month store at a 2–5% upsell take would generate $1,000–2,500 of attributed revenue, which is Growth tier or above ([ECON](../../reports/Shopify%20upsell%20app%20costs%20and%20economics.md) take-rate logic).
  - So a 65% Starter mix implies most customers are *below* $50k/month.

### Inferences
- If the founder truly sells to $50k+/month stores, ARPU should be $49–99, and the business needs only 100–200 merchants. That makes ECON's "move upmarket" argument stronger, but install volume will be far lower and acquisition becomes outbound-led (cold email, agencies) rather than App Store organic.
- If the founder relies on organic App Store installs, the customers will be smaller stores, ARPU will sit near $20–30, and conversion will drift toward freemium levels.
- The plan currently assumes the volume of the first strategy and the price of the second.
- **Reachability:** StoreLeads can filter stores running Essential, AfterSell or ReConvert by estimated revenue ([ADS](../../reports/Shopify%20upsell%20app%20ad%20costs.md)). This is the right tool. Run that count before building: if fewer than ~3,000 reachable non-Plus stores in-band are running a competitor, outbound cannot fill the Base case.

### Gaps
- The StoreLeads count of non-Plus stores in the band, broken down by upsell app installed, requires a paid account.

## Q7. Survivorship bias in the founder case studies

### Takeaway
Every precedent cited is a winner: Essential, Kaching, WideBundle, a $25k-MRR bundle app, and Checkout X before it was killed. The ecosystem base rate is far harsher. Most apps earn little or nothing, and the best predictor of an app's revenue is how long ago it launched.

### Cited Findings
- **Revenue concentration:** an estimated 22,546 live apps, with the top 1% (~225) taking ~72% of app revenue. Only ~36% of apps appear to earn anything ([RevenueHunt, Jun 2026, vendor estimate](https://revenuehunt.com/state-of-the-shopify-app-economy/)).
- **Independent model:** across 1,675 apps the top 83 take 72.2%, and the bottom half share 0.6%. "The single best predictor of what an app earns is simply how long ago it was released" ([Barn2](https://barn2.com/blog/shopify-app-store-saturation/)).
- **Developer earnings:** in 2021, about 55% of 2,265 developers earned under $1k/month from recurring charges, and 0.18% earned over $1M ([Spur-IT](https://spur-i-t.com/blog/shopify-app-store-analysis-2021/)). In one cohort of 700 new apps, median first-quarter revenue was $0 ([shopthemedetector](https://shopthemedetector.com/blog/shopify-app-store-statistics/), secondary).
- **The cited precedents** come from easier eras or have unaudited, self-reported numbers:
  - WideBundle (2020, $10k MRR in about seven months);
  - Kaching (2022, "~$4.5M/yr, self-reported");
  - Essential (2024 launch, review-solicitation playbook now restricted).
  
  ECON itself notes they were "less crowded times" ([VIA](../../reports/Shopify%20post%20purchase%20upsell%20viability.md); [ECON](../../reports/Shopify%20upsell%20app%20costs%20and%20economics.md)).
- The closest 2026 analogue found, Abakira (solo developer, same feature set, launched Aug 2026), shows no public traction signal ([Community](https://community.shopify.com/t/new-app-upsell-on-the-same-order-after-payment-in-the-plus-checkout-and-on-the-thank-you-page-past-august-26-feedback-welcome/668293)).

### Inferences
- The Base case's $160k ARR at month 24 would put a 2-year-old solo app well above the median developer, plausibly in the top decile, although no percentile data confirms this. The plan treats that outcome as the expected one.
- What to do: track 10–20 upsell apps launched in 2025–26 (installs and reviews via StoreLeads or StoreCensus) to build a real base rate for "new upsell app, 12–24 months in".

### Gaps
- No 2025–26 dataset of outcomes for new apps in the upsell category specifically.

## Q8. What must be true for the Base case, and scenario probabilities

### Takeaway
The Base case needs about six independent things to go right at once. I would put the probability of reaching Base or better by month 24 at about 15%, and of ending at or below the report's "Pessimistic" case at about 50%.

### Cited Findings
- **The Base case requires all of the following** ([XLSX Inputs](../../reports/Upsell%20app%2024%20month%20model.xlsx); [ECON](../../reports/Shopify%20upsell%20app%20costs%20and%20economics.md)):
  1. 35 installs in launch month with no reviews and no BFS badge, rising linearly to 180/month (about 2,258 total).
  2. 22% install-to-paid despite a free tier.
  3. ≤5% monthly churn from the first cohort.
  4. $28 ARPU at launch despite the founding 50% discount.
  5. Live in month 4, including post-purchase API approval.
  6. $7.2k of year-1 marketing being enough.
  7. The founder working about 24 months unpaid.
- **Each condition carries specific evidence of risk:**
  - Review-solicitation crackdown (July 2026) ([VIA](../../reports/Shopify%20post%20purchase%20upsell%20viability.md)).
  - Ads push organic listings out of the top 10: 44% reach it with no ads versus 10% with three or more ad slots ([ADS](../../reports/Shopify%20upsell%20app%20ad%20costs.md)).
  - Post-purchase access suspensions ([ECON](../../reports/Shopify%20upsell%20app%20costs%20and%20economics.md)).
  - New direct competitors ([Intelligems](https://www.intelligems.io/resources/blog/introducing-intelligems-post-purchase-upsells); [Abakira](https://community.shopify.com/t/new-app-upsell-on-the-same-order-after-payment-in-the-plus-checkout-and-on-the-thank-you-page-past-august-26-feedback-welcome/668293)).
  - Ecosystem base rates ([RevenueHunt](https://revenuehunt.com/state-of-the-shopify-app-economy/); [Barn2](https://barn2.com/blog/shopify-app-store-saturation/)).

### Inferences
- **My subjective probabilities for the month-24 outcome** (judgement, not sourced):

| Outcome at month 24 | Defined as | Probability |
|---|---|---|
| Optimistic or better | ≥ ~$30k MRR | ~5% |
| Base-like | ~$10–30k MRR | ~10% |
| Between Pessimistic and Base | ~$2.5–10k MRR (a side business, below a £36k salary) | ~35% |
| At or below Pessimistic | < ~$2.5k MRR, or abandoned or killed by the platform | ~50% |

- The expected cash loss is small (£10–20k) in most failure paths, so this is a reasonable **option bet** but not a **business plan**. The real cost is 1–2 years of founder time.
- **Tests that would move these probabilities most, in order:**
  1. Competitive teardown of Intelligems Post-Purchase, Abakira, AfterSell and ReConvert. Kill or pivot if there is no clear gap.
  2. A StoreLeads count of reachable in-band stores.
  3. 15–20 merchant interviews with a price test: will they pay ≥$49 for honest net-of-refund attribution?
  4. 5+ founding pre-commitments.
  5. Submit the post-purchase access request immediately.
  6. In the first 60 days live, measure organic installs/week and trial-to-paid. Re-run the model in "Channel-driven" mode with those numbers.

  If organic installs are below 15/month or trial-to-paid is below 12% at day 60, the plan is on or below the Pessimistic path. Keep it as a side project.

### Gaps
- The probabilities are judgement calls anchored on base rates that are themselves vendor estimates. They should be replaced by the founder's own funnel data after launch.
