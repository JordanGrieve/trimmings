# App Store submission checklist (post-purchase + thank-you upsell app)

As of Nov 2026. Detail and citations: `research_notes/Preview and app review/app_review_checklist.md` and `preview_feasibility.md`. The binding rules are Shopify's numbered App Store requirements. The old "app requirements checklist" URL now serves a best-practices guide.

## Before you build anything that depends on it
- [ ] Request **post-purchase extension access** (beta; required for live stores). There are no published criteria or timeline.
- [ ] Request **protected customer data Level 1** (orders, wallet detection). It can't be requested while the app is in review. Request Level 2 only if you need name, email, phone or address.
- [ ] Choose hosting with **static outgoing IPs**: apps without an IP allowlist have been delisted since 20 Nov 2026.
- [ ] Use **expiring offline tokens** with refresh (mandatory for new public apps since 1 Apr 2026).

## Install, auth, admin
- [ ] OAuth runs immediately on install and reinstall, before any UI.
- [ ] Embedded app with the latest App Bridge and session tokens. No third-party cookies or localStorage for auth.
- [ ] GraphQL Admin API only.
- [ ] Polaris web components (`s-app-nav`, `s-modal`), contextual save bar.
- [ ] App home shows setup status and metrics (Built for Shopify).

## Billing
- [ ] All charges through Shopify App Pricing (usage events) or the Billing API. Merchants can change plan themselves.
- [ ] The free plan is genuinely free. A competitor got complaints for a "free plan" that needed a trial sign-up.
- [ ] Test charges work on dev stores. Self-enforce the usage cap, because App Pricing has no native caps.
- [ ] Pick the billing path:
  - **App Pricing:** usage via the App Events API (scope `write_global_api_app_events`, idempotency key ≤ 64 chars, negative corrections, no caps).
  - **Legacy Billing API:** `appUsageRecordCreate` with a native `cappedAmount`; called legacy but not deprecated.
  - Prototype the 1.5%-of-net-upsell meter on a dev store first.

## Privacy and data
- [ ] `customers/data_request`, `customers/redact`, `shop/redact` webhooks: return 401 on a bad HMAC and complete within 30 days.
- [ ] Privacy policy URL, data deletion on uninstall (`shop/redact` 48 h after uninstall).

## Post-purchase rules (5.8.x)
- [ ] At most **3 consecutive offers**.
- [ ] Accept "**Pay now · {total}**" / "Add now · Free" and decline "**Decline upsell offer**": merchants can't change these (translation only).
- [ ] **Product title, price and image match the store.**
- [ ] **One banner** at the top of the page. No order tracking on the page.
- [ ] Ends by redirecting to the order confirmation page.
- [ ] Listing and setup instructions tell merchants **orders may have multiple payments**.

## Thank-you / order status rules (5.6.x)
- [ ] **No countdown timers** and no self-promotion on these pages. Our design shows timers only on the post-purchase page, and only for real end dates.

## Listing
- [ ] App name ≤ 30 characters. Put the exact search phrase in it, e.g. "Post Purchase Upsell".
- [ ] No pricing, revenue claims or reviews in images or text. Don't promise revenue gains (also a Built for Shopify rule).
- [ ] Screencast in English or with English subtitles.
- [ ] Test credentials without 2FA.
- [ ] No Shopify trademark misuse.
- [ ] No incentives for reviews (rules since 6 Jul 2026).

## Reviewer instructions (the #1 rejection cause)
Reviewers' test orders often don't show the offer because the page is skipped by design. Spell out a test order that **will** show it:
- [ ] Domestic address, store's default currency, **card payment** (no wallet, PayPal, BNPL, gift card)
- [ ] No local pickup or delivery, order ≥ $0.50
- [ ] The product that triggers the offer, plus a screenshot of the expected page
- [ ] A short video of the whole flow, in case their order still skips it

## Built for Shopify (after launch)
- [ ] ≥ 50 net installs from active stores on paid Shopify plans, ≥ 5 reviews, rating minimum (unpublished)
- [ ] Admin p75: LCP ≤ 2.5 s, CLS ≤ 0.1, INP ≤ 200 ms
- [ ] Storefront Lighthouse drop ≤ 10 points (only relevant if we add storefront code)
- [ ] No trial countdowns, no unrelated pop-ups, no pressure tactics
- [ ] `[network_access]` declaration in the app config: **mandatory from 1 Dec 2026 for public apps with a theme app extension (our cart v1)**. Deploys and submissions are rejected without it, and apps are delisted from 1 Jan 2027. Checkout-only apps are exempt. Source: `research_notes/Cart v1 architecture/review.md`.

## Timeline
- No official review time. Developers report 1–4 weeks to first feedback. Fixes re-enter the queue, and about 3 failed rounds trigger a cooldown. **Plan 3–6 weeks to listing.**
- Since Nov 2026, an organisation can have **one new app in review at a time**. This comes from a third-party report, not confirmed with Shopify.

## Still unconfirmed
- Built for Shopify minimum rating.
- A reported 1 May 2027 deadline for Built for Shopify apps to adopt the new admin look.
- Whether App Pricing usage meters cover this billing model (see Billing).
