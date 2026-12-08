# Protected customer data: getting Level 1 access for Tack

As of 5 Dec 2026. Sources: Shopify's [protected customer data](https://shopify.dev/docs/apps/launch/protected-customer-data)
and [submit your app](https://shopify.dev/docs/apps/launch/app-store-review/submit-app-for-review)
pages, the [Dev Dashboard migration guide](https://shopify.dev/docs/apps/build/dev-dashboard/migrate-from-partners),
and the security audit of 5 Dec 2026 (ENGINEERING.md §8 and §12).

## Why we need it

Shopify treats **order data as protected customer data**, even without the customer's
name, email, phone or address. Until access is granted, Shopify refuses two things:

- the `Order` object in the Admin API;
- the order webhooks (`orders/create`, `orders/paid`, `orders/cancelled`,
  `refunds/create`). They are commented out in `trimmings/shopify.app.toml` for this
  reason.

So, until then:

- sales from the card are not counted;
- the Free plan's 20-order limit is never reached;
- best sellers can't be ranked from sales; the app falls back to newest products.

## What we ask for

- **Level 1 only:** customer data without the name, address, email or phone fields.
  We read an order's ID, number, line items (with their `_upsell` property), amounts,
  refunds and dates, and nothing about the customer. Fields we aren't approved for
  arrive redacted (`null`) anyway.
- **Not `read_all_orders`:** `read_orders` covers the last 60 days, and our nightly
  check looks back only 48 hours.
- The compliance webhooks need no extra access.

## Before you request it

|     | What                                                                                                                                                                                                                                                    | Status                                                                              |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| 1   | Partner registration ($19, one-time) and **Public** distribution for the production app ("Tack Cart Upsell Cart Drawer"; "Trimmings" until the rename is released). Distribution can't be changed later. You don't need it to try this on the dev store | To do (you)                                                                         |
| 2   | Privacy policy live: https://trimmings-web-production.up.railway.app/privacy                                                                                                                                                                            | Done; the contact email is still a placeholder                                      |
| 3   | A data protection agreement with merchants (terms of service with data processing terms)                                                                                                                                                                | Draft in `docs/terms-of-service-draft.md`, for your review                          |
| 4   | Confirmation that Railway encrypts the database disk and its backups                                                                                                                                                                                    | To confirm with Railway: ask support, or read the SOC 2 report at trust.railway.com |
| 5   | The data-protection fixes from the audit (retention, data requests, `shop/redact` guard)                                                                                                                                                                | Done (PR #40)                                                                       |

## Requesting it, click by click

Shopify moved access requests into the **Dev Dashboard**. If you don't see them
there, use the older Partner Dashboard path below.

1. Go to dev.shopify.com, choose **Apps**, open the production app, then **Settings**,
   then **Access requests**.
2. Next to **Protected customer data**, click **Manage**.
3. Tick **Customer data**, choose the reasons (below), then click **Apply reasons**.
   **Don't** select any of the Level 2 fields (name, address, email, phone).
4. Fill in **Data protection details** with the answers below.
5. Click **Save**.

Older path: Partner Dashboard → Apps → the production app → **API access requests** → Protected
customer data access → **Request access**.

Do the same for **Tack Staging**. On a development store, steps 1–5 (up to and
including Save) are enough: no review is needed, so you can test order counting on
trimmings-test straight away.

**Production approval comes with App Store review.** You can't apply while the app is
in review, so save the request before you submit. Shopify publishes no turnaround time.

### Reasons to choose

Choose the ones that describe what the app does with orders:

- making the app work for the merchant (counting card sales and showing them on Home);
- analytics for the merchant (the sales chart and best-seller ranking).

Don't choose marketing, advertising, personalisation or anything about contacting
customers: we do none of it. If the form's wording differs, pick the closest match
to "app functionality" and "analytics" and leave the rest unticked.

### Data protection details: our answers

Shopify's Level 1 requirements, with the answer and where it is true in the code:

| Requirement                                           | Answer                                                                                                                                                                                                                | Evidence                                                         |
| ----------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------- |
| Process only the minimum personal data needed         | Yes. We store only orders that include a product added from the card, and only their ID, number, dates, currency and card products. We store no customer                                                              | `upsell_orders` table; no customer fields in any Admin API query |
| Tell merchants what you process and why               | Yes                                                                                                                                                                                                                   | `/privacy`                                                       |
| Limit processing to the stated purposes               | Yes. Used only to count and show card sales and work out the plan price                                                                                                                                               | `/privacy`, "How we use it"                                      |
| Respect consent decisions                             | Yes. The storefront card sets no cookies, doesn't track, and talks only to Shopify                                                                                                                                    | `storefront/trimmings.js`, `allowed_sources = []`                |
| Respect opt-outs of data sharing or sale              | Yes. We don't sell or share data                                                                                                                                                                                      | `/privacy`                                                       |
| Automated decisions with legal effects                | None                                                                                                                                                                                                                  | —                                                                |
| Privacy and data protection agreements with merchants | Yes, once the terms of service are published                                                                                                                                                                          | `docs/terms-of-service-draft.md` (to publish at `/terms`)        |
| Retention periods                                     | Yes. Card sales go when the order is redacted or 48 hours after uninstall (30 days at the latest). Order notification records go after 30 days, job records within 3 weeks, logs and error reports within 90 days     | Retention job, compliance webhooks, `/privacy`                   |
| Encrypt data at rest and in transit                   | In transit: yes (HTTPS to Shopify and Sentry; WireGuard on Railway's private network). At rest: Shopify tokens are AES-256-GCM encrypted by our code. The database disk depends on Railway, to confirm (item 4 above) | `app/lib/token-crypto.ts`; Railway docs                          |

Level 2 (encrypted backups, separate test and production data, data loss prevention,
staff access limits, strong passwords, access logs, an incident response policy)
applies only if we ask for name, address, email or phone. We don't.

## After it is granted

1. Uncomment the order webhooks in `trimmings/shopify.app.toml` (and the staging
   config), then release them with `shopify app deploy` (`release-trimmings` skill).
2. On trimmings-test, add a product from the card and place a test order. Check
   that Home shows the sale within a minute and the Free plan count goes up.
3. Update `/privacy` if the order data we read changes. It shouldn't.
