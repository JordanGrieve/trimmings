# App Store listing: copy to paste (Bespoke)

Draft of 4 Dec 2026 for the Partner Dashboard listing form, written for the app as
built (see `docs/app-review-checklist.md` for the rest of the submission). Character
counts are checked against Shopify's limits. Rules it follows: no statistics, revenue
claims, reviews or "best/first/only" (4.3.3–4.3.7), pricing only in the pricing
section (4.2), real UI in images with no browser frames (4.4.4–4.4.5).

Sources: [Best practices](https://shopify.dev/docs/apps/launch/shopify-app-store/best-practices),
[App Store requirements](https://shopify.dev/docs/apps/launch/shopify-app-store/app-store-requirements),
[Submit your app](https://shopify.dev/docs/apps/launch/app-store-review/submit-app-for-review).

## Basics

| Field | Value |
|---|---|
| App name (≤ 30) | Bespoke Cart Upsell (19 characters; chosen 30 Dec 2026) |
| App card subtitle | Add product suggestions to your own cart drawer, no code |
| Primary language | English (the only language the admin is in, 4.3.2) |
| Sales channel requirement | **Merchant must have online store** (4.3.1: the card is a theme app extension) |
| Geographic requirements | None |
| Integrations | None (Shopify itself isn't listed) |
| Privacy policy URL | https://trimmings-web-production.up.railway.app/privacy (live once staging is released to production) |
| Category | The upsell and cross-sell category under Selling products; pick the closest structured features (cart upsell, product recommendations) |
| Search terms (≤ 5, one idea each) | cart upsell · cross sell · cart drawer · product recommendations · upsell |

## App introduction (≤ 100 characters)

> Suggest add-ons in the cart drawer your shoppers already use, in your theme's own look.

## App details (≤ 500 characters)

> Bespoke adds a small block of product suggestions to your theme's own cart drawer
> and cart page. Choose your best sellers, a collection or hand-picked products, pick a
> row, carousel or grid, and edit the heading and button text. The card uses your
> theme's fonts and colours, skips sold-out items and products already in the cart,
> and works with a keyboard and screen readers. Home shows the paid orders that
> included a product from the card, minus refunds, each linked to its Shopify order.

## Feature list (≤ 80 characters each)

1. Suggestions in your existing cart drawer and cart page, in your theme's style
2. Best sellers, a collection or products you pick, in a row, carousel or grid
3. Hides sold-out items and products the shopper already has in the cart
4. Sales counted from paid orders, refunds taken off, each linked to its order
5. Works with a keyboard and screen readers, on phones and desktop

## Pricing section

Billed by Shopify every 30 days, in USD. Enter four plans:

| Plan | Price | What to write |
|---|---|---|
| Free | Free | Every feature for up to 20 orders a month that include a product from the card. Optional pay-as-you-go after that: 2% of those orders' card sales, never more than your store's unlimited price. |
| Basic | $9.99 / month | Unlimited. For Starter and Basic Shopify stores. |
| Grow | $19.99 / month | Unlimited. For stores on Shopify's Grow plan (formerly Shopify). |
| Advanced | $39.99 / month | Unlimited. For Advanced and Shopify Plus stores. |

Add one line under the plans: "The unlimited price is set by your store's Shopify plan."
These must match `app/lib/pricing.ts`; change both together.

## Images

Feature image 1600 × 900, then 3–6 screenshots at 1600 × 900, each with alt text.
Capture them from the real app on `trimmings-test` (not the mockups in
`docs/app-store-listing-mockup.html`), with no browser frame, no prices or
statistics in headlines, and no personal data.

1. **Cart drawer with the card** (Horizon, desktop). Alt: "A cart drawer with a
   'Complete the look' card of two products, each with an Add button."
2. **Same card on Dawn and on a phone width.** Alt: "The suggestion card in two
   different themes, using each theme's fonts and colours."
3. **Setup: products and style.** Alt: "Setup page with product source, card style and
   a live preview of the card."
4. **Setup: go live with the theme editor link.** Alt: "Setup's last step with a
   button that opens the theme editor to turn the card on."
5. **Home: sales from the card** (dev store test orders, not real customers). Alt:
   "Home page with a chart of card sales and recent orders linked to Shopify."

Feature image: one clean shot of the card in a drawer with the app name. App icon:
1200 × 1200 PNG: `assets/app-icon-1200.png` (draft of 5 Dec 2026, source
`assets/app-icon.svg`; `assets/icon.svg` is an old placeholder).

## Demo screencast (English, 2–3 minutes)

1. Install from the listing: Shopify's permission screen, then Home.
2. Setup: keep best sellers or pick products, choose a style, edit the heading.
3. "Open theme editor": turn on the app embed, save.
4. Storefront: add a product, open the cart drawer, press Add on a suggestion; the
   cart updates and the drawer stays open.
5. Plans: show the plans and the approval screen (on a development store it is a
   test charge).

## Reviewer instructions (paste into the submission form)

> Bespoke adds a product suggestion card to the theme's cart drawer and cart page.
>
> 1. Install the app. You land on Home.
> 2. Open Setup. Keep "Best sellers" (on a store with no orders yet it shows the
>    newest products instead) or pick a few products, choose a style, then Save.
> 3. Press "Open theme editor", turn on the Bespoke app embed and save the theme.
>    For the cart page, add the Bespoke block to the cart template.
> 4. On the storefront, add any product to the cart and open the cart drawer. The card
>    appears in the drawer. Press Add on a suggestion: it's added to the cart and the
>    drawer stays open.
> 5. Plans: choose a plan to see Shopify's approval screen. Charges on development
>    stores are test charges.
>
> Sales on Home come from paid orders that include a product added from the card;
> they appear a few minutes after such an order is placed. Your test store needs a
> theme with a cart drawer (Horizon or Dawn work) and at least two products.
> No login or test credentials are needed.

Check before pasting: the "few minutes" for sales needs the order webhooks, which are
off until protected customer data is granted (checklist §1). Without them, sales show
after the nightly reconcile.

## Contacts (Partner Dashboard, you)

| Where | Field | Note |
|---|---|---|
| Partner account settings | **Emergency developer contact**: email and phone | Shopify uses it for critical technical issues. Keep it current |
| App setup | **API contact email** | Must not contain "shopify". Gets API deprecation notices |
| Listing | **Support email** (and optional support page) | Shown to merchants. Also goes in `CONTACT_EMAIL` on the privacy page |
| Listing | Developer website (optional) | The public page https://trimmings-web-production.up.railway.app/ works |
