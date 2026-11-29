# Open questions and native threats: Shopify post-purchase / thank-you-page upsell app (as of Nov 2026)

Research date: 2026-11-24. Items are current unless labelled with an older date. About 20 searches and fetches. Several sources are vendor docs or competitor blogs, and each is labelled.

## 1. Post-purchase page eligibility: Shop Pay, PayPal Express/Wallet, and the share of orders that can see it

### Takeaway
Shopify's own docs say the post-purchase page is not shown for wallet checkouts (Apple Pay, Google Pay, Amazon Pay), BNPL or installments (Klarna, Affirm, Afterpay), gift cards, or "any payment method other than a credit card". The Shopify page I read does not exclude regular Shop Pay. Vendor docs say regular (vaulted-card) Shop Pay works, Shop Pay Installments does not, PayPal Express works only with Reference Transactions ("Automatic Payments") and only for the first offer, and PayPal Wallet does not work. Vendors disagree on whether the accelerated "Buy with Shop Pay" button qualifies. I found no reported figure for the eligible share of orders. My rough estimate is that 40-65% of Online Store orders are eligible, depending on the store's payment mix (see Inferences).

### Cited Findings
- Shopify docs say the page is not shown when "the customer chooses to check out with an installment service or a wallet service" (Klarna, Affirm, AfterPay, Apple Pay, Amazon Pay, Google Pay), or when "the initial purchase was made with a gift card or any payment method other than a credit card." — [shopify.dev Product offers / post-purchase](https://shopify.dev/docs/apps/build/checkout/product-offers/post-purchase)
- The same page lists more blockers:
  - Gateways that keep the CVV are not supported: Braintree, Payflow Pro, PayPal Payments Pro, Eway.
  - The card must be vaulted before the offer shows.
  - Orders must come through the Online Store channel.
  - Orders must be at least $0.50.
  - Orders with duties and multiple currencies are excluded, and so are local-delivery orders.
  - The page can be skipped under extreme load.
  - Only one post-purchase app can be active per store.
  - A customer can accept at most 3 offers per checkout.
  - Post-purchase is still a beta that needs an access request for live stores.
  - Source: [shopify.dev](https://shopify.dev/docs/apps/build/checkout/product-offers/post-purchase)
- Shop Pay is mentioned there only as a technical caveat: with Shop Pay, the Render target cannot read Storage API data written during ShouldRender. The page does not say Shop Pay orders are excluded. — [shopify.dev](https://shopify.dev/docs/apps/build/checkout/product-offers/post-purchase)
- AfterSell (vendor) lists the following:
  - Supported: Shop Pay, with no regular/express distinction.
  - Supported with a catch: "PayPal Express (with Automatic Payments enabled, PayPal knows them as Reference Transactions)". Only the first upsell or downsell shows.
  - Not supported: "Orders paid via PayPal Billing Agreement"; PayPal Wallet, Apple Pay, Google Pay and Amazon Pay; Shop Pay Installments, Affirm, Afterpay, Klarna and Sezzle.
  - AfterSell recommends thank-you-page offers for orders paid with unsupported methods.
  - Source: [AfterSell payment methods](https://aftersell.mintlify.app/aftersell/payment_methods)
- Vendor docs conflict on the accelerated "Buy with Shop Pay" button. Some say it skips the standard flow and is not supported. Others list Shop Pay as fully supported. — [Avada limitations](https://docs.avada.io/aov-post-purchase-upsell/reference/shopify-limitations-and-considerations-for-post-purchase-checkout-extensions), [Nosto known limitations](https://docs.nosto.com/shopify/post-purchase-upsell-extension/known-shopify-limitations), [Rebuy considerations](https://help.rebuyengine.com/en/articles/6706477-post-purchase-offer-considerations)
- Payments context for Q3 2026:
  - GMV was about $119B, up about 29.5% year on year.
  - Shopify Payments penetration was above 68%.
  - Shop Pay GMV grew about 50% year on year. Shopify did not report Shop Pay's share of GMV.
  - Sources: [fourweekmba summary of filing](https://fourweekmba.com/ai-shopify-filing-shopify-payments-carried-68-of-119b-in-gmv/), [ppc.land Q3 2026](https://ppc.land/shopify-revenue-gains-32-to-3-7bn-as-ai-referred-orders-rise-3-3x/), [stellagent Q3 2026](https://stellagent.ai/insights/shopify-q3-2026-ai-orders-agentic-commerce)
- The Q3 2025 Shop Pay GMV base was reported as about $29B. If 50% growth is applied, Shop Pay would be roughly $43B, or about 36% of Q3 2026 GMV. That figure is my search tool's arithmetic, not a reported number. — [aggregated from ppc.land / fool.com Q3 2025 transcript](https://fool.com/earnings/call-transcripts/2025/11/27/shopify-shop-q3-2025-earnings-call-transcript)

### Inferences
- If Shop Pay is about 35% of GMV and regular Shop Pay is eligible, Shop Pay is the largest eligible bucket, along with direct card payments. The excluded buckets are Apple Pay, Google Pay, PayPal Wallet, BNPL, Shop Pay Installments, non-Online-Store channels, and multi-currency orders with duties. Together they probably make up 35-60% of orders for a typical DTC store, with mobile-heavy stores at the high end. So a reasonable planning range is that 40-65% of Online Store orders see the post-purchase page.
- That range is an estimate. It needs real data, for example AfterSell or Zipify "offers shown / orders" ratios.
- Because the gap is so large, every serious competitor pairs the post-purchase page with thank-you/order-status page offers, which work for every payment method. A new app should do the same.

### Gaps
- I did not find an authoritative Shopify statement on whether accelerated "Buy with Shop Pay" orders show the page. It needs testing on a dev store.
- I did not find a published industry split of Shopify orders by payment method (wallets, BNPL, PayPal).
- I did not find Shop Pay's GMV share in the Q3 2026 10-Q.

## 2. How the main competitors handle the Aug 2026 thank-you/order-status migration, and what they offer there now

### Takeaway
Order-status script tags stopped running on non-Plus stores on August 26, 2026. Incumbents had already moved to checkout UI extension app blocks on the Thank you and Order status pages, and these work on all Shopify plans. They now offer product upsells plus a third-party ad network (AfterSell with Rokt Thanks, Zipify OCU with PostProfit, Rebuy with Monetize).

### Cited Findings
- Order-status script tag timeline:

  | Date | What happened |
  | --- | --- |
  | Feb 1, 2025 | Apps could no longer create order-status script tags |
  | Aug 28, 2025 | Script tags stopped running on Plus stores |
  | **Aug 26, 2026** | Script tags stopped running on non-Plus stores; Shopify now ignores them |

  Storefront script tags with scope `all` run until Mar 1, 2027. — [shopify.dev order status script tags](https://shopify.dev/docs/apps/build/online-store/script-tag-deprecation/order-status)
- Apps that customize the Thank you and Order status pages work on Basic and higher plans. Information, shipping and payment page extensions are Plus-only. — [help.shopify.com checkout upgrade guide](https://help.shopify.com/en/manual/checkout-settings/customize-checkout-configurations/checkout-upgrade-guide)
- **Zipify OCU:**
  - Its TY/OS offer runs on the Checkout Extensibility Thank you and Order status pages through a "TY/OS Upsells and PostProfit" app block. This replaced the deprecated Script Tag method.
  - An offer can hold up to 8 products, including AI-recommended ones, and works with multi-currency checkouts.
  - Sources: [Zipify migration article](https://help.zipify.com/en/articles/9392387-migrating-to-enhanced-thank-you-page-offers-embracing-shopify-s-checkout-extensibility-ocu), [Zipify TY offers](https://help.zipify.com/en/articles/6974285-general-information-about-ty-page-offers-ocu)
  - Zipify says in-checkout upsells need Plus, while TY offers and PostProfit come with every plan. — [Zipify blog, July 2026](https://zipify.com/blog-thank-you-page-upsells-shopify-2026/)
- **ReConvert** has rebranded as "Upsell.com (ex ReConvert)". Its help center has an "Action required" flow that tells merchants to activate the upgraded TY/OS pages and app blocks. — [ReConvert help](https://help.reconvert.io/en/article/how-to-resolve-the-action-required-for-reconvert-warning-message-1rmdpr8), [App Store listing](https://apps.shopify.com/reconvert-upsell-cross-sell?locale=de)
- **AfterSell:**
  - It runs post-purchase 1-click offers plus thank-you-page offers, and recommends the thank-you page as the fallback for unsupported payment methods. — [AfterSell payment methods](https://aftersell.mintlify.app/aftersell/payment_methods)
  - It integrates Rokt Thanks (see section 4). — [AfterSell: What is Rokt Thanks](https://aftersell.mintlify.app/aftersell/what_is_rokt_thanks)
- **Kaching Post Purchase Upsell** offers one-click offers on both the post-purchase page and the thank-you page, plus a checkout placement for Plus stores. It has a free plan, reportedly starts at $4.99, and has about 61 reviews at 4.9. — [App Store listing](https://apps.shopify.com/kaching-post-purchase-upsell), [Digismoothie listing](https://www.digismoothie.com/app/kaching-post-purchase-upsell)
- **The low end of the thank-you-page category is crowded:**
  - Prices: CleanUpsell $12/mo, Grovia $9.99/mo; Encore and others have free tiers.
  - Some apps (CleanUpsell, Upright) advertise "no third-party ads" as a selling point.
  - Sources: [CleanUpsell](https://apps.shopify.com/cleanupsell?src=site), [Grovia](https://apps.shopify.com/grovia), [Upright](https://apps.shopify.com/upright-upsell), [Encore](https://apps.shopify.com/encore-ai)

### Inferences
- The migration is finished, so it no longer opens a gap for newcomers. Incumbents completed it in 2024-25, and the Aug 2026 deadline only removed laggards that were still on script tags.
- The market has split two ways:
  - Feature-rich incumbents that bundle ad-network revenue to offset their subscription fee.
  - Cheap "clean, no ads" apps.

### Gaps
- I did not find a ReConvert/Upsell.com changelog entry tied specifically to August 2026.
- I did not find current AfterSell pricing tiers.

## 3. Native Shopify features in 2025-2026 Editions, and how much they threaten an upsell app

### Takeaway
The most direct native threat is **Shopify Product Network**, launched in Winter '26 (Dec 10, 2025). It places other merchants' products on surfaces including **post-checkout pages** and pays the host merchant a commission. That makes it both a native cross-sell surface and a native "monetize your thank-you page" ad network. The Spring '26 Edition (June 17, 2026, previewed as "Summer '26") focused on AI and agentic commerce (Sidekick Pulse, AI sales associate, Shop Search, Catalog, UCP) and did not ship a native upsell or post-purchase builder. I found nothing on a Winter '27 Edition; one was likely not yet released as of Nov 24, 2026.

### Cited Findings
- **Product Network (Winter '26):**
  - Announced Dec 10, 2025.
  - Merchants choose placements across "five key surfaces like search, collections, and post-checkout pages" and can exclude competitors or categories. Commission comes as cash or Shopify ad credits.
  - Sources: [Shopify Winter '26 merchant news](https://www.shopify.com/news/winter-26-edition-merchant), [ppc.land](https://ppc.land/shopify-launches-cross-merchant-product-network-blurring-store-boundaries/), [Shopify blog](https://www.shopify.com/blog/shopify-product-network)
  - Eligibility: US or Canada; Shopify Payments in USD or CAD; Shop Pay turned on; at least 3 months on Shopify and 100+ orders; Shop rating above 4.0.
  - Advertisers set a maximum CAC.
  - No commission rate was disclosed.
  - Source: [ppc.land](https://ppc.land/shopify-launches-cross-merchant-product-network-blurring-store-boundaries/)
- **Spring '26 Edition (June 17, 2026):**
  - Shop Search (AI), Sign in with Shop, and Shop Pay for brands not on Shopify (250M+ shoppers).
  - Shop Campaigns extended to ChatGPT and Pinterest, paid per conversion.
  - Shopify Catalog and the Catalog API.
  - Sidekick Pulse, Sidekick App Extensions (Klaviyo, Loop, Smile and others), an AI sales associate in Shopify Inbox that suggests products, and Campaign Autopilot (early access).
  - UCP (Universal Commerce Protocol) and direct checkout in AI channels.
  - The release did not mention upsell, bundles, thank-you or post-purchase.
  - Source: [Shopify Spring '26 merchant news](https://www.shopify.com/news/spring-26-edition-merchant)
- Fudge notes that this release was previewed as "Summer '26" and shipped as "Spring '26". — [Fudge.ai](https://www.fudge.ai/blog/shopify-spring-2026-edition/)
- Shopify AI and merchandising coverage describes the move of "AI merchandising into the core". This is a third-party source. — [Shopappy](https://shopappy.com/platforms/shopify/shopify-summer-26-editions-ai-merchandising)
- Winter '26 checkout changes centred on market-specific checkout and customer-account customization and Checkout Blocks, not native upsell. — [Shopify Community Winter '26 highlights](https://community.shopify.com/t/winter-editions-2026-is-now-out-highlights-for-merchants/579120), [Shopify Winter '26 editions page](https://www.shopify.com/pk/editions/winter2026)

### Inferences
- **Threat to own-catalog post-purchase upsell: low to medium.** Shopify has had native complementary-product recommendations (Search & Discovery) and Bundles for years. Earlier research labelled this from pre-2025 knowledge, and I did not re-verify it this session. Even so, Shopify still has no native one-click post-purchase upsell funnel and no thank-you-page offer builder as of Nov 2026.
- **Threat to the ad-network business model (Rokt/Fluent-style): medium to high in the US and Canada.** Product Network is first-party, sits on post-checkout surfaces, and pays merchants. Shopify can rank it higher and offer better data, Shop identity and payouts as ad credits.
- **Sidekick and the AI sales associate** may weaken "AI recommendations" as a selling point for third-party apps.

### Gaps
- I did not confirm whether Product Network's "post-checkout" placement is the Thank you page, the Order status page, or Shop app order tracking.
- I found no 2025-26 changes to Search & Discovery complementary products or Shopify Bundles in the sources I read.
- I found no Winter '27 Edition content. It is usually released in December.

## 4. Thank-you-page ad networks (Rokt Thanks, Rebuy Monetize, Zipify PostProfit, AfterOffers), and whether a new app can earn the same way

### Takeaway
Merchants are paid per engagement (per click or per acquisition, from the advertiser's payout), shared among the network, the app, and the merchant. Typical claims are $0.20-0.50 per transaction. A new app can only do this through an ad-network partnership (Rokt, Fluent, Falcon Labs or similar). The networks restrict geography to the US, Canada and UK and keep tight category rules, and Shopify's own Product Network now competes with them.

### Cited Findings
- **Rokt Ecommerce (free Shopify app):**
  - "Every time a customer opts in, you get paid." No fees to merchants. — [Rokt Shopify app](https://rokt.com/shopify-app/), [Rokt blog](https://www.rokt.com/blog/own-your-commerce-with-rokt-how-shopify-businesses-can-unlock-enterprise-level-revenue-streams)
  - Rokt claims merchants earn 20-40 cents per transaction. — [Rokt blog](https://www.rokt.com/blog/own-your-commerce-with-rokt-how-shopify-businesses-can-unlock-enterprise-level-revenue-streams)
  - Rokt's product page cites "up to $500K incremental profit per 1M transactions" (a best-case figure). — [Rokt Thanks](https://www.rokt.com/products/rokt-thanks)
- **AfterSell + Rokt Thanks:**
  - AfterSell quotes $0.20-0.30 per transaction, and elsewhere about $0.30-0.50.
  - It has an "offset plan" where Rokt revenue is paid out to the merchant and also credited against the AfterSell bill.
  - This shows app vendors take a cut or use the revenue to justify their price.
  - Sources: [AfterSell: What is Rokt Thanks](https://aftersell.mintlify.app/aftersell/what_is_rokt_thanks), [Rokt Thanks offset plan](https://aftersell.mintlify.app/aftersell/rokt-thanks-offset-plan-overview)
- **Rebuy Monetize:**
  - Free for merchants.
  - Rebuy claims $0.20-0.35+ per order.
  - Offers come from **Fluent** in the US and Canada and **Falcon Labs** in the UK. Only US, CA and UK shoppers are served.
  - Merchants "can't choose which offers appear".
  - Payouts arrive 45-60 days later.
  - Accounts are reviewed. Weapons are excluded, and adult/CBD stores are excluded or vetted (the docs contradict themselves).
  - Sources: [Rebuy Monetize FAQ](https://help.rebuyengine.com/en/articles/11204799-rebuy-monetize-overview-and-faqs-for-shopify-merchants), [Rebuy Monetize page](https://www.rebuyengine.com/request-a-demo/monetize), [ContentGrip on Fluent+Rebuy](https://www.contentgrip.com/fluent-rebuy-post-purchase-ads/)
- **Zipify PostProfit:**
  - Ads run on the TY and Order status pages.
  - Advertisers pay either per acquisition or per click. Funds are "distributed among the ad partner, Zipify, and the merchant", but the split is not disclosed.
  - Payouts go out via PayPal 60 days after month end.
  - Ads show only to US and Canada shoppers, and the restricted-category list includes alcohol, gambling, tobacco, CBD, adult and others.
  - Source: [Zipify PostProfit](https://help.zipify.com/en/articles/12706124-zipify-postprofit-ocu)
- Rokt describes its model as an outcome-based revenue share. — [Retail Insider, Feb 2026](https://retail-insider.com/articles/2026/02/rokt-pricing-transparency-how-the-outcome-based-revenue-model-delivers-measurable-roi/)
- Some app reviews complain about third-party ads on checkout and thank-you pages. — [ReConvert reviews](https://apps.shopify.com/reconvert-upsell-cross-sell/reviews?locale=sv)
- Some low-cost apps market "no third-party ads". — [CleanUpsell](https://apps.shopify.com/cleanupsell?src=site)

### Inferences
- **Viability for a new app:** it can work through a partner network. The economics: at about $0.25 per order to the merchant, and assuming the app keeps a share similar to what the merchant gets (unknown), the app earns cents per order. That only matters at scale, roughly millions of orders a month across installs.
- **Best use:** as a "free plan funded by ads" or a subscription offset, as AfterSell does, rather than as the main revenue source.
- **Risks:**
  - Network approval.
  - US/CA/UK-only reach.
  - Merchant brand-safety objections.
  - Competition from Shopify's first-party Product Network.

### Gaps
- No network publishes its revenue split between network, app and merchant.
- I found no public terms for how a new app partners with Rokt or Fluent (minimum volume, etc.).
- AfterOffers was not researched.

## 5. Post-purchase API access request: what Shopify checks, approval times, rejection reasons

### Takeaway
Live-store use of post-purchase extensions is still a beta that needs an access request. Development stores need no approval. The common failure point is App Review: reviewers can't see the post-purchase page because of platform limits such as international orders with duties, multiple currencies, or wallet payments, and they reject or suspend the app. Shopify staff advise writing very detailed reviewer instructions. I found no published approval time.

### Cited Findings
- Docs: "To use post-purchase extensions on a live store, you need to request access." Without it, the extension only works on dev stores. — [shopify.dev](https://shopify.dev/docs/apps/build/checkout/product-offers/post-purchase), [changelog: beta access](https://shopify.dev/changelog/post-purchase-checkout-extensions-beta-access.md)
- **June 16, 2026 thread:**
  - An app was rejected several times because "the upsell page didn't appear after checkout". The reviewer's order was international, and the developer points to the documented duties/multi-currency limits. The app ended up under a "temporary submission suspension".
  - Shopify staff (June 17, 2026) replied that App Review doesn't take part in the forums, that developers should give step-by-step review instructions including offer limitations, and that developers should contact Support. Staff added there is "no guarantee the review can be expedited or overridden."
  - Source: [community.shopify.dev thread 35217](https://community.shopify.dev/t/post-purchase-extension-review/35217)
- **Jan 2026 thread:** an app was approved but had no post-purchase approval. Shopify's instructions are to create a separate "[staging]" app and request approval on the main app. The thread ended with a support ticket and no public resolution. — [community.shopify.dev 28498](https://community.shopify.dev/t/post-purchase-app-approval/28498)
- Organizations created only in the new Dev Dashboard (dev.shopify.com) reported that the legacy "Access post-purchase extensions" card is missing, so it is unclear where to request access. — [community.shopify.dev 35924](https://community.shopify.dev/t/how-to-request-post-purchase-extensions-access-from-the-new-dev-dashboard-no-legacy-partner-dashboard/35924)
- Other reports:
  - An extension worked on a dev store but did not render on a live Plus store even with access shown as enabled.
  - Gateways, cart totals and multi-currency all block rendering.
  - Sources: [community.shopify.com 576487](https://community.shopify.com/t/post-purchase-checkout-extension-works-on-dev-store-but-not-rendering-on-live-plus-store/576487), [dev forum 22091](https://community.shopify.dev/t/post-purchase-extension-dont-work-in-production-only/22091), [dev forum 19204](https://community.shopify.dev/t/error-while-reviewing-the-app-with-post-purchase/19204)

### Inferences
- Plan for weeks to months of delay. Before submitting:
  - Ship the thank-you-page extension first, since it needs no special access, so the app has value before post-purchase approval.
  - Write reviewer instructions that name a domestic order paid by card in a single currency.
  - Settle the Dev Dashboard access path with Partner Support early.

### Gaps
- Shopify publishes no official criteria, service levels, or approval-time data for post-purchase access.
- I found no developer reports with specific approval durations.

## 6. Apps delisted or harmed by Shopify policy or platform changes in this category (2024-2026)

### Takeaway
The confirmed platform-level harm is the script-tag sunset: Plus stores in Aug 2025, non-Plus in Aug 2026, and storefront tags in Mar 2027. It removed every TY/OS upsell that relied on scripts. Shopify also enforces strictly against checkout bypass and COD-form flows. An Oct 2026 "fake checkout" incident reportedly led to mass delistings, possibly including ReConvert/Upsell.com, but that comes from a single competitor blog and is **unverified**.

### Cited Findings
- **Script-tag sunset dates:** order-status script tags stopped Aug 28, 2025 (Plus) and Aug 26, 2026 (non-Plus). Storefront: no new or updated tags from Oct 1, 2026, and injection stops Mar 1, 2027. — [shopify.dev order status](https://shopify.dev/docs/apps/build/online-store/script-tag-deprecation/order-status), [shopify.dev storefront](https://shopify.dev/docs/apps/build/online-store/script-tag-deprecation/storefront)
- **Candy Rack blog (Digismoothie), a competitor:**
  - It describes a fake-checkout attack that redirected some visitors to a fake checkout and then on to the real one. It says a malicious script was injected via the **Selleasy** app, which was delisted.
  - It claims "over 400 apps" were delisted in a week. Its table lists "ReConvert (Upsell.com)" with a delisting date of **Oct 22, 2026**, while noting that not every delisted app caused the problem.
  - Status: **unverified**. It is a single competitor source, and I found no Shopify or Upsell.com statement.
  - Source: [Digismoothie blog](https://www.digismoothie.com/blog/shopify-checkout-hack)
  - App Store snapshots I saw still showed the "Upsell.com (ex ReConvert)" listing, but their review dates only ran to early 2026, so they don't settle its current status. — [App Store](https://apps.shopify.com/reconvert-upsell-cross-sell?locale=ja)
- **COD-form apps:**
  - One was rejected under requirement 1.1.2 (Use Shopify Checkout).
  - Another was flagged and delisted as a "checkout bypass" (2025-26).
  - Sources: [community.shopify.com](https://community.shopify.com/t/shopify-app-review-issue-cod-flow-marked-as-checkout-bypass/562910), [community.shopify.dev 35828](https://community.shopify.dev/t/cod-form-on-product-page-flagged-as-checkout-bypass-but-similar-apps-are-still-live-where-is-the-line/35828)
- **Older precedent:** Upside apps were removed after a partnership termination for violating the Partner Program Agreement and Acceptable Use Policy. — [community.shopify.com](https://community.shopify.com/t/upside-apps-no-longer-available-on-shopify-details-and-alternative-apps/31873), [Shopify partner enforcement policy](https://help.shopify.com/en/partners/faq/removal)

### Inferences
- **Build only on supported surfaces:** post-purchase extension, checkout UI extensions for TY/OS, and theme app extensions. Inject no scripts anywhere near checkout, and keep third-party script dependencies to a minimum.
- **Security is part of the product:** if the Oct 2026 incident is real, Shopify is willing to delist large numbers of apps at once after a supply-chain incident.
- **Possible opening:** if ReConvert/Upsell.com really was delisted, its roughly 5k-review install base would be up for grabs. This needs verification first.

### Gaps
- I found no official Shopify communication on the Oct 2026 fake-checkout incident or the scale of the delistings. Check the Shopify Partner blog, changelog, and the live App Store listing for Upsell.com.
- I did not verify whether AfterSell, Zipify, or Rebuy were affected.
