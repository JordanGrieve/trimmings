# App Store submission checklist (Bespoke, cart upsell card)

As of 3 Dec 2026, for the app as built: a theme app extension (app embed for the cart
drawer, app block for the cart page), Billing API plans, compliance webhooks. The
earlier post-purchase/thank-you design is not built; its rules (5.6, 5.8) don't apply.

Sources: Shopify's [App Store requirements](https://shopify.dev/docs/apps/launch/shopify-app-store/app-store-requirements),
[Pass app review](https://shopify.dev/docs/apps/launch/app-store-review/pass-app-review),
[Submit your app](https://shopify.dev/docs/apps/launch/app-store-review/submit-app-for-review),
[IP allowlist](https://shopify.dev/docs/apps/build/dev-dashboard/ip-allowlist).
The code was checked with Shopify's AI self-review (Shopify AI Toolkit, `shopify`
skill → `references/app-store-review.md`) on 3 Dec 2026: 31 likely passing, 1 failing
and 2 to review, all three fixed in PR #22. Re-run it before submitting.

## 1. Account and access (you, in the Partner / Dev Dashboard)
- [ ] **Rename the apps in the Dev Dashboard** if the release hasn't already: the
      production app to "Bespoke Cart Upsell" and staging to "Bespoke Staging"
      (they were "Trimmings", then "Tack", in earlier releases;
      `shopify app deploy` sends the `name` from each config).
- [ ] **Partner registration** ($19) and **Public distribution** for the production app
      (client_id `1a7e9c25090e1677839300fc23fb026e`, Waypoint Group org).
- [ ] **Protected customer data, Level 1** (orders only; no names, emails, phones or
      addresses). Request it *before* submitting: it can't be requested while the app is
      in review. Until it's granted, Shopify refuses the Order object even on the dev
      store, so sales counts, the Free 20-order limit and best-seller ranking can't work.
      Step by step, with our answers for the form: `docs/protected-customer-data.md`.
      For the dev store, saving the request is enough (no review), so do it for
      "Bespoke Staging" first.
- [ ] Then **uncomment the order webhooks** in `trimmings/shopify.app.toml`
      (`orders/*`, `refunds/create`, marked TODO), release with
      `shopify app deploy --config shopify.app.toml`, and check order sync on
      `trimmings-test` with a test order.
- [ ] **IP allowlist** (required for public apps since 20 Nov 2026; without one the app
      is delisted and blocked from new installs, and from 15 Jan 2027 merchants see a
      warning). Shopify checks every Admin API call made with the app's tokens (our
      server and jobs; not webhooks). Calls from unlisted IPs get a 403. Railway's Hobby
      plan has no fixed outgoing IPs, and Railway says no ASN list reliably covers it.
      **A cost decision**, checked 5 Dec 2026 ([Railway pricing](https://docs.railway.com/pricing/plans),
      [static outbound IPs](https://docs.railway.com/networking/static-outbound-ips),
      [Shopify's changelog](https://shopify.dev/changelog/posts/ip-allowlists-are-now-required-for-public-apps)):
      - **Railway Pro (recommended): $20 a month per workspace**, including $20 of usage
        (seats unlimited). Today's usage, about $12–14 for both environments, fits
        inside it, so roughly **$15 a month more than Hobby**. Static Outbound IPs come
        with Pro at no extra charge: three shared IPv4 addresses per service. No code
        change.
      - Alternatives on Hobby: a static-IP proxy (QuotaGuard about $19 a month,
        20,000 requests; Fixie $5 a month, 2,500 requests). These add a code change, a
        new processor on `/privacy` and a single point of failure. Or a small VPS proxy
        (about $8 a month) that we run ourselves.
      - Order of work on Pro, for each environment:
        1. Enable Static IPs (Settings → Networking) and redeploy.
        2. In the Dev Dashboard, open the production app → Settings → IP allowlist → Manage and
           add the three IPs. Keep Railway's outbound IPv6 off.
        3. Run test (it replays the last 30 days of traffic), then Enforce.
        4. Repeat for "Bespoke Staging" with staging's IPs.
- [ ] **Emergency developer contact** (email and phone) on the Partner account.
- [ ] **API contact email** without the word "Shopify".
- [ ] **App icon** 1200 × 1200 px, JPEG or PNG. Draft: `assets/app-icon-1200.png`
      (source `assets/app-icon.svg`), waiting for your approval.
- [ ] **Data protection agreement with merchants** (Level 1 requirement): review
      `docs/terms-of-service-draft.md`, fill in its bracketed items (entity, address,
      governing law, contact), get it checked, then publish it at `/terms`.
- [ ] **Railway encryption at rest**: confirm that the database disk and backups are
      encrypted. Ask Railway support, or read the SOC 2 report at trust.railway.com.
      The protected-data form asks about it.
- [ ] **A separate "Bespoke Dev" app** for `npm run dev`: create it in the Dev
      Dashboard and give me its client ID. Local development uses the production
      app's credentials today (ENGINEERING.md §12).

## 2. Already done in the code (keep it that way)
- [x] Managed install and token exchange (`AppDistribution.AppStore`); no shop-domain
      form anywhere (requirement 2.3.1, fixed in #22).
- [x] Embedded app, App Bridge, session tokens; GraphQL Admin API only.
- [x] Expiring offline tokens with refresh (`expiringOfflineAccessTokens: true`).
- [x] Compliance webhooks (`customers/data_request`, `customers/redact`, `shop/redact`)
      with HMAC checks (`webhooks.compliance.tsx`).
- [x] `[network_access] allowed_sources = []` in every app config (required for apps
      that run on the online store; the card talks only to Shopify).
- [x] Theme app extension only, no theme code edits (5.1.1); deep links into the
      theme editor from Setup and Home (5.1.3); no app branding or review requests in
      the card (5.1.4).
- [x] Storefront performance: card script under 10 KB, no calls to our server, lazy
      120 × 120 images.
- [x] Billing through the Billing API; merchants change plan themselves
      ("Switch to"/"Upgrade to", 1.2.3); development stores always get **test
      charges**, so reviewers can approve a plan (1.2.2, #22).
- [x] Accessibility: WCAG 2.2 AA card, checked with real NVDA on Horizon and Dawn
      (`scripts/sr-nvda-card.mjs store store-dawn`).

## 3. Listing (you)
Copy for every field, the pricing table, screenshot list, screencast steps and reviewer
instructions: `docs/app-store-listing.md`.

- [ ] App name: **Bespoke Cart Upsell** (19 of 30 characters, chosen 30 Dec
      2026, replacing "Tack Cart Upsell Cart Drawer"). The same name is in
      `shopify.app.toml`, and the listing must match it.
- [ ] **Trademark check on "Bespoke"** before it goes on the listing. Web searches
      on 30 Dec 2026 found no App Store app with this name; the trade mark registers
      were not checked. It is an ordinary word, so it may be hard to protect.
- [ ] Subtitle and details: what it does, no statistics, revenue claims, reviews,
      links or prices outside the pricing section.
- [ ] Pricing section matching the Billing API exactly: Free (20 orders a month with a
      card item), Free pay-as-you-go (2% of card sales past 20, capped at the store's
      paid price), paid by the store's Shopify plan ($9.99 Basic/Starter, $19.99 Grow,
      $39.99 Advanced/Plus). Say the price follows the store's Shopify plan.
- [ ] Screenshots of the real UI (no browser frames, no duplicates), feature image.
- [x] **Privacy policy page** at `/privacy` (`app/routes/privacy/route.tsx`), live on
      production once it's released: https://trimmings-web-production.up.railway.app/privacy
- [ ] Put that URL in the listing's **Privacy policy URL** field.
- [ ] Give the page a contact email: set `CONTACT_EMAIL` in
      `app/routes/privacy/route.tsx` (until then it points to the listing's support
      option). Some laws also want a postal address: add one if yours do.
- [ ] Demo screencast in English: install, Setup, enable the embed with the deep link,
      a shopper adding a suggestion from the cart drawer, the Plans page.

## 4. Reviewer instructions
Reviewers install on their own development store, so the card needs a theme with a
cart drawer and some products:
- [ ] Steps: install → Setup (pick products, style) → "Open theme editor" deep link →
      Save → storefront: add any product, open the cart drawer, press Add on a
      suggestion.
- [ ] Say that charges on development stores are test charges.
- [ ] Say that sales counts need an order after protected customer data is granted,
      and how long the stats take to update.
- [ ] Test credentials: none needed (no external login).

## 5. Before pressing Submit
- [ ] Re-run the AI self-review (see the top of this file) on `main`.
- [ ] **Real billing:** set `BILLING_TEST=false` on Railway production (it is `true` today,
      so every store gets test charges). Development stores, reviewers' included, still
      get test charges, and test subscriptions on other stores stop counting (#31).
- [ ] Production release of `staging` → `main` done and healthy (release-trimmings
      skill), Shopify app version released from `main`.
- [ ] Fresh install and reinstall on `trimmings-test` from the production app: OAuth
      screen first, then the app, no errors.
- [ ] No errors in Sentry project `trimmings` after the checks above.

## Timeline
No official review time; developers report 1–4 weeks to first feedback, and failed
rounds re-enter the queue. Plan 3–6 weeks to listing.

## After launch: Built for Shopify
≥ 50 net installs from paid-plan stores, ≥ 5 reviews, admin p75 LCP ≤ 2.5 s, CLS ≤ 0.1,
INP ≤ 200 ms, storefront Lighthouse drop ≤ 10 points, no pressure tactics.
