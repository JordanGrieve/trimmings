# Abakira took the message; proof remains open

**The reachable market is big enough; it does not limit this plan. Distribution, price level and a rival that already says the same thing do.** About 130,000 stores fit the target: stores in the six core countries, doing $10k+ a month, in repeat-purchase verticals. Dedicated post-purchase apps sit on only about 60–80k stores worldwide, so roughly 75–85% of $10k+/month stores have none. Those figures are estimates built on StoreLeads counts ([StoreLeads](https://storeleads.app/reports/shopify)). The planned "trust / fair billing / order integrity" message is no longer unclaimed. Abakira listed on 22 July 2026 with "No commission on your revenue, ever", "Same price at 10 or 10,000 orders" and "One order, one parcel" at $19.99–$79.99 flat. It has only 6 reviews and no Built for Shopify badge, so the *position* is still open, but the *message* is taken ([Abakira listing](https://apps.shopify.com/post-purchase-upsell-abakira)). Billing has also moved. Since 12 May 2026 Shopify App Pricing is the default and the Billing API is "legacy". App Pricing can bill 1.5% of net upsell revenue and can reverse refunded usage within the same cycle, but "usage caps aren't currently supported", so the $149 cap has to be enforced by your own code ([Shopify changelog](https://shopify.dev/changelog/shopify-app-pricing-charge-for-usage-recurring-subscriptions-or-both); [shopify.dev](https://shopify.dev/docs/apps/launch/billing/shopify-app-pricing/subscription-billing/setup-usage-charges)). The UK facts are mostly benign: a 2% Regulatory Operating Fee on UK app sales, corporation tax at 19% under £50k, a £90k VAT threshold, and insurance at a few hundred pounds a year. The v2 model is the bigger problem. Its revised Base reaches only **196 paying merchants and $4.9k MRR at month 24**, is **−$13.1k before founder pay** and **−$106.7k after a £36k salary**, and fails its own gates C, E and the personal limits ([v2 model](./Upsell%20app%2024%20month%20model%20v2.xlsx)). Updated decision: **pivot the positioning and don't build yet.** Spend 30 days proving that switchers from declining apps will pay for *verifiable* integrity. The new facts trim ARPU, they don't rescue the model.

## Corrections to the earlier reports

This report supersedes the earlier ones where they conflict. Each row below changes a claim made in "Upsell app business scope and gaps", "Shopify upsell app costs and economics", "Shopify upsell app ad costs" or "Shopify post purchase upsell viability".

| # | Earlier claim (report) | Correction | Source |
|---|---|---|---|
| 1 | Option A runs on a "Billing API usage line with `cappedAmount`"; the Billing API "remains supported" (scope report, correction 10 and pricing table); "use the Billing API with the $349 cap" (economics report) | Since 12 May 2026, **Shopify App Pricing replaced Managed Pricing as the default** and "the Billing API continues to function but is now legacy". The usage-subscription doc now says "For public apps, use Shopify App Pricing." App Pricing does **not** support caps, so any cap must be self-enforced. | [Changelog](https://shopify.dev/changelog/shopify-app-pricing-charge-for-usage-recurring-subscriptions-or-both); [shopify.dev](https://shopify.dev/docs/apps/launch/billing/subscription-billing/create-usage-based-subscriptions) |
| 2 | Refunds must be "credited in the next cycle"; netting "unverified" (scope report) | App Pricing accepts **negative usage events** to reverse charges, but only inside the current billing cycle. Events dated in a closed cycle fail with `PERIOD_CLOSED`. On the legacy Billing API no negative records are documented, and refunds go through `appCreditCreate` credits. | [shopify.dev](https://shopify.dev/docs/apps/launch/billing/shopify-app-pricing/subscription-billing/setup-usage-charges); [Partner API AppCredit](https://shopify.dev/docs/api/partner/latest/objects/AppCredit) |
| 3 | Option B is the "fallback if App Review pushes managed pricing" (scope report) | Managed Pricing no longer exists under that name. Option A itself now runs on App Pricing, so Option B is a *price-level* fallback, not a billing-system one. | [Changelog](https://shopify.dev/changelog/shopify-app-pricing-charge-for-usage-recurring-subscriptions-or-both) |
| 4 | Abakira was shipped by "a solo developer" in "August 2026"; its launch was "silent", with "no merchant replies" (scope report) | The listing launched on **22 July 2026** under Abakira LLC (Albuquerque, NM). Its GitHub organisation is "Abakira-Capital", so it may not be a solo developer (unverified). It has **6 five-star reviews**, including "made more money than the subscription price in the very first month", and it was recommended in a Community thread asking for budget post-purchase apps. Traction is small, not zero. | [Listing](https://apps.shopify.com/post-purchase-upsell-abakira); [GitHub](https://github.com/Abakira-Capital/post-purchase-upsell-abakira-skill); [Community](https://community.shopify.com/t/which-is-the-best-post-purchase-apps-and-it-should-be-budget-friendly/629052) |
| 5 | "No one owns the position the complaints describe" (scope report) | Abakira owns the *message*: no commission, flat price, no third-party ads, one parcel, thank-you fallback and free migration. Nobody owns the *position* with scale, reviews or a Built for Shopify badge. | [Abakira blog (vendor)](https://abakira.com/blog/best-post-purchase-upsell-apps-shopify) |
| 6 | Option A "undercuts Essential at every point to $2,500" (scope report) | That is true, but it is incomplete. Option A is dearer than Abakira Pro ($19.99) above about **$1,480** of monthly net upsells. It is also dearer than Essential's top published tier ($39.99) above about **$2,800**. The v2 Pricing sheet itself shows Option A costing more than Essential in every band above $2,500. | [Listing](https://apps.shopify.com/post-purchase-upsell-abakira); [v2 model](./Upsell%20app%2024%20month%20model%20v2.xlsx) |
| 7 | "About 3.19M live stores"; "detected upsell penetration around 6%" (viability report) | StoreLeads counts **3,353,136 live stores** (20 Nov 2026). Dedicated post-purchase apps cover about **2%** of all stores, and an estimated **15–25%** of stores doing $10k+ a month. | [StoreLeads](https://storeleads.app/reports/shopify) |
| 8 | Plus is "37–45k merchants" (scope report) | StoreLeads counts **84,179 Plus domains**. Aggregators give 44.5k–66.8k. The range is about 45–85k depending on whether domains or merchants are counted. | [StoreLeads](https://storeleads.app/reports/shopify); [DemandSage](https://www.demandsage.com/shopify-statistics/) |
| 9 | Category revenue "$25M/yr SMB, $75–200M incl. premium" (viability report) | The new estimate is **TAM about $120–180M/yr and SAM about $40–60M/yr** of post-purchase app spend. Both are assumption-driven. Neither figure is a sourced market size. | Estimate from [StoreLeads](https://storeleads.app/reports/shopify) counts |
| 10 | VAT risk includes "non-union OSS for EU merchants" (scope report) | Shopify merchants are businesses. Under the B2B general rule the supply is made "where the customer belongs", so a business customer outside the UK is outside the scope of UK VAT. OSS is a B2C scheme. Shopify staff now point to Partner Agreement s9.2, which names Shopify as **billing agent**. The question of who the customer is remains open. | [Notice 741A](https://www.gov.uk/guidance/vat-place-of-supply-of-services-notice-741a); [community.shopify.dev](https://community.shopify.dev/t/tax-payouts-by-shopify-for-our-shopify-app-using-your-built-in-simple-shopify-app-pricing/36845) |
| 11 | Corporation tax and the £90k threshold were "not re-verified" (scope report) | Now verified for FY2026: **19% under £50k, 25% over £250k, marginal relief at 3/200 in between**. The VAT threshold is £90k (deregistration £88k; secondary sources). Dividend tax for 2026/27 is 10.75% / 35.75% / 39.35%, with a £500 allowance. | [gov.uk](https://www.gov.uk/government/publications/rates-and-allowances-corporation-tax/rates-and-allowances-corporation-tax); [freeagent](https://www.freeagent.com/rates/dividend-tax/) |
| 12 | "Four fees come off app revenue" (economics report) | There is a fifth: a **2% Regulatory Operating Fee on UK public app sales**, based on the UK Digital Services Tax. | [Shopify Help](https://help.shopify.com/partners/getting-started/sales-taxes) |
| 13 | PI "from £92/yr" plus cyber "£156/yr" (economics report); PI "probably does not cover" payment-path software (scope report) | PI costs about **£90–530/yr** and cyber about **£128/yr for £100k** of cover. The Partner Agreement contains **no insurance requirement**. A payment-path-specific quote is still missing. | [Simply Business](https://www.simplybusiness.co.uk/business-insurance/software-developers-insurance/); [Policybee](https://www.policybee.co.uk/software-developer-insurance); [Partner terms](https://www.shopify.com/partners/terms) |
| 14 | Token deadline: delisting on 1 Jan 2027, then HTTP 403 on 1 Apr 2027 (scope report) | A middle step was added: a **15 Jan 2027 merchant admin warning**. Existing installs keep working after 1 Jan. Apps must also declare `[network_access]`. Script tags cannot be created or updated after **1 Oct 2026**. | [Security update](https://shopify.dev/changelog/app-security-updates-october-2026); [Script tags](https://shopify.dev/docs/apps/build/online-store/script-tag-deprecation) |
| 15 | Rebuy "delisted on 18 October, still unavailable" (scope report) | StoreLeads dates the removal to **23 November 2026**. The dates conflict, but either way Rebuy is off the store. Its 14,489 installs are still active (+9.8% YoY). | [StoreLeads Rebuy](https://storeleads.app/reports/shopify/app/rebuy) |
| 16 | ReConvert "installs contested", OCU treated as stable (viability report) | Both are **losing installs**: ReConvert −34% YoY (9,608 stores) and Zipify OCU −15.9% (9,832), per StoreLeads. StoreCensus shows ReConvert at −57.7% over 90 days, from a much lower base. | [StoreLeads ReConvert](https://storeleads.app/reports/shopify/app/reconvert-upsell-cross-sell); [StoreLeads OCU](https://storeleads.app/reports/shopify/app/zipify-oneclickupsell) |
| 17 | Pitch stores that have "outgrown Essential's $2,500 attributed-revenue cap" (ad-cost report) | Essential's help page (27 Oct 2026) says the plan "adjusts automatically based on the additional revenue the app generates", gives credits on downgrade and publishes no prices. It already bills on attributed revenue, and its above-$2,500 rate is still unconfirmed. | [Essential help](https://help.essential-apps.com/article/107-how-pricing-plans-work-in-essential-upsell-cross-sell-app) |
| 18 | Gate V3: "≥3,000 reachable stores in band" (scope report) | This gate would pass trivially. ReConvert and OCU alone hold about 19k stores. Recalibrate it (see the action plan). | [StoreLeads](https://storeleads.app/reports/shopify) |

## About 130,000 stores are serviceable, and most have no post-purchase app

StoreLeads counts **3,353,136 live Shopify stores**. The six core countries hold about 2.10M of them, or 63%. The UK is the second-largest market, with **252,057 stores**, behind the US at 1.33M ([StoreLeads](https://storeleads.app/reports/shopify)). No public source splits stores by revenue band. The only anchors are a mean of about $10k a month and a median under $1–2k ([Farabiulder](https://farabiulder.com/blog/average-shopify-store-revenue)). Fitting a heavy-tailed distribution to those anchors gives an estimated **270–335k stores at $10–50k a month** and **65–100k at $50k–$1M**. The serviceable non-Plus core is therefore about 330–430k stores worldwide. Narrowing to the core countries and to apparel, beauty, food, health and pet stores, which make up about 52% of all stores, gives a SAM of roughly **130,000 stores, worth about $40–60M a year** at a $35 blended price. Excluding apparel halves it to about 60k stores and $25M. These are my estimates, not sourced counts, and a StoreLeads export should replace them before the founder relies on them.

Post-purchase penetration is low, but it is concentrated. On StoreLeads data, Essential Post Purchase Upsell has about 22.7k installs, AfterSell 13.5k, Zipify OCU 9.8k and ReConvert 9.6k. Rebuy's 14.5k is a full-funnel base, and only part of it uses post-purchase ([StoreLeads AfterSell](https://storeleads.app/reports/shopify/app/aftersell); [StoreLeads Essential](https://storeleads.app/reports/shopify/app/essential-post-purchase-upsell)). With the long tail, the installed base is about **60–80k stores**, roughly 2% of all stores. The trackers disagree badly: StoreCensus puts AfterSell at 5.9k and ReConvert at 2.0k ([StoreCensus](https://www.storecensus.com/stats/most-popular-shopify-upsell-and-cross-sell-apps)). Shopify allows only one post-purchase app per store ([shopify.dev](https://shopify.dev/docs/apps/build/checkout/product-offers/post-purchase)). Every installed store is therefore a full swap, while the estimated 75–85% of $10k+ stores without an app are greenfield. Many of those may have tried an app and churned, and no data shows how many.

**The most useful number is the flow out of declining apps.** If StoreLeads' year-on-year rates hold, ReConvert lost about 5,000 stores and OCU about 1,900 in the past year. That is roughly **6,800 stores a year leaving two apps**, against AfterSell gaining about 3,000. This is my arithmetic on StoreLeads percentages, it is net rather than gross, and it is the warmest prospect pool a newcomer can target. The UK slice is small but reachable. The UK is 7.8% of AfterSell's base and 8.7% of OCU's, so roughly 4.5–7k UK stores run a dedicated post-purchase app (estimate). Under PECR, limited companies among them can be cold-emailed with sender ID and an opt-out ([ICO](https://ico.org.uk/for-organisations/direct-marketing-and-privacy-and-electronic-communications/business-to-business-marketing/)).

The estimated three-year obtainable share is **650–2,000 paying stores, or about $0.27–0.84M ARR**. That is 0.5–1.5% of the SAM, a range consistent with Essential reaching about 22.7k installs in roughly 2.5 years on a heavy free plan. Against that range, the v2 Base (196 paying at month 24) is conservative. The Optimistic case (746 paying at month 24) already sits inside the three-year range after only two years, so treat it as a stretch case, not a plan. Market size is not the binding constraint. A solo founder's install rate is.

## Abakira holds the fair-billing message, and nobody holds the proof

### Intelligems competes upmarket on measured profit

Intelligems launched one-click post-purchase upsells on **13 July 2026**, after a June beta. It works on all Shopify plans and includes A/B tests of products, quantity and layout, an IF/THEN rule builder with Klaviyo-segment targeting, and **profit per visitor** on every test. It is bundled into paid Core, Plus and Blue plans and is "free through Dec 31 with a paid modular plan" ([Intelligems](https://www.intelligems.io/resources/blog/introducing-intelligems-post-purchase-upsells)). September updates added compare-at price display and offers on digital and no-shipping orders ([Intelligems](https://www.intelligems.io/resources/blog/product-updates-september-30-2026)). Its pitch is measured profit for brands that already pay for testing. Nothing in it addresses billing complaints or order integrity. It competes with AfterSell and Rebuy for larger brands, not with $20 SMB tools. It matters to this plan mainly as a land-grab on the one post-purchase slot inside its own customer base. Its post-31-December pricing is worth watching.

### Abakira says what the plan wanted to say, at a lower price

Abakira is the direct overlap. Its listing promises:

- no commission
- the same price "at 10 or 10,000 orders"
- one parcel per order, with the default "same order, unless it has fully shipped"
- "never" to show another brand's offer
- automatic thank-you and order-status fallback for wallet, PayPal, BNPL and no-shipping orders
- free migration on paid plans
- a Claude/ChatGPT skill for managing offers from chat

Its plans are Free (100 offers), **Pro $19.99**, Scale $49.99 (A/B/C/D tests, 3PL sync, Recharge/Loop) and Scale Plus $79.99 (Plus-only in-checkout offers) ([Listing](https://apps.shopify.com/post-purchase-upsell-abakira); [Abakira product page](https://abakira.com/shopify/post-purchase-upsell)). Its comparison blog sets out the billing attack in full. It targets CartHook's 1% share, Upsell.com's "higher of orders or upsell revenue" tiers, order-volume tiers at AfterSell, Rebuy and Selleasy, and free plans funded by partner ads ([Abakira blog](https://abakira.com/blog/best-post-purchase-upsell-apps-shopify)).

The implication for pricing is uncomfortable. **In Abakira's framing, the proposed 1.5% of net accepted upsells is a commission.** A new app with no reviews would be asking merchants to accept the very model its nearest rival markets against. The table compares monthly bills at four levels of net upsell revenue.

| Net upsell revenue / month | Option A (1.5% above $150, $149 cap) | Abakira (flat) | Essential (published tiers) |
|---|---|---|---|
| $300 | $2.25 | $19.99 Pro (Free if ≤100 offers) | $9.99 |
| $800 | $9.75 | $19.99 | $19.99 |
| $2,000 | $27.75 | $19.99 | $39.99 |
| $8,000 | $117.75 | $19.99–$49.99 | $39.99 + unconfirmed usage |

Option A wins clearly for small stores and loses clearly for large ones, which are the stores that generate ARPU. The break-even points are about $1,480 of monthly net upsells against Abakira Pro and $3,480 against Abakira Scale. Below those levels, "pay only for what we earn you" is a better deal than flat. Above them, flat is cheaper, and Abakira will say so.

### What is still unowned is verification

Abakira *claims* integrity. Nobody *publishes evidence* of it. Several things remain unclaimed:

- a merchant-visible ledger tying every charge to a specific accepted upsell
- automatic fee reversal when an upsold item is refunded, which App Pricing's negative events now make native
- a published order-split and $0-line incident rate
- an eligibility report showing which orders could never see the offer, by payment method
- importers aimed at the roughly 6,800 stores a year leaving ReConvert and OCU

Order-editing apps such as Cleverific ($59/month) and OrderEditing.com (from $99/month) already sell integrity on the thank-you surface at premium prices. That suggests merchants pay for integrity once it is packaged as operations rather than marketing ([Uxify](https://uxify.com/blog/post-purchase-upsell-apps-shopify/)). Abakira's thin traction cuts both ways. The message alone does not drive installs, which is a warning for anyone copying it. A better-distributed entrant could also still take the position. No other 2025–26 independent post-purchase entrant with meaningful traction surfaced; ReSell, Upsell Master and AOV.ai all have small review bases ([DelightChat](https://www.delightchat.io/best-shopify-apps/for-thank-you-page)).

## App Pricing can bill 1.5% of net upsells, but you must build the cap

The pricing idea survives the billing change, and refunds get *easier*. Under App Pricing, usage is reported through the App Events API to meters defined in the Partner Dashboard, with fixed, graduated or volume pricing. Each plan allows up to **5 meters**, each meter up to **6 tiers**, and usage must be billed monthly ([shopify.dev](https://shopify.dev/docs/apps/launch/billing/shopify-app-pricing/subscription-billing/setup-usage-charges)). Shopify staff told a developer who wanted a 3% commission to send the **order value as the quantity** and let the meter apply the rate. Sending the pre-calculated commission would apply the 3% twice ([community.shopify.dev](https://community.shopify.dev/t/shopify-app-pricing-usage-billing-currency-conversion-and-billing-timelines/38950)). Option A therefore maps onto one graduated meter where one unit is $1 of net upsell revenue: the first 150 units at $0, then $0.015 per unit.

**The cap is where the plan has to change.** The docs state flatly that "usage caps aren't currently supported" ([shopify.dev](https://shopify.dev/docs/apps/launch/billing/shopify-app-pricing/subscription-billing/setup-usage-charges)). The legacy Billing API still enforces `cappedAmount` and fires a webhook at 90% ([shopify.dev](https://shopify.dev/docs/apps/launch/billing/subscription-billing/create-usage-based-subscriptions)). A new app has little reason to adopt a system Shopify calls legacy and steers public apps away from. There are two ways to enforce the cap yourself. One is to stop sending events once a shop's cycle total reaches the cap. The other, which is my inference and should be tested on a dev store, is to add a third graduated tier priced at $0 above 10,083 units, which builds the $149 cap into the meter. Either way, the promise "you will never pay more than $X" becomes the app's own code, not Shopify's guarantee. For a trust-branded app that is a liability. A cap bug would be the exact billing surprise the brand exists to prevent, so it needs tests, alerts and a public ledger.

Refund netting works within a cycle. A negative `value` reverses usage, a zero value is rejected, and every charge or reversal needs a fresh idempotency key, which is enforced permanently. Events dated outside the current cycle fail with `PERIOD_CLOSED`, and after uninstall the app has 24 hours to submit remaining events ([shopify.dev](https://shopify.dev/docs/apps/launch/billing/shopify-app-pricing/subscription-billing/setup-usage-charges)). The usual cross-cycle refund, for an item returned three weeks later, cannot be netted against the cycle where it was charged. Three things are undocumented: whether a negative event may push the current cycle's net below zero, whether App Pricing has its own credit API, and whether the legacy `appUsageRecordCreate` accepts negative prices. Late refunds therefore need a tested path before the "fee clawback" promise goes on the listing.

Three operating details also shape the merchant experience:

- **Currency.** Prices are USD only, and GBP-billed merchants are converted with a small fee.
- **Bill timing.** Usage accrues on the app's own 30-day cycle and lands on the merchant's next Shopify bill. One cycle's usage can therefore be split across two bills.
- **Silent failures.** The API returns 202 on acceptance, and billing failures appear only in the Dev Dashboard, with no webhook. One developer saw SUCCESS events still showing £0.00 three days later.

([community.shopify.dev](https://community.shopify.dev/t/shopify-app-pricing-usage-billing-currency-conversion-and-billing-timelines/38950); [shopify.dev](https://shopify.dev/docs/apps/launch/billing/shopify-app-pricing/subscription-billing/setup-usage-charges)) The in-app ledger has to reconcile against the Partner API's `activeSubscription` usage, or the app's own billing will look opaque, which is the complaint it was built to answer. For comparison, Zipify states that "Shopify refunds are not factored into the revenue used to determine the pricing tier" ([Zipify help](https://help.zipify.com/en/articles/4571658-plan-billing-for-your-subscription-ocu)). Net-of-refund billing is a real, documentable difference from Zipify, even if Abakira sidesteps the issue with flat pricing.

## UK tax, VAT, insurance and liability are manageable

None of the UK facts threatens the plan within 24 months. The VAT question still needs a paid opinion. The table gives the current position.

| Area | Fact (Nov 2026) | What it means here |
|---|---|---|
| Corporation tax | **19%** under £50k profit, **25%** over £250k, marginal relief at 3/200 in between; limits divided by associated companies ([gov.uk](https://www.gov.uk/government/publications/rates-and-allowances-corporation-tax/rates-and-allowances-corporation-tax); [PwC](https://taxsummaries.pwc.com/United-Kingdom/Corporate/Taxes-on-corporate-income)) | The Base and Pessimistic cases are loss-making, so they pay none. Only Optimistic and the Original plan owe tax, at 19% on positive years. |
| VAT threshold | £90k registration, £88k deregistration (secondary sources) ([salarytax.uk](https://salarytax.uk/vat-registration-2026-27-thresholds-and-deadlines)) | No scenario's *UK-taxable* turnover gets near £90k in 24 months. |
| VAT customer | Payouts come from **Shopify International Ltd (Ireland)**. Shopify staff decline to confirm who the customer is but point to Partner Agreement **s9.2 (Shopify as billing agent)**, and dashboard exports show an empty tax column ([community.shopify.dev](https://community.shopify.dev/t/how-should-we-handle-vat-gst-on-shopify-partner-payouts/16592); [community.shopify.dev](https://community.shopify.dev/t/tax-payouts-by-shopify-for-our-shopify-app-using-your-built-in-simple-shopify-app-pricing/36845)) | If Shopify is the customer, all revenue is outside the scope of UK VAT. The "billing agent" wording leans the other way, towards the merchant as customer. Even then, only **UK merchants'** revenue is UK-taxable: non-UK business customers fall under the B2B "where the customer belongs" rule ([Notice 741A](https://www.gov.uk/guidance/vat-place-of-supply-of-services-notice-741a)). Get an accountant's written view before the first payout. |
| Regulatory Operating Fee | **2% on UK public app sales**, linked to the UK Digital Services Tax ([Shopify Help](https://help.shopify.com/partners/getting-started/sales-taxes)) | This is about a 0.2–0.5% drag on total revenue at 8–25% UK revenue share. It is a rounding error in the model, but it should appear as a line. |
| Revenue share | 0% on the first $1M, then 15%; $19 registration fee; 2.9% processing ([Partner terms](https://www.shopify.com/partners/terms)) | Unchanged. |
| Paying yourself | Dividends taxed at 10.75% (basic), 35.75% (higher) and 39.35% (additional), with a **£500** allowance ([freeagent](https://www.freeagent.com/rates/dividend-tax/); [gov.uk](https://www.gov.uk/tax-on-dividends)) | The 2-point rise trims the dividend advantage. Model the salary and dividend split with the accountant. |
| R&D relief | Merged RDEC is a 20% taxable credit. ERIS gives 86% enhancement and a 14.5% payable credit for loss-making SMEs at 30%+ R&D intensity ([gov.uk](https://www.gov.uk/guidance/research-and-development-rd-tax-relief-the-merged-scheme-and-enhanced-rd-intensive-support)) | A routine Shopify app is unlikely to qualify. Do not model it. |
| Insurance | PI from about £92/yr (cheapest 10%) to £532/yr for a small Ltd. Cyber about **£10.66/month for £100k** ([Simply Business](https://www.simplybusiness.co.uk/business-insurance/software-developers-insurance/); [Policybee](https://www.policybee.co.uk/software-developer-insurance)) | Budget roughly **£250–700/yr** combined (estimate). That fits inside the model's £2,000/yr ops uplift. Still get a quote that names "checkout / payment-path software handling protected customer data". |
| Liability | The Partner Agreement has **no insurance requirement**. Shopify's liability to you is capped at fees paid in the prior **6 months** (s8.1). **You indemnify Shopify** for breaches, IP and legal violations (s8.2) ([Partner terms](https://www.shopify.com/partners/terms)). The October 2026 security update makes you responsible for notifying affected merchants ([shopify.dev](https://shopify.dev/changelog/app-security-updates-october-2026)) | Your exposure is uncapped while Shopify's is not. Cap your liability to merchants in your ToS (for example, at 12 months' fees) and keep cyber cover. |

## Five platform dates fall inside the build window

The model's month 1 is December 2026 and its thank-you launch is month 4, March 2027. That puts the build and launch inside a dense run of platform changes.

| Date | Change | Relevance |
|---|---|---|
| 1 Oct 2026 (past) | Script tags can no longer be created or updated ([shopify.dev](https://shopify.dev/docs/apps/build/online-store/script-tag-deprecation)) | Build extension-only. Order-status script tags already stopped on 26 Aug 2026 ([shopify.dev](https://shopify.dev/docs/apps/build/online-store/script-tag-deprecation/order-status)). |
| 31 Dec 2026 | Intelligems' free post-purchase offer ends ([Intelligems](https://www.intelligems.io/resources/blog/introducing-intelligems-post-purchase-upsells)) | Test it on a dev store before then, and watch its 2027 pricing. |
| 1 Jan 2027 | Public apps on non-expiring offline tokens are **delisted and blocked from new installs**. Existing installs keep working ([shopify.dev](https://shopify.dev/changelog/app-security-updates-october-2026)) | A new app on the current template complies by default. Unmaintained small rivals drop out of search. Their merchants are an outbound list, but that list goes stale before a March launch. |
| 15 Jan 2027 | Merchants of non-migrated apps see an admin warning | This pushes some merchants to switch in Q1 2027. Have a waitlist ready. |
| 1 Mar 2027 | Storefront script tags stop running ([shopify.dev](https://shopify.dev/docs/apps/build/online-store/script-tag-deprecation)) | This coincides with the planned launch month. Legacy widgets break, which may give a small switching boost. Do not model it. |
| 1 Apr 2027 | Non-expiring tokens get **HTTP 403** ([shopify.dev](https://shopify.dev/changelog/expiring-offline-access-tokens-required-for-all-public-apps-as-of-january-1-2027)) | Hard failure for laggards. |
| API 2027-01 | Removes the `automaticDiscounts` query. Requires `owner_type` on metafield declarations in Checkout and Customer Account UI extensions. 2026-07 is supported until at least 1 Jul 2027 ([shopify.dev](https://shopify.dev/changelog?action_required=true)) | Target 2026-10 or later. Declare `[network_access]` and run `shopify app security check` before each release. |

Two standing constraints matter more than any date. The post-purchase extension is **still beta**: live stores need an access request, and the APIs "aren't versioned". Wallets, BNPL, CVV-retention gateways, local delivery and non-Online-Store orders never see the page ([shopify.dev](https://shopify.dev/docs/apps/build/checkout/product-offers/post-purchase)). Vendors also disagree about Shop Pay and PayPal. AfterSell says the accelerated "Buy with Shop Pay" button and the PayPal Wallet are unsupported, while PayPal Express works with reference transactions ([AfterSell](https://aftersell.mintlify.app/aftersell/payment_methods)). Abakira lists PayPal as unsupported ([Abakira](https://abakira.com/shopify/post-purchase-upsell)). Shop Pay GMV grew about 50% year on year in Q3 2026 ([ppc.land](https://ppc.land/shopify-revenue-gains-32-to-3-7bn-as-ai-referred-orders-rise-3-3x/)). Applied to Q3 2025's $29B, that implies about 35–37% of a $119B quarter ([Motley Fool](https://fool.com/earnings/call-transcripts/2025/11/27/shopify-shop-q3-2025-earnings-call-transcript); [FourWeekMBA](https://fourweekmba.com/ai-shopify-filing-shopify-payments-carried-68-of-119b-in-gmv/)). The share running through the accelerated button is unknown. The planning range of 40–65% of orders being eligible still stands, and the thank-you fallback remains mandatory.

## The v2 model: Base loses money and fails its own gates

### Headline results by scenario

The v2 workbook links marketing spend to installs and applies 5/12/20% conversion with a one-month lag. It adds 8/6/4% churn plus a January bump, Option A pricing at a $25 mature ARPU, support and ops costs, and a £36k founder salary. Its "Original plan" column reproduces v1 exactly: +$63.6k before founder pay and −$30.0k after. That confirms the engine matches v1 ([v2 model](./Upsell%20app%2024%20month%20model%20v2.xlsx)).

| Metric | Pessimistic | **Base (revised)** | Optimistic | Original plan (v1) |
|---|---|---|---|---|
| Paying merchants, m12 / m24 | 14 / 35 | **69 / 196** | 201 / 746 | 108 / 351 |
| MRR, m12 / m24 | $240 / $710 | **$1,463 / $4,913** | $5,148 / $22,463 | $3,461 / $13,328 |
| Installs, 24 months (organic / paid / referral) | 1,374 (504 / 817 / 53) | **2,715 (998 / 1,612 / 106)** | 5,262 (1,890 / 3,213 / 159) | 2,258 (all typed) |
| Marketing, 24 months | $16.3k | **$23.4k** | $41.7k | $31.2k |
| Cumulative profit before founder pay | −$30.1k | **−$13.1k (−£10.1k)** | +$70.2k | +$63.6k |
| Cumulative profit after £36k salary | −$123.7k | **−$106.7k (−£82.1k)** | −$23.4k | −$30.0k |
| Break-even before pay | never | **never** | m15 | m12 |
| Peak cash outlay before pay | £23.2k | **£12.7k** | £6.5k | £3.0k |
| TTM profit at m24 / exit at 2–3.5× | −$13.1k / $0 | **$1.2k / $2–4k** | $77.5k / $155–271k | $63.2k / $126–221k |
| Paid CAC / LTV:CAC (year 2) | $422 / 0.9 | **$124 / 3.8** | $65 / 12.7 | n/a / 10.8 |
| Year-2 gross margin | 82% | **66%** | 75% | 92% |
| Founder hours / effective £/hour | 2,911 / −£7.96 | **2,816 / −£3.57** | 2,685 / £20.10 | 3,928 / £12.46 |

The Base case's 66% year-2 margin is a modelling artefact worth fixing. Hired support starts at 75 merchants with a $500 monthly minimum. It costs **$9.2k over 24 months against $43.1k of revenue**, and month 24 is a BFCM month, which carries a 2.5× support load and the £1,000 retainer. Read the Base case's month-24 run-rate figures (−$430 profit, −£3.05/hour) as BFCM-depressed. The trailing-twelve-month figures are the fairer view.

### Sensitivity: salary, then conversion, then volume

Founder salary is the largest single driver, worth $93.6k. Among business drivers, **install-to-paid** has the widest swing, $41.2k. Even at the v1 rate of 22%, Base only reaches +$13.0k before founder pay, with break-even before pay in month 21. **Installs ±50%** swing $26.2k: +50% merely brings Base to break-even before pay, at about $0, extrapolated to month 25. **ARPU ±25%** swings $20.2k, churn from 4% to 10% swings $7.8k, and a three-month launch delay costs $4.1k ([v2 model](./Upsell%20app%2024%20month%20model%20v2.xlsx)). No single upside lever makes Base profitable after salary. Covering a £36k salary needs about $3,900 a month of profit. That takes Optimistic-level installs *and* conversion at the same time.

### Gates: Base is a side-project path by its own rules

| Gate (measured at) | Pessimistic | Base | Optimistic | Original |
|---|---|---|---|---|
| B: organic ≥15/mo and conversion ≥12% (m6) | FAIL (11.2; 3%) | PASS (21.5; 12%) | PASS | PASS |
| C: installs ≥40/mo and conversion ≥15% (m9) | FAIL | **FAIL** (12% conversion) | PASS | PASS |
| D: ≥60 paying at m9, or a clear path within 3 months | FAIL | PASS via path only (40 at m9, 69 at m12) | PASS | PASS |
| E: churn ≤5% and net revenue churn ≤3% (m12) | FAIL | **FAIL** (6%; 5%) | PASS | FAIL (NRC) |
| Personal limits: cash ≤£15k, m12 MRR ≥$2.5k, m18 profit ≥$3.9k/mo | FAIL | **FAIL** (cash £12.7k passes; MRR $1,463 and $156/mo fail) | PASS | PASS |

The Base inputs sit exactly on or below the gate thresholds, which the Notes sheet says was deliberate. The model is therefore saying something specific. If the founder's measured numbers resemble Base, the scope report's own rule applies: keep it as a side project and cut paid spend.

### What the new facts should change in the inputs

The new facts mostly *lower* ARPU or *relabel* assumptions. None of them lifts the Base case. Recommended changes are listed below without editing the file. Estimated effects on Base cumulative profit before founder pay are scaled from the workbook's own sensitivity results.

| Input (sheet!cell) | Current | Recommended | Why | Est. effect on Base |
|---|---|---|---|---|
| New fee line: UK Regulatory Operating Fee | none | **2% × UK share of billings** (new input: 10% default, 25% for a UK-first plan) | Shopify's 2% UK fee ([Shopify Help](https://help.shopify.com/partners/getting-started/sales-taxes)) | −$85 to −$216 over 24 months |
| Pricing!B7 cap and Pricing!A59 billing note | $149 "Billing API cappedAmount" | Keep the value, relabel as a **self-enforced cap on App Pricing**. Add sensitivities at **$79** (ARPU −11.7%, to $22.16) and **$49** (−22.5%, to $19.46) | App Pricing has no caps. Abakira prices flat at $19.99 to $79.99. | $79 cap ≈ −$4.7k; $49 cap ≈ −$9.1k |
| Pricing: Essential band comparison above $2,500 | $39.99 floor | Mark as unverified. Read the real above-cap rate from Essential's in-app page on a dev store | The help page publishes no prices ([Essential help](https://help.essential-apps.com/article/107-how-pricing-plans-work-in-essential-upsell-cross-sell-app)) | None (comparison only) |
| Add a competitor column: Abakira | none | $0 / $19.99 / $49.99 / $79.99 by band | Nearest positioning rival | None (comparison only) |
| Inputs!B65 refund rate | 5% | Keep at 5%. Add a "late-refund credit cost" of about 0.5% of revenue | Cross-cycle refunds cannot be netted (`PERIOD_CLOSED`) | Under −$250 |
| Optimistic scenario label | "Optimistic" | Relabel "Stretch". At 746 paying in 24 months it already sits inside the estimated 3-year SOM of 650–2,000 | SAM/SOM estimate | None |
| Pessimistic conversion (Inputs!B19) | 5% | Keep. Treat Pessimistic as **at least as likely** as before | Abakira at $19.99 flat and Intelligems' bundling put pressure on paid conversion | None |
| Organic ramp (Inputs!C10:C11) | 15 → 80/mo | Keep, but split out a **switcher-outbound** sub-line, sized at 1–3% of the ~6,800 stores a year leaving ReConvert and OCU (about 70–200 installs a year) | StoreLeads YoY declines | Neutral if it replaces part of the paid line |
| Corporation tax (new) | not modelled | 19% on positive annual profit before founder pay, with losses carried forward | gov.uk rates | Base: $0. Optimistic: about −$10–13k |
| VAT | not modelled | Leave at $0 for 24 months; add a note | UK-taxable turnover stays under £90k in every scenario | None |
| Inputs!B51 ops/legal/insurance uplift | £2,000/yr | Keep. Insurance is about £250–700 of it | New quotes | None |
| Inputs!B31 and B58 support threshold and retainer | 75 merchants, $500 minimum | Raise the threshold to about 120, or bill support hourly with no minimum below 150 merchants | Hired support takes about 21% of revenue in Base | About +$3–5k (my estimate) |
| Gates V3 (text) | ≥3,000 reachable stores | **≥1,500 UK/EU limited-company stores in band on rival apps, and ≥5,000 core-country in-band switcher targets** | The old gate passes trivially | n/a |

The net effect is about −$5k to −$9k on a Base that is already −$13.1k. The best credible combination is a $79 cap, the UK fee, a support-threshold fix and a late-refund cost, which gives roughly **−$15–17k before founder pay**. That confirms that pricing tweaks cannot fix this plan. Only conversion and install evidence can.

## Updated decision: pivot the wedge, then build only on evidence

**Decision: pivot, and don't build until the 30-day sprint passes.** "Fair billing" can no longer be the headline, because Abakira says it louder and cheaper. "A/B testing" belongs to Intelligems and AfterSell. The angle that remains is **verifiable integrity for switchers**. That is a post-purchase app that *shows its work*:

- a per-charge ledger reconciled to Shopify's usage records
- automatic fee reversal on refunded upsells
- a published integrity incident rate
- an eligibility report by payment method
- one-click importers from ReConvert, OCU and AfterSell

Sell it first to UK and EU limited companies on declining apps, where a UK founder has time-zone, PECR and invoicing advantages. Pricing should stay usage-based, because "you pay only on upsells we actually collected, net of refunds" is the one billing claim Abakira's flat price cannot make. But cap it at **$79 or lower** so large stores never pay more than Abakira's top plan, and test a flat $19.99 page against it in interviews. Expect mature ARPU of about $20–22, not $25. My subjective odds for month-24 outcomes have shifted slightly down from the scope report's: about **4% for ≥$30k MRR, 8% for $10–30k, 30% for $2.5–10k, and 58% for under $2.5k or abandoned**. The cash at risk is still small; the real stake is about 2,800 founder hours.

| Week | Action | Pass mark |
|---|---|---|
| 1 | Install Abakira, Intelligems (before its 31 December free period ends), Essential, AfterSell, Upsell.com and OCU on a dev store. Record each one's billing, refund, uninstall, order-split and eligibility behaviour. Read Essential's in-app price page for its above-$2,500 rate. | At least three verification features absent from all six apps |
| 1 | Submit the post-purchase access request with a skeleton extension. Resolve the Dev Dashboard access-card path with Partner Support ([community.shopify.dev](https://community.shopify.dev/t/how-to-request-post-purchase-extensions-access-from-the-new-dev-dashboard-no-legacy-partner-dashboard/35924)). | In review, with a named path |
| 1–2 | Prototype App Pricing on a dev store: a graduated meter with $0 / $0.015 / $0 tiers. Test negative events, a cycle total going below zero, `PERIOD_CLOSED`, the 24-hour post-uninstall window and Partner API reconciliation. | The cap and refund reversal both work as designed |
| 1–3 | Buy one month of StoreLeads Pro ($250). Export stores on ReConvert, OCU, AfterSell, Essential and Selleasy by country, estimated sales and plan, to validate the band estimates. Check UK targets against Companies House. | ≥1,500 UK/EU Ltd in-band targets and ≥5,000 core-country switchers |
| 2 | Accountant: who is the VAT customer, how the 2% fee is treated, and the salary/dividend split. Insurance: a PI and cyber quote naming payment-path software and protected customer data. | Written VAT view; insurance under £1k/yr |
| 2–3 | Run 15–20 interviews with merchants on declining apps. Show three price pages: 1.5% with a $79 cap, 1.5% with a $149 cap, and flat $19.99. Show a mock ledger and eligibility report. Ask about refund rates on upsold items. | ≥60% name billing or integrity as a top-3 pain; ≥8 prefer one of your pages to their current app *and* to Abakira |
| 3–4 | Pre-sale: ask for written founding commitments (12-month price lock plus concierge migration) from stores with ≥300 orders a month. | **≥5 commitments**, or do not build |
| 4 | Re-run the v2 model with the input changes above and the measured interview data. Make the Gate A decision. Note the outcome of the 1 January delistings and Shopify's Winter '27 Edition. | Gate A: V1, V3, V4 and V5 all pass |

The sprint costs under £1,000 in cash. If it fails, the founder has lost a month and gained a precise reason, which is a better trade than the roughly £82k after-salary hole the Base case digs over two years.

## Conclusion

The research moves the risk away from the market and onto the founder. Roughly 130,000 serviceable stores and a 6,800-a-year outflow from two declining incumbents are more than one person can serve. The plan does not fail for lack of customers. It fails, in the model, because a $20–25 ARPU product that converts 12% of about 130 installs a month cannot pay a salary within two years. Abakira's thin traction from the same message shows that saying "trust" does not change that arithmetic. The only versions of this business that work in the numbers are those where conversion or install velocity lands near the Optimistic column, and the founder can only learn that from merchants, not from the spreadsheet.

The billing change also turns out to favour the trust thesis, though not the way the plan expected. App Pricing gives a newcomer native refund reversal, which incumbents built on tiers or legacy usage records mostly do not use. It also takes away the platform-enforced cap, so the promise becomes the founder's own code. That makes billing an engineering product as well as a pricing decision. A public, reconciled charge ledger is the most defensible thing this app could ship, and the hardest for a flat-price rival to copy in a message. If the 30-day sprint shows that merchants will switch for that proof, build it. If they only nod, the honest answer is a small side project or nothing.
