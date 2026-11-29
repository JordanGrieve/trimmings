# Upsell app pivot options: market evidence for a UK solo founder

Research date: 24 Nov 2026. StoreLeads install figures are from app pages marked "Updated Nov 20 2026"; StoreLeads counts stores where the app is detected, not paying merchants. App Store pricing and review counts were read from live listings on 24 Nov 2026. "Fact" = cited. "Estimate/Inference" = my reasoning, labelled.

Baseline to beat (from the project's own report): ~196 paying merchants and ~$4.3k MRR at month 24, with ~$22 ARPU. That is unprofitable after founder salary. A pivot mainly has to raise ARPU, install velocity, or both.

## Q1. What does the market evidence say about each pivot option?

### Takeaway
Two adjacent categories clearly beat the base case on ARPU and growth while reusing the same skills. **Self-serve order editing** has a UK-founded leader at $99–599/mo, +97.7% YoY installs, and many new low-price entrants. **Post-purchase surveys/attribution** has three leaders at roughly 3–4.5k installs each, growing +11% to +81% YoY, with list prices of $19–399/mo. Cart drawers are shrinking. Subscription upsells are covered by incumbents and Recharge itself. Rebuy's App Store delisting (since about mid-Oct 2026) is a time-limited opening, but the buyers are Plus brands and enterprise sales.

### Cited Findings

**A. Self-serve order editing (+ upsell inside the edit window)**
- OrderEditing.com (developer based in the United Kingdom, launched 1 May 2023, Built for Shopify): 5.0 rating from 354 reviews. Pricing $99/mo (100–2,500 orders), $199 (2,500–5k), $399 (5k–10k), $599 (10k–20k). Address validation billed per order (US $0.01, UK $0.03). Features include self-serve address/product/shipping/discount edits, cancellations, and post-purchase plus checkout upsells — [App Store listing](https://apps.shopify.com/order-editing)
- OrderEditing.com: 3,072 stores, +0.9% QoQ, **+97.7% YoY** (StoreLeads, updated 20 Nov 2026) — [StoreLeads](https://storeleads.app/reports/shopify/app/order-editing)
- Cleverific Order Edit & Upsell: 211 stores detected, 235 reviews, 4.6 rating (StoreLeads, 20 Nov 2026). A low count next to its review total suggests it is shrinking or partly undetected. — [StoreLeads](https://storeleads.app/reports/shopify/app/edit-order). The search snippet showed a $299/mo Cleverific plan — [App Store](https://apps.shopify.com/edit-order)
- There are many low-price entrants: Order Editing ‑ MT from $8/mo; EOE free plus $9.99 Pro; Order Editing Plus $9/$29; EasyEdit from $19; EditsYard free. Search snippets also list Editly, Breeze, LEO, Orderly, Ordit, Vista, Storeloop, Editify and OrderFlex — [search results incl. EOE](https://apps.shopify.com/big-order-editing), [Order Editing Plus](https://apps.shopify.com/order-editing-plus), [EasyEdit](https://apps.shopify.com/easyedit-order-editing)
- Newest entrant: "Resell ‑ OrderEditing & Upsell" launched 14 Oct 2026 with 0 reviews; Free / $9 / $29 / $49 — [App Store](https://apps.shopify.com/orderediting-post-purchase)
- Founder view of demand: OrderEditing.com's founder (Hamish McKay) says "around 20% of our support tickets were customers wanting to make changes to their orders" — [Kustomer interview](https://www.kustomer.com/resources/blog/cxsummit-hamish/). A search snippet quoted "No, we're bootstrapped" from a 2024 Shopify interview. The linked page is the Cleverific profile, so the quote may refer to Cleverific, not OrderEditing.com (not verified) — [Shopify Partners blog](https://www.shopify.com/partners/blog/cleverific). A podcast claim of "building a $20 million business" is ambiguous (ARR, revenue or valuation) and unverified — [Shopifreaks](https://www.shopifreaks.com/hamish-mckay-order-editing-app/)
- Platform risk: no evidence found of native customer self-serve order editing. Shopify customer accounts list viewing orders, self-serve returns and reordering, not editing — [Shopify Help](https://help.shopify.com/manual/customers/customer-accounts). AfterShip (a vendor) says only merchants can edit unfulfilled orders natively — [AfterShip blog](https://www.aftership.com/blog/shopify-order-editing). Cleverific's founders publicly worry each year that "Shopify releases something that makes my business obsolete" — [Shopify Partners blog](https://www.shopify.com/partners/blog/cleverific)
- Technical note: thank-you/order-status UI extensions "can't change orders directly"; changing the order needs other APIs (backend Order Editing API) — [shopify.dev](https://shopify.dev/docs/apps/build/checkout/thank-you-order-status)

**B. Post-purchase survey / attribution ("how did you hear about us")**
- Fairing: 3,569 stores, +1.0% QoQ, **+45.9% YoY**; 196 reviews, 5.0 — [StoreLeads](https://storeleads.app/reports/shopify/app/fairing). Pricing: free to 200 orders; $49 (201–500), $99 (501–1k), $149 (1,001–5k); launched 7 May 2018 — [App Store](https://apps.shopify.com/fairing)
- KNO Post Purchase Surveys: 3,147 stores, +0.9% QoQ, +10.9% YoY; 118 reviews, 4.9 — [StoreLeads](https://storeleads.app/reports/shopify/app/knocommerce). Pricing $19 / $119 / $299; Built for Shopify; launched 19 Oct 2020 — [App Store](https://apps.shopify.com/knocommerce)
- Zigpoll: 4,571 stores, +0.9% QoQ, **+81.1% YoY**; 606 reviews, 5.0 — [StoreLeads](https://storeleads.app/reports/shopify/app/zigpoll). Pricing: Free (50 responses), $39 (200), $129 (600), $399 (unlimited); launched 23 Apr 2019 — [App Store](https://apps.shopify.com/zigpoll)
- Low-end entrants: EXT Thank You Page & Surveys from $2.99/mo; OrderSurvey (first vs repeat targeting) — [EXT](https://apps.shopify.com/thank-you-page-extendons), [OrderSurvey](https://apps.shopify.com/ordersurvey)
- Build barrier is low: Shopify's own tutorial walks through building a post-checkout survey on the thank-you and order-status targets — [shopify.dev tutorial](https://shopify.dev/docs/apps/build/checkout/thank-you-order-status/add-survey)

**C. Thank-you / order-status page only app (surveys, reorder, tracking, upsell)**
- Demand shock: Shopify removed script tags from the Order status page and set **26 Aug 2026** as the deadline for non-Plus stores (Plus passed on 28 Aug 2025). After that, Additional Scripts stop working. New script tags are blocked from 1 Oct 2026, and per one source script tags stop on all storefronts on 1 Mar 2027 — [shopify.dev](https://shopify.dev/docs/apps/build/online-store/script-tag-deprecation/order-status), [Awin help](https://help.awin.com/advertisers/docs/en/shopifys-checkout-extensibility), [Shopify Community thread](https://community.shopify.com/t/thank-you-page-upsell-or-widget-gone-after-august-26-what-changed-and-the-10-minute-fix/672564)
- Existing apps are mostly cheap: Encore Thank You Page Upsell (NPS + reorder list, free to 80 orders, Starter $12/mo); OneBlocks; MerchTools Thank You Toolkit; Afterglow — [Encore](https://apps.shopify.com/encore-ai), [OneBlocks](https://apps.shopify.com/oneblocks), [MerchTools](https://apps.shopify.com/thankyou-toolkit), [Afterglow](https://apps.shopify.com/afterglow)
- A community.shopify.com builder post describes a post-purchase plus thank-you app separating "accepted", "declined" and "never saw page (wallet)" states — [Shopify Community](https://community.shopify.com/t/new-app-upsell-on-the-same-order-after-payment-in-the-plus-checkout-and-on-the-thank-you-page-past-august-26-feedback-welcome/668293)

**D. Subscription-store upsells**
- Constraint: Shopify won't let a post-purchase upsell add a subscription to an order that already contains one. Apps work around it on the provider side. Aftersell's "Subscription Upgrades" edit the existing subscription in Recharge/Skio/Loop/Stay AI and add a placeholder line — [Aftersell docs](https://aftersell.mintlify.app/aftersell/subscription-upgrades)
- Incumbent coverage: Zipify OneClickUpsell supports Recharge, Seal, Appstle, Loop, Skio and Stay AI — [Zipify](https://zipify.com/subscription-api-post-purchase-upsells/). UpsellPlus claims nearly all subscription apps — [UpsellPlus](https://upsellplus.com/blog-post/upsell-to-subscriptions-in-your-checkout). Skio has native Smart Upsell — [Skio](https://skio.com/blog/smart-upsells-subscription-aov-lift)
- Recharge ships its own **Post-Purchase Upsell Swap**. Only one app can occupy the post-purchase page, and Recharge checkout upsells need Plus on its Pro plan — [Recharge support](https://support.getrecharge.com/hc/en-us/articles/39903104742679-Getting-started-with-Post-Purchase-Upsell-Swap)
- Aftersell: 13,492 stores, −0.1% QoQ, +29.1% YoY, 1,139 reviews — [StoreLeads](https://storeleads.app/reports/shopify/app/aftersell)

**E. Rebuy-alternative for Plus brands ($300–1,000/mo)**
- Rebuy Personalization Engine: 14,489 stores detected, −0.5% QoQ, +9.8% YoY, 854 reviews. StoreLeads says it "was removed from the Shopify App Store on 2026-11-23" — [StoreLeads](https://storeleads.app/reports/shopify/app/rebuy)
- The App Store listing now reads "This app is not currently available on the Shopify App Store" — [App Store](https://apps.shopify.com/rebuy). A third-party comparison says it has been absent since mid-October 2026, and existing installs keep working — [hackceleration](https://hackceleration.com/labs/switch/rebuy). The two removal dates conflict, and no source gives a cause.
- Shopify lists possible unpublish reasons (security, non-compliance, policy, unmaintained APIs, developer choice). An unpublish blocks new installs — [Shopify Partners blog](https://www.shopify.com/ca/partners/blog/ensuring-trust-and-quality-in-the-shopify-app-store)

**F. Cart drawer / free-shipping bar**
- UpCart: 14,927 stores, −0.7% QoQ, **−23.3% YoY**, 961 reviews — [StoreLeads](https://storeleads.app/reports/shopify/app/upcart-cart-builder)

**G. B2B / wholesale upsells**
- PortalSphere (B2B portal with "personalized offers & cross-sells built just for B2B") starts at $199/mo. CloudCommerce bundles B2B upsells. Most B2B quick-order apps cost $0–39/mo and have few reviews — [PortalSphere](https://apps.shopify.com/portalsphere), [CloudCommerce](https://apps.shopify.com/cloudcommerce-b2b), [B2B Wholesale Hub](https://apps.shopify.com/supple-wholesale)

**H. Upsell analytics / incrementality auditing**
- No dedicated cross-app upsell incrementality tool was found. Existing incrementality tools (Polar, TrueROAS, Lebesgue) target ad and email channels — [Polar](https://www.polaranalytics.com/post/shopify-incrementality-testing-ecommerce-guide), [TrueROAS](https://www.trueroas.com/learn/testing-incrementality-without-a-data-team), [Lebesgue](https://lebesgue.io/growth/the-shopify-owners-how-to-guide-to-incrementality)

### Inferences
- **Scoring** (1–5 each, higher is better for the founder; platform risk 5 = low risk). These are estimates from the evidence above, not data.

| Option | Demand/growth | Competition (5=open) | ARPU | Platform risk | Build effort (5=easy) | Distribution | **Total /30** |
|---|---|---|---|---|---|---|---|
| A. Self-serve order editing + edit-window upsell (UK/EU-first) | 5 (+97.7% YoY leader) | 3 | 5 ($99+ list) | 3 | 2 (edit API, fulfilment/3PL timing, payments diff) | 4 (support-ticket ROI story; helpdesk/3PL partners) | **22** |
| B. Post-purchase survey/attribution | 4 (+46%/+81% YoY) | 2 (3 strong leaders + cheap tail) | 4 ($39–149 typical) | 4 | 5 (Shopify tutorial exists) | 3 (agency/analytics integrations) | **22** |
| C. Thank-you/order-status page suite (survey + reorder + upsell + tracking) | 3 (forced migration Aug 2026, now past peak) | 3 | 2 ($3–20) | 5 (no post-purchase API) | 4 | 3 | **20** |
| E. Rebuy-alternative for Plus | 3 (14.5k orphaned listing installs) | 2 (Aftersell, Zipify, UpCart etc. already pitch to them) | 5 | 3 | 1 (personalisation engine, cart, checkout) | 2 (enterprise sales; long cycles) | **16** |
| H. Upsell incrementality/audit tool | 2 (unproven) | 5 | 3 | 4 | 3 | 2 | **19** |
| D. Subscription-store upsells | 3 | 2 (Aftersell, Zipify, Recharge native) | 3 | 2 (Recharge competes; one post-purchase slot) | 2 | 3 (subscription-app partner directories) | **15** |
| Agency/done-for-you setup + app | 2 (no data found) | 4 | 4 (service fees) | 4 | 4 | 3 | **21 (low confidence)** |
| Vertical/UK-EU upsell variant | 2 (no data found) | 3 | 2 | 3 | 4 | 3 | **17 (low confidence)** |
| G. B2B upsells (Plus B2B) | 2 | 4 | 4 | 3 | 2 | 1 | **16** |
| F. Cart drawer / FS bar | 1 (UpCart −23% YoY) | 1 | 2 | 4 | 3 | 2 | **13** |

- **Arithmetic (estimate):** at ~$99 effective ARPU, order editing beats the base case's $4.3k MRR with about 45 paying merchants. At $49 (a likely price for a challenger) it needs about 90. The base needs 196 at $22. Surveys at an effective ~$60 need about 72.
- **Recommended top 3:**
  1. **Order editing with built-in upsell, UK/EU-first.** Highest ARPU, fastest-growing leader, and directly reuses post-purchase, order-data and billing skills. The UK leader proves a UK solo-to-small team can win here. Risks: OrderEditing.com is BFS with 354 reviews, and many $8–49 entrants are already arriving (Oct 2026). Differentiate on EU/UK specifics (VAT-correct edits, address validation for Royal Mail/EU carriers, multi-currency refunds) or a cheaper mid-tier ($39–69) between the cheap tail and $99.
  2. **Post-purchase survey/attribution**, possibly as the *wedge* feature of option C. Fastest to build and ARPU of $39–149. Fairing and Zigpoll are growing 46–81% YoY, so the category is expanding, not saturated. The weakness is that leaders are entrenched with 5.0 ratings, so a newcomer needs an angle such as UK/EU GDPR-first, attribution reconciled against Shopify order data, or bundling with reorder and tracking blocks.
  3. **Agency/done-for-you service plus a thank-you page app** as a cash-flow bridge. This has the lowest confidence because no market data was gathered. Service revenue could cover salary while app installs compound.
- The Rebuy delisting is a real but short window. A solo founder is better served by targeting migration content ("Rebuy alternative") for one feature (post-purchase or order editing) than by rebuilding Rebuy.
- Building post-purchase upsell into order editing keeps the original idea's work as a feature while selling at order-editing prices. It may be the best "pivot that keeps the code".

### Gaps
- StoreLeads app pages give detected stores only, not paying merchants or revenue. No MRR is verified for any competitor.
- Cleverific's 211 detected installs may be a slug or detection mismatch (the listing slug `edit-order` was used). Not verified.
- Thank-you page app install counts: the StoreLeads `encore-ai` page resolved to "OneFoundry: Thank You Upsell" with no numbers. Category-level counts were not found.
- No data was found for agency/done-for-you demand, vertical-specific upsell apps, UK/EU-specific upsell apps, or AfterSell's order-editing add-on pricing.
- Rebuy's removal cause and date (mid-Oct vs 23 Nov 2026) are unconfirmed.
- No Shopify roadmap source confirms or rules out native customer order editing. This is the key platform risk for option A.
- B2B: there is no install data for B2B upsell apps, and the number of Plus B2B stores was not established.
