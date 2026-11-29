# Technical unknowns: Shopify post-purchase and thank-you page extensions (as of Nov 2026)

Method: Shopify docs MCP (shopify.dev search), direct fetches of shopify.dev, community.shopify.com / community.shopify.dev, and help docs from competitor and 3PL vendors (Aftersell, UpsellPlus, Nosto, ShipHero, WebBee). Verdicts: **Confirmed** = a primary source states it; **Refuted** = a primary source contradicts the claim; **Unclear** = no primary source found, or the sources conflict.

## Q1. Can post-purchase extensions read app-owned metafields, and what exactly is in `inputData`?

### Takeaway
**Confirmed (partly) for metafields, Confirmed for the `inputData` shape.** `inputData` exposes `shop.metafields`, `product.metafields` and `variant.metafields`. Only metafields that the extension requests individually in its configuration file are returned, and the API reference says "public-listed" metafields. No doc confirms that the `$app` (app-owned) namespace works in the legacy post-purchase extension; that `$app` syntax is documented only for checkout UI and customer-account UI extensions. **Unclear for `$app` specifically.** The supported pattern is to fetch from your own backend in ShouldRender (authenticated with `inputData.token`) and store the result with `storage.update()`.

### Cited Findings
- `inputData` contains: `extensionPoint`; `initialPurchase` { `referenceId`, `customerId?`, `destinationCountryCode?`, `totalPriceSet` (MoneyBag), `lineItems[]` { `product` { `id`, `title`, `variant` { `id`, `title`, `metafields` }, `metafields` }, `quantity`, `totalPriceSet`, `sellingPlanId?` } }; `locale`; `shop` { `id`, `domain` (the .myshopify.com domain), `metafields` }; `token` ("JWT representing the input_data payload"); `version` — [Post-purchase API reference](https://shopify.dev/docs/api/checkout-extensions/post-purchase/api)
- Metafield objects have `key`, `namespace`, `value` (string | number) and `valueType` ("integer" | "string" | "json_string"). Only public-listed metafields are available, and "You'll need to individually request which metafields you need in the configuration file." — [Post-purchase API reference](https://shopify.dev/docs/api/checkout-extensions/post-purchase/api)
- `storage` has `initialData` (read-only data from the first load) and `update(data)` — [Post-purchase API reference](https://shopify.dev/docs/api/checkout-extensions/post-purchase/api)
- Shopify's own tutorial does not use metafields. It POSTs to the app server in ShouldRender with `Authorization: Bearer ${inputData.token}` and `referenceId`, verifies the token server-side with `authenticate.public.checkout`, and calls `storage.update(postPurchaseOffer)`. Render then reads `storage.initialData` — [Build a post-purchase offer](https://shopify.dev/docs/apps/build/checkout/product-offers/build-a-post-purchase-offer)
- Known caveat: with Shop Pay, "the Render extension target can't read data that's stored in the Storage API" during ShouldRender, because the two targets run on different domains — [About product offers / limitations](https://shopify.dev/docs/apps/build/checkout/product-offers/post-purchase)
- For checkout UI and customer-account UI extensions (not post-purchase), app-owned metafields are requested in TOML with `namespace = "$app"`. The fully qualified `app--{id}` format "isn't supported". From API 2026-10 each entry takes `owner_type`, which becomes required in 2027-01 — [Checkout Metafields API](https://shopify.dev/docs/api/checkout-ui-extensions/2026-04/target-apis/platform-apis/metafields-api); [Using metafields in checkout](https://shopify.dev/docs/apps/build/checkout/metafields); [Customer account UI extensions config](https://shopify.dev/docs/api/customer-account-ui-extensions/2026-01)
- Thank-you page targets (checkout UI extensions) "can read metafields through the Metafields API, but don't have write access" — [Checkout UI extensions 2026-10](https://shopify.dev/docs/api/checkout-ui-extensions/2026-10)

### Inferences
- For the post-purchase page, do not depend on `$app` metafields. Fetch offer config from your app server in ShouldRender, or use merchant-namespace product/variant metafields listed in TOML. Because of the Shop Pay storage caveat, Render should be able to re-fetch the data if `storage.initialData` is empty.
- The thank-you page extension (`purchase.thank-you.*`) is a modern checkout UI extension, so it can read `$app` metafields declared in TOML.
- `inputData.initialPurchase` has no payment-method field, so the extension cannot see from `inputData` whether the buyer used a wallet. In practice it never needs to, because Shopify skips the page for unsupported methods.

### Gaps
- No doc or community answer confirms or refutes `$app` namespace support in post-purchase `[[extensions.metafields]]`. Test it on a dev store.
- What "public-listed" means for post-purchase (storefront access? a legacy metafield visibility allowlist?) is not defined in current docs.

## Q2. What payment record does `applyChangeset` create? How does it behave with manual capture and declines?

### Takeaway
**Partly Confirmed.** Shopify charges the upsell as an additional payment against the saved payment method. On stores with manual capture, vendor docs say the upsell amount is **authorized but not captured**, separately from the original payment, and has to be captured on its own (for example with a Flow). The error codes are documented. Declines have no dedicated code: the closest documented values are `payment_required` and `unsupported_payment_method`, and the meaning of each code is not documented.

### Cited Findings
- `applyChangeset(changeset: string, options)` returns `ApplyChangesetResult { status: "processed" | "partially_processed" | "unprocessed", errors: ChangesetError[], changesetApplicationsRemaining: number }` — [Post-purchase API reference](https://shopify.dev/docs/api/checkout-extensions/post-purchase/api)
- `ChangesetError.code` values: `payment_required`, `insufficient_inventory`, `changeset_already_applied`, `unsupported_payment_method`, `invalid_request`, `server_error`, `buyer_consent_required`, `subscription_vaulting_error`, `subscription_contract_creation_error`, `subscription_no_shipping_address_error`, `subscription_limit_error`, `order_released_error`, plus a free-text `message`. The page does not explain each code — [Post-purchase API reference](https://shopify.dev/docs/api/checkout-extensions/post-purchase/api)
- `calculateChangeset` returns `processed` with `calculatedPurchase` (`subtotalPriceSet`, `totalPriceSet`, `addedTaxLines`, `updatedLineItems`, `addedShippingLines`, `totalOutstandingSet`), or `unprocessed` with errors — [Post-purchase API reference](https://shopify.dev/docs/api/checkout-extensions/post-purchase/api)
- Max 3 accepted offers per checkout; minimum order $0.50 — [About product offers / limitations](https://shopify.dev/docs/apps/build/checkout/product-offers/post-purchase)
- Manual capture (vendor): "the original payment is captured, but the upsell payment is only authorized". Their Flow "only captures the outstanding upsell amount" and "does not re-capture or double-capture the original order payment". Also "Shopify sometimes needs a moment before the upsell payment can be captured" (their Flow waits 60s). And "Aftersell is not involved in payment authorization or capture … Shopify handles the rest of the payment process." — [Aftersell: Payment capture](https://aftersell.mintlify.app/aftersell/payment_capture)
- A search summary of Aftersell docs says "an additional transaction is created if the customer accepts the … upsell". Undated vendor claim; Aftersell also says Shopify no longer re-runs the edit flow that used to trigger capture — [Aftersell: Payment capture](https://aftersell.mintlify.app/aftersell/payment_capture)
- In the Admin REST Transaction example, the `payment_id` values look like "#1001.1" and "#1001.2", so one order can hold several payment sessions. This is generic, not specific to post-purchase — [Transaction REST](https://shopify.dev/docs/api/admin-rest/2026-04/resources/transaction)
- Third-party claim (Cash App docs): Shopify restricts orders to a single capture, and uncaptured amounts are voided on day 14 after authorization — [Cash App: Shopify manual capture](https://developers.cash.app/docs/merchant/platforms/shopify/shopify-manual-capture)
- Community: 500s from `applyChangeset` / `calculateChangeset` were caused by passing `{newChanges}` instead of `{changes: ...}`; another thread reports an "App is not installed" error from applyChangeset — [community.shopify.dev applyChangeset](https://community.shopify.dev/t/post-purchase-extension-applychangeset/16668); [App is not installed thread](https://community.shopify.dev/t/post-purchase-upsell-applychangeset-error-app-is-not-installed/20846)

### Inferences
- Model the upsell as a second OrderTransaction (an AUTHORIZATION on manual-capture stores, otherwise likely a SALE) on the same order, then reconcile with an `orders/updated` / `order_transactions/create` webhook. Check this on a dev store by querying `order.transactions { kind status amountSet parentTransaction }` after acceptance.
- On manual-capture stores the merchant (or your app, with `write_orders`) must capture the upsell authorization separately. This is a real onboarding issue to surface in the UI.
- Decline handling: treat `status !== "processed"` with `payment_required`, `unsupported_payment_method` or `server_error` as "charge failed". Show a soft message and call `done()`. Do not retry the same changeset, because `changeset_already_applied` exists to block replays.

### Gaps
- No official Shopify doc states the transaction kind (sale vs authorization) created by applyChangeset, or how a card decline is surfaced. Verify by test with Bogus gateway card numbers that simulate declines.
- The meaning of `partially_processed` is undocumented.

## Q3. Can the app tell from Admin GraphQL whether an order was paid with Apple Pay / Google Pay / Shop Pay / PayPal Express / BNPL? Which protected-data level is needed?

### Takeaway
**Confirmed (with limits).** `OrderTransaction.paymentDetails` → `CardPaymentDetails.wallet` (enum `DigitalWallet`: AMAZON_PAY, ANDROID_PAY, APPLE_PAY, FACEBOOK_PAY, GOOGLE_PAY, SHOPIFY_PAY) identifies wallet card payments. `gateway`, `formattedGateway` and `Order.paymentGatewayNames` identify non-card gateways such as PayPal Express and BNPL providers (exact string values are not documented). Order and transaction data needs **Level 1** protected customer data approval. The wallet field is not a name/address/email/phone field, so Level 2 is not needed unless you also read `CardPaymentDetails.name` (cardholder name) or address/email/phone.

### Cited Findings
- `CardPaymentDetails` fields: `avsResultCode`, `bin`, `company`, `createdAt`, `cvvResultCode`, `expirationMonth/Year`, `name` (cardholder), `number` (redacted), `paymentMethodName`, `wallet: DigitalWallet` — [CardPaymentDetails 2026-10](https://shopify.dev/docs/api/admin-graphql/2026-10/objects/CardPaymentDetails)
- `DigitalWallet` values: AMAZON_PAY, ANDROID_PAY, APPLE_PAY, FACEBOOK_PAY, GOOGLE_PAY, SHOPIFY_PAY. Used by `CardPaymentDetails.wallet` and `PaymentSettings.supportedDigitalWallets` — [DigitalWallet enum](https://shopify.dev/docs/api/admin-graphql/2026-10/enums/DigitalWallet)
- `OrderTransaction` has `gateway`, `formattedGateway` ("human-readable payment gateway name"), `paymentDetails: PaymentDetails`, `paymentIcon`, `kind`, `manuallyCapturable`, `parentTransaction`, `errorCode`. It requires `read_orders` (or the marketplace or buyer-membership order scopes) — [OrderTransaction 2026-10](https://shopify.dev/docs/api/admin-graphql/2026-10/objects/OrderTransaction)
- Protected customer data: Level 1 = "Customer data excluding name, address, phone, and email fields". Level 2 = data including those fields. Orders, "transactions" and other data relating to a single customer are protected. Public apps need review for both levels. Custom apps have both "always available". Dev-store-only apps don't need a review request — [Protected customer data](https://shopify.dev/docs/apps/launch/protected-customer-data)
- Post-purchase eligibility (Shopify): the page isn't shown if the customer used "an installment or wallet service", a gift card, or a non-credit-card method. Gateways that need CVV retained (Braintree, Payflow Pro, PayPal Payments Pro, Eway) are unsupported — [About product offers / limitations](https://shopify.dev/docs/apps/build/checkout/product-offers/post-purchase)
- Vendor and community claims conflict on details. Apple Pay, Google Pay, Amazon Pay and Klarna skip the page. Full-payment Shop Pay qualifies, but Shop Pay Installments does not. PayPal Express works only if PayPal "Reference Transactions" / automatic payments are enabled (check for a BillingAgreementID) — [Aftersell payment methods](https://aftersell.mintlify.app/aftersell/payment_methods); [Nosto known limitations](https://docs.nosto.com/shopify/post-purchase-upsell/known-shopify-limitations)
- A post-purchase app developer (community, Jul 2026) claims Apple Pay / Google Pay processed through Shopify Payments "look like regular card orders" and "no app can single them out from the outside". This **conflicts** with the existence of `CardPaymentDetails.wallet` — [Shopify Community thread](https://community.shopify.com/t/your-post-purchase-offer-doesnt-show-on-half-your-orders-and-nothing-tells-you-which-half/654652)

### Inferences
- Query `order { paymentGatewayNames transactions { gateway formattedGateway kind paymentDetails { ... on CardPaymentDetails { wallet company paymentMethodName } } } }`. Classify as: wallet = `wallet != null` (with SHOPIFY_PAY separated out, since Shop Pay is eligible); PayPal / BNPL = gateway string match (e.g. "paypal", "klarna", "afterpay", "shop_pay_installments"). The string values must be collected empirically.
- The community claim is probably out of date, or based on REST/gateway strings rather than `paymentDetails.wallet`. Check against a real Apple Pay order before relying on either.

### Gaps
- Exact `gateway` / `paymentGatewayNames` strings for PayPal Express, Klarna, Afterpay and Shop Pay Installments are not documented.
- Whether `wallet` is reliably filled for Shopify Payments Apple/Google Pay transactions is not confirmed by Shopify.

## Q4. Does the Bogus Gateway trigger post-purchase offers in dev stores? How do developers test in 2026?

### Takeaway
**Confirmed.** Shopify's tutorial tells developers to place test orders through the **Bogus gateway** to see the post-purchase page. Since May 2025, `shopify app dev` supports post-purchase testing without the deprecated Chrome extension. **Exception:** post-purchase subscription testing needs Shopify Payments in test mode.

### Cited Findings
- "Ensure that your store's payment settings allow you to place test orders through the Bogus gateway … Consult the documentation for details related to how you can use Bogus credit card numbers … as well as simulating transaction states." The page appears "after the payment step, but before the Order status page" — [Build a post-purchase offer](https://shopify.dev/docs/apps/build/checkout/product-offers/build-a-post-purchase-offer)
- In the Dev Console (press `p`), "click on the checkout post-purchase link" to test — [Build a post-purchase offer](https://shopify.dev/docs/apps/build/checkout/product-offers/build-a-post-purchase-offer)
- Changelog (May 3, 2025): `shopify app dev` "supports post-purchase checkout extensions without requiring the deprecated Chrome extension". It auto-configures cart permalinks and redirects to the post-purchase page after "Pay now" — [Changelog](https://shopify.dev/changelog/posts/post-purchase-extension-development-without-chrome-extension)
- Subscription tutorial requirement: "You've enabled Shopify Payments in test mode on your dev store." — [Create a post-purchase subscription](https://shopify.dev/docs/apps/build/checkout/product-offers/create-a-post-purchase-subscription)
- Post-purchase works without restrictions on dev stores. Live stores need an access request (Dev Dashboard → App → Settings → Access requests; review takes up to 7 days). Only Plus merchants can install *custom* apps that use post-purchase — [Build a post-purchase offer](https://shopify.dev/docs/apps/build/checkout/product-offers/build-a-post-purchase-offer)
- Production-only failure: ShouldRender returns true but Render never runs. Also, a Plus store with a legacy checkout.liquid skips the step — [community.shopify.dev](https://community.shopify.dev/t/post-purchase-extension-shouldrender-returns-true-but-render-phase-never-executes-production-only/27058); [community.shopify.com](https://community.shopify.com/t/post-purchase-checkout-extension-works-on-dev-store-but-not-rendering-on-live-plus-store/576487)

### Inferences
- Use the Bogus gateway for one-time upsells. Use Shopify Payments test mode for subscriptions and to test wallet detection (Q3), since Bogus can't produce Apple Pay transactions.

### Gaps
- Not confirmed whether Bogus decline-simulation card numbers produce a decline on the *upsell* charge (as opposed to the initial checkout).

## Q5. Is there a documented time limit for post-purchase network calls (the "2-second" claim) or a ShouldRender timeout?

### Takeaway
**Unclear / not documented.** No current Shopify doc, API reference or community thread found gives a ShouldRender timeout or a "2-second" network limit. The only documented timers are the **1-hour fulfillment hold** and the note that, under extreme platform load, the page may not appear.

### Cited Findings
- The limitations page lists no ShouldRender timeout. It says: "Under extreme platform load, the page may not appear even if its request was made correctly." — [About product offers / limitations](https://shopify.dev/docs/apps/build/checkout/product-offers/post-purchase)
- "If the customer doesn't complete the flow … the fulfillment hold is lifted one hour after submission of the initial checkout." — [About product offers](https://shopify.dev/docs/apps/build/checkout/product-offers)
- Shopify's sample code comments say "Preload data from your app server to ensure the extension loads quickly", which is guidance with no number attached — [Build a post-purchase offer](https://shopify.dev/docs/apps/build/checkout/product-offers/build-a-post-purchase-offer)
- JWT spec: Shopify-issued tokens have no `exp`. "Changesets signed before the initial purchase is completed aren't accepted." — [JWT specification](https://shopify.dev/docs/api/checkout-extensions/post-purchase/jwt-specification)

### Inferences
- Treat the "2-second" figure as folklore, or possibly a stale limit from the 2021 beta docs. Design defensively anyway: target a p95 under 500 ms for the ShouldRender fetch, add a client-side timeout via AbortController, and return `{render:false}` on timeout.

### Gaps
- No source settles whether Shopify silently skips the page when ShouldRender is slow. Measure it empirically with a deliberately slow endpoint on a dev store.

## Q6. On uninstall, what does Shopify remove automatically, and what must the app clean up?

### Takeaway
**Partly Confirmed.** Shopify automatically deletes webhook subscriptions and admin links. It deletes **app-owned metafield definitions** and keeps the metafield *values* temporarily, cleaning them up asynchronously with no guaranteed retention period. Post-purchase fulfillment holds are Shopify-managed and auto-release within 1 hour. No source found on the fate of app-created discounts or app-created products/variants (they are believed to persist). **Unclear** for discounts and products.

### Cited Findings
- "When an app uninstalls, Shopify automatically performs cleanup tasks, such as deleting WebhookSubscription objects and admin links associated with the app." — [appUninstall mutation](https://shopify.dev/docs/api/admin-graphql/2026-04/mutations/appUninstall)
- "When a user uninstalls your app, Shopify deletes its app-owned metafield definitions and temporarily retains the metafields and their values without a definition … Cleanup of the retained data runs asynchronously." On reinstall during retention, definitions are recreated with new GIDs. "Shopify doesn't guarantee how long metafields and their values are retained." — [Manage metafield definitions](https://shopify.dev/docs/apps/build/metafields/definitions)
- The same behaviour applies to app-owned metaobjects — [Manage metaobject definitions](https://shopify.dev/docs/apps/build/metaobjects/manage-metaobject-definitions)
- Post-purchase holds use reason `ONLINE_STORE_POST_PURCHASE_CROSS_SELL`. They release on Order status page visit or 1 hour after checkout — [FulfillmentHoldReason](https://shopify.dev/docs/api/admin-graphql/2026-01/enums/FulfillmentHoldReason); [About product offers](https://shopify.dev/docs/apps/build/checkout/product-offers)
- Deleting a Shopify Function from the app (by redeploying without it) permanently deletes it, and it stops running on all shops — [About Shopify Functions](https://shopify.dev/docs/apps/build/functions)

### Inferences
- Before uninstall (or on an "app/uninstalled" signal you can't act on, since the token is revoked), the app cannot clean up. So clean up proactively: offer a "deactivate" button in-app that deletes app-created discounts (`discountAutomaticDelete` / `discountCodeDelete`), hidden "upsell" products/variants, merchant-namespace metafields and any holds the app itself placed with `fulfillmentOrderHold` (holds Shopify places for post-purchase auto-release).
- Function-backed discounts probably stop applying once the app is uninstalled (the function's owner is gone), but this was not confirmed in this research.
- Mandatory privacy webhooks (`shop/redact` after uninstall) govern deleting data on the app side. Not re-verified in this session.

### Gaps
- No Shopify doc found stating whether discounts created by an app (code, automatic or function-backed) are deleted or deactivated on uninstall.
- No doc found on whether products/variants created by the app persist after uninstall (they are expected to persist, since they are merchant catalog data).
- Merchant-namespace (non-`$app`) metafields written by the app are not covered by the auto-cleanup statement.

## Q7. Do ShipBob, ShipHero, Shopify Fulfillment, Amazon MCF and Easyship respect post-purchase holds and pick up order edits?

### Takeaway
**Mixed.** ShipHero: **Confirmed** (first-party changelog). It has an "Import orders with fulfillment holds" setting with a 90-min hold that syncs Shopify's release; if the setting is off, held orders aren't imported until release. ShipBob: **Plausible via a workaround** (vendor docs advise a 1–2 h order-sync delay in ShipBob; no ShipBob first-party doc found). Amazon MCF (WebBee app): **Confirmed by the app vendor**, which has a hold-orders setting for upsell apps. Shopify Fulfillment Network / Shopify Fulfillment and Easyship: **Unclear**, no docs found. ShippingEasy and Brightpearl are reported **incompatible**.

### Cited Findings
- Shopify: "Shopify places a hold on fulfillment for all orders undergoing a post purchase cross-sell flow … Fulfillment holds are only supported using the FulfillmentOrder resource." — [About product offers](https://shopify.dev/docs/apps/build/checkout/product-offers)
- ShipHero changelog: with the setting enabled, "if an order is created with a fulfillment hold (which is common with Post-purchase offers)" it imports with a 90-minute hold. "If the hold is released by Shopify during that time, the hold will be removed in ShipHero as well." If the setting is disabled, held orders "will not be imported into ShipHero" until release (undated) — [ShipHero changelog](https://changelog.shiphero.com/changelog/new-setting-to-download-shopify-orders-with-a-fulfillment-hold)
- UpsellPlus: ShipBob users should set "at least 1 hour or 2 hour" order delay. ShipHero "automatically put it on a hold and then release it". ShipStation: contact support to enable order editing. Brightpearl: "do not support order editing". ShippingEasy: "do not support fulfillment holds which Shopify uses for post purchase". It recommends 60 minutes as a default "remorse" period and 15–30 min offer expiry — [UpsellPlus help](https://help.upsellplus.com/en/article/how-do-post-purchase-offers-affect-fulfillment-holds-1idny5/)
- Nosto: while on hold, "Shopify sets `fulfillable_quantity = 0` for all items". Systems should wait for release, check `fulfillable_quantity > 0`, or add a sync delay — [Nosto help](https://help.nosto.com/en/articles/11573001-avoid-fulfillment-issues-with-post-purchase-upsell)
- WebBee "Amazon MCF" Shopify app has a KB article on holding orders for upselling apps like Zipify — [WebBee KB](https://support.webbeeglobal.com/portal/en/kb/articles/shopify-auto-multi-channel-fulfillment-app-how-to-hold-orders-for-upselling-applications-like-zipify-etc); [App listing](https://apps.shopify.com/shipbyamazonfba)
- Accepting an upsell gives the order 2 (or 3) fulfillments / fulfillment orders — [AMP/Essentials docs](https://essentials-docs.helpscoutdocs.com/article/88-how-post-purchase-upsells-affect-your-order-fulfillment); [UseAMP](https://help.useamp.com/article/1292-what-happens-during-a-post-purchase-upsell)

### Inferences
- 3PLs built on the FulfillmentOrder API with fulfillment-service callbacks, which likely includes Shopify Fulfillment Network, shouldn't receive fulfillment requests for ON_HOLD fulfillment orders. This is not verified for SFN specifically.
- The app should run a merchant-facing "3PL compatibility check" at onboarding: ask which 3PL, and show the matching setting (ShipHero toggle, ShipBob delay, MCF app hold).
- The upsell creates an additional fulfillment order, so 3PLs that import once per order risk split shipments.

### Gaps
- No first-party ShipBob, Easyship, Shopify Fulfillment Network or Amazon (native MCF) documentation found on post-purchase holds or order edits.

## Q8. Is there a rate limit on changeset signing or `calculateChangeset` calls?

### Takeaway
**Unclear / not documented.** No rate limit is documented for `calculateChangeset` / `applyChangeset`, and no community reports of 429s on these calls were found. Changeset JWTs are signed **by your app server** (HS256 with the app secret), so "signing" is limited only by your own infrastructure. The hard limits are business limits: max 3 accepted offers per checkout, `changesetApplicationsRemaining`, and `changeset_already_applied`.

### Cited Findings
- JWT spec: required claims `jti` (UUID recommended), `iss` (app api_key), `sub` (referenceId), `iat`; `exp` optional; HS256 with the client secret. No rate limits or lifetimes are specified — [JWT specification](https://shopify.dev/docs/api/checkout-extensions/post-purchase/jwt-specification)
- `ApplyChangesetResult.changesetApplicationsRemaining`: "How many changesets can still be applied to the initial purchase." — [Post-purchase API reference](https://shopify.dev/docs/api/checkout-extensions/post-purchase/api)
- Max 3 accepted offers per checkout — [About product offers / limitations](https://shopify.dev/docs/apps/build/checkout/product-offers/post-purchase)
- Community threads on changeset errors are about malformed arguments or token claims (500s, audience mismatch), not throttling — [community.shopify.com 500 error](https://community.shopify.com/t/new-post-purchase-checkout-extension-changeset-500-error/52762); [community.shopify.dev token claims](https://community.shopify.dev/t/payload-contains-iss-client-id-sub-referenceid-aud-shopify-changes-array-with-numeric-variantid/34456)

### Inferences
- Debounce `calculateChangeset` on variant/quantity changes, which is good practice anyway. Server-side signing should be idempotent per (referenceId, offerId) with a unique `jti`.

### Gaps
- No official statement either way on throttling of calculate/apply calls.
