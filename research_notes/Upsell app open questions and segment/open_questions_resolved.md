# Open questions resolved: Shopify post-purchase / thank-you upsell app, UK solo founder (as of 24 Nov 2026)

Date notes: every source is dated 2025-2026 unless marked **[PRE-2025]**. "Inferences" are my reasoning, not sourced facts.

## Q1. Billing mechanics for usage / "% of revenue" pricing (Billing API vs Shopify App Pricing)

### Takeaway
Since May 2026 the default for public apps has been **Shopify App Pricing**, which replaced Managed Pricing. The GraphQL Billing API, with `appUsageRecordCreate` and `cappedAmount`, still works but Shopify now calls it "legacy". The two models handle refunds differently:
- **Shopify App Pricing:** refunds are netted by sending **negative usage events**, but **usage caps are not supported**.
- **Legacy Billing API:** caps are enforced, but no docs say negative usage records are allowed. Refunds are handled through app credits (`appCreditCreate`, Partner API) or Partner Dashboard refunds.

"% of attributed revenue" works on App Pricing: set up a fixed per-unit meter, where one unit is $1 of attributed revenue, priced at your percentage.

### Cited Findings
**Shopify App Pricing (new default)**
- Changelog, 12 May 2026, quoted: "Shopify App Pricing replaces Managed Pricing as Shopify's default billing solution." Also: "The Billing API continues to function but is now legacy."
  - Apps with no active charges get App Pricing by default and set pricing during app submission.
  - It supports subscriptions, usage, or both. Usage is reported through the App Events API to meters defined in the Partner Dashboard, using fixed, graduated or volume pricing.
  - "Negative reporting is supported for automatic charge corrections."
  - [Shopify changelog](https://shopify.dev/changelog/shopify-app-pricing-charge-for-usage-recurring-subscriptions-or-both)
- The Billing API usage-subscription doc also says: "For public apps, use Shopify App Pricing." — [shopify.dev](https://shopify.dev/docs/apps/launch/billing/subscription-billing/create-usage-based-subscriptions)
- App Pricing usage rules — [shopify.dev setup usage charges](https://shopify.dev/docs/apps/launch/billing/shopify-app-pricing/subscription-billing/setup-usage-charges):
  - Limits: up to 5 active meters per plan and up to 6 tiers per meter.
  - Usage must be billed monthly and can't be combined with yearly-only plans.
  - Quoted: **"Usage caps aren't currently supported."**
  - Reversals: send a negative `value` to reverse usage. A value of zero is rejected (`INVALID_VALUE`).
  - Value format: at most 6 decimal places and 15 integer digits.
  - Idempotency is enforced permanently. Use a new `idempotency_key` for each charge or reversal. After an `INTERNAL_ERROR`, don't resend with a new key; contact Partner Support instead.
  - Event timestamps must fall within the current billing cycle, otherwise they fail with `PERIOD_CLOSED`. After uninstall you have 24 hours to submit remaining events.
  - The API returns 202 on acceptance. Billing failures show only in the Dev Dashboard, with no synchronous error or webhook.
  - Billing API subscriptions return `INVALID_SUBSCRIPTION` if used with App Pricing events.
  - No minimum charge is mentioned.
- Shopify staff answer on percentage pricing (KyleG-Shopify, 22 Oct 2026) — [community.shopify.dev](https://community.shopify.dev/t/shopify-app-pricing-usage-billing-currency-conversion-and-billing-timelines/38950):
  - The developer asked about a 3% commission on order value. Staff said `value` is the usage quantity, and Shopify applies the meter's pricing. Sending a pre-calculated commission would apply the 3% twice.
  - Plan prices are USD only, so convert to USD before submitting. GBP-billed merchants are converted automatically, and the exchange rate includes a small fee.
  - Usage accumulates over the app's own 30-day cycle and is added to the merchant's next Shopify bill. Because the cycles may not line up, one cycle's usage can be split across two bills.
  - The Partner API `activeSubscription` query returns usage quantity and calculated cost.
  - An unexplained delay was reported: events returned SUCCESS but showed as £0.00 three days later.

**Legacy Billing API (`appUsageRecordCreate`, API version 2026-10)** — [shopify.dev](https://shopify.dev/docs/api/admin-graphql/latest/mutations/appUsageRecordCreate)
- `idempotencyKey`: optional, maximum 255 characters, and it prevents duplicate charges. A concurrent request with the same key gets "Another request for the same idempotency key is being processed."
- `price`: `MoneyInput!`. No minimum is documented, and the docs say nothing on whether negative amounts are allowed.
- At the cap: if a new charge "would cause total usage charges in the current billing interval to exceed the capped amount", the mutation returns an error ("Failed to create usage charge"). Shopify does not bill the excess.
- `cappedAmount` is the maximum billed per 30-day cycle. Merchants can change it in admin.
  - Webhooks: `APP_SUBSCRIPTIONS_UPDATE` fires on changes, and `APP_SUBSCRIPTIONS_APPROACHING_CAPPED_AMOUNT` fires at 90%.
  - [shopify.dev](https://shopify.dev/docs/apps/launch/billing/subscription-billing/create-usage-based-subscriptions)
- Credits: the REST ApplicationCredit endpoint is being deprecated. Credits are created with **`appCreditCreate` in the Partner API**, which requires the "View financials" permission, and they apply toward future app purchases. — [Partner API AppCredit](https://shopify.dev/docs/api/partner/latest/objects/AppCredit); [REST ApplicationCredit](https://shopify.dev/docs/api/admin-rest/latest/resources/applicationcredit)
- Credit limits (from an older Shopify blog, may be outdated) **[PRE-2025]**: credits only for charges from the past 30 days, and not more than your receivables. — [Shopify Partners blog](https://www.shopify.com.au/partners/blog/using-the-shopify-api-to-credit-merchants-for-app-charges)
- A community answer says usage charges go on the invoice immediately and can't be edited. The only fixes are a credit or a refund **[PRE-2025]**. — [community.shopify.com](https://community.shopify.com/t/how-to-update-a-usagecharge/331839)

**How competitors bill**
- **Zipify OCU:**
  - Billed on the upsell revenue OCU generates per 30-day cycle, with the lowest tier "as little as $9.95".
  - **"Shopify refunds are not factored into the revenue used to determine the pricing tier."**
  - Plus plan from $950/month (flat fee, 0% of upsell revenue) for $40k+ per cycle. Installs from before 20 Aug 2024 are on legacy pricing.
  - [Zipify help (via search summary)](https://help.zipify.com/en/articles/4571658-plan-billing-for-your-subscription-ocu)
  - Older third-party sources cite $35/month plus 1% of upsell revenue. A review complains about being charged on refunded or cancelled items. — [Shopify App Store reviews](https://apps.shopify.com/reviews/1049327)
- **Kaching Bundles:** revenue-band tiers per third-party listings, which I couldn't verify on the official listing.
  - Starter $14.99 (up to $1k in added sales), Scale $29.99 (up to $5k), Pro $59.99 (up to $10k), with a 7-day trial.
  - [digismoothie](https://www.digismoothie.com/app/kaching-bundles)
- **Essential Upsell:** plan tiers based on attributed revenue, with credits applied automatically on downgrade. See Q2.

### Inferences
- **Bill % of revenue on App Pricing with a fixed per-unit meter.** One unit is $1 (USD) of attributed upsell revenue. Example: price it at $0.0X per unit for X%, or use graduated tiers for sliding rates.
  - Handle refunds or cancellations by sending a negative event within the same cycle.
  - Refunds that land in a later cycle can't be netted against a closed period (`PERIOD_CLOSED`). You'd send the negative in the current cycle, which works if the docs allow negatives against current-cycle totals, but its behaviour if net usage goes below zero is undocumented. Otherwise use a credit.
- With no caps on App Pricing, protect merchants with your own logic, for example by stopping event submission above a self-imposed ceiling. This also matters for review and trust.
- On the legacy Billing API you can cap, but refunds need `appCreditCreate` or a Partner Dashboard refund. A new app has no reason to choose legacy.

### Gaps
- Not documented on either system:
  - Whether a negative event is allowed when it would make net cycle usage negative, or how one is handled when the original charge was in a prior cycle.
  - Whether App Pricing has its own credit API.
  - Whether `appUsageRecordCreate` accepts negative `price`.
- No documented minimum usage charge amount was found.
- When payment is made for usage earnings is unconfirmed: the thread didn't answer whether the up-to-37-day payout delay applies to usage charges.

## Q2. Essential Upsell & Cross Sell full pricing (incl. usage above Growth / $2,500)

### Takeaway
Essential's help article (updated 27 Oct 2026) describes the model but **publishes no prices, tier limits or overage rates**. The Shopify App Store listing URL I tried returned 404. I couldn't verify the "$2,500 Growth plan" and the usage-based charges above it from a primary source.

### Cited Findings
- The old helpscoutdocs domain now redirects (301) to help.essential-apps.com. — [help.essential-apps.com](https://help.essential-apps.com/)
- "How Pricing Plans Work in Essential Upsell & Cross Sell" (last updated 27 Oct 2026) — [Essential help](https://help.essential-apps.com/article/107-how-pricing-plans-work-in-essential-upsell-cross-sell-app):
  - **Free plan:** includes a 14-day trial and requires approving a potential app charge, which is authorisation only. Without approval the store stays on "No plan" and can't publish offers.
  - **"Essential" plan:** required to publish Cart Page Upsell offers.
  - **After the trial:** the plan "adjusts automatically based on the additional revenue the app generates". Upgrades depend only on attributed revenue, not traffic or orders.
  - **Attributed revenue:** the value of products added and bought through the app's add-to-cart buttons in completed orders. For Frequently Bought Together offers, the trigger item is excluded.
  - **Downgrades:** credits are applied automatically.
  - **Billing:** all charges go through Shopify Billing. The page refers users to the in-app Pricing Plans page for prices.

### Inferences
- Essential uses automatic tier escalation driven by attributed revenue, which may come with usage charges above the top tier. That needs a usage/capped subscription, or App Pricing graduated meters, rather than fixed plans alone.

### Gaps
- Exact tier prices, the Growth plan's $2,500 limit, and usage-charge rates or caps above it: not on the help page. The App Store listing (apps.shopify.com/essential-upsell-cross-sell) returned 404; the slug may differ.
- Next step: read the live App Store listing's pricing section, or install on a dev store and check the Pricing Plans page.

## Q3. Express checkout / wallet eligibility for post-purchase offers; wallet share data

### Takeaway
According to Shopify's docs, post-purchase upsell pages **do not render** for:
- wallets (Apple Pay, Google Pay, Amazon Pay)
- BNPL (Klarna, Affirm, Afterpay)
- non-credit-card or gift-card payments
- gateways that need CVV retention (Braintree, Payflow Pro, PayPal Payments Pro, Eway)
- orders outside the Online Store channel, local delivery, no shipping address, duties with multiple currencies, or under $0.50

Shop Pay as a saved card in standard checkout works. Per AfterSell, the accelerated "Buy with Shop Pay" button and Shop Pay Installments do not. Thank-you page extensions work with every payment method.

### Cited Findings
- Shopify post-purchase docs — [shopify.dev](https://shopify.dev/docs/apps/build/checkout/product-offers/post-purchase):
  - Status: still beta. Usable freely on dev stores; live stores need a request for access. The APIs "aren't versioned".
  - Unsupported payment methods: CVN-retention gateways (Braintree, Payflow Pro, PayPal Payments Pro, Eway), and "Klarna, Affirm, AfterPay, Apple Pay, Amazon Pay, or Google Pay". The initial purchase can't use a gift card or any non-credit-card method.
  - Excluded orders: no shipping address, local delivery, duties with multiple currencies, non-Online-Store channels, under $0.50, and delayed order creation during flash sales.
  - Other limits: only one post-purchase app per merchant, up to 3 accepted offers per checkout, and one post-purchase page.
  - Shop Pay is not listed as an exclusion. The only mention is a Storage API quirk with Shop Pay.
- AfterSell docs — [AfterSell payment methods](https://aftersell.mintlify.app/aftersell/payment_methods); [AfterSell troubleshooting](https://aftersell.mintlify.app/aftersell/why_isnt_my_1_click_offer_displaying):
  - **Supported:** "Shop Pay as a saved card in standard checkout", and PayPal Express if Automatic Payments (Reference Transactions) are approved by PayPal.
  - **Not supported:** the accelerated "Buy with Shop Pay" button, Shop Pay Installments, and the PayPal Wallet.
  - "Thank You Page offers are compatible with all payment methods."
  - An older AfterSell article lists Shop Pay as fully supported, so the sources conflict.
- Other vendors document the same limits — [Nosto known limitations](https://docs.nosto.com/shopify/post-purchase-upsell/known-shopify-limitations); [Upsell.com help](https://help.upsell.com/en/article/how-to-fix-post-purchase-pages-not-displaying-on-upsellcom-shopify-12cy0rv/); [GemPages](https://help.gempages.net/articles/post-purchase-supported-payment-methods)
- Community thread title: "Your post-purchase offer doesn't show on half your orders, and nothing tells you which half". — [community.shopify.com](https://community.shopify.com/t/your-post-purchase-offer-doesnt-show-on-half-your-orders-and-nothing-tells-you-which-half/654652)
- Market data:
  - Q3 2026 Shop Pay GMV grew about 50% YoY (earnings call, via ppc.land). — [ppc.land](https://ppc.land/shopify-revenue-gains-32-to-3-7bn-as-ai-referred-orders-rise-3-3x/)
  - Q3 2026 GMV was ~$119B, with Shopify Payments penetration at 68% (up from 65%). — [FourWeekMBA citing 10-Q](https://fourweekmba.com/ai-shopify-filing-shopify-payments-carried-68-of-119b-in-gmv/)
  - Q3 2025 Shop Pay GMV was $29B, up 65%. — [Motley Fool Q3 2025 transcript](https://fool.com/earnings/call-transcripts/2025/11/27/shopify-shop-q3-2025-earnings-call-transcript)

### Inferences
- A rough share: if Q3 2026 Shop Pay is about $43-44B, that's roughly 35-37% of GMV. This is my arithmetic from a 50% growth rate on $29B, not a reported figure. Only part of that is accelerated-button checkout, which post-purchase loses.
- Wallet and BNPL orders are also excluded. A meaningful share of orders, plausibly 30-50% on mobile-heavy DTC stores, may never see a post-purchase page. This range is unsourced.
- The product should therefore pair post-purchase with a thank-you page extension fallback, and show merchants an "eligible orders" metric.

### Gaps
- I found no official Shopify figure for the share of orders paid through express wallets, PayPal or BNPL.
- The Q3 2026 Shop Pay dollar figure wasn't found in primary materials.
- Zipify OCU and ReConvert help docs weren't fetched directly.
- Whether Shopify's docs explicitly exclude the "Buy with Shop Pay" accelerated button: they are silent. AfterSell says it's excluded.

## Q4. UK tax for a solo founder's Ltd

### Takeaway
For FY2026 (from 1 April 2026), Corporation Tax is:
- 19% small profits rate under £50k
- 25% main rate over £250k
- marginal relief between the two (fraction 3/200)

The VAT registration threshold is still £90k (deregistration £88k). Dividend tax rates for 2026/27 rose to 10.75% (basic) and 35.75% (higher); the additional rate stays at 39.35%. The dividend allowance is £500.

Shopify payouts come from Shopify International Ltd (Ireland), per developer reports. If Shopify is the customer, the supply is B2B services to a non-UK business: outside the scope of UK VAT, with input VAT still recoverable. Shopify has never confirmed who the customer is, though.

Shopify charges a **2% Regulatory Operating Fee on UK public app sales**, linked to the UK Digital Services Tax.

R&D: the merged scheme gives a 20% taxable credit. Loss-making R&D-intensive SMEs (30%+ intensity) can use ERIS (86% enhancement, 14.5% payable credit).

### Cited Findings
- Corporation Tax rates for 2026 and 2025, both years identical — [gov.uk, updated 1 Apr 2026](https://www.gov.uk/government/publications/rates-and-allowances-corporation-tax/rates-and-allowances-corporation-tax):
  - Small profits rate: 19% (profits under £50k)
  - Main rate: 25% (over £250k)
  - Marginal relief: limits £50k-£250k, standard fraction 3/200
  - PwC confirms the rates for FY from 1 Apr 2026. — [PwC](https://taxsummaries.pwc.com/United-Kingdom/Corporate/Taxes-on-corporate-income)
  - Note: these limits are divided by the number of associated companies (general knowledge, not fetched).
- VAT thresholds: £90,000 registration (since 1 Apr 2024 and unchanged for 2026/27) and £88,000 deregistration. You must register if rolling 12-month taxable turnover exceeds £90k, or is expected to within the next 30 days. These come from secondary sources; I didn't fetch the gov.uk thresholds page. — [salarytax.uk](https://salarytax.uk/vat-registration-2026-27-thresholds-and-deadlines); [avask](https://avask.com/blog/uk-vat-threshold-2026/)
- VAT place of supply, B2B general rule (VAT Notice 741A, last updated 29 Sep 2022) **[PRE-2025]** — [gov.uk Notice 741A](https://www.gov.uk/guidance/vat-place-of-supply-of-services-notice-741a):
  - The supply is made "where the customer belongs" (s6.3). If outside the UK, the supplier "should not charge UK VAT" and should keep evidence (s2.2).
  - Input tax on such supplies is recoverable if they'd be taxable in the UK (s2.7).
  - A VAT number lets you presume the customer is a business (s2.4).
- Which Shopify entity, and who the customer is:
  - Developers report payouts from **Shopify International Ltd (Ireland)**.
  - A Shopify support agent (Apr 2026) said the partner is "essentially selling your app to Shopify" in Canada.
  - Shopify staff (KyleG, May 2026) declined to confirm buyer identity or reverse charge and referred developers to tax professionals.
  - The Partner Agreement has no merchant-of-record or resale wording (developer observation).
  - [community.shopify.dev thread](https://community.shopify.dev/t/how-should-we-handle-vat-gst-on-shopify-partner-payouts/16592)
  - Staff (Aug 2026) pointed to Partner Agreement s9.2 (Shopify as **billing agent**) and s3.2.3 (partner tax responsibilities). Partner dashboard exports show an empty tax column. — [community.shopify.dev](https://community.shopify.dev/t/tax-payouts-by-shopify-for-our-shopify-app-using-your-built-in-simple-shopify-app-pricing/36845)
- Shopify's "Taxes on Partner sales" page — [help.shopify.com](https://help.shopify.com/partners/getting-started/sales-taxes); [general Partner taxes page](https://help.shopify.com/en/partners/getting-started/getting-paid/taxes):
  - Shopify calculates and remits taxes on app sales where it has a business presence in the merchant's jurisdiction and local law requires it.
  - **A 2% Regulatory Operating Fee applies to UK public app and theme sales, based on the UK Digital Services Tax.**
  - Payments are made through Hyperwallet.
- Partner Agreement, last updated 27 Feb 2026 — [Shopify Partner terms](https://www.shopify.com/partners/terms):
  - "Partners are responsible for all applicable Taxes".
  - The parties named in the visible text are Shopify Inc. (Canada) and Shopify Commerce Singapore.
  - App revenue share: 0% on the first USD $1M (registered developers under $20M App Store revenue), then 15%. There's a $19 registration fee and a 2.9% processing fee.
- Dividends, 2026/27 — [freeagent](https://www.freeagent.com/rates/dividend-tax/); [gov.uk tax on dividends](https://www.gov.uk/tax-on-dividends); [LITRG](https://www.litrg.org.uk/savings-property/tax-savings-and-investments/tax-dividends):
  - Rates: 10.75% basic, 35.75% higher, 39.35% additional (basic and higher each up 2 points).
  - Allowance: £500. It still uses up basic-rate band.
- R&D relief, for accounting periods starting on or after 1 Apr 2024:
  - The merged RDEC is a 20% taxable credit, open to all company sizes.
  - ERIS gives 86% enhancement and a 14.5% payable credit for loss-making SMEs with 30% or more R&D intensity.
  - [gov.uk R&D statistics Sep 2026](https://www.gov.uk/government/statistics/corporate-tax-research-and-development-tax-credit/research-and-development-tax-credits-statistics-september-2026); [gov.uk merged scheme guidance](https://www.gov.uk/guidance/research-and-development-rd-tax-relief-the-merged-scheme-and-enhanced-rd-intensive-support)
  - Software licences and cloud computing are qualifying cost categories. — [Saffery](https://www.saffery.com/insights/articles/rd-merged-scheme); [BDO](https://www.bdo.co.uk/en-gb/insights/tax/innovation-and-research-and-development-tax-incent/r-d-tax-relief-rates-changes-how-it-works-in-practice)

### Inferences
- **VAT:** if Shopify International Ltd (Ireland) or Shopify Inc (Canada) is the customer, app payouts are outside the scope of UK VAT. They wouldn't count toward the £90k taxable-turnover test, though voluntary registration can still recover input VAT.
  - If HMRC instead treated merchants as the customers, UK merchants would be taxable at 20%.
  - Get an accountant's written view. This is the biggest unresolved tax point.
- The 2% UK Regulatory Operating Fee effectively lowers net revenue on UK merchants' charges.
- **Salary vs dividends (general practice, not sourced here):** solo directors typically take a small salary around the NI secondary threshold or personal allowance, with dividends on top. The 2-point dividend rise reduces the dividend advantage. Model it with an accountant.
- **R&D:** a routine Shopify app built with standard tools is unlikely to meet HMRC's "advance in science or technology" test. Genuinely novel ML or attribution work might, so take care because HMRC compliance is strict.

### Gaps
- Shopify hasn't stated officially which entity is the VAT customer for UK app developers.
- I didn't fetch the gov.uk VAT threshold page directly; the figure comes from secondary sources.
- 2026/27 employer NI and Personal Allowance figures were not fetched.
- R&D software eligibility: I didn't fetch HMRC's specific BEIS guidelines.

## Q5. Expiring offline tokens (1 Jan 2027) and other 2026-2027 platform deadlines

### Takeaway
All **public apps** must use **expiring offline access tokens** (1-hour lifetime, refreshed with a refresh token). Public apps created since 1 Apr 2026 already must.

The latest timeline (27 Oct 2026) has three dates:

| Date | What happens to non-migrated apps |
|---|---|
| 1 Jan 2027 | Delisted and blocked from new installs |
| 15 Jan 2027 | Merchants see an admin warning |
| 1 Apr 2027 | Non-expiring tokens get HTTP 403 |

A new app built on current templates or official libraries should comply automatically.

Other deadlines for an upsell app:
- ScriptTags can't be created or updated after 1 Oct 2026, and storefront ScriptTags stop running on 1 Mar 2027.
- Order-status-page script tags are gone.
- Several items are tied to API version 2027-01.
- The October 2026 security update asks apps to declare `[network_access]`.

### Cited Findings
- Changelog, 20 May 2026 — [shopify.dev](https://shopify.dev/changelog/expiring-offline-access-tokens-required-for-all-public-apps-as-of-january-1-2027):
  - "Starting January 1, 2027, all public apps must use expiring offline access tokens when calling the Admin API."
  - It covers public apps created before 1 Apr 2026. Custom and merchant-created apps aren't affected.
  - Existing tokens can be exchanged in code without a reinstall. Templates and official libraries already handle refresh.
  - Tokens expire in 60 minutes.
- "App security updates October 2026", 27 Oct 2026, updated 3 Nov — [shopify.dev](https://shopify.dev/changelog/app-security-updates-october-2026):
  - Enforcement: 1 Jan 2027 delisting and new-install block, existing installs keep working. 15 Jan 2027 merchant warning. **1 Apr 2027 HTTP 403** for non-expiring tokens.
  - Declare network access in `[network_access]` in `shopify.app.toml`.
  - Optional: IP allowlist, and client-credentials access to recover lost refresh tokens.
  - Run `shopify app security check` before each release.
  - Report incidents to partner-security-reports@shopify.com. You must notify affected merchants.
  - This post supersedes the May post's "authentication errors after 1 Jan" wording.
- Migration guide — [shopify.dev](https://shopify.dev/docs/apps/build/authentication-authorization/migrate-to-expiring-offline-access-tokens); Token FAQ — [community.shopify.dev](https://community.shopify.dev/t/token-expiry-faq/39223)
- ScriptTags — [shopify.dev script tag deprecation](https://shopify.dev/docs/apps/build/online-store/script-tag-deprecation); [order status](https://shopify.dev/docs/apps/build/online-store/script-tag-deprecation/order-status):
  - Order status page script tags: removed for Plus on 28 Aug 2025 and for all others on 26 Aug 2026.
  - No creating or updating script tags after **1 Oct 2026**.
  - Storefront script tags stop running **1 Mar 2027**.
  - Replacement: Thank-you and Order-status UI extensions.
- API versions and protected data:
  - 2026-07 is the latest stable version, supported until at least 1 Jul 2027.
  - 2027-01 is a release candidate. It removes the `automaticDiscounts` query and requires a new `owner_type` on metafield declarations in Checkout and Customer Account UI extensions.
  - [shopify.dev action-required changelog](https://shopify.dev/changelog?action_required=true)
  - Note: the `appUsageRecordCreate` doc page shows 2026-10, so the "latest stable" label conflicts. Each version is supported for about 12 months.
  - Customer Account API use requires Level 1 Protected Customer Data. — [shopify.dev](https://shopify.dev/changelog/protected-customer-data-access-required-to-use-the-customer-account-api)
  - Web pixel PII access requires PCD scopes, enforced from 10 Dec 2025. — [community.shopify.dev](https://community.shopify.dev/t/protected-customer-data-scopes-required-for-web-pixel-pii-access-starting-on-december-10th/25324)
  - Protected customer data requirements — [shopify.dev](https://shopify.dev/docs/apps/launch/protected-customer-data)
- The Partner Program Agreement and API Terms were updated, with action due by 27 Feb 2026 (already past). — [Shopify PPA FAQ](https://help.shopify.com/en/partners/help-support/faq/ppa)

### Inferences
- **What a new app should do:**
  - Use the current Shopify app template and libraries, which give expiring tokens and refresh by default.
  - Store refresh tokens securely and refresh before each 1-hour expiry, including in background jobs and webhooks.
  - Declare `[network_access]`.
  - Use no ScriptTags. Use checkout, post-purchase and thank-you UI extensions plus theme app extensions instead.
  - Request protected customer data (Level 1 minimum, and Level 2 if you read names, emails or addresses) before submission.
  - Target API version 2026-10 or later.

### Gaps
- Refresh-token lifetime and the exact rotation semantics: the migration guide wasn't fetched in full.
- I found no single list of every 2027 deadline.

## Q6. Insurance (PI / tech E&O, cyber) and Partner Agreement requirements

### Takeaway
UK broker prices for a micro software business are low:
- **Professional indemnity:** about £90-£530 a year.
- **Cyber cover:** about £128 a year for £100k.

Neither the Shopify Partner Program Agreement nor its App Developer terms require insurance, as far as I could read. The Agreement caps **Shopify's** liability to you at the fees it paid you in the previous 6 months, and requires **you** to indemnify Shopify. Your exposure is uncapped.

### Cited Findings
- **Simply Business:** PI from about £7.71 a month for up to £1M of cover. The cheapest 10% of software developers paid £92.56 a year or less (Jan-Jun 2026).
  - Example: sole trader, £100k PI plus equipment, £117.37 a year.
  - Example: Ltd company with 2 staff in Leeds, £532.42 a year.
  - [Simply Business](https://www.simplybusiness.co.uk/business-insurance/software-developers-insurance/)
- **Policybee:** PI from £8.14 a month for £100k, and **cyber £10.66 a month for £100k** (hacks, breaches, data loss). — [Policybee](https://www.policybee.co.uk/software-developer-insurance)
- Partner Program Agreement (last updated 27 Feb 2026) — [Shopify Partner terms](https://www.shopify.com/partners/terms):
  - No insurance requirement in the text I reviewed.
  - s8.1: Shopify's liability is limited to "the Fees paid to Partner by Shopify during the six (6) month period immediately preceding the event", and indirect damages are excluded.
  - s8.2: the "Partner agrees to indemnify, defend and hold harmless Shopify and any Shopify Related Entities" for breaches, IP infringement and violations of law.
  - Taxes are the partner's responsibility.
  - The fetch covered the whole document in two parts, but it was summarised by a tool, so verify the clauses directly.
- The October 2026 security post says partners are responsible for fixing security issues and notifying affected merchants. — [shopify.dev](https://shopify.dev/changelog/app-security-updates-october-2026)

### Inferences
- An app that handles order and customer PII (Protected Customer Data, UK GDPR) should consider both PI/tech E&O and cyber. Budget roughly £250-£700 a year combined at £100k-£1M limits for a solo Ltd. This is an estimate from the quotes above.
- Larger Plus merchants may ask for higher limits (£1M-£2M) or certificates in vendor reviews. This is unsourced.
- Since Shopify's liability to you is capped and you indemnify Shopify, your own terms of service should cap your liability to merchants, for example at 12 months' fees.

### Gaps
- No quotes for tech E&O specifically, or for £1M+ cyber limits.
- I found no data on insurer underwriting questions for apps handling e-commerce PII.
- The App Store Requirements and API Terms weren't checked for insurance clauses.
