# Shopify Admin GraphQL Schema Verification (post-purchase / thank-you upsell app)

Method: read-only lookups only. "Schema" = the Shopify MCP `graphql_schema` tool, which checks the server's pinned Admin schema. The tool does not say which API version is pinned. Evidence suggests a stable version no newer than 2026-10: `FulfillmentHold.releaseWarning` appears in the `unstable` docs but not in the pinned schema. "Docs" = shopify.dev pages returned by `search_docs_chunks`. Lookup date: 2026-11-24. Current docs list 2026-10 as the latest stable version, and 2027-01 and unstable pages also exist.

Schema-tool results have no URL. They are cited as [Schema: Type.field](https://shopify.dev/docs/api/admin-graphql/2026-10), which points to the matching reference version.

## Q1. CardPaymentDetails.wallet, gateway fields

### Takeaway
**Confirmed.** `CardPaymentDetails.wallet: DigitalWallet` (nullable) exists. The enum values are `AMAZON_PAY, ANDROID_PAY, APPLE_PAY, FACEBOOK_PAY, GOOGLE_PAY, SHOPIFY_PAY`. The path is `Order.transactions -> OrderTransaction.paymentDetails` (the `PaymentDetails` union) `-> ... on CardPaymentDetails { wallet }`. The required scope is `read_orders` or `read_buyer_membership_orders`. Neither the field nor the object description mentions protected customer data.

### Cited Findings
- `CardPaymentDetails` fields: avsResultCode, bin, company, createdAt, cvvResultCode, expirationMonth, expirationYear, name, number, paymentMethodName, wallet (`DigitalWallet`). The `wallet` description is "Digital wallet used for the payment." — [Schema: CardPaymentDetails](https://shopify.dev/docs/api/admin-graphql/2026-10/objects/CardPaymentDetails)
- `DigitalWallet` ENUM values: AMAZON_PAY, ANDROID_PAY, APPLE_PAY, FACEBOOK_PAY, GOOGLE_PAY, SHOPIFY_PAY — [Schema: DigitalWallet](https://shopify.dev/docs/api/admin-graphql/2026-10/enums/DigitalWallet)
- `PaymentDetails` is a UNION of `CardPaymentDetails | LocalPaymentMethodsPaymentDetails | PaypalWalletPaymentDetails | ShopPayInstallmentsPaymentDetails`. Querying `wallet` needs an inline fragment. PayPal and Shop Pay Installments use separate types and do not appear as `wallet` values. — [Schema: PaymentDetails](https://shopify.dev/docs/api/admin-graphql/2026-10/unions/PaymentDetails)
- CardPaymentDetails "Requires read_orders access scope or read_buyer_membership_orders access scope. Credit card payment information captured during a transaction. Includes cardholder details, card metadata, verification response codes, and the DigitalWallet when used." Pages for 2026-01, 2026-10, 2027-01 and unstable all say the same. — [Docs: CardPaymentDetails 2026-10](https://shopify.dev/docs/api/admin-graphql/2026-10/objects/CardPaymentDetails)
- `OrderTransaction` has `gateway: String`, `formattedGateway: String`, `paymentDetails: PaymentDetails`, `paymentIcon: Image`, `kind`, `status`, `manualPaymentGateway: Boolean!`, `test: Boolean!` and `receiptJson: JSON` — [Schema: OrderTransaction](https://shopify.dev/docs/api/admin-graphql/2026-10/objects/OrderTransaction)
- `Order.paymentGatewayNames: [String!]!` is described as "A list of the names of all payment gateways used for the order. For example, \"Shopify Payments\" and \"Cash on Delivery (COD)\"." — [Schema: Order.paymentGatewayNames](https://shopify.dev/docs/api/admin-graphql/2026-10/objects/Order)

### Inferences
- To detect Apple Pay, Google Pay or Shop Pay, use `transactions { gateway formattedGateway paymentDetails { ... on CardPaymentDetails { wallet paymentMethodName } } }`. `paymentGatewayNames` gives gateway names such as "shopify_payments", not the wallet.
- `ANDROID_PAY` and `FACEBOOK_PAY` look like legacy values. Plan for unknown or legacy enum values.

### Gaps
- The descriptions available did not say whether card fields such as `name`, `number` and `bin` need protected customer data approval. The `paymentDetails` field description on `OrderTransaction` was not pulled.
- The `gateway` and `formattedGateway` field descriptions were not pulled individually.

## Q2. checkoutBranding deprecation; CheckoutAndAccountsConfiguration

### Takeaway
**Confirmed.** `checkoutBranding` is deprecated with the text "Deprecated. Use checkoutAndAccountsConfiguration instead." in 2026-01, 2026-04, 2026-07, 2026-10, 2027-01 and unstable. Its replacement, `checkoutAndAccountsConfiguration(id: ID!)`, and the plural `checkoutAndAccountsConfigurations` exist in the pinned schema. They return `CheckoutAndAccountsConfiguration.branding.designTokens { colors, cornerRadius, typography }`. Scope: `read_checkout_and_accounts_configurations` or `read_checkout_settings`, plus staff and shop feature gates. None of the descriptions I found names "Plus" explicitly. Note: the pinned schema query list for "checkout" or "branding" did not show `checkoutBranding`. The tool probably hides deprecated fields (the execution tools reject deprecated fields).

### Cited Findings
- "checkoutBranding query Deprecated. Use checkoutAndAccountsConfiguration instead. Returns the visual customizations for checkout for a given checkout profile. To update checkout branding settings, use the checkoutBrandingUpsert mutation." Argument: `checkoutProfileId: ID!`. — [Docs: checkoutBranding 2026-10](https://shopify.dev/docs/api/admin-graphql/2026-10/queries/checkoutBranding); the same text appears in [2026-01](https://shopify.dev/docs/api/admin-graphql/2026-01/queries/checkoutBranding), [2026-04](https://shopify.dev/docs/api/admin-graphql/2026-04/queries/checkoutBranding), [2026-07](https://shopify.dev/docs/api/admin-graphql/2026-07/queries/checkoutBranding), [2027-01](https://shopify.dev/docs/api/admin-graphql/2027-01/queries/checkoutBranding)
- `checkoutBrandingUpsert` mutation is marked "Deprecated" — [Docs: CheckoutBranding unstable](https://shopify.dev/docs/api/admin-graphql/unstable/objects/CheckoutBranding)
- Pinned schema QueryRoot fields matching "checkout": `abandonedCheckouts, abandonedCheckoutsCount, abandonmentByAbandonedCheckoutId, checkoutAndAccountsConfiguration, checkoutAndAccountsConfigurations`. A "branding" search returns nothing. — [Schema: QueryRoot](https://shopify.dev/docs/api/admin-graphql/2026-10)
- `checkoutAndAccountsConfiguration(id: ID!): CheckoutAndAccountsConfiguration` is described as "A checkout and accounts configuration for a shop." — [Schema: QueryRoot.checkoutAndAccountsConfiguration](https://shopify.dev/docs/api/admin-graphql/2026-10/queries/checkoutAndAccountsConfiguration)
- `CheckoutAndAccountsConfiguration` fields: branding, createdAt, editedAt, id, isPublished: Boolean!, name, overrides: [CheckoutAndAccountsConfigurationOverride!]!, updatedAt — [Schema](https://shopify.dev/docs/api/admin-graphql/2026-10/objects/CheckoutAndAccountsConfiguration)
- `CheckoutAndAccountsConfigurationBranding` has `components`, `designTokens` and `surfaces`. `...BrandingDesignTokens` has `colors` (`...BrandingDesignTokenColors`), `cornerRadius` (`...BrandingCornerRadiusVariables`) and `typography` (`...BrandingTypography`). — [Schema](https://shopify.dev/docs/api/admin-graphql/2026-10/objects/CheckoutAndAccountsConfigurationBranding)
- Components include checkbox, choiceList, control, divider, favicon, footer, header, headingLevel1/2/3, main, merchandiseThumbnail and others — [Docs: ...BrandingComponents 2026-10](https://shopify.dev/docs/api/admin-graphql/2026-10/objects/CheckoutAndAccountsConfigurationBrandingComponents)
- Access: "Requires read_checkout_and_accounts_configurations access scope or read_checkout_settings access scope. Also: User must have manage_checkout_settings permission and shop must have access to the checkout and accounts editor as well as the contextualized checkouts and customer accounts feature. When modifying configuration overrides, user must have view_markets and create_and_edit_markets permissions." — [Docs: ...BrandingComponents 2026-07](https://shopify.dev/docs/api/admin-graphql/2026-07/objects/CheckoutAndAccountsConfigurationBrandingComponents); [...BrandingCheckoutComponents 2027-01](https://shopify.dev/docs/api/admin-graphql/2027-01/objects/CheckoutAndAccountsConfigurationBrandingCheckoutComponents)

### Inferences
- New code should read styling from `checkoutAndAccountsConfigurations` (published one: `isPublished`) → `branding.designTokens`. Expect it to be unavailable on shops without "the checkout and accounts editor" feature, and fall back to defaults.
- The feature gate ("shop must have access to the checkout and accounts editor...") may work like a plan restriction, but the docs do not say it is Plus-only.

### Gaps
- I did not inspect the sub-fields of `...DesignTokenColors`, `...CornerRadiusVariables` and `...Typography`.
- I did not pull the exact query-level description and scope text for `checkoutAndAccountsConfigurations`. The scope quoted above comes from the object pages.
- No plan or Plus statement was found. I did not verify whether `checkoutBranding` is still readable on non-Plus shops.

## Q3. Billing: App Pricing usage events vs appUsageRecordCreate

### Takeaway
**Refuted (as an Admin GraphQL mutation).** The pinned Admin schema has no `appUsageEventCreate`. The only `appUsage*` mutation is `appUsageRecordCreate`, which belongs to the legacy Billing API. Usage billing under Shopify App Pricing goes through a separate **App Events API** (REST-style request schema, `write_global_api_app_events` scope). That API has `idempotency_key`, supports negative reporting, and rejects late events with `PERIOD_CLOSED`. The changelog marks the Billing API (`appSubscriptionCreate`, `appUsageRecordCreate`) as "legacy", but it still works. The schema has no deprecation flag on it.

### Cited Findings
- A search of Mutation fields for "appUsage" returns only `appUsageRecordCreate` — [Schema: Mutation](https://shopify.dev/docs/api/admin-graphql/2026-10)
- `appUsageRecordCreate` args: `description: String!`, `idempotencyKey: String` ("A unique key generated by the client to avoid duplicate charges. Maximum length of 255 characters."), `price: MoneyInput!`, `subscriptionLineItemId: ID!`. Description: "Creates a usage charge for an app subscription with usage-based pricing. The charge counts toward the capped amount limit... If the new charge would cause total usage charges in the current billing interval to exceed the capped amount, then the mutation returns an error." — [Schema: appUsageRecordCreate](https://shopify.dev/docs/api/admin-graphql/2026-10/mutations/appUsageRecordCreate)
- `AppUsagePricingInput` fields: `cappedAmount: MoneyInput!` and `terms: String!` — [Schema: AppUsagePricingInput](https://shopify.dev/docs/api/admin-graphql/2026-10/input-objects/AppUsagePricingInput)
- An `appSubscriptionCreate` example uses `lineItems[].plan.appUsagePricingDetails { terms, cappedAmount { amount, currencyCode } }` together with `appRecurringPricingDetails` — [Docs: appSubscriptionCreate 2026-10](https://shopify.dev/docs/api/admin-graphql/2026-10/mutations/appSubscriptionCreate)
- "Preferred approach: For public apps, use Shopify App Pricing. The Billing API is still supported for existing apps and outlier pricing models..." — [Docs: Create usage-based subscriptions](https://shopify.dev/docs/apps/launch/billing/manual-pricing/subscription-billing/create-usage-based-subscriptions)
- Changelog, May 12 2026: "Managed Pricing is now Shopify App Pricing", "Usage-based billing now possible with App Events API", fixed, graduated and volume structures, and "Supports negative reporting for automatic charge corrections". Also: "Billing API marked as legacy. The Billing API continues to function but is now legacy." — [Changelog: Shopify App Pricing](https://shopify.dev/changelog/posts/shopify-app-pricing-charge-for-usage-recurring-subscriptions-or-both)
- App Pricing limits: up to 5 active usage meters per plan and 6 tiers per meter. Usage must be billed monthly. "Usage caps aren't currently supported". Prices are set in USD only. "Once you opt in to Shopify App Pricing, you can't create new recurring application charges using the Billing API." — [Docs: Shopify App Pricing](https://shopify.dev/docs/apps/launch/billing/shopify-app-pricing)
- PERIOD_CLOSED: "After a merchant uninstalls your app, you have 24 hours to submit any remaining billing events... After 24 hours, the billing period closes and new events are rejected with a PERIOD_CLOSED error." — [Docs: Setup usage charges](https://shopify.dev/docs/apps/launch/billing/shopify-app-pricing/subscription-billing/setup-usage-charges)
- App Events API request body: `shop_id` (GID or numeric string), `event_handle` (≤128 chars, must match a meter handle and is case-sensitive), `timestamp` (ISO 8601, ≤5 min in future; "Billing events outside the current cycle currently reject with RESULT_STATUS_FAILURE"), `idempotency_key` (required, ≤64 chars; 24-hour window, "For billing events, idempotency is enforced permanently") and `attributes` (object; no PII) — [Docs: App Events API 2026-10](https://shopify.dev/docs/api/app-events/2026-10)
- Requirements: "An API key with the write_global_api_app_events scope" — [Docs: Build a Billing Event](https://shopify.dev/docs/apps/launch/billing/shopify-app-pricing/subscription-billing/build-billing-event)

### Inferences
- For a usage-fee pricing model (for example, a percentage of upsell revenue), the 2026 path is App Pricing meters plus App Events API events, not Admin GraphQL. Because "Usage caps aren't currently supported", there is no `cappedAmount`-style merchant protection under App Pricing. The app needs its own guardrails.
- `appUsageRecordCreate`'s idempotency key allows 255 chars, while App Events allows 64. Design keys within 64 chars, for example a hash of order ID and offer ID.

### Gaps
- The exact field that carries quantity or amount inside `attributes` for billing events, and the exact syntax for negative quantities, were cut off in the snippet. Read the App Events API reference page in full.
- I did not pull the `appSubscriptionCreate` field-level deprecation status from the schema. The docs say "legacy", not "deprecated".

## Q4. Order editing; payment for increased totals; customer-facing editing

### Takeaway
**Confirmed** that all listed mutations exist. `orderEditCommit(id, notifyCustomer, staffNote)` returns only `order`, `successMessages` and `userErrors`. **Refuted:** it has no `paymentUrl`. To collect a balance owed, you set `notifyCustomer: true`, and Shopify emails an invoice ("Invoice sent"). The customer-facing option added in 2026-10 is *buyer-requested order edits* (`RequestedOrderEdit`). The changelog scopes it to **removal** of unfulfilled line items only, so it cannot be used for add-ons or upsells.

### Cited Findings
- Mutations matching "orderEdit" in the pinned schema: orderEditAddCustomItem, orderEditAddLineItemDiscount, orderEditAddShippingLine, orderEditAddVariant, orderEditBegin, orderEditCommit, orderEditRemoveDiscount, orderEditRemoveShippingLine, orderEditSetQuantity, orderEditUpdateDiscount, orderEditUpdateShippingLine, requestedOrderEditCreate, requestedOrderEditDecline, requestedOrderEditResolve — [Schema: Mutation](https://shopify.dev/docs/api/admin-graphql/2026-10)
- `orderEditCommit` args: `id: ID!` (CalculatedOrder or edit session), `notifyCustomer: Boolean`, `staffNote: String`. "You can only edit unfulfilled line items. If an edit changes the total order value, then the customer might need to pay a balance or receive a refund." — [Schema: orderEditCommit](https://shopify.dev/docs/api/admin-graphql/2026-10/mutations/orderEditCommit)
- `OrderEditCommitPayload` fields are only `order`, `successMessages: [String!]` and `userErrors`. It has no payment URL. — [Schema: OrderEditCommitPayload](https://shopify.dev/docs/api/admin-graphql/2026-10/payloads/OrderEditCommitPayload)
- "When an edit leaves a balance for the customer to pay, `notifyCustomer: true` sends an invoice instead, and `successMessages` includes `Invoice sent`." — [Docs: orderEditCommit 2026-10](https://shopify.dev/docs/api/admin-graphql/2026-10/mutations/orderEditCommit)
- "If notifyCustomer is set to true, then an email invoice with the updated order information is sent to the customer... You can use the orderEditCommit mutation to send an invoice to the customer that they can use to pay the outstanding balance and complete the order, similarly to how you'd complete draft orders." — [Docs: Edit existing orders](https://shopify.dev/docs/apps/build/orders-fulfillment/order-management-apps/edit-orders)
- Changelog, Oct 1 2026 (version 2026-10): "Buyers can request the removal of unfulfilled line items from an order". Admin API additions: `RequestedOrderEdit`, `requestedOrderEditCreate/Resolve/Decline`, a `requestedOrderEditCalculate` query, `Order.requestedOrderEdits`, `Order.displayRequestedEditStatus` and a `requested_order_edit_status` search filter. Customer Account API additions: `orderRequestEdit` (supports `@idempotent`) and `requestedOrderEditCalculate`. Webhooks: `requested_order_edit/created|resolved|declined`. Scopes: read_orders / write_orders. — [Changelog: buyer-requested order edits](https://shopify.dev/changelog/posts/new-apis-for-buyer-requested-order-edits)
- `requestedOrderEditCreate` "Requires write_orders access scope. Also: The user must have edit_orders permission." Input is `RequestedOrderEditCreateInput { orderId: ID!, lineItems: RequestedOrderEditLineItemsInput! }`. — [Docs](https://shopify.dev/docs/api/admin-graphql/2026-10/mutations/requestedOrderEditCreate); [Schema: RequestedOrderEditCreateInput](https://shopify.dev/docs/api/admin-graphql/2026-10/input-objects/RequestedOrderEditCreateInput)

### Inferences
- An order-edit upsell (staff or app adds a variant after purchase) cannot charge the stored payment method through these APIs. The balance is collected by an invoice email, which adds friction and a possible unpaid balance. That is a material difference from the native post-purchase extension flow, which charges in one click.
- Buyer-requested edits are removal-only, so they do not enable customer-initiated add-on upsells.

### Gaps
- I did not verify whether `orderEditAddLineItemDiscount` or `orderEditBegin` descriptions mention payment or vaulted-card charging, or whether a separate `orderCreateMandatePayment`-style capture of the balance is possible. I did not search for this.
- I did not inspect `RequestedOrderEditLineItemsInput` to confirm that it is removal-only at the schema level.

## Q5. Fulfillment holds

### Takeaway
**Confirmed.** `FulfillmentHoldReason` includes `ONLINE_STORE_POST_PURCHASE_CROSS_SELL` ("The fulfillment hold is applied because of a post purchase upsell offer."). `FulfillmentOrderHoldInput` has a `handle`, and `FulfillmentHold` has `heldByApp`, `heldByRequestingApp` and `handle`. Shopify applies its own post-purchase hold, which is released when the customer visits the Order status page or one hour after checkout.

### Cited Findings
- `FulfillmentHoldReason` values: AWAITING_PAYMENT, AWAITING_RETURN_ITEMS, HIGH_RISK_OF_FRAUD, INCORRECT_ADDRESS, INVENTORY_OUT_OF_STOCK, ONLINE_STORE_POST_PURCHASE_CROSS_SELL, OTHER, UNKNOWN_DELIVERY_DATE — [Schema: FulfillmentHoldReason](https://shopify.dev/docs/api/admin-graphql/2026-10/enums/FulfillmentHoldReason)
- `FulfillmentOrderHoldInput` fields: externalId, fulfillmentOrderLineItems: [FulfillmentOrderLineItemInput!], handle, notifyMerchant, reason: FulfillmentHoldReason! (required), reasonNotes — [Schema](https://shopify.dev/docs/api/admin-graphql/2026-10/input-objects/FulfillmentOrderHoldInput)
- `FulfillmentHold` fields: displayReason, handle, heldByApp: App, heldByRequestingApp: Boolean!, id, reason, reasonNotes. `handle` is "An identifier an app can use to reference one of many holds it applied to a fulfillment order... must be unique among the holds that a single app applies to a single fulfillment order." Unstable also adds `releaseWarning: String`, which is not in the pinned schema. Requires one of read_assigned/merchant_managed/third_party/marketplace_fulfillment_orders. — [Docs: FulfillmentHold 2026-04](https://shopify.dev/docs/api/admin-graphql/2026-04/objects/FulfillmentHold); [unstable](https://shopify.dev/docs/api/admin-graphql/unstable/objects/FulfillmentHold)
- `fulfillmentOrderReleaseHold` with no hold IDs "will continue to release the fulfillment order from being held by releasing it from all holds at once" (discouraged). Apps should pass `holdIds` (2024-10+). — [Changelog: multiple holds](https://shopify.dev/changelog/posts/apply-multiple-holds-to-a-single-fulfillment-order)
- "Shopify places a hold on fulfillment for all orders undergoing a post purchase cross-sell flow. Holds are released either when the customer visits the Order status page, or after a set amount of time... the fulfillment hold is lifted one hour after submission of the initial checkout." The post-purchase extension APIs "aren't versioned". — [Docs: About product offers](https://shopify.dev/docs/apps/build/checkout/product-offers)

### Inferences
- A thank-you-page or order-edit app that wants a similar window must place its own hold with `reason: OTHER` (or another suitable reason), a unique `handle`, and release it by `holdIds`. Whether a third-party app may set `ONLINE_STORE_POST_PURCHASE_CROSS_SELL` itself was not documented in what I found.

### Gaps
- I did not pull the `fulfillmentOrderReleaseHold` argument list from the pinned schema (holdIds, externalId, fulfillmentOrderLineItems). The changelog confirms `holdIds`.
- Restrictions on which apps may use the `ONLINE_STORE_POST_PURCHASE_CROSS_SELL` reason are unverified.

## Q6. Metafield definition access

### Takeaway
**Confirmed with a caveat.** `MetafieldAccessInput` has exactly three sub-fields: `admin` (`MERCHANT_READ | MERCHANT_READ_WRITE`), `storefront` (`NONE | PUBLIC_READ`) and `customerAccount` (`NONE | READ | READ_WRITE`). It has no "checkout" or "post-purchase" access field. Checkout UI extensions read app-owned (`$app`) metafields by declaring them in `shopify.extension.toml` `[[extensions.metafields]]`.

### Cited Findings
- `MetafieldAccessInput` fields: admin (`MetafieldAdminAccessInput`), customerAccount (`MetafieldCustomerAccountAccessInput`), storefront (`MetafieldStorefrontAccessInput`). Enums: Admin = MERCHANT_READ, MERCHANT_READ_WRITE; CustomerAccount = NONE, READ, READ_WRITE; Storefront = NONE, PUBLIC_READ — [Schema: MetafieldAccessInput](https://shopify.dev/docs/api/admin-graphql/2026-10/input-objects/MetafieldAccessInput)
- Checkout UI extensions read app-owned metafields with `useAppMetafields({namespace: '$app', key, type})` after declaring `[[extensions.metafields]] namespace = "$app" key = "..."`. `owner_type` is "optional in 2026-10 and required in 2027-01". — [Docs: Checkout UI Metafields API 2026-10](https://shopify.dev/docs/api/checkout-ui-extensions/2026-10/target-apis/platform-apis/metafields-api)

### Inferences
- For thank-you-page offer config stored in app-owned metafields, declare the metafields in the extension TOML (and set `owner_type` now to be ready for 2027-01). Storefront `PUBLIC_READ` is not needed for checkout extension reads.

### Gaps
- I did not verify the descriptions of `MetafieldAdminAccessInput` values (for example, whether app-owned definitions default to private or merchant-read).
- Post-purchase extension (`Checkout::PostPurchase`) metafield access was not checked. That surface is unversioned and uses a different input-data model.

## Q7. Discount Functions: discountCodeAppCreate / discountAutomaticAppCreate inputs

### Takeaway
**Confirmed.** `DiscountCodeAppInput` has `usageLimit: Int`, `appliesOncePerCustomer: Boolean`, `combinesWith: DiscountCombinesWithInput`, `code`, `startsAt/endsAt`, `context`, `discountClasses`, `functionHandle`, `metafields` and `tags`. `DiscountAutomaticAppInput` has no `usageLimit`, `appliesOncePerCustomer` or `code`. Notably, the pinned schema lists **`functionHandle`** but **no `functionId`** on either input.

### Cited Findings
- `DiscountCodeAppInput` fields: appliesOnOneTimePurchase, appliesOnSubscription, appliesOncePerCustomer, code, combinesWith, context, discountClasses, endsAt, functionHandle, metafields, recurringCycleLimit, startsAt, tags, title, usageLimit — [Schema: DiscountCodeAppInput](https://shopify.dev/docs/api/admin-graphql/2026-10/input-objects/DiscountCodeAppInput)
- `DiscountAutomaticAppInput` fields: appliesOnOneTimePurchase, appliesOnSubscription, combinesWith, context, discountClasses, endsAt, functionHandle, metafields, recurringCycleLimit, startsAt, tags, title — [Schema: DiscountAutomaticAppInput](https://shopify.dev/docs/api/admin-graphql/2026-10/input-objects/DiscountAutomaticAppInput)

### Inferences
- A single-use thank-you code works as `discountCodeAppCreate` with `usageLimit: 1` and `appliesOncePerCustomer: true`, a short `endsAt` window, and `combinesWith` set as needed. Use `context` to restrict to the buyer if supported. Automatic app discounts cannot enforce single use, so per-order gating would have to be done inside the Function, for example by reading metafields.
- Code written against older `functionId` examples will fail validation on the pinned version. Use `functionHandle`.

### Gaps
- I did not inspect `DiscountCombinesWithInput` (expected orderDiscounts, productDiscounts, shippingDiscounts) or `DiscountContextInput` (customer or segment targeting).
- I did not verify whether `functionId` was removed or only deprecated (hidden), or in which version.
- Per-description notes (for example, `usageLimit` semantics) were not pulled.
