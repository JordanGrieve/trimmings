# Pivot to order editing, keep the upsell

**The strongest move for a UK solo founder is to make self-serve order editing the product and keep the post-purchase upsell as a feature inside it. Validate that alongside the original idea, using the same interviews, before writing production code.** Order editing has a fast-growing, UK-built leader. OrderEditing.com is detected on **3,072 stores, up 97.7% year on year**, and charges **$99–599 a month** by order volume ([StoreLeads](https://storeleads.app/reports/shopify/app/order-editing); [App Store](https://apps.shopify.com/order-editing)). Against that, the v3 Base case gets **$22 a month** out of a crowded, declining post-purchase category. At a challenger price of $49, matching today's month-24 MRR of $4.3k takes **about 89 paying merchants instead of 196**. Breaking even after a £36k salary takes about 155 merchants instead of about 370 (my estimate, using the v3 cost structure). Post-purchase surveys tie on raw score and are far easier to build, but three 5.0-rated leaders hold that category. A done-for-you service is the only option that could pay a salary within months, but no market data was found for it. The conversion research points the same way whichever product is chosen. The biggest measured gaps are activation (a median 35–40% of installs go live, against 60–70% in the top quartile) and charging at install rather than asking later. Together these could lift install-to-paid from the model's 12% to about 18–25%. Even so, they cannot make a $22-ARPU app pay a salary within 24 months. On the technical side, the newly resolved facts shrink the spike. Bogus-gateway testing works. Wallet orders can be identified through `CardPaymentDetails.wallet` with Level 1 data access. Manual-capture stores leave the upsell authorised but uncaptured. Order editing adds its own hard tests: collecting payment for edits that raise the total, and whether 3PLs pick up edits at all.

## Order editing wins on ARPU, surveys on build speed

### The comparison weights ARPU because salary is the binding constraint

The v3 model shows why ARPU has to be weighted above the other criteria. In the Base case, month-23 costs before founder pay come to about $3.1k. Roughly **$1.8k of that is fixed** (marketing, tooling, admin and infrastructure). The rest scales per merchant: about 7% of revenue goes on fees and commission, and roughly $5 a month per merchant on infrastructure and hired support ([v3 model](./Upsell%20app%2024%20month%20model%20v3.xlsx)). Each paying merchant costs about the same to serve whatever they pay, so a founder with a limited flow of installs gets to salary much faster on a higher ARPU.

The scores below come from the research notes' six-criterion assessment (1–5 each, where 5 is best for the founder, so 5 on platform risk means low risk). I have added the original plan as a reference row. The weighted column counts ARPU twice and distribution 1.5 times, out of a maximum of 37.5. All scores are judgements built on the evidence cited in this section, not measurements.

| Option | Demand / growth | Competition (5 = open) | ARPU | Platform risk | Build ease | Distribution | **Total /30** | **Weighted /37.5** |
|---|---|---|---|---|---|---|---|---|
| **A. Self-serve order editing with edit-window upsells, UK/EU-first** | 5 | 3 | 5 | 3 | 2 | 4 | **22** | **29.0** |
| B. Post-purchase survey / attribution | 4 | 2 | 4 | 4 | 5 | 3 | **22** | **27.5** |
| Done-for-you setup service plus an app (low confidence) | 2 | 4 | 4 | 4 | 4 | 3 | 21 | 26.5 |
| C. Thank-you / order-status suite (survey, reorder, tracking, upsell) | 3 | 3 | 2 | 5 | 4 | 3 | 20 | 23.5 |
| H. Upsell incrementality / audit tool | 2 | 5 | 3 | 4 | 3 | 2 | 19 | 23.0 |
| E. Rebuy alternative for Plus brands | 3 | 2 | 5 | 3 | 1 | 2 | 16 | 22.0 |
| UK/EU or vertical upsell variant (low confidence) | 2 | 3 | 2 | 3 | 4 | 3 | 17 | 20.5 |
| G. B2B upsells for Plus B2B | 2 | 4 | 4 | 3 | 2 | 1 | 16 | 20.5 |
| D. Subscription-store upsells | 3 | 2 | 3 | 2 | 2 | 3 | 15 | 19.5 |
| *Original: verifiable-integrity post-purchase upsell (v3 Base)* | 3 | 1 | 2 | 2 | 3 | 3 | *14* | *17.5* |
| F. Cart drawer / free-shipping bar | 1 | 1 | 2 | 4 | 3 | 2 | 13 | 16.0 |

### Order editing has the price and growth, but the leader is also British

Self-serve order editing scores highest because the money is clearly there. OrderEditing.com launched in May 2023 and holds **5.0 from 354 reviews** with Built for Shopify status. It charges $99 for 100–2,500 orders a month, rising to $599 for 10–20k, plus a per-order fee for address validation (US $0.01, UK $0.03). It already bundles post-purchase and checkout upsells ([App Store](https://apps.shopify.com/order-editing)). Its founder says that "around 20% of our support tickets were customers wanting to make changes to their orders", which gives the product a support-cost ROI story that an upsell app lacks ([Kustomer interview](https://www.kustomer.com/resources/blog/cxsummit-hamish/)). Platform risk is real but not visible yet. Shopify's customer accounts offer order viewing, self-serve returns and reordering, not editing ([Shopify Help](https://help.shopify.com/manual/customers/customer-accounts)). Cleverific's founders still say they worry every year that Shopify will make them obsolete ([Shopify Partners blog](https://www.shopify.com/partners/blog/cleverific)).

Three facts temper the case, and the plan has to answer them. First, **the leader is UK-based**, so "UK-first" sets a new entrant apart from US apps but not from OrderEditing.com. The real wedge has to be EU specifics, such as VAT-correct edits, EU carrier address validation and multi-currency refunds, plus a mid-market price. Second, the cheap tail is filling fast. Order Editing ‑ MT starts at $8 a month, EOE at $9.99, Order Editing Plus at $9/$29 and EasyEdit at $19 ([EOE](https://apps.shopify.com/big-order-editing); [Order Editing Plus](https://apps.shopify.com/order-editing-plus); [EasyEdit](https://apps.shopify.com/easyedit-order-editing)). "Resell ‑ OrderEditing & Upsell" launched on 14 October 2026 at Free/$9/$29/$49 ([App Store](https://apps.shopify.com/orderediting-post-purchase)). A $39–69 challenger therefore risks being squeezed between a trusted $99 leader and a $9–29 tail. Third, it is the hardest build on the list. Thank-you and order-status extensions "can't change orders directly", so every edit goes through the backend Order Editing API ([shopify.dev](https://shopify.dev/docs/apps/build/checkout/thank-you-order-status)), with all the payment-difference and 3PL-timing issues covered in the technical section below.

It still wins for this founder because it is **the pivot that keeps the code**. The post-purchase extension, server-signed changesets, order reconciliation, shop-keyed Postgres and App Pricing work all carry straight over. The "verifiable integrity" idea also fits better here than in upsells. An edit audit log showing every change, payment difference, refund and 3PL sync status is operations software merchants already pay for, whereas a charge ledger is mainly a marketing claim.

### Surveys are the fastest build and the best fallback

Post-purchase surveys and attribution tie on raw score. The category is growing rather than saturating. Zigpoll is detected on **4,571 stores (+81.1% YoY)**, Fairing on 3,569 (+45.9%) and KNO on 3,147 (+10.9%) ([Zigpoll](https://storeleads.app/reports/shopify/app/zigpoll); [Fairing](https://storeleads.app/reports/shopify/app/fairing); [KNO](https://storeleads.app/reports/shopify/app/knocommerce)). List prices run from $19 to $399 a month ([Fairing listing](https://apps.shopify.com/fairing); [Zigpoll listing](https://apps.shopify.com/zigpoll)). On my arithmetic from those growth rates, the three leaders added about **3,500 stores net in a year**, against about 1,500 for OrderEditing.com. The category has more installs but lower prices. It also needs no post-purchase access, because Shopify's own tutorial builds a survey on the thank-you and order-status targets ([shopify.dev tutorial](https://shopify.dev/docs/apps/build/checkout/thank-you-order-status/add-survey)). The weaknesses are that three 5.0-rated incumbents hold the reviews, $2.99 entrants hold the low end ([EXT](https://apps.shopify.com/thank-you-page-extendons)), and a newcomer would need an angle that is not yet evidenced, such as GDPR-first EU handling or attribution reconciled against order data. Surveys are therefore the right fallback if the order-editing spike fails on payments or 3PLs. They are not the first choice, because ARPU and the strength of the incumbents both favour order editing.

### A service could bridge cash, but nothing measures demand for it

A done-for-you setup and audit service scores well on paper because it raises ARPU and needs little code. It has the lowest confidence because the research found no data on merchant demand for it. The arithmetic shows why it is still worth testing: at an illustrative £1,000 a month of service revenue (about $1,300), it replaces the revenue of roughly 59 upsell merchants at $22. Treat it as a cash bridge to test in interviews, not a strategy. The other options fail on specific facts:

- **Rebuy alternative.** Rebuy's listing is unavailable while its 14,489 detected installs keep running, but rebuilding a personalisation engine for Plus brands through enterprise sales is not solo work ([StoreLeads](https://storeleads.app/reports/shopify/app/rebuy); [App Store](https://apps.shopify.com/rebuy)).
- **Subscription upsells.** Recharge ships its own Post-Purchase Upsell Swap, and only one app can hold the post-purchase page ([Recharge support](https://support.getrecharge.com/hc/en-us/articles/39903104742679-Getting-started-with-Post-Purchase-Upsell-Swap)).
- **Cart drawers.** UpCart is shrinking at **−23.3% YoY** ([StoreLeads](https://storeleads.app/reports/shopify/app/upcart-cart-builder)).
- **Thank-you suite.** Demand spiked when order-status script tags were cut off on 26 August 2026, but existing apps sell at $3–20 ([shopify.dev](https://shopify.dev/docs/apps/build/online-store/script-tag-deprecation/order-status); [Encore](https://apps.shopify.com/encore-ai)).

## A $49 editing app needs half the merchants

### The arithmetic of each option against the v3 Base

The table compares merchants needed against two targets: the Base case's month-24 MRR of $4,338, and monthly break-even after a £36k salary ($3,900 a month). The break-even column uses the v3 month-23 cost structure: about $1,820 of fixed cost, 6.9% of revenue in fees and commission, $0.60 per merchant for infrastructure and tooling, and support of $4.70 per merchant for upsell or survey apps. For order editing I assume **$8 per merchant**, because edits face customers and involve payments. That figure is my estimate, not data. Category flow is net detected-store growth calculated from StoreLeads YoY rates.

| Option and price | Merchants for $4.3k MRR | Merchants (MRR) to cover a £36k salary | Category flow, last 12 months | Price competition |
|---|---|---|---|---|
| Original upsell, $22 usage ARPU (v3 Base) | **196** | ~373 (~$8.3k) | ~6,800 stores a year leaving ReConvert and OCU; AfterSell +~3,000 | Abakira $19.99 flat; Essential $9.99–39.99 |
| Survey app at $39 effective | 111 | ~185 (~$7.2k) | Three leaders +~3,500 | Fairing, Zigpoll, KNO at $19–399; tail from $2.99 |
| **Order editing at $49 (challenger mid-tier)** | **89** | **~155 (~$7.6k)** | OrderEditing.com +~1,500 | Leader $99+; tail $8–49 |
| Order editing at $69 | 63 | ~103 (~$7.1k) | as above | as above |
| Order editing at $99 (leader parity) | 44 | ~68 (~$6.8k) | as above | Head-to-head with a BFS 5.0 leader |
| Service retainer at an illustrative £1,000/month | ~3–4 clients | ~5–6 clients | No data | Agencies (not researched) |

Sources: [v3 model](./Upsell%20app%2024%20month%20model%20v3.xlsx); [OrderEditing StoreLeads](https://storeleads.app/reports/shopify/app/order-editing); [Zigpoll](https://storeleads.app/reports/shopify/app/zigpoll); [Fairing](https://storeleads.app/reports/shopify/app/fairing); [KNO](https://storeleads.app/reports/shopify/app/knocommerce); [AfterSell](https://storeleads.app/reports/shopify/app/aftersell).

### Rough 24-month runs show the pivot reaches salary run-rate, not cumulative profit

I re-ran the v3 engine logic outside the workbook, using the Base monthly install curve, fixed costs, conversion lag and churn mechanics. The simplified engine reproduces Base at 196 merchants, $4.3k MRR and −$16.6k cumulative before pay, against the workbook's −$15.3k. These are rough projections, not workbook outputs.

The order-editing assumptions are as follows:

- Installs at 60% of Base, because the category is smaller.
- 18% install-to-paid, from charging at install, auto-activation and no post-purchase access gate halving early conversion.
- 4.5% churn.
- $49 mature ARPU.
- Support at $8 per merchant.
- Launch one month later than Base, because the build is bigger.

On those assumptions, order editing reaches **about 186 paying merchants and $9.1k MRR at month 24**, about +$15k cumulative before founder pay and about −$79k after salary. That is roughly break-even on a monthly run-rate after salary, against −$4k a month for Base. The low case is 40% of installs, 12% conversion, 6% churn and $39, two months late. It reaches only about 70 merchants and $2.7k MRR, which is worse than Base. A survey app at $39, with 80% of installs, 15% conversion and 5% churn, reaches about 211 merchants and $8.2k MRR. The original app with every conversion lever working (20% conversion, installs ×1.5) reaches about 489 merchants and $10.8k MRR, and is still about −$72k after salary.

The conclusion is that **no option is profitable after salary over the first 24 months cumulatively. Only higher-ARPU options get to a salary-covering run-rate without needing top-quartile performance on every lever at once.** The high order-editing case is 80% of installs, 22% conversion, 4% churn and $69. It reaches about $21.6k MRR and turns cumulatively positive after salary. That is the upside the original plan cannot reach.

## What would need to be true for order editing

Each condition below has a test and a threshold set in advance. The thresholds are my proposals, calibrated to the existing gates (≥5 founding commitments, ≥8 preferences, 15–20 interviews). If any of the first four fails, order editing is out.

| # | Must be true | Evidence today | How to test (days 1–60) | Kill threshold |
|---|---|---|---|---|
| 1 | Stores with 300+ orders a month get order-change requests often enough to feel the cost | One founder anecdote of ~20% of tickets ([Kustomer](https://www.kustomer.com/resources/blog/cxsummit-hamish/)) | Interview questions on the last change request, weekly volume, handling time and 3PL timing | Fewer than half of interviewees get change requests weekly |
| 2 | A real segment finds $99 too dear but distrusts the $9–29 tail | Price spread exists, but nobody has measured willingness to pay | Price cards at $39/$49/$69, compared with "$99 leader" and "$9 tail" references | Fewer than 8 interviewees prefer a mid-tier card to both alternatives |
| 3 | Edits that raise the total can be paid without an invoice email that breaks the flow | Unresolved: `orderEditCommit` emails an invoice for outstanding balances ([shopify.dev](https://shopify.dev/docs/api/admin-graphql/2026-10/mutations/orderEditCommit)) | Spike tests X1–X2 below; teardown of how OrderEditing.com and Resell take payment | Only a second checkout or an invoice works, and merchants in interviews reject that |
| 4 | The merchant's 3PL picks up edits without duplicates | Brightpearl "do not support order editing"; ShipStation needs support to enable it ([UpsellPlus help](https://help.upsellplus.com/en/article/how-do-post-purchase-offers-affect-fulfillment-holds-1idny5/)); ShipStation users report duplicate imports after edits ([ShipStation community](https://community.shipstation.com/t5/Order-Source-Integrations/Duplicate-Orders-Are-Importing-from-Shopify-Based-Stores/m-p/27769)) | Spike test X4 on a ShipStation trial; ask about 3PLs in interviews | Most interviewees' 3PLs cannot take edits |
| 5 | UK/EU specifics (VAT on edits, EU addresses, multi-currency refunds) are a felt failure in current apps | No data | Ask about the last edit that went wrong; teardown of 2–3 rival apps on a UK-VAT dev store | Nobody reports an EU-specific failure: compete on price only, or drop UK/EU-first |
| 6 | Shopify does not ship native customer self-serve editing within ~24 months | No roadmap evidence either way ([Shopify Help](https://help.shopify.com/manual/customers/customer-accounts)) | Watch the Winter '27 Edition | A native feature is announced |
| 7 | Five or more stores commit in writing at ≥$39 a month | None yet | Founding LOI for the order-edit concept | Fewer than 5 |
| 8 | Install-to-paid reaches ≥15% with charge approval at install | Benchmarks only (see the next section) | Gate C after launch | Below 12% at launch + 6 months |

## Activation and charging at install move conversion most

### The ranked levers and what they are worth in the model

All of the quantitative benchmarks here come from ASO and growth consultancies with undisclosed methods. Read them as directional. Activation is the largest lever. One consultant's benchmarks put install-to-activation at a **median of 35–40% and a top quartile of 60–70%**, and trial-to-paid at a median of 15–20% against 35–50% in the top quartile. Merchants who use core features in their first three days convert at "approximately four times the rate" ([Taylor Sicard](https://taylorsicard.com/blog/shopify-app-onboarding-benchmarks)). The second lever is when the merchant is asked for money. General SaaS data shows opt-out trials (payment approved upfront) converting **48.8% of trials against 18.2% for opt-in** ([Convert2x](https://convert2x.com/learn/free-plan-vs-free-trial-shopify-apps)). On Shopify, approving the charge at install has the same effect. A 400-app dataset gives an average install-to-subscribe rate of 29.9% and a top quartile of 50.0% (same source).

On the install side, the levers are the title and reviews. A September 2026 community reading of page one for about 50 App Store searches found that **a literal phrase match in the app title** explained page-one placement better than review count. Apps with 9–17 reviews ranked beside apps with more than 1,000 ([community.shopify.dev](https://community.shopify.dev/t/reading-page-one-of-50-app-store-searches-the-ranking-pattern-title-carries-it-not-reviews/37411)). One source reports view-to-install of **about 1–2% under 25 reviews against 5–8% at 200 or more** ([Taylor Sicard](https://taylorsicard.com/blog/shopify-app-listing-conversion)).

| Lever | Main effect | Estimated size | Evidence | v3 model translation |
|---|---|---|---|---|
| Auto-created first offer or edit flow, live in under 5 minutes, no blank editor | Install-to-paid | Activation from ~37% to 55–65%; install-to-paid ×1.5–2.5 | Medium (benchmark gap) | Install-to-paid 12% → 18–22%: about **+$12–20k** cumulative (Sensitivity: 15% = +$6.1k, 22% = +$20.2k) |
| Charge approval at install (14-day trial on Shopify App Pricing) instead of upgrading later | Install-to-paid | Trial-to-paid ~18% → 35–50%; installs may fall 10–30% | Medium (general SaaS) | Overlaps the row above. Net about +3–8 pp |
| Attributed revenue or "tickets avoided" dashboard before the trial ends, plus day-1/3/7 nudges | Paid conversion, 30-day uninstalls | +3–8 pp install-to-paid | Low | Included in the 18–22% range above |
| Exact-match title compound, plus an intro on a long-tail phrase | Search installs | ×2–3 from moving from page two to page one (vendor cases ×2.75, ×3) | Medium | Installs +50% = **+$10.6k** |
| First 25 → 50 reviews at 4.8+ via neutral Reviews API prompts | View-to-install, rank | ×3–4 view-to-install | Medium (vendor) | Part of installs +50% |
| Built for Shopify badge | Search installs | +20–50% (the +49% figure is unsourced) | Low–medium | Month 6–12 effect |
| "Free until $X" or free tier, instead of a trial only | Installs up, paid share down | Installs +20–50%; install-to-paid 3–8% | Low | Likely negative at a solo founder's support capacity |

Sources: [Convert2x ranking](https://convert2x.com/learn/shopify-app-store-ranking-factors); [Taylor Sicard SEO](https://taylorsicard.com/blog/shopify-app-store-seo-2026); [v3 model](./Upsell%20app%2024%20month%20model%20v3.xlsx).

The levers stack, but not enough on their own. Base with 20% conversion and 1.5× installs is roughly the Stretch case without its higher ARPU and lower churn. Even Stretch ends at **−$42.9k after salary**, with monthly profit after salary arriving only in month 18 ([v3 model](./Upsell%20app%2024%20month%20model%20v3.xlsx)). The levers decide whether a pivot works. They do not rescue the original.

### Design onboarding, pricing and listing around those levers

**Onboarding.** Define activation as the first live surface the buyer sees. For order editing, that is the "Edit order" entry point live on the order status page with a default edit window and default rules. For upsells, it is an auto-generated first offer. Then define a second milestone that shows value: the first customer edit completed, or the first upsell revenue. The category leader shows how this works: Upsell.com "will automatically create all the widgets and slots for you in the background" ([Upsell.com help](https://help.reconvert.io/en/article/quick-start-with-reconvert-how-to-set-up-your-first-upsell-using-the-current-onboarding-flow-1nzscw0/)). Build three steps into the install wizard:

- a 3PL check that asks which warehouse the store uses and shows the matching setting, covered in the technical section;
- detection of manual payment capture, so the merchant is warned before upsell authorisations sit uncaptured;
- an optional 15-minute setup call for stores with 300+ orders a month. This copies Kaching's support-led reputation, which reviewers credit, although no measured data exists on it ([Kaching listing](https://apps.shopify.com/bundle-deals)).

The founder should hold that call personally for the first 50 installs, because it also produces the first reviews.

**Pricing.** Use Shopify App Pricing with plan selection at install and a 14-day trial. Shopify hosts the plan page, and the app must check the subscription after the redirect because no webhook reports it ([Shopify App Pricing docs](https://shopify.dev/docs/apps/launch/billing/shopify-app-pricing)). Trial days are tracked per store over a rolling 180-day window, so a reinstall does not reset them ([Taylor Sicard](https://taylorsicard.com/blog/shopify-app-free-trial-length)). For order editing, tier by order volume rather than charging a usage percentage. Suggested tiers are about **$39 up to 500 orders, $69 up to 2,500 and $129 above**, with any address-validation fee passed through as a separate meter. Keep any free plan small and low-profile, as Convert2x advises ([Convert2x](https://convert2x.com/learn/shopify-app-store-page-to-install)). Measure drop-off at the approval screen yourself by comparing installs, subscriptions created and subscriptions accepted, because no public benchmark exists.

**Listing.** Put the exact phrase merchants type at the start of the 30-character title, for example "Order Editing & Upsell", or "Post Purchase Upsell" for the original. Check page one for that compound monthly, because compound phrases get "locked" by apps that use the exact wording ([community.shopify.dev](https://community.shopify.dev/t/reading-page-one-of-50-app-store-searches-the-ranking-pattern-title-carries-it-not-reviews/37411)). Write the 100-character intro as a value proposition. Use billboard-style screenshots and a custom video thumbnail, and show low tiers first ([Convert2x](https://convert2x.com/learn/shopify-app-store-page-to-install)).

**Reviews.** Request reviews only through the Reviews API, in neutral language, after a value moment. Offer no incentive of any kind, and do not use a sentiment pre-filter. Shopify's 6 July 2026 rules can remove reviews, demote the app or end the Partner account for breaches, and the rules leave timing unspecified ([shopify.dev changelog](https://shopify.dev/changelog/posts/updated-app-store-requirements-13-always-use-honest-and-transparent-review-practices); [Shopify Community](https://community.shopify.com/t/requesting-app-reviews-from-the-apps-admin/324416)).

## Resolved facts shrink the spike; order editing adds tests

### What each newly resolved fact changes

| Topic | Earlier status | Now | Design change |
|---|---|---|---|
| Post-purchase metafields / `inputData` | Unknown whether post-purchase can read `$app` metafields (test P1) | `inputData` exposes shop, product and variant metafields, but only those requested one by one in the config file and only "public-listed" ones. `$app` support is documented only for checkout and customer-account UI extensions ([Post-purchase API](https://shopify.dev/docs/api/checkout-extensions/post-purchase/api); [Checkout Metafields API](https://shopify.dev/docs/api/checkout-ui-extensions/2026-04/target-apis/platform-apis/metafields-api)). With Shop Pay, Render cannot read Storage written in ShouldRender ([shopify.dev](https://shopify.dev/docs/apps/build/checkout/product-offers/post-purchase)) | Keep `/pp/offer` on the hot path as planned. **Add a re-fetch in Render when `storage.initialData` is empty.** P1 drops to "nice to know" |
| Payment record and manual capture | Undocumented whether `applyChangeset` creates a sale or an authorisation | Vendor documentation says that on manual-capture stores the upsell is **authorised but not captured**, separately from the original payment, and Shopify "sometimes needs a moment" before it can be captured ([Aftersell](https://aftersell.mintlify.app/aftersell/payment_capture)). A third party says Shopify allows one capture per order and voids uncaptured amounts on day 14 ([Cash App](https://developers.cash.app/docs/merchant/platforms/shopify/shopify-manual-capture)). Error codes are listed but not explained, and there is no dedicated decline code ([Post-purchase API](https://shopify.dev/docs/api/checkout-extensions/post-purchase/api)) | Detect manual capture at onboarding. Flag uncaptured upsell authorisations in the integrity log well before day 14. Bill only on captured upsells. Treat `payment_required`, `unsupported_payment_method` and `server_error` as a failed charge and call `done()` without retrying |
| Wallet detection | "A field that identifies the wallet" unconfirmed | `OrderTransaction.paymentDetails → CardPaymentDetails.wallet` returns APPLE_PAY, GOOGLE_PAY, SHOPIFY_PAY and others, with `read_orders` and **Level 1** protected data. Level 2 is needed only for cardholder name or contact fields ([CardPaymentDetails](https://shopify.dev/docs/api/admin-graphql/2026-10/objects/CardPaymentDetails); [Protected customer data](https://shopify.dev/docs/apps/launch/protected-customer-data)). PayPal and BNPL gateway strings are undocumented. A July 2026 developer claim that wallets "look like regular card orders" conflicts with this ([Shopify Community](https://community.shopify.com/t/your-post-purchase-offer-doesnt-show-on-half-your-orders-and-nothing-tells-you-which-half/654652)) | The eligibility report can name wallet orders precisely, with SHOPIFY_PAY kept separate because it can be eligible. Stay at Level 1 |
| Bogus gateway | Shopify says it works; AfterSell says it doesn't | **Confirmed** for dev stores. Since May 2025, `shopify app dev` previews post-purchase without the Chrome extension. Subscription offers need Shopify Payments in test mode ([Build a post-purchase offer](https://shopify.dev/docs/apps/build/checkout/product-offers/build-a-post-purchase-offer); [Changelog](https://shopify.dev/changelog/posts/post-purchase-extension-development-without-chrome-extension)) | Use Bogus for one-time offers. Use Shopify Payments test mode for wallets and subscriptions. Keep one live store, because production-only failures exist (ShouldRender true, Render never runs) ([community.shopify.dev](https://community.shopify.dev/t/post-purchase-extension-shouldrender-returns-true-but-render-phase-never-executes-production-only/27058)) |
| Timeout | "2-second budget" already retracted | No documented ShouldRender timeout. The only documented limits are the one-hour hold and skips under extreme load ([shopify.dev](https://shopify.dev/docs/apps/build/checkout/product-offers/post-purchase)) | Keep p95 under 500 ms and a client AbortController. Measure whether a slow endpoint gets skipped |
| Uninstall cleanup | "Clean uninstall" assumed | Shopify deletes webhook subscriptions and admin links ([appUninstall](https://shopify.dev/docs/api/admin-graphql/2026-04/mutations/appUninstall)). It deletes **app-owned metafield definitions** and keeps their values for an unguaranteed period ([metafield definitions](https://shopify.dev/docs/apps/build/metafields/definitions)). Post-purchase holds release themselves within an hour. App-created discounts and products: **unknown** | Add an in-app "Deactivate and clean up" step that runs before uninstall. Prefer `$app` metafields. Never create hidden products. Limit the public claim to what U1 proves |
| 3PL behaviour | ShipStation was the only test | ShipHero imports held orders with a 90-minute hold synced to Shopify's release ([ShipHero changelog](https://changelog.shiphero.com/changelog/new-setting-to-download-shopify-orders-with-a-fulfillment-hold)). ShipBob users are advised to set a 1–2 hour sync delay. ShippingEasy doesn't support holds and Brightpearl doesn't support edits ([UpsellPlus](https://help.upsellplus.com/en/article/how-do-post-purchase-offers-affect-fulfillment-holds-1idny5/)). A WebBee Amazon MCF app has a hold setting ([WebBee](https://support.webbeeglobal.com/portal/en/kb/articles/shopify-auto-multi-channel-fulfillment-app-how-to-hold-orders-for-upselling-applications-like-zipify-etc)). SFN and Easyship: unknown | Build a 3PL compatibility check into onboarding. For order editing this is core: an incompatible 3PL rules a merchant out |
| Changeset rate limits | Unknown | None documented. JWTs are signed by the app server (HS256), and the only limits are three accepted offers and `changesetApplicationsRemaining` ([JWT spec](https://shopify.dev/docs/api/checkout-extensions/post-purchase/jwt-specification)) | Make signing idempotent per (referenceId, offerId) with a unique `jti`. Debounce `calculateChangeset` |

### The remaining dev-store spike, in priority order

The original 22-test matrix shrinks. **Drop or downgrade P1** (`$app` in post-purchase), because the architecture already fetches from the backend. **Simplify E2** to verifying that `wallet` is filled and collecting gateway strings. **Use Bogus with confidence.** The tests below are the ones the documentation still does not settle. The X-series is new and needed only if order editing stays on the table.

| # | Test | Why it is still open | Decides |
|---|---|---|---|
| B4, B5 | Cross-cycle refund reversal; a negative event larger than the cycle's usage | App Pricing behaviour is undocumented | Fee-reversal wording (original only) |
| B6, B7 | Self-enforced cap under concurrency; flush within 24 hours of uninstall | The app's own code | Cap and uninstall promises (original only) |
| O1 | Transaction `kind` after acceptance on auto-capture and manual-capture stores; when capture becomes possible; Bogus decline cards on the *upsell* charge; meaning of `partially_processed` | Only vendor sources cover capture; declines and partial processing are undocumented | Payment-integrity checks for both tracks |
| E1, E2′ | Apple Pay or Google Pay order in Shopify Payments test mode, checking that `wallet` is filled; record PayPal, Klarna and Shop Pay Installments gateway strings; map `referenceId` to the order | Shopify does not confirm the field is reliably filled; strings are undocumented | Precision of the eligibility report |
| S1 (new) | Shop Pay checkout where Render re-fetches because `storage.initialData` is empty | Documented caveat, untested fix | Whether offers show to Shop Pay buyers |
| E3 | Deliberately slow `/pp/offer` | Whether Shopify silently skips a slow ShouldRender | Timeout design |
| O5, O8, U1 | ShipStation trial: accept, decline, abandon, edit. App-owned hold, then uninstall. Discounts (code, automatic, Function) and products after uninstall | Undocumented | 3PL claims; "clean uninstall" claim |
| **X1** | Order Editing API on a paid order: add a line, commit, and find every route that collects the balance without an invoice email | `orderEditCommit` sends an invoice; extensions can't edit orders ([shopify.dev](https://shopify.dev/docs/apps/build/checkout/thank-you-order-status)) | Whether edit-window upsells can be one-click |
| **X2** | Teardown of OrderEditing.com and Resell on a dev store: how they collect payment, refund decreases and time the edit window | Rivals' mechanics are unknown | Product parity |
| **X3** | UK and EU VAT recalculation on edits, a multi-currency refund, address change to an EU address | Untested; it is the UK/EU wedge | Differentiation claim |
| **X4** | Edit an order after a ShipStation and a ShipHero (or ShipBob) import | Duplicate-import risk is reported ([ShipStation community](https://community.shipstation.com/t5/Order-Source-Integrations/Duplicate-Orders-Are-Importing-from-Shopify-Based-Stores/m-p/27769)) | Which 3PLs are supported at launch |
| **X5** | Customer-facing edit entry point on the order status page and in customer accounts, with authentication and an edit window tied to fulfilment status | Thank-you targets can read metafields but not write ([Checkout UI 2026-10](https://shopify.dev/docs/api/checkout-ui-extensions/2026-10)) | Edit UX and architecture |

## One 90-day plan tests both bets on the same calls

Today is 24 November 2026, which is BFCM week. The earlier plan put the spike in BFCM, sent the first outreach wave after Cyber Monday's backlog clears, and held the heaviest interview week in early January. It also used the **15 January 2027** admin warning as a trigger for switching conversations. The dual-track plan keeps that timing. It widens the list, adds an order-change section to every interview, and moves the decision from day 28 to about day 60, because the heaviest interview weeks fall after the holidays. My estimate of cash cost is **£1,300–1,900**: the earlier £1,100–1,600, plus a second Store Leads Pro month for the export diff and 4–6 extra interviews.

| Window | Original track | Pivot track (order editing) | Shared work | Exit criteria |
|---|---|---|---|---|
| **Days 1–30** (25 Nov–24 Dec) | Spike B1–B8, O1, O2, E1/E2′, S1, E3 on a dev store with Bogus and Shopify Payments test mode. File the post-purchase access request on day 1. Install Abakira, Intelligems (before its 31 Dec free period ends), Essential, AfterSell, Upsell.com and OCU | Spike X1–X3. Install and tear down OrderEditing.com, Resell, EOE and Order Editing Plus. Write up each rival's payment, refund and 3PL mechanics | From 1 Dec, buy Store Leads Pro. Export (a) stores on ReConvert, OCU and AfterSell, and (b) stores on OrderEditing.com, Cleverific and the cheap-tail editors, plus helpdesk users at the right sales band if that filter works. Update the screener, script, stimuli and LOI (below). Send the first outreach wave from about 2 December; book interviews for January | Spike write-up. ≥500 contacts across both lists. ≥8 interviews booked |
| **Days 31–60** (25 Dec–23 Jan) | Run interviews. Show the ledger and eligibility mock-ups and price cards A ($79 cap) and B ($19.99 flat) | Same interviews. Show the order-edit concept and edit-tier cards at $39, $69 and $129, with the $99 leader as a reference | 20–24 qualified interviews: about 12–15 from post-purchase app users and 8–10 from editor users or high-volume helpdesk stores. **Every call covers both topics**, with the concept order alternated. Spike X4 and X5. Mid-point check at 10 interviews. LOIs within 24 hours of each "yes", naming the track | Day 60 decision note: which track passes its gates (below) |
| **Days 61–90** (24 Jan–22 Feb) | If chosen: build the post-purchase MVP on the existing architecture | If chosen: build the edit flow MVP (order-status entry point, add/remove/variant/address edits, balance collection, audit log, 3PL check). Post-purchase upsell waits until access is granted | Second Store Leads export and diff. Draft the listing title and intro, and check page one for the target compound. Instrument the activation and approval-screen funnel from day one. Re-run v3 with measured inputs (next section). Line up founding merchants for a private beta | Private beta live with ≥3 founding merchants by about day 120 |

The script changes are small but matter.

**Screener.** Add S7: "In a typical week, how many customers ask to change an order after paying? Do you use an order-editing app?"

**Past-behaviour section.** After the 3PL questions, add a block of three questions:

- "Tell me about the last time a customer asked to change an order. What did they want, who handled it, how long did it take, and had the warehouse already picked it?"
- "What does that cost you in a busy week?"
- "Has an edit ever caused a wrong shipment or a refund problem?"

**Concept section.** Show both concepts, alternating which comes first, and ask questions 16–18 for each.

**Price section.** Keep cards A and B, and add card C (edit tiers), with "the leading app charges $99 a month from 100 orders" as the anchor.

**LOI.** Make the LOI name the concept the merchant is committing to.

**Incentive.** Add an "order-change ticket audit" as an alternative to the post-purchase audit. To test the done-for-you bridge, ask "Would you pay a fixed fee for someone to set this up and run it for you? What would that be worth?" and record the stated number.

The gates run in parallel. The original track keeps its gates: ≥60% name billing or integrity as a top-3 pain, ≥8 prefer one of the cards to both their app and Abakira, and ≥5 LOIs from stores with ≥300 orders. The pivot track passes if all of the following hold:

- at least half of interviewees get change requests weekly;
- at least 8 prefer a mid-tier edit card to both their current approach and the $99 leader;
- at least 5 LOIs at $39 or more from stores with ≥300 orders;
- X1 shows a payment path that merchants accept.

If both tracks pass, build order editing, because its ARPU is higher. If only one passes, build that one. If neither passes, the answer is a side project, or a paid service test if the stated willingness to pay for done-for-you setup is real.

## Model inputs to change if the founder pivots

These are recommended changes to the v3 workbook. I have not edited the file. Cell references follow the Inputs sheet. Every value is my estimate unless a source is given, and each should be replaced with measured sprint data.

| Input (cell) | v3 now (Pess / Base / Stretch) | If pivoting to order editing | Why |
|---|---|---|---|
| Mature ARPU override (B24:D24) | blank (usage ≈ $17.7 / $22.2 / $26.6) | **$35 / $49 / $69** | Mid-tier between the $8–49 tail and the $99 leader ([App Store](https://apps.shopify.com/order-editing)) |
| ARPU at launch % (B25:D25) | 75% | 85% | Order-band tiers ramp less than usage revenue |
| Usage cap B7, flat price B8, late refunds B70 | $79 / $19.99 / 0.5% | Not used (tiered pricing, no usage %) | Late-refund cost falls to zero without usage billing |
| Organic installs, launch → m24 (rows 10–11) | 8→40 / 15→80 / 30→150 | **5→25 / 10→50 / 20→100** | Category net flow ~1,500 a year at the leader, against ~3,000 for AfterSell ([StoreLeads](https://storeleads.app/reports/shopify/app/order-editing)) |
| Paid spend scale and CPI (rows 12–14) | 1 / 1 / 1; CPI ×1.5 / 1 / 0.8 | Scale 0.5 until a keyword test; CPI unknown for "order editing" terms | No CPI data for this category |
| Install-to-paid (row 19) | 5% / 12% / 20% | **10% / 18% / 25%** | Charge at install plus auto-activation; no post-purchase gate ([Taylor Sicard](https://taylorsicard.com/blog/shopify-app-onboarding-benchmarks); [Convert2x](https://convert2x.com/learn/free-plan-vs-free-trial-shopify-apps)) |
| Monthly churn (row 21) | 8% / 6% / 4% | Keep. Add 4.5% as a sensitivity | No churn data for editors. An "operational tool" being stickier is a hypothesis |
| Thank-you launch month (row 27) | 4 / 4 / 4 | **8 / 6 / 5** | Decision at day 60, then a 12–14-week build |
| Post-purchase live month and multipliers (rows 28–30) | 7/6/4; ×0.5 before live | Set rows 28 = 27 and rows 29–30 = **1.0** | The core product doesn't need post-purchase access; the upsell becomes an add-on |
| Support hours per merchant (B57) and hired threshold (row 31) | 0.25 h; 120 | **0.5 h; 80** | Customer-facing edits and payment differences |
| Switcher capture (row 36) and pool (B73) | 1/2/3% of 6,800 | **0 until the export sizes an editor-switcher pool** | The ReConvert/OCU outflow does not apply |
| UK revenue share (B71) | 10% | 25% | UK/EU-first; adds about $100 of fees |
| New line: address-validation pass-through | none | Revenue = cost (net zero), shown separately | OrderEditing.com bills $0.01–0.03 per order ([App Store](https://apps.shopify.com/order-editing)) |
| Validation sheet | V1–V5 on the original | Add P1–P4: weekly change requests ≥50%; ≥8 prefer mid-tier; ≥5 LOIs at ≥$39; X1 payment path accepted | Dual-track gates |

On my rough re-run outside the workbook, these Base inputs (launch in month 6, churn kept at 6%) give about **158 paying merchants and $7.7k MRR at month 24**. That is about +$7k cumulative before founder pay, and about −$1.2k a month after salary in month 24, which is a BFCM month. With churn at 4.5% the figures become about 173 merchants and $8.5k MRR. The current Base gives 196 merchants, $4.3k MRR and about −$4k a month. Treat the Pessimistic column as fully plausible, because the low case lands below the original.

## Corrections to earlier reports

| # | Earlier claim (report) | Correction | Source |
|---|---|---|---|
| 1 | Decision: "pivot the positioning" to verifiable integrity for switchers, still as a post-purchase upsell app (market report) | The stronger pivot is **product, not positioning**: self-serve order editing with upsells. Verifiable integrity becomes the edit audit log. The original stays as a parallel track until day 60 | This report; [OrderEditing listing](https://apps.shopify.com/order-editing) |
| 2 | "Cleverific ($59/month) and OrderEditing.com (from $99/month) … sell integrity on the thank-you surface" (market report) | OrderEditing.com charges **$99–599 by order band plus per-order address validation**, is detected on 3,072 stores (+97.7% YoY) and bundles upsells. Cleverific shows a **$299** plan and only 211 detected stores (possibly a detection gap) | [App Store](https://apps.shopify.com/order-editing); [StoreLeads](https://storeleads.app/reports/shopify/app/edit-order) |
| 3 | Bogus Gateway: "Shopify's tutorial says it triggers the page, but AfterSell's documentation says it doesn't; test with both" (validation report) | **Confirmed** for dev stores, and `shopify app dev` supports post-purchase without the Chrome extension. Subscriptions and wallets need Shopify Payments test mode. Production-only failures still need a live store | [Build a post-purchase offer](https://shopify.dev/docs/apps/build/checkout/product-offers/build-a-post-purchase-offer); [Changelog](https://shopify.dev/changelog/posts/post-purchase-extension-development-without-chrome-extension) |
| 4 | "A field that identifies the wallet" is unconfirmed (validation report, test E2) | `CardPaymentDetails.wallet` (DigitalWallet enum) exists, at Level 1. Whether it is reliably filled is still to verify. PayPal and BNPL need gateway strings | [CardPaymentDetails](https://shopify.dev/docs/api/admin-graphql/2026-10/objects/CardPaymentDetails) |
| 5 | Docs don't state whether `applyChangeset` creates an authorisation or a sale, or how manual capture behaves (validation report) | On manual-capture stores the upsell is a **separate authorisation that must be captured on its own** (vendor). Transaction kind on auto-capture is still undocumented | [Aftersell](https://aftersell.mintlify.app/aftersell/payment_capture) |
| 6 | P1 framed as the architecture choice for post-purchase metafields (validation report) | `inputData` returns only metafields requested individually in config ("public-listed"). `$app` support is undocumented. The Shop Pay storage caveat needs a re-fetch in Render. The backend hot path stays regardless | [Post-purchase API](https://shopify.dev/docs/api/checkout-extensions/post-purchase/api) |
| 7 | "Clean uninstall (no cloned or dummy products, billing cancelled on uninstall)" as an MVP claim (scope report); U1 (validation report) | Shopify removes webhooks, admin links and app-owned metafield definitions, but keeps values for an unguaranteed period. What happens to discounts and products is **unknown**. Add pre-uninstall cleanup and narrow the claim | [Metafield definitions](https://shopify.dev/docs/apps/build/metafields/definitions); [appUninstall](https://shopify.dev/docs/api/admin-graphql/2026-04/mutations/appUninstall) |
| 8 | 3PL risk tested with a ShipStation trial only (validation report, O5) | ShipHero has a confirmed hold-import setting. ShipBob needs a 1–2 h delay (vendor advice). ShippingEasy lacks hold support and Brightpearl lacks edit support. ShipStation needs support to enable editing. Add an onboarding 3PL check | [ShipHero](https://changelog.shiphero.com/changelog/new-setting-to-download-shopify-orders-with-a-fulfillment-hold); [UpsellPlus](https://help.upsellplus.com/en/article/how-do-post-purchase-offers-affect-fulfillment-holds-1idny5/) |
| 9 | "A freemium benchmark is 3–5%" used to cut install-to-paid (scope report, correction 19) | 3–5% applies only to freemium. With charge approval at install, consultant medians are **15–20% trial-to-paid** and about 30% average install-to-subscribe. v3's 12% reflects a pricing choice, not a ceiling | [Convert2x](https://convert2x.com/learn/free-plan-vs-free-trial-shopify-apps); [Taylor Sicard](https://taylorsicard.com/blog/shopify-app-onboarding-benchmarks) |
| 10 | "25–35% install-to-paid on billed trials" as the planning benchmark (viability report) | Too high as a base for a new app. Use a 15–20% median and a 35–50% top quartile. The benchmarks conflict and the methods are undisclosed | [Taylor Sicard](https://taylorsicard.com/blog/shopify-app-onboarding-benchmarks) |
| 11 | "Post-purchase survey and reorder widgets" deferred as minor later features (scope report) | Surveys are a standalone $19–399 category whose leaders grow 11–81% YoY. They are the fallback product, not a widget | [Zigpoll](https://storeleads.app/reports/shopify/app/zigpoll); [Fairing](https://storeleads.app/reports/shopify/app/fairing) |
| 12 | 30-day sprint with a decision on day 28 (market report, kit §5) | With interviews pushed past BFCM and two tracks, decide on **about day 60**. Interview 20–24 merchants and cover both concepts on every call | This report |
| 13 | Thank-you offers: "whether 2026-10 extension APIs expose any add-to-order charge" is open (validation report) | Thank-you and order-status extensions "can't change orders directly"; edits need the backend Order Editing API. Balance collection is open (test X1) | [shopify.dev](https://shopify.dev/docs/apps/build/checkout/thank-you-order-status) |
| 14 | The "2-second" network budget (scope report; already retracted in the validation report) | Retraction confirmed: no ShouldRender timeout is documented anywhere current | [shopify.dev](https://shopify.dev/docs/apps/build/checkout/product-offers/post-purchase) |

## Conclusion

This round changes the question. Earlier reports asked how to win the post-purchase slot with a better promise. The evidence now says the slot itself is the problem. A single slot per store, wallet ineligibility, a beta API, falling incumbents and a $20 flat rival put a ceiling on ARPU that no onboarding or listing work can lift past salary. Conversion levers decide *whether* a product reaches its potential. Category price decides *what* that potential is. Order editing is the nearest category with a $99 reference price, a growing leader and a support-cost ROI story, and it reuses almost all of the planned engineering. Its risks are concrete and testable within 60 days: payment for upward edits, 3PL behaviour and a squeezed middle price.

The most useful thing the founder can do this week is unchanged: run the spike during BFCM. It should now include the order-editing payment tests, because X1 can kill the pivot faster than any interview. If X1 shows that upward edits need an invoice and merchants reject that, surveys become the fallback. If X1 passes and merchants describe weekly change requests in their own words, the founder has a product whose break-even needs about 155 merchants rather than 370. That is the difference between a side project and a salary.
