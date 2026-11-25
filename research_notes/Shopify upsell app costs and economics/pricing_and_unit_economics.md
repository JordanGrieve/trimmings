# Pricing Strategy, Revenue Modelling and Unit Economics for a Shopify Upsell / Post-Purchase App (2026)

Research date: 2026-11-24. About 18 tool calls. Source quality labels used below:
- **[PRIMARY]**: vendor's own docs, App Store listing, or shopify.dev
- **[AGGREGATOR]**: third-party comparison or pricing site
- **[SELF-REPORTED]**: founder or vendor marketing claim, unaudited
- **[DIRECTIONAL]**: consultant or blog benchmark with no stated methodology

Figures from training knowledge that I could not re-check this session are marked "(unverified this session)". They go only in Inferences or Gaps, never in Cited Findings.

---

## 1. Competitor pricing tables (post-purchase / upsell apps)

### Takeaway
Pricing in this category uses three models:
1. **Store order-volume tiers.** ReConvert/Upsell.com, Candy Rack and BOGOS charge by total monthly store orders. AfterSell uses a base fee plus a per-order fee with a cap.
2. **Upsell-revenue tiers.** Zipify OCU charges by the upsell revenue the app generates, from $9.95 up to a $999 cap.
3. **A hybrid.** Some apps charge whichever is higher, store orders or generated revenue (ReConvert/Upsell.com).

Entry prices run from about $9.99 to $35 a month. Monthly caps run from $599 to $1,360. Trials are 14 to 30 days. No major app found charges a straight percentage of upsell revenue with no cap.

### Cited Findings

**AfterSell (owned by Rokt; billing doc has no date)** [PRIMARY]: [AfterSell billing docs](https://aftersell.mintlify.app/aftersell/aftersell_billing_pricing)

| Plan | Base fee/mo | Per-order fee (orders above 500/mo) | Monthly cap | Checkout |
|---|---|---|---|---|
| Pre-purchase | $59.99 | $0.03 | $599.99 | No |
| Post-purchase | $34.99 | $0.05 | $999.99 | Yes (Plus only) |
| Complete | $79.99 | $0.07 | $1,359.99 | Yes (Plus only) |
| Aftersell Max | Custom (aimed at 50k+ orders/mo) | Custom | Custom | Yes |

- The first 500 orders each month carry no per-order fee. The doc's example store has 17,300 orders a month and would pay $563.99 (Pre), $874.99 (Post) or $1,255.99 (Complete). [AfterSell billing docs](https://aftersell.mintlify.app/aftersell/aftersell_billing_pricing)
- Paid plans get a 30-day free trial, which Max does not. Charges are submitted every 30 days and are based on the previous 30 days of order volume. [AfterSell billing docs](https://aftersell.mintlify.app/aftersell/aftersell_billing_pricing)
- "Earn & Save" gives a matching discount on the bill to stores with 1,000+ orders a month. It is separate from Rokt Thanks payouts, so the business is partly subsidised by ads. [AfterSell billing docs](https://aftersell.mintlify.app/aftersell/aftersell_billing_pricing)
- An older help-centre version priced by order bands: $34.99 for 0–500 orders up to $149.99 for 2,001–4,000 orders, then $0.03 per extra order, capped at $799.99. [AfterSell Intercom (older)](https://intercom.help/aftersell/en/articles/6012198-how-does-aftersell-pricing-work)
- Aggregators conflict with each other. One lists a free "Rokt Thanks" plan and paid plans from $29.99 (Cart Drawer) to $99. [Toolradar](https://toolradar.com/tools/aftersell/pricing). Another lists $34.99 to $79.99 with a free plan and a 30-day trial. [Softwares.com](https://www.softwares.com/software/aftersell/pricing)

**ReConvert, now "Upsell.com (ex ReConvert)"** [PRIMARY, App Store listing]: [Shopify App Store](https://apps.shopify.com/reconvert-upsell-cross-sell)

| Plan | Price | Basis |
|---|---|---|
| Free | $0 | Up to 50 orders or $50 upsell revenue |
| Growth 51–100 | $9.99/mo | 51–100 store orders / upsell revenue |
| Growth 101–200 | $19.99/mo | 101–200 |
| Growth 201–500 | $39.99/mo | 201–500 |

- The listing shows a 14-day trial, 4.8 stars from 3,154 reviews, and the Built for Shopify badge. Recurring and usage charges are billed every 30 days. The page I fetched showed only these four tiers, so higher tiers probably exist but are not displayed. [Shopify App Store](https://apps.shopify.com/reconvert-upsell-cross-sell)
- A vendor support reply says there are no fixed tiers. The charge is set by whichever is larger, generated revenue or total store orders, after the 14-day trial. [App Store review reply](https://apps.shopify.com/reviews/2225816)
- An aggregator lists paid plans from "Scale $299/mo" to "Elite $899/mo", with Enterprise priced by sales. This conflicts with the listing and is unverified. [Softwares.com](https://www.softwares.com/software/reconvert/pricing)

**Zipify OneClickUpsell (OCU)** [PRIMARY, App Store listing]: [Shopify App Store](https://apps.shopify.com/zipify-oneclickupsell)

| Upsell revenue generated per month | Price |
|---|---|
| Up to $200 | $9.95/mo |
| $200–$2,500 | $25 → $99, stepped |
| Above $2,500 | $149+, never more than $999 |

- All tiers have the same features. The trial is 30 days, and the listing says merchants "never pay for order volume". Rating is 4.6 from 580 reviews. [Shopify App Store](https://apps.shopify.com/zipify-oneclickupsell)
- **Effective take rate (my calculation from the listing):** $25 at $200 of upsell revenue is about 12.5%. $99 at $2,500 is about 4%. $149 just above $2,500 is about 6%. The $999 cap at high volume falls below 1%. So the model works like a declining percentage of attributed revenue.

**Candy Rack (Digismoothie)** [AGGREGATOR]:
- Priced by total monthly online store orders: $29.99/mo up to 50 orders, $39.99 for 51–200, $59.99 for 201–500. Older listings give a range of $29.99–$399.99. It has a post-purchase page shown after payment, and checkout offers need Shopify Plus. [Search synthesis across comparison blogs, e.g. Digismoothie](https://www.digismoothie.com/apps/candy-rack); [Logbase](https://www.logbase.io/blog/best-apps-shopify-in-cart-upsell)
- The App Store URL `apps.shopify.com/candy-rack` returned a 404, so I could not confirm this from a primary source.

**Selleasy** [AGGREGATOR]:
- One 2026 source says the app was off the App Store from 23 to 30 October 2026. It returned with flat plans: Free (5 campaigns), Starter $9, Pro $29, Max $59. Other sources describe a free plan with no order cap. [Section.store](https://section.store/blogs/store-design-optimisation/selleasy-alternatives); [Logbase compare](https://www.logbase.io/compare/selleasy-vs-reconvert)
- The App Store URL `apps.shopify.com/selleasy` returned a 404, which fits the delisting report.

**BOGOS (free gift / BOGO)** [AGGREGATOR]:
- Free for 30 orders in total, then $29.99, $49.99 and $109.99 (Plus). The tier follows the merchant's Shopify plan. Post-purchase support was not confirmed. [BOGOS blog](https://bogos.io/shopify-frequently-bought-together-apps/); [Conversion.is](https://www.conversion.is/blog/best-upsell-apps-shopify)

**Kaching (Bundles / Cart Drawer)** [AGGREGATOR]:
- Listed at about $9.99–$24.99/mo. Comparisons describe it as product-page and cart focused, not post-purchase. [Kaching blog](https://www.kachingappz.com/blog/best-shopify-upsell-apps/); [search synthesis](https://www.loveloyalty.app/blogs/best-upsell-apps-for-shopify)

**Rebuy** [AGGREGATOR]:
- Billed on monthly order volume, not GMV, according to several 2026 sources. It has a free "Monetize" plan, "Build your own" from $25/mo, and a 14-day trial. [Toolradar](https://toolradar.com/tools/rebuy/pricing)
- PricingSaaS recorded a cut to plan prices across all tiers in late May 2026 (2026W22 diff). [PricingSaaS](https://pricingsaas.com/companies/rebuyengine/diffs/2026W22)
- One review says Rebuy has been absent from the Shopify App Store since mid-October 2026, with installs going through its own site. This is unconfirmed. [Hackceleration](https://hackceleration.com/labs/switch/rebuy)
- Rebuy's official pricing page is at [rebuyengine.com/pricing](https://www.rebuyengine.com/pricing), but I did not fetch it.

### Inferences
- **Price anchors for a new entrant:** free up to about 50 orders, then $9.99–$39.99 for small stores up to 500 orders. Mid-market stores (2k–20k orders) pay about $100–$900. Caps sit at about $600–$1,400 a month. Enterprise is custom, at roughly 50k+ orders.
- **Pure revenue share is uncommon because merchants dislike open-ended bills.** Zipify shows that a revenue-tiered model with a hard cap is accepted. Its effective rate falls from about 12% to under 1% as volume grows.
- **The Shopify Plus checkout-upsell tier is a separate premium,** for example AfterSell's checkout at about $99/mo per its help centre (see the AfterSell search result).
- **Ad-funded thank-you pages are a pricing threat.** Rokt Thanks inside AfterSell lets merchants offset or zero out app fees, which compresses willingness to pay for thank-you-page-only products.

### Gaps
- I could not reach primary pricing for **Essential Upsell, Kaching Post Purchase, standalone Upsell.com, or Checkout Plus.** The App Store slugs were unknown or returned 404, and my tool budget ran out. Next step: open each App Store listing directly.
- **ReConvert's higher tiers above 500 orders** were not visible on the listing. One aggregator figure ($299–$899) conflicts with it.
- **Candy Rack and Selleasy** are not verified from primary sources, and Selleasy's App Store status was in flux in late October 2026.

---

## 2. Shopify Billing: Shopify App Pricing (formerly Managed Pricing) vs the Billing API

### Takeaway
Shopify now steers public apps to **Shopify App Pricing**, its renamed Managed Pricing. It supports:
- free, monthly, yearly, and monthly-with-yearly-discount plans
- **usage-based meters** with fixed, graduated or volume tiers, which can be combined with a recurring fee

It does **not support usage caps or capped-amount notifications,** and it prices in USD only.

The **Billing API** is still supported "for pricing models Shopify App Pricing doesn't cover". Its usage-based subscriptions use `appSubscriptionCreate` with a `cappedAmount` per 30-day cycle, then `appUsageRecordCreate`. A "% of upsell revenue" model is technically feasible either way. A capped percentage model points to the Billing API.

### Cited Findings

**Shopify App Pricing (Managed Pricing)** [PRIMARY]: [shopify.dev, Managed pricing](https://shopify.dev/docs/apps/launch/billing/managed-pricing)
- Recurring plans can be free, monthly, yearly, or monthly with a yearly discount.
- Usage-based plans can use fixed, graduated or volume pricing. They can combine with a recurring fee, but usage charges must be billed monthly, so they cannot attach to yearly-only plans.
- An app can have up to **8 public plans** and unlimited private plans. A store can be authorised for up to 8 private plans.
- Each plan allows up to **5 active usage meters**, and each meter up to **6 pricing tiers**.
- Trial length is set per plan in the Partner Dashboard. Trials can be extended and per-merchant discounts granted through the Dev Dashboard. The Partner API exposes `trialDays`, `trialDaysRemaining`, and discount amount, percentage and remaining cycles.
- **Test charges:**
  - Development stores can test paid plans at no charge, and approved subscriptions show $0.
  - If the app and the store are in the same Partner org, all plans can be tested.
  - Otherwise, only free plans and plans marked free-to-test are available.
  - A $0 private test plan also exists.
- **Not supported:**
  - one-time purchases
  - **usage caps and capped-amount notifications**
  - local-currency pricing (plans are set in USD and merchants pay the converted amount)
  - creating charges through the Billing API after opting in
  - subscription-change webhooks, which ended on **28 April 2026** for apps enrolled before April 2026; apps now use the Partner API and redirect URL parameters

**Billing API: usage-based subscriptions** [PRIMARY]: [shopify.dev, Create usage-based subscriptions](https://shopify.dev/docs/apps/launch/billing/subscription-billing/create-usage-based-subscriptions)
- `appSubscriptionCreate` requires `name`, `returnURL`, `terms` (shown to the merchant) and `cappedAmount`, which is the maximum billed in a **30-day billing cycle**. The merchant must approve through `confirmationUrl`.
- `appUsageRecordCreate` takes the usage `AppSubscriptionLineItem.id`, a `description`, and a `price` (amount plus currency). Records can only be created after the merchant accepts.
- A single subscription can hold both an `AppRecurringPricing` line item and an `AppUsagePricing` line item, i.e. a base fee plus usage.
- Webhooks:
  - `APP_SUBSCRIPTIONS_APPROACHING_CAPPED_AMOUNT` fires at **90% of the cap**.
  - `APP_SUBSCRIPTIONS_UPDATE` fires on status or cap changes. Merchants can change the cap in the admin.

**Billing API: updating the cap** [PRIMARY]: [shopify.dev, Update max charge](https://shopify.dev/docs/apps/launch/billing/subscription-billing/update-max-charge)
- Use `appSubscriptionLineItemUpdate` with the new `cappedAmount`. **"The new capped amount doesn't take effect until the merchant approves it."**
- If a usage record would push charges over the cap, **the request fails.** The app must raise the cap and get approval before it can record more usage.
- The docs page does not state a maximum cap value or a limit on how often the cap can be updated.

### Inferences
**A "% of upsell revenue" model is feasible.** Two routes:
- **Billing API:** create a usage line item with a cap, for example $999. Post an `appUsageRecordCreate` for X% of each attributed upsell order, or a daily batch. Build in handling for the 90%-of-cap webhook and for failed records when the cap is hit.
- **Shopify App Pricing:** use a usage meter with graduated tiers (up to 6) to approximate a declining percentage. This route has no cap support, so merchant protection would have to be done in-app, for example by stopping metering at a threshold. Whether a meter can safely be "stopped" is a gap.

**Billing API features I recall but did not re-check this session** (confirm in the `appSubscriptionCreate` reference):
- `trialDays`
- `test: true` for test charges
- `ANNUAL` interval, for recurring line items only; usage can't be annual
- `replacementBehavior` (`APPLY_IMMEDIATELY` / `APPLY_ON_NEXT_BILLING_CYCLE` / `STANDARD`)
- `AppSubscriptionDiscount` (percentage or fixed amount, with `durationLimitInIntervals`)

**Shopify's own revenue share on app income** (unverified this session): 0% on the first $1M of lifetime gross app revenue, with a one-time $19 registration, then 15%. **Verify before modelling.**

**Strategic point:** new public apps are pushed toward App Pricing, but caps are a merchant-trust feature in this category (AfterSell, Zipify and ReConvert all advertise caps). Check whether a new public app may still opt for the Billing API in order to offer caps.

### Gaps
- Not checked this session:
  - the maximum allowed `cappedAmount`
  - limits on how often the cap can be updated
  - idempotency for usage records
  - the `appSubscriptionCreate` trial, annual and discount fields
  - the current Shopify revenue-share terms
- Whether Shopify App Pricing usage meters can be fed by the app's own attribution (custom events) and how they are reported. The fetched page did not detail meter event submission.

---

## 3. Merchant ROI benchmarks (take rates, AOV lift, revenue per order)

### Takeaway
I found no independent, peer-reviewed post-purchase benchmark. Vendor and blog figures cluster around:
- **2–8% take rates** for post-purchase or thank-you offers, with outliers of about 1.7% and 14–16%
- **about 5–20% AOV lift**

ReConvert's widely repeated vendor figure is a 4.7% take rate and 5.6% AOV uplift, but secondary sources disagree on it by about 3x.

### Cited Findings
- **ReConvert dataset (40,000+ merchants, vendor):** 4.7% average take rate and 5.6% AOV uplift. Another blog cites the same vendor at about a 1.7% thank-you-page take rate. [Zipchat blog](https://www.zipchat.ai/blog/post-purchase-upsell-strategies); [Digital Applied](https://www.digitalapplied.com/blog/post-purchase-upsell-thank-you-page-2026-ecommerce-playbook) [SELF-REPORTED, secondhand]
- **"Focus Digital" study of 1,847 businesses:** 14.6% take rate for physical-goods stores. The study itself was not accessible. [Search result synthesis citing appstoreresearch / hyberx](https://appstoreresearch.com/blog/shopify-post-purchase-upsell) [secondhand, unverified]
- **Benchmark pages:** post-purchase take rates of 3–8%; others cite 10–16% for confirmation-page offers. [Hyberx](https://hyberx.com/blog/post-purchase-upsell-flow-2026.html); [Oxify](https://oxify.app/blog/do-upsells-hurt-conversion-rate) [DIRECTIONAL]
- **AOV lift:** "10% to 20%" for well-implemented post-purchase offers. Finaloop is cited for a 9.74% average lift, up to 20% for top performers. [Podvector](https://podvector.ai/articles/ads/scaling-and-diagnosis/how-much-aov-increase-can-upsell-apps-deliver) [DIRECTIONAL]
- **EasyApps "Shopify Upsell Conversion Benchmarks 2026"** (updated October 2026) has **no placement-level** take rates. It relies on 2018 figures [older data]:
  - recommendations gave an 11% sales lift (UF Warrington)
  - 26% of revenue came from recommendation-prompted shoppers (Salesforce)
  - 7% of visitors clicked recommendations [EasyApps](https://easyappsecom.com/guides/shopify-upsell-conversion-benchmarks)
- **Kaching (vendor) says its apps have generated more than $100M** in extra merchant revenue (interview is about 2.5 years old). [IndieHackers / Kaching interview](https://www.indiehackers.com/post/tech/getting-out-of-the-freelancing-game-by-building-a-100k-mrr-shopify-app-portfolio-qdReVAgLjz6EpW4OrJSI) [SELF-REPORTED, likely 2024]

### Inferences (estimates, not sourced)
**Willingness to pay from incremental revenue.** Assumptions: a store with $60 AOV and 1,000 orders a month, a post-purchase take rate of 4–5%, and an upsell item at about 40% of AOV ($24):
- About 40–50 upsell orders a month, roughly **$1,000–$1,200** in incremental revenue.
- At a 30–50% gross margin that is about **$300–$600** a month of incremental gross profit.
- Competitor pricing at 1,000 orders is about $35–$60 a month (AfterSell Post-purchase: $34.99 + 500 × $0.05 = $59.99). That is about **5–6% of attributed upsell revenue**, or 10–20% of the incremental gross profit, which matches Zipify's effective rate of about 4–6% at mid volume.

**Model with a range for take rate,** e.g. 2% low, 4.5% base, 8% high, and stress-test attribution. Vendor "take rates" usually count only accepted offers on orders where an offer was shown, not all orders.

### Gaps
- No independent or primary dataset on post-purchase take rates. The ReConvert and Focus Digital primaries were not retrieved.
- No Shopify first-party data on post-purchase extension conversion was found.
- Revenue per order (RPV) for upsells by vertical was not found.

---

## 4. SaaS / Shopify app metrics (conversion, churn, lifetime, LTV, seasonality)

### Takeaway
No authoritative Shopify-specific dataset was found. Directional 2026 consultant benchmarks:
- **Monthly revenue churn** is about 2–4% early stage and 1–2% when mature. Above 5% sustained is a red flag.
- **App Store average annual revenue churn** is about 30%. Strong apps are under 8%.
- Early-life logo churn is very high: about 14% uninstall within 24 hours, and only about 51% are active at day 30. These figures are unverified.

### Cited Findings
- **Monthly churn:**
  - about 2–4% is "acceptable" while finding fit
  - about 1–2% is where mature, sticky apps settle
  - above about 5% sustained signals a PMF problem
  - net revenue retention of 110–130%+ is strong

  [Taylor Sicard, Shopify app churn benchmark (Nov 2026)](https://taylorsicard.com/blog/shopify-app-churn-benchmark) [DIRECTIONAL, no methodology]
- **Annual revenue churn** is about 30% for the average app and under about 8% for strong apps. [Taylor Sicard](https://taylorsicard.com/blog/shopify-app-churn-benchmark) [DIRECTIONAL]
- **Under 5% monthly churn is the ideal target and under 9% is "manageable",** attributed to Shopify. I could not verify that attribution. [Marmeto](https://marmeto.com/blogs/elevate/customer-health-score-shopify-saas-apps) [DIRECTIONAL]
- **Early uninstalls:** about 14% of merchants uninstall within the first 24 hours. About 51% are still active at day 30 and about 35% at day 90. No primary data is given. [Marmeto LTV post](https://marmeto.com/blogs/elevate/shopify-app-customer-lifetime-value) [DIRECTIONAL, unverified]
- **About 452,000 install and uninstall events a month** happen across the App Store (StoreLeads, via Craftberry). [Taylor Sicard](https://taylorsicard.com/blog/shopify-app-churn-benchmark)
- **Measurement caveat:** Heymantle counts merchants who reinstall as churned from their original cohort. [Heymantle docs](https://heymantle.com/docs/platform/logo-retention-cohorts)
- **Seasonality:** a developer thread asks why uninstalls rose between December and January (post-BFCM). Another reports an abnormal spike in uninstalls among long-term users in March–April 2026. Both are anecdotal. [Shopify dev community](https://community.shopify.dev/t/why-did-app-uninstalls-increase-between-december-and-january/6222); [Shopify dev community, 2026](https://community.shopify.dev/t/abnormal-spike-in-uninstalls-from-long-term-users-mar-apr-2026-anyone-else/33830)
- **Shopify Community threads** asking for uninstall-rate benchmarks got only anecdotal answers. [Shopify Community](https://community.shopify.com/t/what-s-a-reasonable-monthly-churn-rate-for-a-shopify-app/565266)

### Inferences (estimates for modelling)
**Base case for the model.** Steps 1–3 are illustrative assumptions, not sourced:
1. 100 installs.
2. 50–60 still installed at trial end (14–30 days), in line with the about 51% day-30 retention figure.
3. Of those, 60–80% are auto-converted, because Shopify billing approval at install means "trial-to-paid" is mostly "survive the trial without uninstalling".
4. Paid logo churn of 4–6% a month in year 1, falling to 2–3% for retained cohorts.

**Lifetime and LTV.** At 5% monthly churn, lifetime is about 20 months. With an ARPU of $40, LTV is about $800 before Shopify's revenue share.

**BFCM.** Order-based or revenue-based pricing produces an MRR spike in November and December, followed by both a January drop in billed usage and higher uninstalls. Model monthly seasonality for usage-billed revenue.

### Gaps
- No primary benchmark for free-to-paid conversion, trial-to-paid, CAC or payback specific to Shopify apps. General SaaS benchmarks from Baremetrics, ChartMogul and Recurly were not fetched within the budget.
- No category-specific (upsell app) churn data.

---

## 5. Revenue disclosures and acquisition multiples (exit value)

### Takeaway
Public app-level revenue figures are scarce and self-reported:
- Checkout X: about €600k MRR with 6,000 merchants, which implies about €100 ARPU.
- Kaching: "6-figure MRR" (interview about 2.5 years old).
- WideBundle: $25k MRR in under a year.

Exit multiples for small Shopify apps on marketplaces are realistically about **1.5–3x SDE for typical listings and about 4–5x for clean recurring businesses.** Acquire.com bootstrapped SaaS medians are about 4.5–5.5x profit. A **30–50% discount for platform dependency** is commonly applied.

### Cited Findings
**Revenue disclosures** [SELF-REPORTED]:
- **Checkout X** (one-page checkout with post-purchase upsells): about **€600k MRR from about 6,000 active merchants**, i.e. about €100/merchant/month. It was never listed on the App Store and was later "killed by Shopify" through platform changes. Date not confirmed; likely 2021–2023 [older data]. [LinkedIn, founder](https://www.linkedin.com/pulse/bootstrapping-600k-mrr-getting-killed-shopify-story-x-ruslan-leteyski)
- **Kaching Appz** (bundles and upsell portfolio): "6-figure MRR", and the apps have generated more than $100M for merchants. The interview is about 2.5 years old (about 2024). [IndieHackers](https://www.indiehackers.com/post/tech/getting-out-of-the-freelancing-game-by-building-a-100k-mrr-shopify-app-portfolio-qdReVAgLjz6EpW4OrJSI)
- **WideBundle** (bundles): $25k MRR in under a year, with no paid ads. [IndieHackers](https://www.indiehackers.com/post/how-we-validated-grew-a-shopify-app-to-25k-mo-in-less-than-a-year-159f82699c)
- **Small apps:** $1k MRR in 4 months. [Medium, Mališauskas](https://malisauskas.medium.com/from-zero-to-1000-mrr-in-4-months-how-i-created-a-shopify-app-microsaas-b84cf72e24f5). Picture It reached $3.5k MRR within a year of being acquired. [Startup Founder Stories](https://startupfounderstories.com/stories/picture-it-shopify-app-acquisition-3500-mrr)

**Multiples:**
- **Flippa H1 2026:** the average ecommerce business sold for **1.55x profit**, top quartile 2.75x. This is ecommerce, not apps specifically. [Flippa](https://flippa.com/blog/shopify-valuation-multiples-in-2026-real-data-from-sold-deals/) [PRIMARY marketplace data]
- **Acquire.com, bootstrapped SaaS:** asks of about 2.6x trailing revenue, median about **4.5x profit for $250k–$1M deals** and about **5.5x for $1M–$5M deals.** [Taylor Sicard, $500k ARR worked example](https://taylorsicard.com/blog/shopify-app-worth-500k-arr) [DIRECTIONAL, consultant]
- **Shopify app at $500k ARR:** about **3.5–5x ARR** (consultant estimate, not a measured median). [Taylor Sicard](https://taylorsicard.com/blog/shopify-app-worth-500k-arr)
- **Platform-dependency discount of 30–50%** for single-platform products such as Shopify apps. [Startupa.ge](https://startupa.ge/blog/how-much-is-my-business-worth)
- **Comparable sale:** a Shopify B2B wholesale app sold on Flippa with a **$420k asking price** after 46 days. [DealSlide](https://dealslide.com/highlights)
- **Buyer and broker page** for selling Shopify apps. [Array Capital](https://www.arraycapital.com/sell-shopify-app/)

### Inferences
**Exit-value modelling range:**
- Under $1M ARR: about 3–5x SDE, or about 2–4x ARR at high margins.
- Over $1M ARR with low churn and NRR above 100%: about 4–6x ARR.

Discount for upsell-category risks:
- Shopify platform risk, as in the Checkout X precedent
- Rokt-funded free competitors
- Built-in checkout upsell features from Shopify

**ARPU anchor:** competitor pricing implies a blended ARPU of about $30–$100/month, consistent with Checkout X's about €100.

### Gaps
- No FE International or Microns Shopify-app-specific multiples were retrieved.
- No audited disclosures of upsell-app ARR (ReConvert, AfterSell/Rokt deal value, Zipify) were found. Terms of Rokt's AfterSell acquisition were not researched.
