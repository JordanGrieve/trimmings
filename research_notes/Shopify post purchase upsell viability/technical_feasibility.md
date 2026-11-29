# Technical Feasibility: Building a Shopify Post-Purchase / Checkout Upsell App (as of November 2026)

Research date: 2026-11-24. Primary sources are shopify.dev, help.shopify.com and community.shopify.dev. Third-party blogs are flagged as such. Dates are given for anything that is not current documentation.

## 1. Post-purchase checkout extensions (Checkout::PostPurchase::ShouldRender / Render): status, access, payment limits, changesets, plans

### Takeaway
As of November 2026, post-purchase extensions are still officially in **beta**. They work, Shopify staff say they are keeping them stable, and I found no deprecation notice or sunset date. Live stores need a manual access request, with review taking up to 7 days. The page is skipped for many payment methods (wallets, BNPL, gift cards, vaulting-incompatible gateways), so it only reaches part of a store's orders. Signed JWT changesets are the core of the build.

### Cited Findings
- The current docs label post-purchase checkout extensions **beta**. They work without restriction on development stores, but "to use them on a live store, you must request access." The docs mention no deprecation or sunset date. — [shopify.dev: Post-purchase product offers](https://shopify.dev/docs/apps/build/checkout/product-offers/post-purchase)
- The post-purchase APIs "aren't versioned and don't follow Shopify's quarterly API versioning schedule." Shopify says the post-purchase page "shouldn't be used as a replacement for the Order status page." — [shopify.dev: Post-purchase product offers](https://shopify.dev/docs/apps/build/checkout/product-offers/post-purchase)
- Payment limitations from the official docs:
  - Third-party gateways that must retain the CVN/CVV are not supported, including **Braintree, Payflow Pro, PayPal Payments Pro and Eway**.
  - The page **does not appear** for installment or wallet payments: **Klarna, Affirm, AfterPay, Apple Pay, Amazon Pay, Google Pay**.
  - It also doesn't appear when the initial purchase used a **gift card or a non-credit-card method**.
  - [shopify.dev: Post-purchase product offers](https://shopify.dev/docs/apps/build/checkout/product-offers/post-purchase)
- Access process:
  - Live-store access is requested in the Dev Dashboard, which shows "Requested" while under review. "The review process can take up to seven days."
  - "All merchants can install apps from the Shopify App Store that use post-purchase checkout extensions," but "Only Plus merchants can install custom apps which use post-purchase checkout extensions."
  - [shopify.dev: Build a post-purchase offer](https://shopify.dev/docs/apps/build/checkout/product-offers/build-a-post-purchase-offer)
- Shopify staff statements in a community thread (Dec 23, 2025 – Jan 6, 2026):
  - Jan 4, 2026: "Post-purchase extensions are currently in beta, and we do not have any further details to share at this time."
  - Jan 6, 2026: "we're continuing to keep this API stable."
  - Staff also said there is no clean alternative, because the API sits between checkout and the thank-you page. A developer in the thread called it a "permanent beta with a manual review gate."
  - [community.shopify.dev: Post Purchase Extensions Still in Beta?](https://community.shopify.dev/t/post-purchase-extensions-still-in-beta/27721)
- Extension points and runtime:
  - The two extension points are `Checkout::PostPurchase::ShouldRender` (decides whether to show the page and can preload the offer) and `Checkout::PostPurchase::Render`. Both are registered with `shopify.extend()`.
  - Extensions run in a web worker. Code must compile to ES5, and async/await relies on the provided regenerator runtime.
  - Local development passes the config as a `config` query parameter on the checkout URL. The browser extension can take up to 60 seconds to pick up changes.
  - [shopify.dev: Post-purchase API reference](https://shopify.dev/docs/api/checkout-extensions/post-purchase)
- Development without the Chrome extension: Shopify's changelog has an entry titled "Post-purchase extension development without Chrome extension." I saw the title in search results but did not read the entry. — [shopify.dev changelog](https://shopify.dev/changelog/post-purchase-extension-development-without-chrome-extension)
- How changesets and signing work, from the official tutorial:
  1. The extension calls the app backend at `POST /api/offer` during ShouldRender to preload offer data.
  2. On accept, it calls `POST /api/sign-changeset`. The server builds a JWT signed with `SHOPIFY_API_SECRET`. Claims are `iss` (API key), `jti` (uuid), `iat`, `sub` (the initial purchase `referenceId`), and `changes` (the offer's changes, looked up **server-side** so they can't be tampered with).
  3. Both routes verify the request with `authenticate.public.checkout(request)` and need CORS preflight handling.
  4. `calculateChangeset({changes})` returns `addedShippingLines`, `addedTaxLines`, `totalOutstandingSet` and `updatedLineItems` for display. Shipping and tax are calculated from the shipping address.
  5. `applyChangeset(token)` charges the buyer and edits the order. `done()` then moves the buyer to the thank-you page.
  - [shopify.dev: Build a post-purchase offer](https://shopify.dev/docs/apps/build/checkout/product-offers/build-a-post-purchase-offer)

### Inferences
- The surface still exists and is still the only true "one-click, no re-entry of payment" upsell between payment and the thank-you page on Shopify. Building a business on it means accepting:
  - permanent beta status;
  - a manual access gate, per app, that needs approval before the App Store listing can work on live stores;
  - a structurally limited reach, because a meaningful share of orders on a typical store use Apple Pay, Google Pay, PayPal or BNPL and won't see the page. That share is an estimate. I found no Shopify statistic on it.
- Because the API is unversioned and in beta, Shopify could change or retire it with less notice than versioned APIs get. That is a platform risk worth flagging, though nothing currently signals retirement.
- Pricing (including discounts) must be computed on the server, and the JWT secret must never reach the client. This is a modest but security-critical backend component.

### Gaps
- I could not confirm from official docs whether **Shop Pay** and **PayPal Express** orders show the post-purchase page in 2026. The docs list only exclusions, and neither name appears on the exclusion list. Third-party upsell apps' help centers would be the next place to check.
- The docs didn't give a plan restriction for App Store apps. They say "All merchants" can install them, which I read as all paid plans, but I found no plan matrix.
- I found no data on what share of orders typically reach the post-purchase page.
- The docs don't say how inventory is checked or reserved during `applyChangeset`.
- I found no statement on subscription (selling-plan) products in post-purchase offers, or on whether multiple chained offers are allowed.

## 2. Checkout UI extensions (purchase.checkout.*, purchase.thank-you.*, customer-account.order-status.*): plan availability, the thank-you/order-status upgrade, and the effect on apps like ReConvert

### Takeaway
UI extensions on the information, shipping and payment steps are **Plus-only**. Apps on the **Thank you and Order status pages** are available on **Basic plan and higher**, so this is the mass-market upsell surface for non-Plus stores. Script tags and Additional Scripts on the Order status page stopped running on **Aug 28, 2025 for Plus** and **Aug 26, 2026 for all other plans**. That forced every thank-you-page upsell app onto UI extensions (visual) and web pixels (tracking).

### Cited Findings
- Checkout UI extensions for the information, shipping and payment steps are "available only to stores on a Shopify Plus plan."
  - Current API version in the docs: **2026-10**. Stable versions are supported for at least 12 months, and the CLI blocks deploys that target older versions.
  - The UI uses **Preact** (`@shopify/ui-extensions/preact`) and **Polaris web components**, built on remote-dom.
  - Compiled bundles are capped at **64 KB** (128 KB for full-page customer account extensions).
  - External calls need the `network_access` capability.
  - Access to protected customer data requires an application and review.
  - [shopify.dev: Checkout UI extensions API](https://shopify.dev/docs/api/checkout-ui-extensions)
- Apps that customize the Thank you and Order status pages are available on **Basic plan or higher**, including Plus. — [Shopify Help Center: Checkout upgrade guide](https://help.shopify.com/en/manual/checkout-settings/customize-checkout-configurations/checkout-upgrade-guide)
- Script-tag deprecation on the Order status page:
  - Script tags stopped running on **Aug 28, 2025 (Shopify Plus)** and **Aug 26, 2026 (all other plans)**.
  - Apps have been unable to create new script tags with `display_scope` `order_status` or `all` since **Feb 1, 2025**.
  - Script tags with `display_scope: all` keep running on the **storefront** until **March 1, 2027**, under a separate storefront deprecation.
  - [shopify.dev: Order status script tags](https://shopify.dev/docs/apps/build/online-store/script-tag-deprecation/order-status)
- Shopify's replacement paths:
  - Visual content on Order status: **Customer account UI extensions**. These work only on stores that have upgraded their Thank you and Order status pages.
  - Analytics and conversion tracking: **Web pixels**. These work on any store but can't render UI.
  - Upgrade status can be checked by querying `CheckoutProfile`.
  - [shopify.dev: Order status script tags](https://shopify.dev/docs/apps/build/online-store/script-tag-deprecation/order-status)
- The Plus deadline to move the Thank you and Order status pages from checkout.liquid to Checkout Extensibility was **Aug 28, 2025**. — [Shopify Help Center: Checkout Extensibility upgrade guide](https://help.shopify.com/manual/checkout-settings/customize-checkout-configurations/checkout-extensibility)
- Sources disagree on rollback after the deadline. Shopify's guide said stores using deprecated features could revert. A third-party agency (Common Thread Collective) said there is no rollback after auto-upgrade. I could not verify the status after the deadline. — [Shopify Help Center](https://help.shopify.com/en/manual/checkout-settings/checkout-extensibility/checkout-upgrade); [Common Thread Collective (third-party)](https://commonthreadco.com/blogs/coachs-corner/shopify-thank-you-page-order-status-deadline-august-2026)
- Thank-you upsell app vendors document the Thank you and Order status pages as separate surfaces. Example: AMP Upsell's help article "What Is the Thank You Page and Order Status Page?" — [AMP help center (vendor)](https://help.useamp.com/article/1030-what-are-thank-you-page-and-order-status-pages)
- **The `useBuyerJourneyIntercept` API is deprecated as of API version 2026-07** (action required). Upsell flows that blocked or intercepted checkout progress ("add this before you continue") need redesigning. — [shopify.dev changelog](https://shopify.dev/changelog/deprecating-the-usebuyerjourneyintercept-api-on-checkout-ui-extensions.md); [community.shopify.dev July 2026 platform-changes thread](https://community.shopify.dev/t/shopify-platform-changes-that-can-break-delist-or-de-rank-your-app-july-2026/36058)

### Inferences
- For an all-plans upsell app in 2026 there are two main surfaces:
  - **post-purchase interstitial**: beta, one-click, gated;
  - **thank-you / order-status UI extensions**: all plans, but the buyer has to go through a new checkout or cart action, because there is no one-click charge on the thank-you page.
- In-checkout upsells (for example, an offer block on the information step) are a **Plus-only** product.
- The 64 KB bundle cap and the sandboxed Preact/web-component runtime rule out heavy custom UI. Offers must be rendered with Shopify's component set.
- The Aug 2026 cutoff removed the "inject JS into the thank-you page" approach that older thank-you-page builders used. It also put the remaining incumbents on an equal technical footing with new entrants: everyone now builds on the same extension APIs.

### Gaps
- **ReConvert specifically:** I did not find a primary source describing how ReConvert (or AfterSell or Zipify OCU) re-architected for the deadlines. Their app listings and changelogs would need to be checked.
- I did not confirm, from a currently live official page, whether thank-you-page block extensions can add products to a **new** order with one click. My understanding is that they cannot, which is why apps send buyers to a new checkout, but this is unverified here.
- I found no official note on what happened to non-upgraded non-Plus stores after Aug 26, 2026, such as auto-upgrade behavior.

## 3. Shopify Functions (discounts, cart transform) and theme/cart app extensions for cart-drawer and product-page upsells

### Takeaway
Pre-purchase upsells such as product-page widgets, cart drawers and bundles are built with **theme app extensions** (app blocks and app embeds) plus **Shopify Functions**: Discount functions for offer pricing, and Cart Transform for bundles. **Shopify Scripts stopped executing June 30 / July 1, 2026**, which made Functions the only server-side cart logic. Cart Transform price changes (`lineUpdate`) are **Plus/dev-store only**, and selling plans block transforms.

### Cited Findings
- Cart Transform (official docs, quoted in search snippets):
  - Only **development stores or Shopify Plus** stores can use apps with `lineUpdate`, the operation that changes line-item prices.
  - Shopify rejects `lineExpand`, `linesMerge` and `lineUpdate` when a **selling plan** is present.
  - The current API reference is versioned (2026-01, 2026-04).
  - [shopify.dev: Cart Transform Function API 2026-01](https://shopify.dev/docs/api/functions/2026-01/cart-transform); [shopify.dev: Cart Transform 2026-04](https://shopify.dev/docs/api/functions/2026-04/cart-transform)
- A developer reported that Shopify rejected `lineUpdate` with `fixedPricePerUnit` for a public app on a Basic store. — [community.shopify.dev thread](https://community.shopify.dev/t/does-cart-transform-lineupdate-price-modification-work-on-basic-plan-stores-with-a-public-app-store-app/32358)
- Sources conflict on how many Cart Transform functions can be active per shop: one per shop, one per app per store, or multiple. I could not confirm the current rule officially. — [community.shopify.dev](https://community.shopify.dev/t/ability-to-add-more-than-one-cart-transform-function-per-app-per-store/179); [community.shopify.com](https://community.shopify.com/t/shopify-cart-transform-limit-per-store/615155)
- Built for Shopify discount-app requirement (5.5): use **discount functions or native discount APIs**, **no draft orders for custom discounts**, and use `discountRedeemCodeBulkAdd` for multiple codes. — [shopify.dev: Built for Shopify requirements](https://shopify.dev/docs/apps/launch/built-for-shopify/requirements)
- Built for Shopify also requires **theme app extensions** for storefront elements, and apps must not use the Asset API to modify theme files, with listed exceptions. — [shopify.dev: Built for Shopify requirements](https://shopify.dev/docs/apps/launch/built-for-shopify/requirements)
- Storefront script tags (`display_scope: all`) are deprecated and run only until **March 1, 2027**. — [shopify.dev: Order status script tags](https://shopify.dev/docs/apps/build/online-store/script-tag-deprecation/order-status)
- Shopify Scripts stopped running on **June 30, 2026**, and logic must move to Functions. Sources: ShopAppy (third-party), which says "stops running June 30, 2026, stops executing July 1", and a community thread referencing "Scripts shutdown fallout". — [ShopAppy (third-party)](https://shopappy.com/ecommerce/shopify-editions-summer-26-what-shopify-actually-announced); [community.shopify.dev](https://community.shopify.dev/t/shopify-platform-changes-that-can-break-delist-or-de-rank-your-app-july-2026/36058)

### Inferences
- An MVP pre-purchase upsell for all plans should apply pricing through a **Discount Function** (for example, "buy X, get Y at 20% off") rather than Cart Transform price changes, because `lineUpdate` is Plus-only.
- Cart Transform `lineExpand` is still usable for bundle display.
- Any app still injecting cart-drawer UI via storefront script tags must move to theme app extensions (app embeds) before March 1, 2027.
- The Scripts shutdown pushed Plus merchants off custom Ruby upsell and discount logic, which is a demand tailwind for Functions-based apps.

### Gaps
- I did not verify official limits for Functions: instruction count, input query size, and the number of discount functions per store.
- I did not verify cart-drawer compatibility. Theme app embeds must cooperate with each theme's own cart-drawer JS, and there is no official standard cart-drawer API. That is an inference, not a sourced finding.

## 4. App Store requirements: Built for Shopify, review, Billing, revenue share, protected customer data

### Takeaway
App Store apps must use Shopify billing. **Shopify App Pricing (managed)** is now the default, and the Billing API ("Manual Pricing") is the legacy option. Revenue share is **0% on the first $1M of lifetime app revenue (counted from Jan 1, 2025), then 15%**. Built for Shopify needs 50+ net paid installs, 5+ reviews, and strict admin, storefront and **checkout performance** thresholds. Checkout and order data require a protected customer data application.

### Cited Findings
- "All apps published on the Shopify App Store are required to use a Shopify provided billing solution."
  - **Shopify App Pricing (managed)** is the default for new public apps. Shopify hosts plan selection, trials, proration and upgrades, and usage charges are sent via the **App Events API**.
  - **Manual Pricing (Billing API)** is the legacy option, for unsupported models such as one-time charges, and for existing integrations.
  - The docs don't confirm that percentage-of-attributed-revenue pricing is supported.
  - [shopify.dev: App billing](https://shopify.dev/docs/apps/launch/billing)
- Revenue share:
  - **0% on the first US$1,000,000 of lifetime app revenue, 15% after.** This applies to developers under US$20M of App Store revenue in the prior year and under US$100M of gross company revenue.
  - The threshold **does not reset annually**, and revenue earned before Jan 1, 2025 doesn't count toward it.
  - Revenue share is calculated on **gross** sales, and refunds aren't deducted.
  - Revenue is aggregated across all of a developer's apps and associated accounts.
  - [shopify.dev: Revenue share](https://shopify.dev/docs/apps/launch/distribution/revenue-share)
- The change was announced in April 2025, when the annual reset was sunset, and the Partner Program Agreement updates took effect **June 16, 2025**. — [shopify.dev changelog: Update to Shopify's app developer revenue share](https://shopify.dev/changelog/update-to-shopifys-app-developer-revenue-share); [BetaKit](https://betakit.com/shopify-app-developers-will-no-longer-be-exempt-from-sharing-their-first-1-million-usd-in-revenue-every-year/)
- Built for Shopify requirements:
  - **Admin performance** at p75: LCP ≤ 2.5 s, CLS ≤ 0.1, INP ≤ 200 ms, with at least 100 calls in 28 days.
  - **Storefront:** the app must not reduce the Lighthouse score by more than **10 points**.
  - **Checkout:** at least 1,000 requests in 28 days, **p95 ≤ 500 ms**, and a **≤ 0.1% failure rate**.
  - **Embedding:** the app must be embedded with the latest App Bridge (ID token auth recommended), primary workflows must work in the admin, and sign-up must use Shopify credentials.
  - **Design:** UI built with Polaris web components (`s-modal`, `s-page`, `s-app-nav`, `s-app-window`) and WCAG 2.1 AA contrast.
  - **Standing:** **≥ 50 net installs from active paid-plan shops**, **≥ 5 reviews**, a minimum rating, and no partner infractions.
  - There are no upsell-specific category requirements.
  - [shopify.dev: Built for Shopify requirements](https://shopify.dev/docs/apps/launch/built-for-shopify/requirements)
- Protected customer data: checkout UI extensions that access it must "submit an application and are subject to strict security guidelines and review processes." — [shopify.dev: Checkout UI extensions](https://shopify.dev/docs/api/checkout-ui-extensions)
- Platform-policy risk:
  - A July 2026 developer thread lists items that can "break, delist, or de-rank" apps: the `useBuyerJourneyIntercept` deprecation, Scripts shutdown fallout, a **Polaris web components deadline of October 1** (year not stated; presumably 2026), and App Store policy updates.
  - A related thread title reports that "Shopify suddenly delisted apps without warning" (last activity June 29, 2026).
  - Another thread title mentions "Two Shopify deadlines land 9 weeks apart in Q1 2027". The page returned 404, so I don't know the content.
  - [community.shopify.dev](https://community.shopify.dev/t/shopify-platform-changes-that-can-break-delist-or-de-rank-your-app-july-2026/36058)

### Inferences
- Because of the 0%-to-$1M share, a solo developer keeps essentially all revenue at early scale. Billing through Shopify App Pricing removes the need to write billing code.
- Upsell apps commonly charge on attributed revenue. If managed pricing usage events can't express that, the Billing API usage charges (with capped amounts) remain the fallback. This needs verification.
- The checkout performance bar of p95 ≤ 500 ms on the app backend (offer fetch and changeset signing) is a real engineering constraint for Built for Shopify status. That status matters for App Store ranking in a crowded upsell category.

### Gaps
- I didn't fetch the App Store review timeline (typical days to approval) or upsell-specific review rejections. I also didn't find the exact protected customer data levels needed (Level 1 vs. Level 2: name, email, address) for order-level personalization.
- I couldn't confirm the "October 1" Polaris web components deadline from an official page, and I couldn't fetch the Q1 2027 deadlines thread (404).

## 5. Recommended stack, MVP scope, timeline and technical pitfalls

### Takeaway
The current standard stack is the **Shopify React Router app template** (the successor to Remix), **Polaris web components**, **Shopify CLI**, Preact-based UI extensions, Functions, and Prisma or another DB on any Node host. A focused all-plans MVP covers:
- a post-purchase one-click offer;
- a thank-you-page offer block;
- a rule-based offer picker;
- an attribution dashboard;
- managed billing.

That is plausibly **6–10 weeks** for an experienced solo developer, plus the post-purchase access review and App Store review. This estimate is my inference and has no source.

### Cited Findings
- On the template:
  - The Remix template repo recommends the **React Router (v7) template** for new projects, because React Router v7 merged with Remix.
  - The React Router package is "all-in on Polaris web components." Staff have no plans to add React Polaris components to the template.
  - REST, non-embedded mode and AppProxyForm are not being ported.
  - Controlled Polaris web-component fields need React 19.
  - [GitHub: shopify-app-template-react-router](https://github.com/Shopify/shopify-app-template-react-router); [GitHub wiki: Upgrading from Remix](https://github.com/Shopify/shopify-app-template-react-router/wiki/Upgrading-from-Remix); [shopify.dev: Migrate from Polaris React](https://shopify.dev/docs/apps/build/app-home/migrate-from-polaris-react); [community.shopify.dev](https://community.shopify.dev/t/why-remove-polaris-react-components-from-app-template/23590)
- Checkout and customer-account extensions use Preact and Polaris web components, have a 64 KB bundle cap, and need `network_access` for backend calls. — [shopify.dev: Checkout UI extensions](https://shopify.dev/docs/api/checkout-ui-extensions)
- The official post-purchase tutorial uses the app template's `authenticate.public.checkout` plus a `cors` helper, and signs JWTs with `SHOPIFY_API_SECRET`. — [shopify.dev: Build a post-purchase offer](https://shopify.dev/docs/apps/build/checkout/product-offers/build-a-post-purchase-offer)
- Performance budgets, per Built for Shopify:
  - checkout p95 ≤ 500 ms with ≤ 0.1% failures;
  - storefront Lighthouse impact ≤ 10 points;
  - admin LCP ≤ 2.5 s, CLS ≤ 0.1, INP ≤ 200 ms.
  - [shopify.dev: Built for Shopify requirements](https://shopify.dev/docs/apps/launch/built-for-shopify/requirements)
- Tax and shipping on post-purchase offers are recalculated by Shopify (`calculateChangeset` returns `addedTaxLines` and `addedShippingLines`). — [shopify.dev: Build a post-purchase offer](https://shopify.dev/docs/apps/build/checkout/product-offers/build-a-post-purchase-offer)
- Tracking and analytics after Aug 2026 must use **Web pixels**, because script tags and Additional Scripts no longer run on Order status. — [shopify.dev: Order status script tags](https://shopify.dev/docs/apps/build/online-store/script-tag-deprecation/order-status)

### Inferences
Pitfalls a builder should plan for (inferred from the sourced constraints above):
- **Attribution:**
  - Post-purchase accepts edit the original order, so revenue can be tagged directly.
  - Thank-you-page and cart offers create new orders or lines, so they need line-item properties, cart attributes or a discount code to attribute them. Web pixels can't render UI, and they have sandbox limits.
- **Order editing side effects:** a post-purchase changeset modifies a paid order. Fulfillment apps, 3PLs and ERPs that already ingested the order need `orders/updated` handling.
- **Inventory:** the docs don't describe stock reservation. The offer service should check availability server-side before offering.
- **Multi-currency:** offers must use presentment currency. The amounts from `calculateChangeset` should be displayed, not prices computed client-side. I did not verify multi-currency behavior in the docs; see Gaps.
- **Reach:** wallet, BNPL and PayPal exclusions limit post-purchase coverage, so a thank-you-page fallback is essential.
- **Plus-only surfaces:** in-checkout offers and Cart Transform price changes are Plus-only. Mixing them into the MVP fragments the product.

A suggested MVP scope:
1. React Router app, embedded, Polaris web components, managed pricing.
2. A post-purchase extension with one offer, server-side signed changesets and rules by product or collection.
3. A `purchase.thank-you.block.render` offer block, plus an order-status equivalent.
4. A Discount Function for offer pricing on pre-purchase surfaces, if they are included.
5. Analytics using order tags or metafields plus web pixels.
6. A dashboard showing attributed revenue.

Timeline: about 6–10 weeks of build for an experienced solo Shopify developer, plus up to 7 days of post-purchase access review and the App Store review. This is an estimate with no source.

### Gaps
- I found no primary source on realistic MVP build time. The estimate above is an unsourced judgment.
- I did not verify official multi-currency or Markets behavior for post-purchase changesets.
- Hosting: Shopify docs show no required host. The template deploys to any Node host (for example Fly, Render, Vercel or Gadget). I did not fetch hosting guidance.

## 6. Recent platform changes (2025–2026): opportunities and threats

### Takeaway
The biggest threat is Shopify moving merchandising into the core. **Summer '26 Editions (June 17, 2026)** reportedly added native **"predictive cross-sell blocks"** for the cart, AI Collection Sort, native A/B testing for themes and checkout, and Checkout Components GA for Plus. This is reported only by third parties; I couldn't reach an official page. The opportunities come from forced migrations: the Scripts shutdown (June 30, 2026), the thank-you/order-status script cutoff (Aug 26, 2026), and storefront script tags ending (March 1, 2027).

### Cited Findings
- Summer '26 Editions, released June 17, 2026, as described by ShopAppy (third-party; no official links for these items):
  - "Predictive cross-sell blocks" give cart-aware upsell suggestions "without a separate upsell app."
  - AI Collection Sort.
  - A merchandising insights panel.
  - Native A/B testing for themes and checkout.
  - Checkout Components GA for Plus, with drag-and-drop on the information, shipping and payment steps.
  - Auto-syndication to ChatGPT, Copilot, Gemini and the Shop app.
  - Sidekick task execution.
  - The Universal Commerce Protocol (UCP), enabled by default.
  - The same article says paid tools "may now overlap" with native features.
  - [ShopAppy (third-party)](https://shopappy.com/ecommerce/shopify-editions-summer-26-what-shopify-actually-announced)
- A preview piece labeled the cross-sell feature "reported, not yet confirmed," and naming was inconsistent: one source called the release "Spring '26". — [WebSearch summary of shopappy.com / digitalapplied.com / novadata.io (third-party)](https://shopappy.com/platforms/shopify/shopify-summer-26-editions-ai-merchandising)
- In January 2026, Shopify staff suggested that developers consider existing App Store upsell apps or **pre-purchase product offers** instead of post-purchase. That signals pre-purchase is the better-supported direction. — [community.shopify.dev](https://community.shopify.dev/t/post-purchase-extensions-still-in-beta/27721)
- `useBuyerJourneyIntercept` is deprecated from 2026-07. — [shopify.dev changelog](https://shopify.dev/changelog/deprecating-the-usebuyerjourneyintercept-api-on-checkout-ui-extensions.md)

### Inferences
- **Threat:** native cart cross-sell plus native A/B testing commoditize basic "frequently bought together" and cart upsells. That pushes third-party apps toward:
  - post-purchase one-click, which has no native equivalent I found;
  - thank-you-page monetization;
  - smarter targeting and margin-aware offers;
  - better attribution.
- **Opportunity:** merchants and agencies migrating off Scripts and script-tag-based thank-you and cart widgets need extension-native replacements through at least March 2027.
- **Risk:** the post-purchase API's permanent-beta status, combined with Shopify building native AI merchandising, means the one-click post-purchase moat depends on Shopify not shipping its own version. I found no evidence that Shopify plans to.

### Gaps
- I couldn't load the official Shopify Editions Summer '26 page (shopify.com/editions/summer2026 returned 404). The native cross-sell feature's scope, plan eligibility, and whether it covers checkout, thank-you or post-purchase are **unverified**.
- I found no official information on Winter '26 or Fall/Winter '27 Editions items affecting upsell apps.
- Not researched for lack of tool budget: Shopify Search & Discovery's complementary-product recommendations, Shop app post-purchase surfaces, and Shopify Magic recommendations.
