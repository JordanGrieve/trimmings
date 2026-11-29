# Technical Risk Spikes for a "Provable Reliability" Post-Purchase / Thank-You Upsell App (as of Nov 24, 2026)

Scope: the technical risks of order integrity, billing accuracy, eligibility reporting, attribution, performance, uninstall hygiene and testing. Primary sources are shopify.dev docs and the changelog, retrieved Nov 2026 through the Shopify docs search and fetch tools. Vendor and community sources are labeled. Findings carried over from the earlier note `research_notes/Shopify post purchase upsell viability/technical_feasibility.md` are not repeated in full here. That note covers the beta status, access gate, JWT changeset signing, the 64 KB bundle cap and the Built for Shopify p95 of 500 ms.

## 1. Order integrity: how applyChangeset edits the order, failure modes, and 3PL/fulfilment interaction

### Takeaway
Shopify automatically places a **fulfillment hold on every order going through a post-purchase flow**. The hold is released when the buyer reaches the Order status page, or **1 hour after checkout** if the buyer abandons. This hold is what makes "one order, one parcel" possible, but it only exists on the FulfillmentOrder model. 3PLs or connectors that ignore holds, or that react to order edits by importing a second copy (a documented ShipStation pattern), are the main integrity risk. That risk sits mostly outside the app's code, so the app needs to detect it and give the merchant a compatibility test rather than promise to prevent it.

### Cited Findings
- On the hold, Shopify's docs say:
  - "Shopify places a hold on fulfillment for all orders undergoing a post purchase cross-sell flow."
  - "Holds are released either when the customer visits the Order status page, or after a set amount of time."
  - "If the customer doesn't complete the flow (for example, the customer closes the browser before actioning the post-purchase upsell offer), then the fulfillment hold is lifted one hour after submission of the initial checkout."
  - "Fulfillment holds are only supported using the FulfillmentOrder resource."
  - [shopify.dev: About product offers](https://shopify.dev/docs/apps/build/checkout/product-offers); [shopify.dev: Post-purchase product offers](https://shopify.dev/docs/apps/build/checkout/product-offers/post-purchase)
- Other constraints on the post-purchase page:
  - A buyer can accept **at most 3 post-purchase offers per checkout**.
  - Orders must be at least **$0.50**.
  - Only the **Online Store** channel renders the page.
  - **"Only one app can be selected for post-purchase product offers."**
  - "During extreme load such as flash sales" the page "won't be surfaced, even if the request for the post-purchase page was properly made."
  - [shopify.dev: Post-purchase product offers](https://shopify.dev/docs/apps/build/checkout/product-offers/post-purchase)
- Shop Pay storage: "The Render target can't read data that's stored in the Storage API" written during ShouldRender **when the buyer uses Shop Pay**, because the two targets run on different domains. — [shopify.dev: Post-purchase product offers](https://shopify.dev/docs/apps/build/checkout/product-offers/post-purchase)
- `fulfillmentOrderHold` (Admin GraphQL, 2026-10):
  - Requires the `write_merchant_managed_fulfillment_orders` or `write_third_party_fulfillment_orders` scope, and the user needs the `fulfill_and_ship_orders` permission.
  - Since 2025-01 it can be applied to fulfillment orders that are already on hold. A `handle` is needed for multiple holds.
  - "Each app can place up to 10 active holds per fulfillment order."
  - It can hold specific line items, in which case it returns `remainingFulfillmentOrder`.
  - It supports `notifyMerchant`, `reason` and `reasonNotes`.
  - [shopify.dev: fulfillmentOrderHold](https://shopify.dev/docs/api/admin-graphql/2026-04/mutations/fulfillmentOrderHold)
- AfterSell's fulfillment documentation (vendor) describes the competitor baseline:
  - Post-purchase orders are created "On Hold". The hold releases when the buyer accepts or declines all offers, or after 60 minutes.
  - For closed tabs, "there is no reliable signal that the tab was closed."
  - An optional setting releases holds when the offer timer ends. AfterSell queries the fulfillment orders, releases each hold, and logs an event per release.
  - "Shopify creates a separate fulfillment for accepted upsells," and by default it "is not re-routed through your store's order routing rules," which causes split shipments from different locations. AfterSell's fix is a "Re-run order routing on Aftersell upsells" toggle that needs the merchant-managed and third-party fulfillment-order permissions.
  - ShipStation (direct connection): held orders show quantity 0 in the On Hold tab. After release they move to Awaiting Shipment with updated quantities, and line notes say Shopify adjusted the quantity.
  - Intermediaries such as NetSuite "may need a custom solution." Services that don't respect holds "may fulfill early or create extra fulfillments."
  - AfterSell gives a 3PL test checklist: does the order appear while on hold, is it marked on hold, does it update after release, are the items and quantities correct?
  - [AfterSell docs: Fulfillment (vendor)](https://aftersell.mintlify.app/aftersell/fulfillment.md); [AfterSell help: Why are post purchase items shipped separately (vendor)](https://intercom.help/aftersell/en/articles/9518695-why-are-post-purchase-items-being-shipped-separately)
- ShipStation community reports (user-reported, not official):
  - After an order is edited in Shopify, the next import can **duplicate the order**: the original items at quantity 0 next to the edited items. Removed items can also stay in ShipStation.
  - Users asked ShipStation for explicit support for post-purchase apps (OCU and others) and for Shopify fulfillment holds.
  - [ShipStation community: Duplicate orders importing from Shopify](https://community.shipstation.com/t5/Order-Source-Integrations/Duplicate-Orders-Are-Importing-from-Shopify-Based-Stores/m-p/27769); [ShipStation community: Support for post-purchase upsell apps](https://community.shipstation.com/t5/Feedback/Support-for-Shopify-Post-Purchase-Upsell-Apps-like-OCU-and/m-p/2374); [ShipStation community: Integration with fulfillment holds](https://community.shipstation.com:443/t5/Stores-Carriers-and-Other/Integration-with-Shopify-Fulfillment-Holds-so-I-can-use/m-p/2988); [ShipStation community: Editing line items doesn't reflect](https://community.shipstation.com/t5/Stores-Carriers-and-Other/Editing-and-removing-line-items-in-Shopify-doesn-t-reflect-in/m-p/2761)
- **Same-SKU lines:** adding the same SKU creates a **separate line item** rather than merging quantities, so warehouse integrations have to handle several lines with one SKU. — [Shopify Community thread](https://community.shopify.com/t/multiple-products-in-one-order-shown-for-one-sku/331336)
- Developer-reported changeset failures (community):
  - An accepted offer applied via `applyChangeset` **didn't show on the thank-you page right away**. No confirmed fix. — [community.shopify.dev](https://community.shopify.dev/t/accepted-post-purchase-upsell-offer-not-showing-up-on-ty-page-items/14772)
  - Older reports: `applyChangeset` and `calculateChangeset` returned **500 errors**, which staff attributed to a platform issue. — [community.shopify.com (older)](https://community.shopify.com/t/new-post-purchase-checkout-extension-changeset-500-error/52762); [community.shopify.dev: applyChangeset](https://community.shopify.dev/t/post-purchase-extension-applychangeset/16668)
- Payment capture context (Commerce Components docs, not post-purchase-specific):
  - With manual capture, authorizations are captured with `orderCapture`.
  - "After an authorization has been partially captured, it can no longer be voided."
  - Authorization periods are 7–30 days. Extended authorizations are available.
  - `authorizationExpiresAt` on OrderTransaction is Plus-only.
  - [shopify.dev: GraphQL post-payment](https://shopify.dev/docs/api/commerce-components/pay/graphql-post-payment); [shopify.dev: OrderTransaction](https://shopify.dev/docs/api/admin-graphql/2026-10/objects/OrderTransaction)

### Inferences
- **Charging mechanics (inference; see Gaps):** `applyChangeset` charges the buyer's vaulted card, which is why vaulting is a render precondition. It almost certainly creates an **additional OrderTransaction** on the same order rather than changing the original authorization. On manual-capture stores, the upsell amount probably arrives as a separate authorization that also needs capturing. "Uncaptured upsell payments" would then be a merchant-side ops failure that the app can detect: an order with an app-tagged line item and an outstanding authorization older than N days.
- **Duplicates and doubled quantities** are more likely caused by retries than by the platform:
  - The buyer double-taps Accept.
  - The extension retries `applyChangeset` after a timeout.
  - The `/sign-changeset` endpoint issues two tokens.
  - Mitigations: disable the button after the first press; make the backend issue at most one signed token per (referenceId, offerId) using a unique `jti` stored with a DB uniqueness constraint; never auto-retry `applyChangeset`.
  - Verification: an `orders/updated` reconciler should check that the order has exactly the expected app-tagged lines.
- **"$0 items"** are most plausibly a discount misconfiguration, such as 100% off or a stale price used in `changes`. Mitigation: compute price server-side at signing time and refuse to sign a changeset whose `calculateChangeset` total is 0 unless the offer is explicitly a free gift.
- **Recommended 3PL approach:**
  1. Rely on Shopify's automatic hold.
  2. Optionally add an app-owned hold with a unique `handle`, for merchants whose 3PL imports on `orders/create` but respects holds. Release it after the offer is resolved or after X minutes. A watchdog job should guarantee release so orders are never left stuck.
  3. Re-run routing for upsell-only fulfillment orders, as AfterSell does.
  4. Ship an in-app **"3PL compatibility test"** that places a test order, accepts an upsell and checks the four conditions in AfterSell's checklist.
  5. Show a per-order integrity log: hold placed, hold released, changeset applied, line count verified.

  This is the concrete form of "provable order integrity".
- An app-owned hold adds a failure mode of its own: a forgotten hold blocks shipping. A watchdog and alerting are mandatory if the spike uses one.

### Gaps
- I found no shopify.dev text that states the payment mechanics of `applyChangeset`: whether it makes a new authorization or sale, how it interacts with manual capture, or which transaction `kind` results. The post-purchase API reference page I fetched does not list `applyChangeset` statuses or error codes. **Spike action:** place a test order on a manual-capture dev store, accept an offer, and query `order.transactions{kind,status,gateway,parentTransaction}`.
- I found no primary-source documentation of ShipBob, ShipHero, Shopify Fulfillment Network or Amazon MCF behavior with post-purchase holds. Shopify Fulfillment Network may also be wound down or changed; I did not verify its 2026 status.
- I found no confirmed reports of doubled quantities or duplicate charges caused by `applyChangeset` itself. The risks above are inferred from retry patterns.
- Abakira's and Zipify OCU's own "one order, one parcel" documentation was not retrieved.

## 2. Thank-you page upsells: how items are added after payment

### Takeaway
Thank-you and Order status UI extensions cannot charge the vaulted card. The only documented paths add items by one of these routes:
- **(a)** sending the buyer to a new cart or checkout, which creates a new order and a new payment;
- **(b)** the Admin **Order Editing API** (`orderEditBegin` → `orderEditAddVariant` → `orderEditCommit`). That leaves an outstanding balance, and when `notifyCustomer: true`, Shopify **emails an invoice** rather than charging.

Both are weaker than post-purchase one-click for order integrity and conversion.

### Cited Findings
- `orderEditCommit`: "When an edit leaves a balance for the customer to pay, `notifyCustomer: true` sends an invoice instead, and `successMessages` includes `Invoice sent`." — [shopify.dev: orderEditCommit (2026-10)](https://shopify.dev/docs/api/admin-graphql/2026-10/mutations/orderEditCommit)
- Thank-you and Order status extensions run on all plans, from Basic upward. Script tags on Order status stopped on Aug 26, 2026 for non-Plus stores. — see [technical_feasibility.md §2](../Shopify%20post%20purchase%20upsell%20viability/technical_feasibility.md), citing [shopify.dev: Order status script tags](https://shopify.dev/docs/apps/build/online-store/script-tag-deprecation/order-status)
- Order-editing apps such as "Postsell: Order Editing Upsell" and "Order Editing" market upsell-via-order-edit, which shows the pattern is commercially used. — [Shopify App Store: Postsell](https://apps.shopify.com/ebb); [Shopify App Store: Order Editing](https://apps.shopify.com/order-editing)

### Inferences
- **New checkout (cart permalink or Storefront cart):**
  - Clean payment: a fresh authorization through the normal checkout.
  - Integrity cost: a **second order and a second parcel** unless the merchant merges them.
  - Attribution is easy through cart attributes, line properties or a discount code. This is the safest route for "accurate billing", because the upsell revenue is a distinct order.
- **Order edit plus invoice:**
  - It keeps one order, but the order sits with an **outstanding balance** until the buyer pays.
  - The existing hold or 3PL import may already have happened, since the thank-you page is after the post-purchase hold releases.
  - Unpaid edits create integrity risk: items could ship unpaid unless the app holds the fulfillment order until payment.
  - It also needs `write_order_edits` and Admin API calls from the backend, triggered by the extension.
- For a "provable reliability" positioning, the safer default is **new checkout for thank-you offers**. The order edit flow should be opt-in, with an automatic app-owned hold on the new line items until the payment transaction succeeds.

### Gaps
- I didn't verify whether the 2026-10 checkout or customer-account UI extension APIs expose any "add to order" or one-click charge on the thank-you page, or whether the hold is visible to the thank-you page.
- I did not retrieve ReConvert's, AfterSell's or Zipify's docs on how their thank-you-page offers pay.

## 3. Billing ledger accuracy on Shopify App Pricing

### Takeaway
Shopify App Pricing (renamed from Managed Pricing, **May 12, 2026**) bills usage through the **App Events API**:
- Each event carries a numeric `value`, which is a quantity applied to a meter, and an `idempotency_key` that is enforced **permanently** for billing events.
- **Negative values reverse usage.**
- The timestamp **must fall within the current billing cycle**.
- Responses are **202 Accepted with asynchronous validation only**: there are no synchronous billing errors and no webhooks for billing failures.
- **"Usage caps aren't currently supported,"** so any monthly cap has to be enforced by the app.

### Cited Findings
- Changelog entry, May 12, 2026:
  - Shopify App Pricing replaces Managed Pricing as the default.
  - Usage-based billing runs through the App Events API, with fixed, graduated and volume structures.
  - It "Supports negative reporting for automatic charge corrections."
  - It adds an **Active Subscription API** (status persists beyond uninstall) and a **Historical API** (installs, uninstalls, charges, credits and usage).
  - The Billing API is now "legacy."
  - [shopify.dev changelog: Shopify App Pricing](https://shopify.dev/changelog/posts/shopify-app-pricing-charge-for-usage-recurring-subscriptions-or-both)
- App Events API request schema (2026-07):
  - Fields: `shop_id`, `event_handle` (matched to a meter handle), `timestamp` (not more than 5 minutes in the future), `idempotency_key` (64 characters max) and `attributes`.
  - For billing, "the `value` field is required and specifies the quantity to apply to the meter."
  - "Billing events outside the current cycle currently reject with RESULT_STATUS_FAILURE."
  - Up to 15 attribute keys, scalars only, **no PII**, and **no batching**.
  - [shopify.dev: App Events API reference](https://shopify.dev/docs/api/app-events/2026-07)
- App Events API idempotency, responses and limits:
  - "For billing events, idempotency is enforced permanently." A replay returns the original response with `Idempotent-Replay: true`. `409` means the same key is still processing.
  - "A `202` response means Shopify received the request — it doesn't confirm that billing validation passed." Billing errors show only in the Dev Dashboard Logs, under the type "App Billing Event".
  - Rate limit: **500 requests per second per app**.
  - Auth: client-credentials token from `https://api.shopify.com/auth/access_token`, valid for 60 minutes. A `User-Agent` header is required.
  - [shopify.dev: App Events API reference](https://shopify.dev/docs/api/app-events/2026-07)
- Usage-charge setup page:
  - "send a negative value to reverse usage" (listed under the `INVALID_VALUE` row).
  - "always use a new `idempotency_key` for each distinct charge or reversal."
  - Fractional values are sent as quoted strings, up to 6 decimal places.
  - "The timestamp must fall within the merchant's current billing cycle."
  - Limits: up to **5 meters per plan** and **6 tiers per meter**. Usage is monthly only. **"Usage caps aren't currently supported."**
  - After uninstall, apps have **24 hours** to send remaining events. After that, events are rejected with **`PERIOD_CLOSED`**.
  - [shopify.dev: Setup usage charges](https://shopify.dev/docs/apps/launch/billing/shopify-app-pricing/subscription-billing/setup-usage-charges)
- Plan limits: up to 8 public plans, prices set in USD only, and a merchant charged in a local currency pays the converted amount. Once an app opts in to App Pricing it can't create new recurring charges with the Billing API. — [shopify.dev: Shopify App Pricing](https://shopify.dev/docs/apps/launch/billing/shopify-app-pricing)
- UI extensions on `api_version = "2027-01"` or later can emit app events with `shopify.appEvents.emit()`, with no network access or token needed. — [shopify.dev: About App Events](https://shopify.dev/docs/apps/build/app-events)
- Webhook reliability:
  - Duplicates are possible: deduplicate on `X-Shopify-Webhook-Id`. `X-Shopify-Event-Id` correlates deliveries that came from the same merchant action.
  - Shopify "doesn't guarantee ordering." Order deliveries using `X-Shopify-Triggered-At` or `updated_at`.
  - "Your app shouldn't rely on receiving data from Shopify webhooks… use reconciliation jobs," for example GraphQL queries filtered on `updated_at`.
  - Timeouts: 1 second to connect and 5 seconds for the whole request. Failed deliveries are retried **8 times over 4 hours**. After 8 consecutive failures, subscriptions created through the Admin API are deleted.
  - [shopify.dev: About webhooks](https://shopify.dev/docs/apps/build/webhooks); [shopify.dev: Verify webhook deliveries](https://shopify.dev/docs/apps/build/webhooks/verify-deliveries); [shopify.dev: Delivery structure](https://shopify.dev/docs/apps/build/webhooks/delivery-structure)

### Inferences
- **Revenue-share pricing:** "% of upsell revenue" can be expressed by billing `value = net upsell revenue in USD` against a meter priced at, for example, $0.02 per unit. Because plan prices are USD-only, the app must convert from shop or presentment currency and **record the FX rate used** in its ledger. This is inferred; the docs don't describe percentage pricing explicitly.
- **Proposed ledger design:**
  1. An append-only internal `billing_ledger` table keyed by `(shop, order_id, line_item_id, kind)` with a deterministic idempotency key, for example `sha256(shop|order|line|accept|v1)` truncated to 64 characters.
  2. A reversal row with its own key, `...|refund|<refund_id>`, sends a negative value when `refunds/create` arrives, or when the reconciler finds an app line that was refunded or removed.
  3. Rows are sent from an outbox worker. Because a 202 doesn't confirm validation, a daily job compares the ledger with the **Historical API** or Dev Dashboard data and flags drift.
- **Billing cycle edge:** a refund that arrives after the original cycle closes can't be booked into the closed cycle, because timestamps must be in the current cycle. The reversal goes into the current cycle, so the merchant sees a credit later. Merchant-facing reports must explain this, and the app should consider a refund-grace delay before billing, such as billing accepted revenue after N days. That trade-off needs the founder's decision.
- **Monthly cap:** Shopify has no usage-cap support, so the app keeps a per-shop running total for the cycle. It must compute the cycle boundaries itself, ideally from the Active Subscription API. It sends only `min(value, cap − billed)` and records the suppressed remainder as "uncharged (cap)". Use a per-shop serialized lock, such as a DB row lock, so concurrent workers can't overshoot.
- **Order of handling:** since ordering isn't guaranteed and webhooks can be missed, the reconciler (an hourly query of orders updated since the last run, filtered by app tag or metafield) should be the source of truth for the ledger. Webhooks are only a latency optimization.
- **Uninstall:** on `app/uninstalled`, flush the outbox within 24 hours. Alert if any events remain unsent near the `PERIOD_CLOSED` window.

### Gaps
- I couldn't confirm whether the Historical API exposes per-event billing validation status. It may only show aggregated charges.
- The docs don't say whether a negative value larger than the cycle's positive usage is allowed (a net credit) or rejected.
- I couldn't confirm the exact definition of the billing cycle (the merchant's Shopify bill cycle or the app subscription anniversary) or whether there is a grace window for late events within a cycle.

## 4. Eligibility reporting: identifying orders that could not see the post-purchase page

### Takeaway
Shopify documents a set of ineligibility conditions. Most can be reconstructed after the fact from Admin GraphQL order and transaction data: gateway, payment method or wallet, currency and duties, delivery method, channel and amount. Alongside that, the app can log its own ShouldRender calls and outcomes server-side, since ShouldRender calls the backend. An honest "eligible vs. shown vs. accepted" funnel is buildable, with the caveat that Shopify-side suppression (for example under extreme load) is invisible.

### Cited Findings
- Documented exclusions:
  - Gateways that keep the CVV: Braintree, Payflow Pro, PayPal Payments Pro, Eway.
  - Installment and wallet payments: Klarna, Affirm, Apple Pay, Google Pay, among others.
  - Gift cards and any non-credit-card method.
  - "orders with duties and multiple currencies".
  - "orders for local delivery".
  - No shipping address for subscriptions (for example local pickup).
  - Orders under $0.50.
  - Non-Online Store channels.
  - Extreme load or flash sales.
  - The card must be vaulted.
  - [shopify.dev: Post-purchase product offers](https://shopify.dev/docs/apps/build/checkout/product-offers/post-purchase)
- `destinationCountryCode` being `null` in the post-purchase input means there is no shipping address. — [shopify.dev: Post-purchase product offers](https://shopify.dev/docs/apps/build/checkout/product-offers/post-purchase)
- OrderTransaction fields useful here:
  - `gateway` and `formattedGateway`: the human-readable gateway name.
  - `kind` (OrderTransactionKind).
  - `manualPaymentGateway`, `manuallyCapturable` and `errorCode`.
  - `fees`, which are only present for Shopify Payments.
  - `amountSet` in shop and presentment currencies.
  - `authorizationExpiresAt`, which is Plus-only.
  - [shopify.dev: OrderTransaction (2026-10)](https://shopify.dev/docs/api/admin-graphql/2026-10/objects/OrderTransaction)
- The web pixel `checkout_completed` event includes `transactions`, described as "Certain transactions, such as credit card transactions, may only be present in the checkout_completed event," plus totals and `token`. — [shopify.dev: checkout_completed](https://shopify.dev/docs/api/web-pixels-api/standard-events/checkout_completed)
- Pixel-based analytics on post-purchase report only the initial purchase's event and value. Script-based tools fire only on Order status. — [shopify.dev: Post-purchase product offers](https://shopify.dev/docs/apps/build/checkout/product-offers/post-purchase)

### Inferences
- **Eligibility classifier**, run as a nightly job over orders, assigns one reason code per order:
  - `WALLET` or `BNPL`: from `transactions.paymentDetails` (card wallet type, if exposed) or the gateway name.
  - `GATEWAY_UNSUPPORTED`.
  - `GIFT_CARD_OR_MANUAL`: from `gateway == "gift_card"` or `manualPaymentGateway`.
  - `MULTI_CURRENCY_DUTIES`: presentment currency differs from shop currency and duties are present.
  - `LOCAL_DELIVERY`: from the shipping line or delivery method.
  - `NON_ONLINE_STORE`: from `sourceName` or the channel.
  - `UNDER_MIN`.
  - `ELIGIBLE_NOT_REQUESTED`: no ShouldRender log seen, which is the Shopify-side suppression bucket.
  - `SHOULD_RENDER_FALSE_<reason>`: app rules said no.
  - `SHOWN`, `ACCEPTED` and `DECLINED`.

  The `ELIGIBLE_NOT_REQUESTED` bucket is the honest "unknown" and should be shown as such.
- **ShouldRender logging:** the extension's ShouldRender fetch to `/api/offer` carries `referenceId` and a signed token, so the backend records each call. The outcome (render true or false) is decided by backend data, so it can be logged in the same handler. If the backend is down, there is no log; the extension should fail closed (render false) and that case appears as `ELIGIBLE_NOT_REQUESTED`. Keeping the backend fast matters for this reason.
- Wallet detection: Shopify Payments wallet info is probably available via `paymentDetails` (`CardPaymentDetails.wallet`). The search returned OrderTransaction but not a confirmed wallet field (see Gaps).

### Gaps
- I didn't confirm that `CardPaymentDetails.wallet` (or an equivalent) exists in 2026-10 and gives Apple Pay or Google Pay values. I also didn't confirm whether **Shop Pay** and **PayPal Express** orders get the post-purchase page; Shop Pay appears supported because the Storage API caveat implies it renders.
- I couldn't map how `referenceId` (in post-purchase input) relates to an Admin order ID. The spike needs to confirm it, probably through checkout token or order lookup.
- There is no documented way to learn that Shopify suppressed the page under load.

## 5. Attribution and analytics; protected customer data

### Takeaway
Attribution should use **first-party server logs** (offer view through the ShouldRender and Render calls, accept through sign-changeset) plus **order-line tagging**, rather than pixels: pixels only see the initial purchase on post-purchase. Customer PII (name, email, phone, address) needs **Level 2** protected customer data approval. Since Dec 10, 2025, web pixel payloads null those fields unless the matching scopes are approved.

### Cited Findings
- Protected customer data levels:
  - **Level 0:** no customer data.
  - **Level 1:** "Customer data excluding name, address, phone, and email fields." Request access in the Dev Dashboard and implement the Level 1 requirements.
  - **Level 2:** "Customer data including name, address, phone, or email fields." Request access to the specific fields, implement the Level 1 and Level 2 requirements, and "Participate in data protection reviews."
  - Approval is granted if "the requested data is the minimum amount required."
  - [shopify.dev: Work with protected customer data](https://shopify.dev/docs/apps/launch/protected-customer-data)
- Since **Dec 10, 2025**, web pixel payloads filter PII at runtime by approved scope (`read_customer_name`, `read_customer_email`, `read_customer_phone`, `read_customer_address`, `read_customer_personal_data`). Unapproved fields are `null`. "Non-PII data events will continue to fire normally." Custom pixels are out of scope. — [shopify.dev changelog: Protected customer data scopes required for web pixel PII access](https://shopify.dev/changelog/posts/protected-customer-data-scopes-required)
- In checkout UI extensions, buyer address fields such as name, phone, zip and provinceCode require **Level 2** access. — [shopify.dev: Addresses API (2026-10)](https://shopify.dev/docs/api/checkout-ui-extensions/2026-10/target-apis/checkout-apis/addresses-api)
- App Events from UI extensions (api_version 2027-01 or later, `shopify.appEvents.emit()`) can feed Dev Dashboard logs and merchant-facing **Shopify Analytics**. PII is forbidden in attributes. — [shopify.dev: About App Events](https://shopify.dev/docs/apps/build/app-events); [shopify.dev: App Events API](https://shopify.dev/docs/api/app-events/2026-07)

### Inferences
- An MVP can probably operate at **Level 1**:
  - order IDs, line items and amounts for attribution and billing;
  - no names or emails;
  - targeting by product, collection, cart value and country code, which is exempt in the pixel example ("other address fields exempt").
- Klaviyo or email-based follow-ups would push the app into Level 2 plus data protection reviews. Defer them.
- **GA4 and Klaviyo:** for post-purchase accepts, the reliable path is server-side, for example GA4 Measurement Protocol or Klaviyo server events triggered from the app backend on accept or reconciliation, keyed by order ID. Pixel-only tracking undercounts upsell revenue. These integrations are inferred and not verified against GA4 or Klaviyo docs.
- The `shopify.appEvents.emit()` route from 2027-01 extensions is a promising zero-network way to log "offer viewed" on thank-you surfaces. It is **not** available in the unversioned post-purchase extension (inferred; the docs mention only Checkout and Customer Account UI extensions).

### Gaps
- I didn't verify which order fields (for example `customer.id`, `email`) fall under Level 1 versus Level 2 for Admin API order reads.
- I didn't fetch GA4 or Klaviyo integration docs.

## 6. Performance and reliability

### Takeaway
The hard constraints come from documentation:
- the Built for Shopify checkout bar: **p95 ≤ 500 ms, ≤ 0.1% failures, ≥ 1,000 requests in 28 days**;
- webhook endpoints that respond within **1 second to connect and 5 seconds total**;
- an App Events API limit of 500 rps;
- the post-purchase page being skipped under extreme load, independent of the app.

The rumored "2-second post-purchase network limit" was **not confirmed** in current docs.

### Cited Findings
- Built for Shopify checkout performance: **p95 ≤ 500 ms**, **≤ 0.1% failure rate**, at least 1,000 requests in 28 days. — see [technical_feasibility.md §4](../Shopify%20post%20purchase%20upsell%20viability/technical_feasibility.md), citing [shopify.dev: Built for Shopify requirements](https://shopify.dev/docs/apps/launch/built-for-shopify/requirements)
- Checkout UI extension performance guidance:
  - Keep external requests fast and audit backend response times.
  - Run requests in parallel with `Promise.all`.
  - "set a timeout so a slow upstream doesn't keep the extension hidden indefinitely".
  - Avoid network calls at module scope.
  - [shopify.dev: Checkout UI extension performance](https://shopify.dev/docs/apps/build/checkout/extension-performance)
- Webhook guidance: queue payloads to absorb bursts and respond within 5 seconds. Use Keep-Alive. Cloud event buses (**Google Pub/Sub, Amazon EventBridge**) are supported as delivery targets and "handle these concerns for you". — [shopify.dev: Verify webhook deliveries](https://shopify.dev/docs/apps/build/webhooks/verify-deliveries); [shopify.dev: About webhooks](https://shopify.dev/docs/apps/build/webhooks)
- Post-purchase runs in a web worker. Its code is ES5 and network calls must support CORS. — [shopify.dev: Post-purchase API reference](https://shopify.dev/docs/api/checkout-extensions/post-purchase)
- The checkout UI extension bundle limit is 64 KB. — [shopify.dev: Checkout UI extensions](https://shopify.dev/docs/api/checkout-ui-extensions) (via technical_feasibility.md)

### Inferences
- **Architecture sketch:**
  - **Hot path** (`/api/offer`, `/api/sign-changeset`): a stateless edge or regional function that reads offer config from a cache (Redis or KV) precomputed when the merchant saves offers. No Admin API calls on the hot path. Writes go to an append-only event log asynchronously.
  - **Webhooks:** go to Pub/Sub or EventBridge, which removes the 5-second risk during BFCM, then to workers.
  - **Reconciler and billing outbox:** a scheduled worker with per-shop locks.
  - **Monitoring:**
    - synthetic checks on the offer endpoints;
    - p95 and error-rate SLOs aligned with the BFS thresholds;
    - alerts for "orders with app hold older than X";
    - alerts on billing-ledger drift and webhook delivery failures (Dev Dashboard).
- In ShouldRender, use a client-side timeout of around 1–1.5 seconds and fail closed (render false). That protects the buyer experience and keeps logging honest.
- **BFCM:** load is bursty. Shopify itself may suppress the page under extreme load, so merchant reports should expect lower eligibility on peak days, and the app must not count those orders as its own failures.

### Gaps
- The "2-second network limit" for post-purchase could not be confirmed or refuted from current docs. I found no documented ShouldRender timeout.
- I found no Shopify-published BFCM traffic multipliers for app endpoints.

## 7. Uninstall hygiene

### Takeaway
Mandatory compliance webhooks (`customers/data_request`, `customers/redact`, `shop/redact`) are a review requirement:
- they must return **401 on bad HMAC**;
- they must be acted on within **30 days**.

On `app/uninstalled`, the app must flush billing events within **24 hours** before `PERIOD_CLOSED`. App-created artifacts (holds, discounts, metafields) need explicit cleanup or a design that avoids them.

### Cited Findings
- Every App Store app must subscribe to `customers/data_request`, `customers/redact` and `shop/redact`:
  - It must handle JSON POSTs and return **401 Unauthorized** for an invalid HMAC.
  - Missing or failing compliance webhooks lead to rejection.
  - Requests must be acknowledged with a 2xx and completed within **30 days**.
  - `customers/redact` arrives 5 days after the deletion request.
  - [shopify.dev: Privacy law compliance](https://shopify.dev/docs/apps/build/compliance/privacy-law-compliance)
- `shopify app security check` flags `MISSING_COMPLIANCE_WEBHOOKS`. Compliance webhooks are declared in `shopify.app.toml` with `compliance_topics`. — [shopify.dev: Missing mandatory GDPR compliance webhooks](https://shopify.dev/docs/apps/build/security/app-security-checks/missing-compliance-webhooks)
- Billing: 24 hours after uninstall, events get `PERIOD_CLOSED`. The Active Subscription status "persists beyond uninstall." — [shopify.dev: Setup usage charges](https://shopify.dev/docs/apps/launch/billing/shopify-app-pricing/subscription-billing/setup-usage-charges); [shopify.dev changelog: App Pricing](https://shopify.dev/changelog/posts/shopify-app-pricing-charge-for-usage-recurring-subscriptions-or-both)

### Inferences
- The app loses API access at uninstall, so it **cannot** release its own fulfillment holds afterwards. Any app-owned hold strategy must release holds proactively and keep holds short. Orders held at the moment of uninstall are a real risk. Mitigation: on any uninstall signal, or when the app is disabled in settings, release all app holds first. Verify in the spike whether Shopify removes an uninstalled app's holds automatically.
- Prefer **app-owned metafield namespaces (`$app:`)** and Discount Functions owned by the app, which are removed with the app (verify), over shop-owned artifacts that would be orphaned.
- Subscription cancellation on uninstall is handled by Shopify under App Pricing. The app should keep its internal ledger open until the 24-hour flush is done, then mark the shop closed.

### Gaps
- I didn't confirm which app-created resources Shopify deletes automatically on uninstall (app-owned metafields, discount functions, fulfillment holds).

## 8. Testing and App Review

### Takeaway
Post-purchase works without restriction on development stores. Testing has several catches:
- Bogus Gateway behavior is disputed.
- Local delivery, multi-currency with duties, and wallet payments suppress the page.
- Live-store access needs a separate request with up to 7 days of review.

A test matrix of gateways × wallets × markets on a real-payments store is needed to back up "provable" claims.

### Cited Findings
- Post-purchase extensions "can be used without restrictions in a development store". Live stores need an access request with up to 7 days of review. — [shopify.dev: Build a post-purchase offer](https://shopify.dev/docs/apps/build/checkout/product-offers/build-a-post-purchase-offer) (via technical_feasibility.md)
- Shopify's getting-started tutorial says to enable test orders through the Bogus gateway when testing the post-purchase page. — [shopify.dev: Getting started (older path)](https://shopify.dev/apps/checkout/post-purchase/getting-started-post-purchase-extension) (via search summary; not fetched directly)
- Conflicting vendor claim: AfterSell's testing doc reportedly says Bogus Gateway and $0 test orders don't trigger offers, and that a real vaulted card plus an order of at least $0.50 is needed. — [AfterSell docs: Testing post-purchase offers (vendor)](https://aftersell.mintlify.app/aftersell/testing_post_purchase_offers) (search summary only; conflicts with Shopify's tutorial)
- Community reports of non-rendering in testing:
  - dev store currency and country mismatch (US address);
  - extension not published or released;
  - stale tunnel URL;
  - `orders/paid` not firing with Bogus Gateway.
  - [community.shopify.dev: not showing after payment](https://community.shopify.dev/t/post-purchase-checkout-extensions-not-showing-after-payment/18423); [community.shopify.dev: not working with US address](https://community.shopify.dev/t/post-checkout-extension-not-working-with-us-address/12585); [community.shopify.dev: orders/paid not triggered with Bogus Gateway](https://community.shopify.dev/t/webhook-orders-paid-not-triggered-with-bogus-gateway/5770); [community.shopify.dev: targets do not render on live store](https://community.shopify.dev/t/post-purchase-extension-targets-do-not-render-on-live-store/6880)
- During development, a draft app's plan-selection page may 404 if the dev store's locale and the listing's locale differ. — [shopify.dev: Shopify App Pricing](https://shopify.dev/docs/apps/launch/billing/shopify-app-pricing)

### Inferences
- **Test matrix for the spike:**
  - Bogus card on a dev store.
  - Shopify Payments in test mode on a dev store, if available.
  - A real low-value card on a live Basic store after access approval, refunded afterwards.
  - Shop Pay.
  - Apple Pay or Google Pay (expect skip).
  - PayPal (expect skip).
  - Gift card (expect skip).
  - Multi-currency with duties (expect skip).
  - Local delivery (expect skip).
  - Manual-capture store, to check capture of the upsell authorization.
  - ShipStation test account connected, to check hold, release and quantity behavior.
- **App Review reviewer instructions** should include a dev or test store URL with the app pre-configured and one offer live. Give exact steps: add product X, check out with Bogus card `1` and a domestic address, see the offer, accept it, check the order. Also explain why the page may not appear for wallets, and give a screen recording.

### Gaps
- I didn't find official App Review guidance specific to post-purchase extensions.
- I couldn't resolve the Bogus Gateway conflict from a primary source; the spike should test it directly.
- I didn't confirm whether Shopify Payments test mode is available on dev stores in 2026.
