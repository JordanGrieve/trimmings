# Spike the billing before selling reliability

**The plan works only if the founder recruits switchers from declining apps with real money and list data, and proves the billing ledger on a dev store before saying "provable" anywhere public.** To get 15–20 qualified interviews, you need about **500–1,000 well-targeted cold contacts**, because a realistic booked-call rate is 2–4%. The cheapest source for that list is one month of **Store Leads Pro at $250**. The $75 Premium plan has no CSV export, and full uninstall history is Enterprise-only at $950 ([Store Leads](https://storeleads.app/)). Interview thank-yous need to rise from the kit's £20/$25 to the **$75–125** norm for B2B interviews ([CleverX](https://cleverx.com/blog/how-to-incentivize-b2b-research-participants-rates-formats-and-best-practices/)). That pushes the sprint's cash cost to about £1,100–1,600, above the "under £1,000" earlier reports assumed. The hardest technical risks all sit at seams the app does not control. On billing, Shopify App Pricing acknowledges usage events with a 202 and validates them later, has **no usage caps**, and accepts reversals only **inside the current billing cycle** ([shopify.dev](https://shopify.dev/docs/apps/launch/billing/shopify-app-pricing/subscription-billing/setup-usage-charges)). On fulfilment, some 3PLs ignore holds or re-import edited orders as duplicates. On the thank-you page, offers cannot charge the buyer's saved card at all. The architecture that meets Built for Shopify's 500 ms p95 bar is shop-keyed Postgres as the system of record, merchant config compiled into app-owned metafields so checkout and thank-you extensions render with no call to the app's backend, one cached, stateless backend path for post-purchase (the only surface that has to call the app), and billing driven by a reconciler and an outbox rather than directly by webhooks. For positioning, most of the reliability story can be promised now if it is worded precisely: Shopify's automatic fulfilment hold, idempotent charges, and an eligibility report that admits what it can't see. Fee reversal across billing cycles, the spending cap, 3PL safety and importers should wait until the spike passes.

## A £250 export and real incentives fill the interview pipeline

### Store Leads Pro is the list; diffing two exports finds the churners

Store Leads fits this job best among the store-intelligence tools. It filters Shopify stores by installed app (including or excluding a given app), app install date, country, estimated monthly sales and category, and it keeps a change log of installs and uninstalls. Its tiers matter for the plan: **Premium ($75/mo) has no CSV export**, Pro ($250/mo) adds CSV export and the API, and Enterprise ($950/mo) is the only tier with "full historical data access" ([Store Leads](https://storeleads.app/)). So the plan needs Pro for one month. The way to find recent churners without paying for Enterprise is to export current ReConvert/Upsell.com, Zipify OCU and AfterSell installs now, export again 4–8 weeks later, and diff the two lists. Store Leads also announced an "uninstalled at" filter in 2020 and has an uninstall-notification feature ([Store Leads blog](https://storeleads.app/blog/2020/01/12/domain-search-by-app-uninstalled-at); [Store Leads FAQ](https://storeleads.app/help/faq/how-to-be-notified-when-app-is-uninstalled)). Check in the UI whether either still works on Pro.

The alternatives are worse value for this job. BuiltWith costs $295–995 a month and is less Shopify-specific ([BuiltWith](https://builtwith.com/plans)). Store Census publishes no dollar prices, and Wappalyzer's $250–850 figures come only from third-party reviews ([Rework](https://resources.rework.com/tools/sales-intelligence/wappalyzer-vs-builtwith)). Koala Inspector checks one store at a time: its free tier gives 15 lookups a month and Premium costs about $22 a month for 220 ([Koala](https://koala-apps.io/koala-inspector-for-shopify/)), so use it to spot-check stores before emailing them, not to build the list.

Two limits shape how to use the export. First, Store Leads says it detects only a subset of app installs ([Store Leads help](https://storeleads.app/help/features/advanced-search)). Post-purchase apps run inside Shopify's checkout extensions and may leave no storefront script, so expect the list to under-count them. Treat the earlier reports' gate of "≥1,500 UK/EU limited companies" as a floor, not an exact count. Second, Store Leads gives only store-level phone numbers and generic inboxes such as info@ and hello@. Named contacts need Apollo or ContactOut. In small UK stores the founder often reads the generic inbox, so start there.

The sales filter needs a proxy for orders. The commitment gate needs stores with at least 300 orders a month. At an assumed $50–70 average order value, that is roughly **$15–20k of estimated monthly sales**. The AOV figure is my assumption, not a sourced one, so confirm order volume in the screener.

### Community rules close the "DM me" route the kit relies on

The Shopify Community forum has the clearest written rules, and they are strict. Promotion, including app recommendations, belongs **only on the "Ask and Offer" board**. Members may not contact others privately without mutual consent, send unsolicited promotional DMs, or ask for contact in replies, because contact details belong in the profile bio. Templated or AI-generated text and cross-posting count as spam ([Shopify Community guidelines](https://community.shopify.com/faq)). Paid research posts do run there. One offered a **$150 gift card** for user research, and another offered 50% off for a two-minute survey on upselling ([$150 GC post](https://community.shopify.com/t/shopify-owners-wanted-for-user-research-project-150-gc/36384); [upselling survey](https://community.shopify.com/t/shopify-merchants-2-min-survey-on-upselling-get-50-off/333746)). The working approach is one transparent post on Ask and Offer that says "paid research, no pitch", with the booking link in the founder's profile bio.

Other communities are narrower. r/shopify is described as strictly promotion-free ([Hive Index](https://thehiveindex.com/communities/r-shopify/)), so message the moderators first. eCommerceFuel reportedly does not admit SaaS vendors ([Unita](https://unita.co/?p=2826)) and is reachable only through a member who will make introductions. I did not verify the current rules for Facebook groups, Slack or Discord communities. Check each one's pinned post before posting.

### Response rates make 500–1,000 contacts the minimum, and incentives must rise

Cold email reply rates have fallen to about **3.4% on average in 2026, down from 8.5% in 2019**, and 1–5% is realistic for a cold audience. Vendors that run Shopify-specific campaigns claim 3–8%, and personalised founder-discovery outreach reportedly reaches 8–15% replies with 2–5% turning into meetings ([Lemlist](https://www.lemlist.com/blog/get-e-commerce-clients-with-cold-outreach); [ModernInbound](https://moderninbound.com/blog/cold-email-for-shopify-app-developers); [Origami](https://origami.chat/blog/email-campaign-shopify-omnichannel-owners-2026)). The Shopify figures are vendor-reported, and the 8–15% figure is anecdotal. No published source gives reply rates for *research* interviews as opposed to sales outreach. One useful rule from the same sources: if replies fall below 2%, fix the list before rewriting the copy.

The thank-you has to match the market rate. A 30-minute B2B interview typically pays **$75–100**, executives get $200–300, and live User Interviews listings pay small-business owners **$125 for 30–60 minutes** ([CleverX](https://cleverx.com/blog/how-to-incentivize-b2b-research-participants-rates-formats-and-best-practices/); [User Interviews listing](https://www.userinterviews.com/projects/DaSZdVkDrA/apply)). A choice-based gift card from Tremendous, Rybbon or Tango avoids brand bias ([Koji](https://www.koji.so/docs/incentive-strategies)). The kit's £20/$25 is a quarter of the norm, and it is competing with a $150 precedent on the very forum the founder will use. Offer **£50–75 (US: $75–100) or the free written post-purchase audit**, at the merchant's choice.

Paid panels make a top-up channel, not a primary one. User Interviews charges **$49 per session pay-as-you-go plus about $45 for B2B targeting**, plus the incentive and a 3% fee on it ([User Interviews pricing](https://www.userinterviews.com/pricing)). That comes to about **$170–200 per completed interview** at a $75–100 incentive. Panel members tend to be generalist "ecommerce managers", so the screener has to ask which apps are installed.

The table shows an estimated plan for about 18 qualified interviews. The channel yields are my estimates built from the benchmarks above.

| Channel | Volume | Cash cost | Rule or constraint | Expected yield (estimate) |
|---|---|---|---|---|
| Store Leads Pro export, cold email to UK limited companies first, then IE/NL/US | 500–700 contacts | $250 (about £195) | PECR: limited companies only; check Companies House; opt-out in every message | 2–4% booked → 10–20 calls |
| Low-star reviewers of ReConvert, OCU and AfterSell, contacted through the store's own contact page | 30–60 stores | £0 | Never reply on the review; say how you found them | Higher than cold (hypothesis) → 3–6 calls |
| Shopify Community Ask and Offer post, booking link in profile bio | 1 post | £0 | No DMs; no contact requests in replies | 0–3 calls |
| r/shopify and r/ecommerce, only with moderator approval | 1–2 posts | £0 | Strict no-promotion rules | 0–2 calls |
| User Interviews top-up with a screener on installed apps | 2–4 sessions | about $170–200 each | Panels are generalist | Guaranteed, lower fit |
| UK Shopify Partner agencies offered a free partner tier or a co-authored benchmark in return for introductions | 10–15 agencies | £0 | No sourced response data | 0–3 introductions |

The cash budget comes to about **£1,100–1,600**. That is Store Leads at about £195, plus 18 interviews where about half choose a £50–75 gift card (£450–675) and the rest choose the audit, plus 2–4 panel top-ups (£270–600). Events don't help in the recruiting window. eCommerce Expo London ran on 23–24 September 2026 ([ExCeL](https://www.excel.london/whats-on/ecommerce-expo-2026)). The next in-person option is the Delivery Conference, listed by aggregators for **9–10 February 2027** in London but not confirmed by the organiser ([Expomap](https://expomap.ru/en/conference/the-delivery-conference/)). It skews towards mid-market and larger merchants.

The timing is also bad: today is 24 November 2026, BFCM week. In my judgement, cold outreach sent between Black Friday and the Christmas shipping cut-off will underperform, and so the Store Leads month should start around 1 December. Run the technical spike during BFCM, export in early December, send the first wave after Cyber Monday's fulfilment backlog clears, and plan the heaviest week of interviews for early January. The **15 January 2027 admin warning** that merchants on non-migrated apps will see is a natural trigger for switching conversations.

### Churn reasons give sharper outreach angles than "fair billing"

ReConvert/Upsell.com churners complain mostly about billing: being charged on **total store order volume** rather than on orders the app touched, **charges continuing after uninstall** ("uninstalled this app months ago and it's still charging me"), and support that sends "several e-mails a day" ([review](https://apps.shopify.com/reviews/1876789); [review](https://apps.shopify.com/reviews/1801062); [review](https://apps.shopify.com/reviews/1846439)). A minority report broken Facebook purchase tracking and an upsell page that "failed to render 4 out of 5 times", which the vendor disputes ([review](https://apps.shopify.com/reviews/1807793); [review](https://apps.shopify.com/reviews/1836604)). Zipify OCU churners report a different set. The app is "far too expensive for larger stores" (July 2026), a percentage fee is taken **even on cancelled or refunded orders** (a 2023 review), and cancelling is hard to find. Others saw conversion fall after install and recover after removal, add-to-cart buttons take more than 10 seconds to load, and failed payments counted as conversions ([2-star reviews](https://apps.shopify.com/zipify-oneclickupsell/reviews?rating=2); [AppNavigator](https://appnavigator.io/app/zipify-oneclickupsell/reviews/?rating=2)).

Match the quotes to their review URLs before quoting any one review, because the search summary linked them in bulk. The useful point is that the complaints map one-to-one onto the product: no billing after uninstall, net-of-refund fees, attribution that counts only captured payments, and no impact on storefront speed. Those make better subject lines than the generic "fair billing" message that Abakira already owns.

Founding customers come from the same calls. Keep the kit's gate of **at least five signed letters of intent from stores with 300+ orders a month**, and keep the founding perk to a 12-month price lock plus hands-on migration. Change the LOI's promises as set out in the positioning section below.

## Four seams carry the technical risk, and a two-week spike tests them

### Billing is the hardest because the promise is entirely the founder's code

Shopify App Pricing became the default on **12 May 2026**, and the old Billing API is now "legacy" ([changelog](https://shopify.dev/changelog/posts/shopify-app-pricing-charge-for-usage-recurring-subscriptions-or-both)). It bills usage through the App Events API. Each event carries a `value` and an `idempotency_key` of up to 64 characters, and idempotency is enforced **permanently**. A negative value reverses usage, and every charge and every reversal needs its own fresh key. The event timestamp must fall within the merchant's current billing cycle, or the event fails. Most importantly, **a 202 response confirms only receipt, not that billing validation passed**: failures appear only in Dev Dashboard logs, and no webhook reports them. The API allows 500 requests per second per app, with no batching ([App Events API](https://shopify.dev/docs/api/app-events/2026-07)). The plan structure adds three more constraints. Plans allow up to **5 meters with 6 tiers each**, billed monthly only; **"usage caps aren't currently supported"**; and after uninstall the app has **24 hours** to send remaining events before they are rejected with `PERIOD_CLOSED` ([setup usage charges](https://shopify.dev/docs/apps/launch/billing/shopify-app-pricing/subscription-billing/setup-usage-charges)). Prices are set in USD only, so the app must convert GBP or EUR upsell revenue and record the exchange rate it used ([App Pricing](https://shopify.dev/docs/apps/launch/billing/shopify-app-pricing)).

Every part of "provable billing" therefore lives in the founder's code: the cap, the conversion to USD, the reversal, the drift check and the flush after uninstall. Three behaviours are undocumented and decide what can be promised: whether a negative event can push a cycle below zero and give the merchant a net credit, whether the Historical API exposes the validation status of individual events or only aggregates, and whether the "billing cycle" means the merchant's Shopify bill or the app subscription's anniversary.

### Order integrity depends on Shopify's hold and on 3PLs that may ignore it

Shopify places a **fulfilment hold on every order going through a post-purchase flow**. The hold is released when the buyer reaches the Order status page, or **one hour after checkout** if the buyer abandons. Holds exist only on the FulfillmentOrder model. The page allows at most **3 accepted offers per checkout**, needs orders of at least $0.50, permits one post-purchase app per shop, renders only on the Online Store channel, and under "extreme load such as flash sales" it "won't be surfaced" ([shopify.dev: post-purchase](https://shopify.dev/docs/apps/build/checkout/product-offers/post-purchase); [shopify.dev: product offers](https://shopify.dev/docs/apps/build/checkout/product-offers)). The failures come from what happens around the hold. AfterSell's documentation shows that Shopify creates a **separate fulfilment for accepted upsells that does not re-run order routing**, which can split shipments across locations; that ShipStation shows held orders at quantity 0 until release; and that services ignoring holds "may fulfill early or create extra fulfillments" ([AfterSell docs, vendor](https://aftersell.mintlify.app/aftersell/fulfillment.md)). ShipStation users report that **an edited Shopify order can import again as a duplicate**, with the original items at quantity 0 ([ShipStation community](https://community.shipstation.com/t5/Order-Source-Integrations/Duplicate-Orders-Are-Importing-from-Shopify-Based-Stores/m-p/27769)). Adding the same SKU creates a separate line item rather than merging quantities ([Shopify Community](https://community.shopify.com/t/multiple-products-in-one-order-shown-for-one-sku/331336)).

The app can add its own hold. `fulfillmentOrderHold` supports a unique handle and up to 10 active holds per app per fulfilment order ([shopify.dev](https://shopify.dev/docs/api/admin-graphql/2026-04/mutations/fulfillmentOrderHold)). An app-owned hold adds a new failure mode, though: a hold the app forgets blocks shipping. And because the app loses API access at uninstall, it probably cannot release its own holds afterwards. That is an inference to verify.

The payment side is also undocumented. The docs fetched for this research don't state whether `applyChangeset` creates a new authorisation or sale, or how it behaves on stores that capture payments manually. The doubled quantities and $0 lines in rival reviews most plausibly come from retries and stale prices, not from the platform: a double-tapped Accept button, an automatic retry, two signed tokens, or a 100% discount. That too is an inference.

### Eligibility can be reconstructed, except for what Shopify hides

Shopify documents which orders can never see the post-purchase page: those paid through gateways that retain the CVV (such as Braintree and Payflow Pro), wallet and instalment payments (Apple Pay, Google Pay, Klarna, Affirm), gift cards, orders with duties and multiple currencies, local delivery, orders without a vaulted card, and channels other than the Online Store ([shopify.dev](https://shopify.dev/docs/apps/build/checkout/product-offers/post-purchase)). A nightly classifier can rebuild most of these reasons from order transaction data such as `gateway`, `manualPaymentGateway`, `amountSet` and the order's source ([OrderTransaction](https://shopify.dev/docs/api/admin-graphql/2026-10/objects/OrderTransaction)). It can combine them with the app's own server log of every ShouldRender call. Two links in the chain are unconfirmed: a field that identifies the wallet, and a mapping from the post-purchase `referenceId` to the Admin order ID. Shopify's suppression under load is invisible to the app. An eligible order with no ShouldRender log therefore has to be reported as **"eligible, not requested: unknown cause"**, not as a failure. Attribution has to come from the app's server logs and from tagging order lines, because pixels on post-purchase report only the initial purchase ([shopify.dev](https://shopify.dev/docs/apps/build/checkout/product-offers/post-purchase)).

### Thank-you offers cannot charge the saved card

Thank-you and Order status UI extensions have no one-click charge. The app has two documented routes. Sending the buyer to a new cart or checkout creates a **second order and a second parcel**. Editing the original order through the Admin Order Editing API leaves an outstanding balance, and with `notifyCustomer: true` Shopify **emails an invoice** instead of charging ([orderEditCommit](https://shopify.dev/docs/api/admin-graphql/2026-10/mutations/orderEditCommit)). The thank-you page appears after the post-purchase hold has been released, so a 3PL may already have imported the order. An unpaid edit could ship before it is paid unless the app holds the new lines. For a reliability-branded app, a new checkout is the safer default. Order editing should be opt-in, with an app-owned hold on the added lines until payment succeeds. Two questions remain unverified: whether 2026-10 extension APIs expose any add-to-order charge, and how rivals' thank-you offers take payment.

### Spike test matrix

Run the spike as two weeks on dev stores, plus one live low-value store once Shopify grants post-purchase access. Post-purchase works without restriction on dev stores. A live store needs an access request, and the review can take up to seven days, so file it on day 1 ([shopify.dev](https://shopify.dev/docs/apps/build/checkout/product-offers/build-a-post-purchase-offer)). Shopify's tutorial says test orders through the Bogus Gateway trigger the page, but AfterSell's documentation says they don't ([AfterSell testing, vendor](https://aftersell.mintlify.app/aftersell/testing_post_purchase_offers)). Test with both.

| # | Area | Test | Pass mark | Unlocks |
|---|---|---|---|---|
| B1 | Billing | Graduated meter at $0 / $0.015 / $0 per $1 unit. Send an accept event; confirm it shows in Dev Dashboard logs and the Historical API | Charged amount matches the ledger to the cent after USD conversion | Per-charge ledger |
| B2 | Billing | Replay the same idempotency key; send a key that is still processing | `Idempotent-Replay: true`; 409; no double charge | "Never charged twice" |
| B3 | Billing | Refund in the same cycle → negative event | Usage reverses; the ledger shows a matching reversal row | Same-cycle reversal |
| B4 | Billing | Refund of an item charged in a previous cycle → negative event dated now | Records what happens: credit applied, net-negative rejected, or partial | Cross-cycle reversal wording |
| B5 | Billing | Negative event larger than the cycle's positive usage | Net credit allowed, or a documented rejection | Merchant credit promise |
| B6 | Billing | Cap: 50 concurrent accepts that cross the cap, with a per-shop row lock | Billed total equals the cap exactly; remainder logged as "uncharged (cap)" | "Never more than $X" |
| B7 | Billing | Uninstall with events still unsent; flush within 24 hours; send one at 25 hours | Flush succeeds; late event gets `PERIOD_CLOSED`; an alert fires | Clean uninstall billing |
| B8 | Billing | Daily drift job: ledger against Historical API | Drift detected when an event is deliberately dropped | Reconciled ledger |
| O1 | Order | Accept an offer; query the order's transactions on auto-capture and on manual-capture stores | Payment mechanics documented; an upsell authorisation still uncaptured after N days is detectable | Payment-integrity checks |
| O2 | Order | Double-tap Accept, force an extension retry, request two sign calls | Exactly one upsell line; second token refused by a unique constraint on its ID | "No duplicate lines" |
| O3 | Order | Offer at a stale or 100% discount | Server refuses to sign a $0 changeset that is not a gift | "No $0 lines" |
| O4 | Order | Confirm Shopify's auto hold; abandon the tab; time the release | Hold present; released at about 60 minutes | Hold claim |
| O5 | Order | ShipStation trial connected: accept, decline, abandon; edit the order | Single order, correct quantities, no duplicate import | 3PL compatibility test |
| O6 | Order | Multi-location store: does the upsell fulfilment re-run routing? | Behaviour recorded; fix built if needed | "One parcel" scope |
| O7 | Order | Same-SKU upsell | Separate lines confirmed; warehouse export handled | Integrity log |
| O8 | Order | App-owned hold placed, then app uninstalled | Records whether Shopify clears it; watchdog releases holds before uninstall | Whether to use app-owned holds at all |
| E1 | Eligibility | Bogus card, real card on live store, Shop Pay, Apple/Google Pay, PayPal, gift card, multi-currency with duties, local delivery, POS | Show/skip recorded for each; classifier reason matches | Eligibility report |
| E2 | Eligibility | Find the wallet field and the `referenceId` → order ID mapping | Both resolvable, or a "possibly ineligible" bucket designed | Report precision |
| E3 | Eligibility | Backend down: extension times out after 1–1.5 s | Renders nothing; order recorded as "eligible, not requested" | Honest unknown bucket |
| T1 | Thank-you | New-checkout offer and order-edit offer | Second order and parcel, or an invoice and unpaid balance, recorded; hold on edited lines works | Thank-you wording |
| P1 | Performance | Can post-purchase read `$app` metafields? | Yes removes `/offer` from the hot path; No keeps it | Architecture choice |
| P2 | Performance | Load-test `/offer` and `/sign` at 10–20× expected peak | p95 under 300 ms end to end; errors ≤0.1% | BFCM readiness |
| U1 | Uninstall | Uninstall; check app metafields, discounts and holds; compliance webhooks return 401 on bad HMAC | Records what remains; `shopify app security check` passes | Clean-uninstall claim |

Tests B4, B5, O1, O5, O8, E2 and P1 cover behaviour the documentation does not settle, so they decide the positioning. The rest confirm documented behaviour.

## Shop-keyed Postgres, compiled metafields and one cached hot path

### Use top-level, shop-keyed tables, not nested per-shop stores

Use Postgres as the system of record, and make `shop_id` the first column of every primary key and index. Shopify's React Router template defaults to SQLite through Prisma. Shopify warns that SQLite can be slower for large databases, needs a shared volume when several containers run, and can be wiped on hosts that sleep containers ([deploy guide](https://shopify.dev/docs/apps/launch/deployment/deploy-to-hosting-service)). Switch to Postgres before writing any feature.

Session storage must persist the fields for expiring offline tokens. From **1 January 2027**, public apps still using non-expiring tokens are delisted and blocked from new installs, and their Admin API requests are rejected from **1 April 2027** ([security check](https://shopify.dev/docs/apps/build/security/app-security-checks/expiring-offline-token)).

Top-level tables keyed by shop beat nested per-shop collections for this app, for three reasons (my engineering judgement, not a sourced benchmark). Erasure becomes one statement: the `shop/redact` webhook arrives 48 hours after uninstall carrying `shop_id` ([privacy compliance](https://shopify.dev/docs/apps/build/compliance/privacy-law-compliance)), so `DELETE … WHERE shop_id = $1` handles it, whereas nested Firestore subcollections need recursive deletes. Cross-shop jobs stay simple: the billing reconciler, drift checks and stuck-hold alerts all scan across shops, which nested stores can do only through collection-group indexes. And nesting buys nothing here, because its main benefit, per-tenant security rules, is irrelevant when only the server touches the data. Per-shop reads are just as fast either way once `shop_id` leads every index.

If the founder prefers Firestore, its hotspot rules matter more than whether collections are nested. Ramp new collections from 500 operations per second, adding 50% every 5 minutes; avoid indexed fields whose values only ever increase, such as timestamps; and never keep a single counter document for offer views ([Firestore best practices](https://firebase.google.com/docs/firestore/best-practices)). In DoiT's test, ignoring the ramp rule left under 5% of writes succeeding ([DoiT](https://www.doit.com/blog/firestore-scaling-the-500505-rule-and-how-to-test-it)).

The core tables follow from the spike. All of them are keyed by `shop_id` first, which is my design inference:

| Table | Key / constraint | Purpose |
|---|---|---|
| `shops`, `sessions` | `shop_id` | Plan, cycle boundaries, cap, uninstall time; Prisma sessions with refresh-token fields |
| `offers`, `offer_rules`, `offer_candidates` | `(shop_id, offer_id)` | Merchant config and the 1–3 candidate variants per trigger |
| `config_versions` | `(shop_id, version)` | Compiled bundle, metafield digest, cache key |
| `collection_membership` | `(shop_id, collection_id, product_id)` | Only for collections that offers use |
| `pp_requests` | `(shop_id, reference_id)` | ShouldRender log and outcome, used by the eligibility funnel |
| `sign_tokens` | unique `(shop_id, reference_id, offer_id)` and token ID | At most one signed changeset per offer |
| `upsell_lines` | `(shop_id, order_id, line_item_id)` | Amount in presentment currency and USD, exchange rate, status |
| `billing_ledger` | unique `idempotency_key`; append-only | Accept, refund-reversal and cap-suppressed rows; send state; Shopify status |
| `order_eligibility`, `integrity_log` | `(shop_id, order_id)` | Reason code; hold placed or released; changeset applied; line count verified |
| `webhook_receipts` | `webhook_id` | Deduplicates on `X-Shopify-Webhook-Id` |
| `events` (partitioned by day) and `rollups` | `(shop_id, offer_id, day)` | Views, accepts and revenue for the dashboard |

### Compile config into app-owned metafields for every surface except post-purchase

Shopify's checkout guidance is direct: "Store your app's own data in metafields or metaobjects instead of fetching it from your server" ([extension performance](https://shopify.dev/docs/apps/build/checkout/extension-performance)). Checkout and thank-you extensions can read app-owned (`$app`) shop, product, variant and cart metafields that are declared in `shopify.extension.toml`. From API version 2027-01, `owner_type` becomes required in those declarations ([metafields in checkout](https://shopify.dev/docs/apps/build/checkout/metafields)). Thank-you targets can read metafields but cannot write them ([checkout UI extensions](https://shopify.dev/docs/api/checkout-ui-extensions/2026-04)).

The limits shape what goes in. JSON metafields are capped at 128 KB, and Shopify Functions receive **null for any value over 10,000 bytes**. On the write side, `metafieldsSet` writes up to 25 metafields atomically and supports compare-and-set through `compareDigest` ([metafield limits](https://shopify.dev/docs/apps/build/metafields/metafield-limits); [metafieldsSet](https://shopify.dev/docs/api/customer/2026-04/mutations/metafieldsSet)). The sync rule follows: write Postgres first, bump `configVersion`, compile the bundle, write it with `compareDigest`, and bust the cache key in the same job, with a nightly read-back that compares versions. The table sets out what lives where.

| Location | Contents | Why |
|---|---|---|
| Shop metafield `$app:upsell.config` (JSON, under 10 KB if Functions read it) | Active offers, trigger collection and product IDs, candidate variant IDs, discount **percentage** (not absolute price), schedule window, UI copy, `configVersion` | Thank-you and checkout extensions render with no call to the app |
| Product metafield `$app:upsell.offers` | Small pointers from a trigger product to its offer IDs | Lookup without searching the whole bundle |
| Function owner metafield | Up to 100 collection IDs used as input variables for `inAnyCollection` | Per-shop targeting without redeploying the Function |
| Postgres | Source of truth, ledger, logs, membership cache | Durable, queryable, erasable by shop |
| Redis or edge key-value store | `offers:{shopId}:v{n}`, recommendation cache, signing idempotency keys | Post-purchase hot path |
| Partitioned table or OLAP store | Raw view, accept and decline events | Kept off every hot path |

Post-purchase is the exception. Shopify's documented pattern fetches offers from the app server in ShouldRender, and accepting always needs a changeset signed by the server ([build a post-purchase offer](https://shopify.dev/docs/apps/build/checkout/product-offers/build-a-post-purchase-offer)). The research found no current documentation that post-purchase input exposes app metafields, which is spike test P1.

One more caveat: the Metafields API page notes that it "requires access to protected customer data". Whether that applies to reading a shop-level `$app` metafield is unverified ([Metafields API](https://shopify.dev/docs/api/checkout-ui-extensions/2026-10/target-apis/platform-apis/metafields-api)). The MVP should stay at Level 1 protected-data access, which excludes names, emails, phone numbers and addresses ([protected customer data](https://shopify.dev/docs/apps/launch/protected-customer-data)).

### Collections drive targeting, but membership must be resolved ahead of time

Use collection IDs as triggers and offer pools, and resolve which products belong to them before checkout, not during it. In Functions, `inAnyCollection` costs 3 query points, lists are limited to 100 IDs and the whole input query to 30 points, and input variables make the IDs configurable per shop ([Function APIs](https://shopify.dev/docs/api/functions/2026-07); [input variables](https://shopify.dev/docs/apps/build/functions/input-queries/use-variables-input-queries)). In the backend, run `bulkOperationRunQuery` on install and nightly, and store membership only for the collections that offers use ([bulk operations](https://shopify.dev/docs/apps/build/apis/graphql-admin/bulk-operations/queries)). Refresh affected collections when `products/update` or `collections/update` webhooks arrive. Smart collections can change membership without a collection event, so the nightly bulk run is the backstop; that webhook behaviour is an inference I did not verify.

For recommendations, Shopify's Storefront API returns "Pair it with" products through `productRecommendations` with the `COMPLEMENTARY` intent ([ProductRecommendationIntent](https://shopify.dev/docs/api/storefront/2026-10/enums/ProductRecommendationIntent)). Thank-you extensions with `api_access` can query it, but Shopify counts `shopify.query()` as a network call. So pick 1–3 candidate variants per trigger at compile time, cache recommendations per shop and product for hours, and check only those candidates at render time, through `calculateChangeset` on post-purchase or a Storefront query with `@inContext(country:)` on thank-you.

### Architecture diagram

```
MERCHANT ADMIN (embedded React Router app, Postgres via Prisma)
  save offer ─► Postgres tx: offers + config_versions(v+1)
                 ├─► compile bundle ─► metafieldsSet ($app shop + product, compareDigest)
                 ├─► Redis/KV  offers:{shopId}:v{n}  (bundle + candidate variants)
                 └─► Function owner metafield ($ids ≤100 for inAnyCollection)

CATALOG SYNC
  bulkOperationRunQuery (install, nightly) + products/collections webhooks
       └─► collection_membership ─► recompile affected bundles

BUYER PATHS
  Post-purchase (one-click, same order, Shopify auto-hold on fulfilment)
    ShouldRender ─► POST /pp/offer {token, referenceId}
                    stateless API ─► Redis hit ─► choose offer ─► log pp_requests
                    client timeout 1–1.5 s ─► render:false (order unaffected)
    Render ──────► calculateChangeset (Shopify) ─► buyer accepts
                    POST /pp/sign ─► unique (shop, referenceId, offer) ─► JWT
                    applyChangeset ─► done()
  Thank-you / Order status ext ─► reads $app metafields (0 app calls)
                    └─ optional shopify.query: recs/availability (@inContext)
                    accept ─► new checkout (2nd order) | opt-in order edit + invoice + hold
  Functions ─────► inAnyCollection($ids), $app metafield ≤10 KB (no network)

ORDER / BILLING PIPELINE (async)
  webhooks ─► EventBridge / Pub/Sub ─► workers (dedupe on webhook id)
  hourly reconciler (orders updated since T, app-tagged lines)  ◄── source of truth
       ├─► upsell_lines + integrity_log (hold, lines, capture, $0 checks)
       ├─► order_eligibility (nightly classifier, reason codes)
       └─► billing_ledger (append-only) ─► outbox ─► App Events API (202)
                                                 └─► daily drift check vs Historical API
  app/uninstalled ─► release app holds ─► flush outbox < 24 h ─► close shop
  shop/redact (48 h) ─► DELETE WHERE shop_id

ANALYTICS
  beacons / backend enqueue ─► partitioned events ─► daily rollups ─► admin dashboard
```

### Latency targets and BFCM

Built for Shopify requires checkout requests at **p95 ≤ 500 ms with ≤ 0.1% failures**, measured once an app makes at least 1,000 requests in 28 days ([BFS requirements](https://shopify.dev/docs/apps/launch/built-for-shopify/requirements)). The criterion's wording targets carrier-rate apps, and Shopify's checkout performance page says it "appl[ies] only to apps that provide live shipping rates" ([checkout performance](https://shopify.dev/docs/apps/build/performance/checkout)). Treat it as the design SLO for every buyer-facing endpoint anyway.

The targets below are engineering estimates for load-testing, not measured figures:

| Path | Target |
|---|---|
| `/pp/offer` | Under 150 ms server-side on a cache hit; p95 under 300 ms end to end |
| `/pp/sign` | Server time under 50 ms; p95 under 100 ms |
| Extension timeout on the client | 1–1.5 s |
| Thank-you and checkout metafield reads | No app round trip |
| Webhook acknowledgement | Under 1 s, well inside Shopify's 5-second window |
| Admin dashboard | Within BFS's INP ≤ 200 ms |

Webhooks also bound the design. Shopify retries a failed webhook **8 times over 4 hours**, and deletes subscriptions created through the API after 8 consecutive failures. It does not guarantee ordering, and it tells apps to run reconciliation jobs rather than rely on webhooks ([webhooks](https://shopify.dev/docs/apps/build/webhooks)).

BFCM changes three things. First, Shopify itself may skip the post-purchase page under extreme load, so reports must expect a lower show rate on peak days and must not count those orders as the app's failures. Second, webhooks arrive in bursts; routing them to EventBridge or Pub/Sub absorbs those, and Shopify says the buses "handle these concerns for you" ([webhooks](https://shopify.dev/docs/apps/build/webhooks)). Third, the Admin API allows 100 points per second on Standard plans and each mutation costs 10 points ([rate limits](https://shopify.dev/docs/apps/build/apis/graphql-admin/rate-limits)), so freeze or throttle metafield recompiles during peak hours. The App Events limit of 500 requests per second is not a constraint at this scale. Pre-warm the cache for every shop, run `/offer` and `/sign` without depending on Postgres when the cache is warm, and never update counters synchronously. The first live BFCM is November 2027.

## Promise what Shopify documents; hold the rest until the spike

The research separates claims into three groups: ones the documentation already supports, ones that need the spike, and ones that must never be made. Abakira already advertises "one order, one parcel" and a thank-you fallback in plain words ([Abakira listing](https://apps.shopify.com/post-purchase-upsell-abakira)). The opening for a reliability brand is precision: saying exactly where each guarantee stops.

| Claim | Status | Safe wording |
|---|---|---|
| Post-purchase upsells join the original order, protected by a fulfilment hold | **Safe now** (documented) | "Shopify holds fulfilment while the offer is open, until the buyer reaches the Order status page or one hour passes" |
| Every fee is tied to one accepted upsell, never charged twice | Safe once B1, B2 and O2 pass | "Every charge links to an order line, with Shopify's idempotency keys" |
| Fees reverse when an upsold item is refunded | **Same cycle only** until B4 and B5 pass | Now: "Refunds in the same billing cycle are reversed automatically". After B4/B5: add "later refunds are reversed in the cycle the refund happens" |
| Monthly cap | Self-enforced; safe after B6 | "Our code stops charging at $X; the ledger shows suppressed amounts". Do not imply Shopify enforces it |
| No charges after uninstall | Safe for new usage | "No usage accrues after uninstall; usage from before it may appear on your next Shopify bill" |
| Eligibility report | Safe if it includes an "unknown" bucket | "Shows why orders couldn't see the offer, and which ones we can't explain" |
| Offer coverage | Never promise 100% | "Shopify skips post-purchase for wallets, BNPL, gift cards, duties orders, local delivery and under extreme load" |
| Thank-you offers | Never claim one parcel | "Thank-you offers create a second order, or with opt-in editing, an invoice on the original order" |
| 3PL safety | After O5 and O6; never absolute | "Built-in 3PL compatibility test and a log for every order" rather than "works with every 3PL" |
| Importers from rivals | After the build | No sourced evidence on rival export formats; keep as "intended" |
| Fast checkout | After P2 | "p95 under 300 ms on our offer endpoints, published monthly" |

The founding-merchant letter of intent should change in two places. "Automatic fee reversal" becomes "automatic reversal within the billing cycle", and "Uninstalling stops billing" becomes the uninstall wording in the table. Both keep the letter honest about Shopify's 24-hour flush window and its cycle boundaries.

## Corrections to earlier reports and the validation kit

Where the earlier documents conflict with this round's notes, these corrections apply.

| # | Earlier claim (document) | Correction | Source |
|---|---|---|---|
| 1 | Thank-you gift card of £20 / $25 (kit §2, all templates) | B2B norm is **$75–125**; $150 precedent on Shopify Community. Offer **£50–75 (US $75–100) or the audit**. | [CleverX](https://cleverx.com/blog/how-to-incentivize-b2b-research-participants-rates-formats-and-best-practices/); [Community](https://community.shopify.com/t/shopify-owners-wanted-for-user-research-project-150-gc/36384) |
| 2 | Sprint cash "under £1,000" (kit, market report) | About **£1,100–1,600** with Store Leads Pro, real incentives and panel top-ups | Estimate from sources above |
| 3 | "Build the prospect list from the StoreLeads export… target 100–150 prospects" (kit §5) | Needs **Store Leads Pro ($250)**, because Premium ($75) has no CSV export, and **500–1,000 contacts** at 2–4% booked. Uninstall history is Enterprise ($950); diff two exports instead. | [Store Leads](https://storeleads.app/) |
| 4 | "Reply rate… the reports give no benchmark" (kit tab 3) | Cold 1–5% (2026 average about 3.4%); Shopify vendor claims 3–8%; founder discovery 8–15% (anecdotal); fix the list if under 2% | [Lemlist](https://www.lemlist.com/blog/get-e-commerce-clients-with-cold-outreach); [ModernInbound](https://moderninbound.com/blog/cold-email-for-shopify-app-developers) |
| 5 | Community post ends "DM me if you're interested" (kit §2e) | Shopify Community bans unsolicited DMs and contact requests in replies; promotion only on Ask and Offer; link in profile bio | [Guidelines](https://community.shopify.com/faq) |
| 6 | Switcher priority framed as order-volume billing and high Zipify fees (kit §1; scope report) | Add the specific churn reasons: ReConvert **charges after uninstall**, total-order-volume billing and email spam; OCU **fees on refunded or cancelled orders**, hard cancellation, slow add-to-cart and failed payments counted as conversions. Add interview probes for each. | [ReConvert review](https://apps.shopify.com/reviews/1801062); [OCU reviews](https://apps.shopify.com/zipify-oneclickupsell/reviews?rating=2) |
| 7 | Mock eligibility report categories eligible / saw / accepted / declined / never eligible (kit §3) | Add **"eligible, not requested (unknown)"** for Shopify-side suppression and backend timeouts | [shopify.dev](https://shopify.dev/docs/apps/build/checkout/product-offers/post-purchase) |
| 8 | LOI: "Uninstalling stops billing" and unqualified "automatic fee reversal" (kit §6) | Pre-uninstall usage can still bill within 24 hours; reversal is native only within the cycle | [Setup usage charges](https://shopify.dev/docs/apps/launch/billing/shopify-app-pricing/subscription-billing/setup-usage-charges) |
| 9 | "≥1,500 UK/EU Ltd in-band targets" read as a count (market report) | A **floor**: Store Leads detects a subset of installs, and checkout-extension apps may be under-detected | [Store Leads help](https://storeleads.app/help/features/advanced-search) |
| 10 | MVP "fulfilment hold during the upsell window" as an app feature (scope report) | **Shopify already holds every post-purchase order** and releases it at Order status or after one hour. An app-owned hold is optional, adds a stuck-order risk and may not be releasable after uninstall. | [shopify.dev](https://shopify.dev/docs/apps/build/checkout/product-offers/post-purchase) |
| 11 | "The binding limit is Shopify's 2-second network budget" (scope report, correction 11 and BFCM list) | Not found in current docs this round; the earlier citation was the UX page. Design to a **1–1.5 s client timeout and 500 ms p95** either way. | [Extension performance](https://shopify.dev/docs/apps/build/checkout/extension-performance) |
| 12 | "Fail-open kill switch" (scope report) | Same behaviour, clearer term: the offer **fails closed** (`render:false`) so the order always proceeds, and the miss is logged | Inference from [shopify.dev](https://shopify.dev/docs/apps/build/checkout/extension-performance) |
| 13 | "Web-pixel attribution" in the build plan (viability report) | Pixels report only the initial purchase on post-purchase; use **server logs plus line tagging**; since 10 Dec 2025 pixel PII is null without scopes | [shopify.dev](https://shopify.dev/docs/apps/build/checkout/product-offers/post-purchase); [changelog](https://shopify.dev/changelog/posts/protected-customer-data-scopes-required) |
| 14 | Thank-you fallback implied to keep "one order" (scope and market reports, via Abakira's framing) | Thank-you extensions cannot charge the vaulted card; offers create a **second order** or an **order edit with an invoice** | [orderEditCommit](https://shopify.dev/docs/api/admin-graphql/2026-10/mutations/orderEditCommit) |
| 15 | Ledger "reconciles against the Partner API's activeSubscription usage" (market report) | App Pricing adds an Active Subscription API and a **Historical API**; whether either shows per-event validation is unconfirmed, so drift checks may only work on totals | [changelog](https://shopify.dev/changelog/posts/shopify-app-pricing-charge-for-usage-recurring-subscriptions-or-both) |
| 16 | Usage accrues on "the app's own 30-day cycle" (market report, community source) | Cycle definition is **unconfirmed** in the docs; test B4 decides it | [Setup usage charges](https://shopify.dev/docs/apps/launch/billing/shopify-app-pricing/subscription-billing/setup-usage-charges) |
| 17 | Shopify's template database implied as usable (no earlier guidance) | Template defaults to SQLite; switch to **Postgres** before building | [Deploy guide](https://shopify.dev/docs/apps/launch/deployment/deploy-to-hosting-service) |

## Conclusion

The research changes where the risk sits. Recruiting is a solvable purchasing problem: a known tool, a known list size and a market-rate incentive. "Provable reliability", on the other hand, turns out to be about half documented platform behaviour, which any rival could also claim, and half undocumented edge cases: cross-cycle refunds, net credits, payment capture, 3PL re-imports and wallet detection. The defensible product is the second half, because only someone who has tested those edges can publish a ledger and an eligibility report that admit where Shopify's guarantees stop. That suggests a reordering. Run the two-week billing and order spike during BFCM week, while merchants are too busy for calls anyway. Then put the spike's results, including the failures, into the interviews as the mock ledger and eligibility report.

The founder learns most if the spike shows that cross-cycle reversals or net credits *don't* work natively. A "we credit late refunds ourselves, and here is the row" ledger is then something no flat-price rival has a reason to build. It is also the clearest test of whether merchants will pay for proof rather than promises.
