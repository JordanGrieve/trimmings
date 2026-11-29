# Shopify App Store review + Built for Shopify: pre-submission checklist for a post-purchase / thank-you upsell app (as of Nov 24, 2026)

Scope: public app with a post-purchase extension, a thank-you page (checkout UI) upsell, usage-based billing, A/B testing, and a Postgres backend. Pages were fetched 2026-11-24. Shopify docs pages change often, so re-check the cited pages right before submitting.

Source note: there are two "requirements" pages. The App Store requirements (numbered 1.x to 5.x) is the binding list: https://shopify.dev/docs/apps/launch/shopify-app-store/app-store-requirements. The "app requirements checklist" URL (https://shopify.dev/docs/apps/launch/app-requirements-checklist) now serves a best-practices guide that cross-references the binding list. It holds most of the listing-media specs.

---

## Q1. Current App Store requirements (install/OAuth, embedding, session tokens, billing, GDPR, privacy, PCD, listing, support, uninstall, performance, theme, checkout)

### Takeaway
The binding list is App Store requirements 1.x to 5.x. The rules that matter most here:
- OAuth runs immediately on install and on reinstall.
- The latest App Bridge, session tokens, and no third-party cookies.
- The GraphQL Admin API only.
- Expiring offline tokens.
- All charges go through Shopify App Pricing or the Billing API, and merchants can change plans themselves.
- All three compliance webhooks.
- A protected customer data (PCD) request or opt-out.
- A listing free of pricing, claims and reviews in images or text.
- Working test credentials, an English screencast, and an emergency contact.

### Cited Findings

**Policy and billing (section 1)**
- 1.1.1: embedded apps "must function properly without relying on third-party cookies or local storage" (session tokens). — [App Store requirements](https://shopify.dev/docs/apps/launch/shopify-app-store/app-store-requirements)
- 1.1.2: apps must use Shopify checkout. 1.1.4: listing and app data must be factual, with no fake reviews or false purchase notifications. 1.1.9: optional charges need clear display and explicit buyer consent, and none may be pre-selected. — [App Store requirements](https://shopify.dev/docs/apps/launch/shopify-app-store/app-store-requirements)
- 1.2.1: use Shopify App Pricing or the Shopify Billing API for all app charges. Off-platform billing is not allowed.
- 1.2.2: handle charge accept and decline correctly, and request approval again on reinstall.
- 1.2.3: merchants can upgrade or downgrade without contacting support or reinstalling, and charges appear in the app charge history.
- 1.3.1: no incentives for reviews, and review requests use neutral language.
- Source for the four billing and review rules above: [App Store requirements](https://shopify.dev/docs/apps/launch/shopify-app-store/app-store-requirements)
- Billing testing:
  - On a dev store in the same Partner organization, you can select any Shopify App Pricing plan at no charge. Don't use the Billing API `test` field for that flow.
  - With manual pricing (the Billing API), set `test: true` while testing, then set it back to `false`, or merchants won't be charged.
  - Billing failures are the one rejection class that does not require a resubmit.
  - Source: [Pass app review](https://shopify.dev/docs/apps/launch/app-store-review/pass-app-review)
- Reference enterprise plans in the "Description of additional charges" field. — [App requirements checklist / best practices](https://shopify.dev/docs/apps/launch/app-requirements-checklist)
- Listing pricing model: choose one of Free to install, Recurring charge, or One-time payment. A 14-day free trial is recommended. Marking one recurring plan as Free shows "Free plan available". — [App requirements checklist](https://shopify.dev/docs/apps/launch/app-requirements-checklist)

**Functionality and installation (section 2)**
- 2.1.1 and 2.1.2: no UI bugs or error pages that block review. "404s, 500s, and 300s are not acceptable." — [App Store requirements](https://shopify.dev/docs/apps/launch/shopify-app-store/app-store-requirements)
- 2.2.2: off-platform features must be integrated directly into the Shopify admin. 2.2.3: use the latest App Bridge, with the app-bridge.js script tag before other script tags. 2.2.4: new public apps must use only the GraphQL Admin API (since April 1, 2025). 2.2.7: a Max modal can't launch without merchant interaction or from the nav menu. — [App Store requirements](https://shopify.dev/docs/apps/launch/shopify-app-store/app-store-requirements)
- 2.3.1: install only from Shopify-owned surfaces, and never ask merchants to type a myshopify.com domain. 2.3.2: OAuth comes before any other step ("Merchants should not be able to interact with the user interface (UI) before OAuth"). 2.3.3: redirect to the app UI after the grant. 2.3.4: run OAuth immediately on reinstall. — [App Store requirements](https://shopify.dev/docs/apps/launch/shopify-app-store/app-store-requirements)
- Apps configured with Shopify CLI use managed installation automatically. — [Pass app review](https://shopify.dev/docs/apps/launch/app-store-review/pass-app-review)
- Don't use pop-ups for OAuth or charge approval. **Apps that add secondary payments (for example, post-purchase upsells) must tell merchants in the listing and setup instructions that orders may have multiple payments.** — [App requirements checklist](https://shopify.dev/docs/apps/launch/app-requirements-checklist)
- The app must work in Chrome incognito. Avoid third-party cookies and localStorage, and use session tokens. — [App requirements checklist](https://shopify.dev/docs/apps/launch/app-requirements-checklist)

**Security (section 3)**
- 3.1.1: a valid TLS certificate. 3.1.2: "Public apps must use expiring offline access tokens for GraphQL and REST. Non-expiring tokens are not permitted." — [App Store requirements](https://shopify.dev/docs/apps/launch/shopify-app-store/app-store-requirements)
- 3.2: request only the scopes you need, and use optional scopes for scopes not every merchant needs. 3.2.3: `write_checkout_extensions_apis` (the post-purchase scope) requires demonstrated need. — [App Store requirements](https://shopify.dev/docs/apps/launch/shopify-app-store/app-store-requirements)
- Before publishing, App Store review checks TLS, closed network ports, secure token generation, and iframe protection (`frame-ancestors` CSP). Verify the HMAC or signature on every webhook and app proxy request. — [Shopify security docs](https://shopify.dev/docs/apps/build/security)

**Mandatory compliance (GDPR) webhooks**
- All three are required for every App Store app: `customers/data_request`, `customers/redact`, and `shop/redact`. `shop/redact` fires 48 hours after uninstall. `customers/redact` fires 5 days after the request. — [Privacy law compliance](https://shopify.dev/docs/apps/build/compliance/privacy-law-compliance)
- Response rules:
  - Accept POST with a JSON body.
  - Return a 2xx status.
  - Return **401 if the HMAC is invalid**.
  - Complete the action within 30 days.
  - "Missing URLs or failing to respond as required causes app rejection."
  - Subscribe in `shopify.app.toml` with `[[webhooks.subscriptions]] compliance_topics = ["customers/data_request","customers/redact","shop/redact"]`.
  - These apply even if the app collects no personal data.
  - Source: [Privacy law compliance](https://shopify.dev/docs/apps/build/compliance/privacy-law-compliance)

**Protected customer data (PCD)**
- Level 1 is customer data without name, address, phone or email. Level 2 includes those fields, and each field is requested individually. — [Protected customer data](https://shopify.dev/docs/apps/launch/protected-customer-data)
- Level 1 requirements:
  1. Process only the minimum data.
  2. Tell merchants what data you process and why.
  3. Limit processing to the stated purposes.
  4. Respect consent.
  5. Respect opt-outs.
  6. Allow opt-out of automated decisions.
  7. Have privacy agreements with merchants.
  8. Apply retention periods.
  9. Encrypt data at rest and in transit.
  - Source: [Protected customer data](https://shopify.dev/docs/apps/launch/protected-customer-data)
- Level 2 adds:
  1. Encrypted backups.
  2. Separate test and production data.
  3. A data loss prevention strategy.
  4. Limited staff access.
  5. Strong passwords.
  6. An access log.
  7. An incident response policy.
  - Source: [Protected customer data](https://shopify.dev/docs/apps/launch/protected-customer-data)
- How to request: Dev Dashboard > Apps > app > Settings > Access requests > Protected customer data > Manage. Choose a distribution method first. Shopify grants only the minimum data needed. Unapproved fields return null, and the app must handle that. — [Protected customer data](https://shopify.dev/docs/apps/launch/protected-customer-data)
- You must request PCD or opt out before submitting, and you can't request it while the app is under review. — [Submit app for review](https://shopify.dev/docs/apps/launch/app-store-review/submit-app-for-review)

**Listing (section 4) and listing media specs**
- 4.1.1 and 4.1.2: the name must match between the dashboard and the listing, and must be distinct. 4.2.1 to 4.2.3: list all pricing, including trial length. Pricing appears only in the Pricing section and never in images or the icon. — [App Store requirements](https://shopify.dev/docs/apps/launch/shopify-app-store/app-store-requirements)
- 4.3.2: list only languages the UI supports. 4.3.3 and 4.3.4: no statistics, unsubstantiated claims or guarantees, and no "the first/best/only", in text or images. 4.3.6 and 4.3.7: no reviews or testimonials in images or the listing. 4.3.8: state geographic or API permission requirements. — [App Store requirements](https://shopify.dev/docs/apps/launch/shopify-app-store/app-store-requirements)
- 4.4.1: no keyword stuffing in the subtitle. 4.4.3: no Shopify trademarks in the icon, banner or screenshots, except to show compatibility. 4.4.4 and 4.4.5: images show the actual UI, with no browser windows or desktop backgrounds, and each image is unique. — [App Store requirements](https://shopify.dev/docs/apps/launch/shopify-app-store/app-store-requirements)
- 4.5.3: a screencast of onboarding and features, in English or with English subtitles. 4.5.4 and 4.5.5: test credentials that work without 2FA, OTP or SSO and keep working after publication. 4.5.6: an emergency developer contact. — [App Store requirements](https://shopify.dev/docs/apps/launch/shopify-app-store/app-store-requirements)
- Media specs:
  - Name: 30 characters or fewer, brand first, and the same in the TOML and the listing.
  - Icon: 1200×1200 JPEG or PNG, with no text and no Shopify marks.
  - Feature media: a 2–3 minute promotional video (screencast footage at most 25%) or a 1600×900 feature image with alt text.
  - Screenshots: 3–6 desktop images at 1600×900, no PII, no pricing or reviews, with alt text.
  - Text limits: introduction 100 characters, details 500 characters, features 80 characters each.
  - Up to 6 integrations.
  - Up to 5 search terms.
  - Up to 25 structured features per category.
  - A privacy policy URL is required, and it must be a dedicated page.
  - Source: [App requirements checklist](https://shopify.dev/docs/apps/launch/app-requirements-checklist)
- An English listing is auto-translated into pt-BR, da, nl, fr, de, zh-CN, es, and sv. A custom translation overrides the automatic one. — [App requirements checklist](https://shopify.dev/docs/apps/launch/app-requirements-checklist)
- Submission config: the app URLs and API contact email must not contain "Shopify", "Example", or misspellings of Shopify. The icon must be 1200×1200. — [Submit app for review](https://shopify.dev/docs/apps/launch/app-store-review/submit-app-for-review)
- Apps using APIs deprecated within 90 days can't be submitted. — [App requirements checklist](https://shopify.dev/docs/apps/launch/app-requirements-checklist)

**Storefront, performance and theme**
- The app must not reduce the storefront Lighthouse score by more than 10 points. The weighting is Home 17%, Product 40%, Collection 43%. — [App requirements checklist](https://shopify.dev/docs/apps/launch/app-requirements-checklist)
- Use theme app extensions, never manual theme code edits. Standard attribution is limited to 24×24 px. No requests for reviews and no promotion of other apps on the storefront. — [App requirements checklist](https://shopify.dev/docs/apps/launch/app-requirements-checklist)
- Script tags stop loading JavaScript on Mar 1, 2027. Use app embeds or web pixels instead. — [Shopify security docs](https://shopify.dev/docs/apps/build/security)

**Checkout customization (5.6), which applies to the thank-you page extension**
- 5.6.1: feature-complete and novel. 5.6.2 and 5.6.3: no self-promotion, ads, or review requests. 5.6.4: the same product name, image and cost as the store. 5.6.5: explicit consent before changing the total. 5.6.6: **no countdown timers**. 5.6.8: don't re-collect standard fields or PII. 5.6.9: no payment information requests. — [App Store requirements](https://shopify.dev/docs/apps/launch/shopify-app-store/app-store-requirements)
- Checkout network responses must take under 1 s, and you render skeletons first. Optional charges are off by default and itemized. — [App requirements checklist](https://shopify.dev/docs/apps/launch/app-requirements-checklist)

### Inferences
- Usage-based billing goes through the Billing API (`appSubscriptionCreate` with a usage line item and capped amount). The listing's pricing section must state the usage terms precisely, for example "% of upsell revenue, capped at $X", because 4.2.1 requires all charge details. Some docs indicate App Pricing (the managed option) supports only fixed plans, which would make the manual Billing API the likely route. I did not verify that in this session.
- The A/B testing feature must not show different prices for the same product to buyers in checkout or post-purchase (5.6.4 and 5.8.3). Restrict tests to offer selection, copy and discount levels that are fully disclosed.
- Uninstall handling: keep the `app/uninstalled` webhook, and purge shop data from Postgres when `shop/redact` arrives. "Uninstall cleanup" is not a numbered App Store requirement. It shows up as reinstall testing (2.3.4) and as BFS 3.2.1.

### Gaps
- I did not find an explicit numbered App Store rule on app-side "uninstall behavior" beyond reinstall and `shop/redact`.
- I did not fetch the App Store requirements section on accessibility. BFS 4.1.1 requires WCAG 2.1 AA contrast. The base App Store accessibility rule was not confirmed.
- I did not confirm whether Shopify App Pricing (managed) supports usage-based charges in Nov 2026.

---

## Q2. Post-purchase-specific requirements, reviewer needs, and common rejections

### Takeaway
Post-purchase extensions are still beta. Live stores need an access request (the `write_checkout_extensions_apis` scope with demonstrated need), and the app must meet the 5.8.x rules. The biggest review risk is that the reviewer's test order doesn't trigger the post-purchase page because of platform limits: international or duties orders, multi-currency, wallet or installment payments, local pickup or delivery, or orders under $0.50. Give step-by-step domestic test-order instructions.

### Cited Findings
- 5.8 post-purchase rules:
  - 5.8.1: scope granted.
  - 5.8.2: transparent costs, plus preset accept and decline buttons that merchants can't modify.
  - 5.8.3: the same title, price and image as the store.
  - 5.8.4: **at most 3 consecutive offers**.
  - 5.8.6: redirect to the order confirmation page.
  - 5.8.7: use the CalloutBanner, one at the top, with intro text, product name and discount.
  - 5.8.8: the price breakdown updates when quantity or variant changes.
  - 5.8.9: no third-party ads.
  - 5.8.10: no order tracking or status features.
  - Source: [App Store requirements](https://shopify.dev/docs/apps/launch/shopify-app-store/app-store-requirements)
- Limited-time offer details must be clearly disclosed. — [App requirements checklist](https://shopify.dev/docs/apps/launch/app-requirements-checklist)
- Beta status and access: "To use post-purchase extensions on a live store, you need to request access." Development stores can use them without restrictions. The request steps are in step 5 of the [build tutorial](https://shopify.dev/docs/apps/build/checkout/product-offers/build-a-post-purchase-offer#step-5-request-access). — [Post-purchase docs](https://shopify.dev/docs/apps/build/checkout/product-offers/post-purchase)
- The post-purchase page is **not shown** in these cases:
  - Wallet or installment payments (Klarna, Affirm, Apple Pay, Google Pay, Amazon Pay).
  - Gift cards or any non-credit-card first payment.
  - Providers that retain CVV (Braintree, Payflow Pro, PayPal Payments Pro, Eway).
  - Orders with duties and multiple currencies.
  - No shipping address (digital or local pickup), or local delivery.
  - Orders not placed through the Online Store.
  - Orders under $0.50.
  - Platform load delays.
  - Source: [Post-purchase docs](https://shopify.dev/docs/apps/build/checkout/product-offers/post-purchase), with the full table on [Product offers](https://shopify.dev/docs/apps/build/checkout/product-offers)
- Only one app per store can be the post-purchase app, so the merchant must select it in checkout settings. A customer can accept at most 3 offers per checkout. Only one post-purchase page is allowed. — [Post-purchase docs](https://shopify.dev/docs/apps/build/checkout/product-offers/post-purchase)
- With Shop Pay, the Render target can't read Storage API data written in ShouldRender, because they run on different domains. — [Post-purchase docs](https://shopify.dev/docs/apps/build/checkout/product-offers/post-purchase)
- Orders in a post-purchase flow get a fulfillment hold. It's released at the Order status page visit, or 1 hour after checkout. — [Post-purchase docs](https://shopify.dev/docs/apps/build/checkout/product-offers/post-purchase)
- Community reports, which are anecdotal:
  - An app was rejected because the offer didn't appear on the reviewer's internationally shipped order. The docs say these orders may not show the page at all. — [community.shopify.dev: Post-purchase extension review](https://community.shopify.dev/t/post-purchase-extension-review/35217) (snippet only; the full thread fetch failed)
  - The offer worked with an Indian address but not a US one, which was attributed to product offer API limitations. — [Post checkout extension not working with US address](https://community.shopify.dev/t/post-checkout-extension-not-working-with-us-address/12585)
  - A review failed because of a hardcoded old API host. The thread notes reviewers use ordinary merchant-style stores. — [Error while reviewing the app with post-purchase](https://community.shopify.dev/t/error-while-reviewing-the-app-with-post-purchase/19204)
  - A reviewer couldn't see an extension because it wasn't enabled for the relevant surface. — [Issue with Extensions Not Visible to Review Team](https://community.shopify.com/t/issue-with-extensions-not-visible-to-review-team-in-my-shopify-app/308272)
- General reviewer needs:
  - Testing instructions and credentials in the submission form.
  - A short screencast.
  - A production-ready app ("The app review team will only review production-ready apps").
  - Source: [Pass app review](https://shopify.dev/docs/apps/launch/app-store-review/pass-app-review)
- Provide a demo store URL showing the app, with contextual instructions. — [App requirements checklist](https://shopify.dev/docs/apps/launch/app-requirements-checklist)

### Inferences
- Reviewer instructions should do all of the following:
  - Name the payment method to use. Use the Bogus gateway (card "1" or test card numbers) on a dev store. A plain credit card path, not Shop Pay wallets, Apple Pay or PayPal, avoids the unsupported-payment cases.
  - Specify a domestic shipping address in the store's currency, and say not to use local pickup.
  - Give a qualifying product or SKU and the minimum cart value.
  - Explain how to set the app as the post-purchase app in Settings > Checkout.
  - Explain how to add the thank-you page block in the checkout editor.
  - Include a screencast that shows the full flow end to end.
- Expect reviewers in other countries, per the community anecdote. State explicitly that duties or multi-currency orders skip the post-purchase page by platform design, and link the Shopify limitations doc. Make the thank-you page extension the fallback upsell surface so something still renders.
- Mention multiple payments ("orders may have multiple payments") in the listing and onboarding. Not doing so is a likely rejection point.

### Gaps
- I couldn't fetch the full thread 35217 (socket error), so Shopify staff replies are unknown.
- The step-by-step access request form contents were not fetched, and I don't have a typical approval time for the post-purchase scope.
- I found no official doc naming the Bogus gateway in the post-purchase review context. That recommendation is my inference.

---

## Q3. Built for Shopify (BFS) 2026 criteria

### Takeaway
To be eligible:
- Keep meeting all App Store requirements.
- Be in good Partner standing.
- Have **at least 50 net installs from active paid-plan shops**.
- Have **at least 5 reviews**.
- Meet a minimum recent rating, which is not published.

On top of that, the app must meet admin Web Vitals at p75 (LCP ≤ 2.5 s, CLS ≤ 0.1, INP ≤ 200 ms, each with at least 100 calls in 28 days), a storefront Lighthouse impact of 10 points or less, the embedded-app and design rules (s-app-nav, Contextual Save Bar, s-modal, a home page showing status and metrics, onboarding, no pressure tactics), and any category criteria. There is **no specific post-purchase or upsell category**. The Discounts category (5.5) may apply if the app creates discounts.

### Cited Findings
- 1.1.1 App Store compliance, audited at application. 1.1.2 Partner standing. 1.2.1 at least 50 net installs from active shops on paid plans. 1.2.2 at least 5 reviews. 1.2.3 a minimum recent rating, number not stated. — [BFS requirements](https://shopify.dev/docs/apps/launch/built-for-shopify/requirements)
- 2.1 Admin performance at p75 with the latest App Bridge: LCP ≤ 2.5 s, CLS ≤ 0.1, INP ≤ 200 ms, each needing at least 100 calls over 28 days. 2.2.1 storefront Lighthouse drop of 10 points or less. 2.3.1 checkout speed (p95 ≤ 500 ms, failure rate ≤ 0.1%, at least 1,000 requests over 28 days) as written applies to carrier rates. — [BFS requirements](https://shopify.dev/docs/apps/launch/built-for-shopify/requirements)
- 3.1.1 the latest App Bridge script in `<head>`, with ID token auth recommended. 3.1.2 primary workflows inside the admin. 3.1.3 no separate sign-up. 3.1.4 key metrics on the home page. 3.2.1 theme app extensions for clean uninstall. 3.2.2 no Asset API theme writes. — [BFS requirements](https://shopify.dev/docs/apps/launch/built-for-shopify/requirements)
- Design rules:
  - 4.1.1 Polaris look, WCAG 2.1 AA contrast, back buttons, no layout shift.
  - 4.1.2 mobile-friendly.
  - 4.1.3 the name must not truncate in the pinned nav.
  - 4.1.4 `s-app-nav`, with no emojis.
  - 4.1.5 Contextual Save Bar.
  - 4.1.6 `s-modal`, `s-app-window` and `s-page`, not the deprecated Fullscreen bar.
  - Source: [BFS requirements](https://shopify.dev/docs/apps/launch/built-for-shopify/requirements)
- Helpful rules:
  - 4.2.2 onboarding is concise, dismissible, and explains why data is requested.
  - 4.2.3 the home page shows setup and working status (using `app.extensions()` for block and embed status) plus metrics.
  - 4.2.4 errors are red, inline, and not auto-dismissing.
  - 4.2.6 live preview for visual customizations, with editor and preview side by side on desktop.
  - Source: [BFS requirements](https://shopify.dev/docs/apps/launch/built-for-shopify/requirements)
- User-friendly rules:
  - 4.3.1 **no guaranteed outcomes such as revenue increases**.
  - 4.3.2 no trial countdowns, guilt language, or rewards for 5-star reviews.
  - 4.3.3 no unrelated modals or popovers on load or after a timer, and red only for errors.
  - 4.3.4 don't stack banners.
  - 4.3.5 don't imitate Shopify or use Sidekick or magic purple for AI.
  - 4.3.6 promos are dismissible and stay dismissed.
  - 4.3.7 plan-gated features are visibly disabled with the tier shown, and Plus-only features are hidden from non-Plus merchants.
  - Source: [BFS requirements](https://shopify.dev/docs/apps/launch/built-for-shopify/requirements)
- Category 5.5 Discounts: use discount functions or native discount APIs, no draft orders with custom discounts, use `discountRedeemCodeBulkAdd`, and "Create discount" links go to embedded pages. 5.10 Bundles: use `cartTransform` or the bundles API. There is no checkout, post-purchase or upsell category. — [BFS requirements](https://shopify.dev/docs/apps/launch/built-for-shopify/requirements)
- Admin new look and Polaris 2.0:
  - The changelog was posted Sept 15, 2026. Adoption is opt-in.
  - Admin and App Home UI extensions get the new styles automatically.
  - Custom App Home interfaces need Polaris Web Components to adopt Polaris 2.0.
  - Source: [Prepare your app for the Shopify admin's new look](https://shopify.dev/changelog/posts/prepare-your-app-for-the-shopify-admins-new-look)
- A search summary of the [Polaris 2.0 RC changelog](https://shopify.dev/changelog/posts/polaris-2-0-release-candidate) (Sept 24, 2026) says BFS apps have **until May 1, 2027** to match the new admin style. I did not confirm this in a direct fetch. The Sept 15 post does not mention it.
- Migration guide from Polaris React to web components: [Migrate from Polaris React](https://shopify.dev/docs/apps/build/app-home/migrate-from-polaris-react)

### Inferences
- Build with Polaris web components (`s-*`) and App Bridge from day one. BFS 4.1.4 and 4.1.6 name `s-app-nav`, `s-modal` and `s-page`, so Polaris React is a migration liability.
- An upsell app's home page should show whether the post-purchase app is selected and the thank-you block is placed, plus revenue and conversion metrics. Avoid "boost AOV by 20%" claims in the UI and listing (BFS 4.3.1, App Store 4.3.3).
- A/B testing results shown in the admin should state their statistical limits and not read as guaranteed lift.
- BFS checkout speed criterion 2.3.1 is written for carrier rates, but keep the extensions' backend calls well under 500 ms p95 anyway, since App Store checkout rules require under 1 s.

### Gaps
- The minimum rating number for BFS isn't published on the page.
- The May 1, 2027 BFS deadline for the new admin style is unconfirmed from a primary fetch.
- I did not research the BFS application and audit timeline (how long BFS review takes).

---

## Q4. 2026 security changes (expiring tokens, network_access, IP allowlist, post-delisting review steps)

### Takeaway
A new app submitted after Nov 2026 must:
- Use **expiring offline tokens**. This has been required for new public apps since Apr 1, 2026, and is App Store requirement 3.1.2.
- Have an **IP allowlist** for its API credentials. Public apps without one have been delisted and blocked from new installs since Nov 20, 2026.
- Declare **`[network_access]`** in `shopify.app.toml` if it runs code on the online store (theme app extension, app proxy, script tags, `write_themes`, or a lax web pixel). Undeclared deploys and submissions are rejected from Dec 1, 2026.

In late October 2026 Shopify also unpublished hundreds of apps and added per-organization submission limits.

### Cited Findings
- Expiring offline tokens:
  - Required for new public apps from Apr 1, 2026. The changelog was posted Mar 20, 2026. — [Changelog](https://shopify.dev/changelog/expiring-offline-access-tokens-required-for-public-apps-april-1-2026)
  - Extended to all public apps by Jan 1, 2027. — [Changelog](https://shopify.dev/changelog/posts/expiring-offline-access-tokens-required-for-all-public-apps-as-of-january-1-2027)
  - Consequences: delisting on Jan 1, 2027, admin warnings on Jan 15, 2027, and API rejection of non-expiring tokens on Apr 1, 2027. — [Security: upcoming deadlines](https://shopify.dev/docs/apps/build/security)
- IP allowlist for public apps:
  - Enforcement on bulk queries and mutations began Nov 12, 2026.
  - From Nov 20, 2026, apps without an allowlist are delisted, blocked from new installs, and flagged to merchants.
  - From Jan 15, 2027, merchants see admin warnings.
  - The allowlist is configured in the Dev Dashboard.
  - Source: [Security: upcoming deadlines](https://shopify.dev/docs/apps/build/security), [Restrict API access to your IP addresses](https://shopify.dev/docs/apps/build/security/credentials-and-data/restrict-api-access-to-your-ip-addresses)
- Network access declaration (posted Nov 19, 2026):
  - In scope: apps with a theme app extension block or embed, script tags, an app proxy, the `write_themes` scope, or a web pixel with `write_open_pixels`.
  - **Not in scope:** apps with only a checkout UI extension and none of the above, and web pixels in the default strict sandbox.
  - Syntax: `[network_access] allowed_sources = ["https://api.app.example.com"]` and optionally `allowed_navigation_hosts = ["app.example.com"]`. An empty list `[]` counts as a declaration.
  - Public apps: deploys and App Store submissions are rejected from Dec 1, 2026, and apps are delisted and blocked from new installs from Jan 1, 2027.
  - You can test with the dev-store "Network access testing preview".
  - Source: [Changelog: Network access declarations are now required](https://shopify.dev/changelog/posts/network-access-declarations-are-now-required-for-apps-that-run-on-the-online-store), [Declare network access](https://shopify.dev/docs/apps/build/security/storefront/declare-network-access)
- "Securing your app, together" (Shopify staff, Oct 20, 2026) asks developers to:
  - Run the AI Toolkit security check (unauthenticated routes, cross-shop data access, unverified webhooks).
  - Migrate to expiring tokens.
  - Run vulnerability scans.
  - Treat all rendered data, including metafields, as untrusted and escape it.
  - Review the Dev Dashboard API traffic (Client IP filter).
  - Turn on 2FA everywhere.
  - Keep the emergency contact current.
  - Shopify said it will tighten storefront code boundaries, add IP restrictions, and "raise App Store security requirements".
  - Source: [community.shopify.dev: Securing your app, together](https://community.shopify.dev/t/securing-your-app-together/38752)
- New submission limits since Nov 2026:
  - "Only one new app in review at a time" per organization.
  - "Each published app has 10 or more paid installs" (dev and trial stores don't count). This applies only if the organization already has published apps.
  - The limits don't apply to resubmitting an app already in review or updating a published app.
  - The dashboard shows "Submission limited" when a limit blocks you.
  - Source: [Submit app for review](https://shopify.dev/docs/apps/launch/app-store-review/submit-app-for-review)
- According to a third-party guide, Shopify announced the limits on Oct 29, 2026 alongside unpublishing hundreds of apps. Staff warned that using multiple Partner accounts to get around the limit can lead to termination. — [Luseri guide](https://luseri.com/shopify-app-review-process), citing [community thread on App Store spam](https://community.shopify.dev/t/how-can-shopify-stop-app-store-spam-and-unfair-competition/39016) (not directly verified)
- Pre-submission automated checks "must be run and completed successfully". Shopify also offers an AI self-review prompt ("Review my app against the Shopify App Store requirements") that covers only requirements checkable in code. — [Submit app for review](https://shopify.dev/docs/apps/launch/app-store-review/submit-app-for-review), [Pass app review](https://shopify.dev/docs/apps/launch/app-store-review/pass-app-review)
- Theme app extensions replace script tags. Script tags stop loading JS on Mar 1, 2027. — [Security docs](https://shopify.dev/docs/apps/build/security)

### Inferences
- **For this app:**
  - A pure checkout and post-purchase app is likely out of scope for `[network_access]`.
  - If you add any storefront piece (an app embed for A/B assignment or tracking, an app proxy, or a web pixel with `write_open_pixels`), you must declare `allowed_sources` (your API and CDN).
  - Adding `[network_access]` with `allowed_sources = [...]` anyway is low-cost future-proofing. That is my inference.
- Hosting: the IP allowlist means the Postgres-backed API servers need stable egress IPs, through a NAT gateway or static IPs. Community members note this breaks on Heroku, Cloudflare Workers and DigitalOcean App Platform without a fixed egress setup. — [Securing your app thread](https://community.shopify.dev/t/securing-your-app-together/38752)
- The Postgres session storage must store the refresh token and its expiry for expiring tokens, and refresh before calls. Shopify templates handle this.

### Gaps
- I didn't fetch the full IP allowlist doc (format, limits, CIDR support).
- I found no official doc listing new review steps specific to the post-delisting period, beyond the submission limits and the security checks (TLS, ports, tokens, `frame-ancestors`).
- An article mentions "Level 2 checkout URLs" in a Nov 19 security mandate ([mikesvendsen.net](https://mikesvendsen.net/articles/shopify-december-2026-security-mandate-network-access-pcd/)). This is unverified, and I found no primary source.

---

## Q5. Review timelines and resubmission experience in 2026

### Takeaway
Shopify publishes no official SLA. In 2026, developers report **about 1–4 weeks to first feedback**. Shopify staff cited about 30 days in March and May 2026, and the most recent reports are around 2 weeks. Resubmissions return to the general queue. Repeated failures cause a cooldown or suspension, and each repeat cooldown is longer than the last.

### Cited Findings
- The submission page gives no review duration. During a cooldown you can resubmit on the date shown in the banner, and "each repeat cooldown is longer than the last". — [Submit app for review](https://shopify.dev/docs/apps/launch/app-store-review/submit-app-for-review)
- Staff statements as compiled by a third party:
  - Feb 26: reviews are longer than usual.
  - Mar 25: about 30 days.
  - May 11: about 30 days to reviewer assignment.
  - Jun 10: assignment had sped up significantly.
  - Oct 13: wait times vary with queue size.
  - Developer reports from Aug to Nov 2026: 1–3 weeks to first feedback, with cases from 12 days to 5–6 weeks.
  - Forum-quoted submission email: review "can take up to 2 weeks".
  - Source: [Luseri guide](https://luseri.com/shopify-app-review-process), citing [community thread](https://community.shopify.dev/t/app-store-review-updates-new-tools-to-speed-up-submissions/33472) and [longer review times thread](https://community.shopify.dev/t/longer-app-store-review-times-what-you-need-to-know/31728)
- Resubmission and suspension mechanics:
  - Since Apr 20, 2026, feedback appears in the Partner Dashboard under App > Distribution, and you can't resubmit until every flagged item is resolved. — [Changelog: new app submission experience](https://shopify.dev/changelog/posts/new-app-submission-experience-in-the-partner-dashboard) (via Luseri)
  - Fixes go back into the general queue, which staff confirmed Oct 7, 2026. — [Luseri](https://luseri.com/shopify-app-review-process)
  - About 3 failed rounds lead to a cooldown of about 2 weeks (staff, Nov 3, 2026). — [App Store review paused thread](https://community.shopify.dev/t/app-store-review-paused/39283)
- Developer experience reports:
  - Approval within 48 hours after a minor fix. — [Expected timeline after a minor fix](https://community.shopify.dev/t/app-review-expected-timeline-after-a-minor-fix/33965)
  - Second-round waits. — [Resubmitted apps timeline](https://community.shopify.dev/t/resubmitted-apps-2nd-round-of-review-timeline/34037)
  - A suspension the developer attributed to reviewer error (Nov 2026). — [Unfair app review thread](https://community.shopify.dev/t/has-anyone-experienced-an-unfair-app-review-process-like-this-with-shopify/39909)
  - A 16-day account. — [DEV: Sixteen days in Shopify's app review](https://dev.to/bananafestdestiny/sixteen-days-in-shopifys-app-review-written-down-as-it-happened-2mho)
- Common rejection categories:
  - Billing, the only one with no resubmit needed.
  - OAuth and installation: no immediate OAuth or a fatal error.
  - Reinstall failing.
  - Embedded: switching between embedded and non-embedded.
  - UI: broken install or 404, 500 or 300 errors.
  - Testing: missing or invalid instructions or credentials, or an unstable app.
  - Online store: no theme app extensions, or widgets failing.
  - Source: [Pass app review](https://shopify.dev/docs/apps/launch/app-store-review/pass-app-review)
- Forum-reported submission errors: expired test passwords, truncated API keys, screencast links that won't open, and unclear instructions. — [Luseri](https://luseri.com/shopify-app-review-process) (aggregated forum reports)
- Reviewer mistakes go to Partner Support through the Partner Dashboard, because review emails can't be answered. — [Luseri](https://luseri.com/shopify-app-review-process)
- One blog claims a target of 5 business days for an initial review. This conflicts with forum reports and is unverified. — [search summary of third-party blogs](https://www.adsx.com/blog/shopify-app-store-review-process-guide)

### Inferences
- Plan 3–6 weeks from submission to listing, including one fix round. Because only one new app can be in review per organization at a time, a failed round blocks any second app.
- Before submitting, run the automated checks and the AI self-review, test install, uninstall and reinstall in incognito, and confirm the post-purchase offer appears using the reviewer's exact instructions on a fresh dev store.

### Gaps
- There are no official Shopify statistics on median review time. The figures above are anecdotal and staff remarks relayed by a third party.

---

## Q6. Listing optimisation rules

### Takeaway
- Name: 30 characters or fewer, brand-led, consistent with the TOML, and short enough not to truncate in the pinned nav (BFS).
- Introduction 100 characters, details 500 characters, features 80 characters each.
- Up to 5 search terms, made of complete words, and no keyword stuffing.
- Up to 6 "Works with" integrations, never Shopify itself.
- Accurate categories and tags, with up to 25 structured features per category.
- List only the languages the UI supports. English is auto-translated into 8 languages.
- Pricing appears only in the Pricing section, with trial and usage terms in full.

### Cited Findings
- Name: 30 characters or fewer, lead with the brand rather than a platform name, avoid implying affiliation, and keep it the same in the TOML and listing. The URL slug follows the name. — [App requirements checklist](https://shopify.dev/docs/apps/launch/app-requirements-checklist)
- Name must not truncate in the nav. — [BFS requirements 4.1.3](https://shopify.dev/docs/apps/launch/built-for-shopify/requirements)
- 4.1.2: the name must be distinct, and not confusingly similar to other apps, brands or Shopify products. — [App Store requirements](https://shopify.dev/docs/apps/launch/shopify-app-store/app-store-requirements)
- Introduction is 100 characters with no keyword stuffing or data claims. Details are 500 characters. Features are 80 characters each. Integrations ("Works with") go up to 6, excluding Shopify itself, other carts unless synced, and Shopify apps unless directly integrated. — [App requirements checklist](https://shopify.dev/docs/apps/launch/app-requirements-checklist)
- Search terms: up to 5, complete words, one idea each. Optimize the title tag and meta description. Up to 25 structured features per category. Categories and tags must be accurate (4.3.5). — [App requirements checklist](https://shopify.dev/docs/apps/launch/app-requirements-checklist), [App Store requirements](https://shopify.dev/docs/apps/launch/shopify-app-store/app-store-requirements)
- Languages: list only the UI-supported languages (4.3.2). The automatic translations are pt-BR, da, nl, fr, de, zh-CN, es and sv. — [App requirements checklist](https://shopify.dev/docs/apps/launch/app-requirements-checklist)
- Install eligibility: specify required sales channels (Online Store) and geographic criteria. Select "Merchant must have online store" if the app embeds features in the Online Store (4.3.1). — [App requirements checklist](https://shopify.dev/docs/apps/launch/app-requirements-checklist), [App Store requirements](https://shopify.dev/docs/apps/launch/shopify-app-store/app-store-requirements)

### Inferences
- Post-purchase pages don't render for non-Online Store orders, so set "requires Online Store" and say so. A good structure is a name like "<Brand>: Post-Purchase Upsell", which stays under 30 characters and keeps the brand first.
- Don't put "Shopify" in the app name or URLs. Submission rejects "Shopify" in app URLs and the contact email.

### Gaps
- I didn't confirm the current exact category or subcategory names for upsell and cross-sell apps in the 2026 taxonomy.
