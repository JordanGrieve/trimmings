# UX design: what the top 10 do, and the one design we're building

Sources: `research_notes/Competitor UX teardown/ux_group_1.md` (Essential, AfterSell, Zipify OCU, Upsell.com), `ux_group_2.md` (Kaching, Candy Rack, Selleasy) and `ux_group_3.md` (BOGOS, Abakira, Intelligems). Everything comes from public help docs and listings; nobody logged into these apps. Exact menu labels and some buyer-page details are inferred.

## How the top 10 compare

| App | Onboarding | Editor style | Branching (accept / decline) | Preview | A/B | Thank-you page | Analytics |
|---|---|---|---|---|---|---|---|
| Essential | Manual: set as post-purchase app, then a form | Plain form | One downsell | — | Not documented | None documented | "Advanced", undocumented |
| AfterSell | 3-part self-ticking checklist + template gallery; one "max discount" input splits across steps | **Funnel diagram + sidebar page editor**, 10+ trigger types, AI "Smart Funnel" | Yes (diagram) | Yes | Up to 5 versions, multivariate | Blocks in Shopify editor; Rokt ads | **Deepest**: tabs, profit per visit, clickable funnel filter, export |
| Zipify OCU | **One-click Quickstart** funnel, "live in under a minute" (vendor) | Fixed slots (pre, Upsell 1, Upsell 2, Downsell, TY) + **richest page builder** (inline edit, drag-drop, video) | Fixed slots | **Desktop/tablet/mobile** | Yes | Blocks; PostProfit ads | Per funnel/offer, revenue per visit, desktop vs mobile |
| Upsell.com (ReConvert) | **5-step wizard**, one max-discount input, sends you to each Shopify editor and shows **"Detected"** | Ordered list of conditions, 10 widget slots, 4-panel drag-drop | Rules ("previous offer accepted/declined") | Yes | Yes | Blocks | 4 KPIs, table by page, exportable log |
| Kaching | 9-step quickstart; "set as post-purchase app" first; choose AI / bundle / single product | **Tabs: Triggers · Offer · Style**, plus a Funnels builder with **sentence rules** ("If customer accepts at [page] then…") | Toggles + funnel rules | Mobile preview | "Create A/B test" button | Exists; reviewers say "feels unfinished" | Undocumented; per-order "upsell shown" flag |
| Candy Rack | Dashboard: "Set up manually" or **"Create recommended offers"** (AI picks, you review) | Placement → targeting → source (AI / products / collections / same product) | Limited | — | Via Intelligems only | — | **Best KPIs with change vs previous period**, take rate per offer, export |
| Selleasy | 8-step guide, Shopify step last, free setup calls | Form | **Up to 3 offers with separate accept/decline next offer** | — | — | — | — |
| BOGOS | 7-step quick start ("enable app embed") | Sectioned form + separate Customize page | — | — | — | Main post-purchase surface | Orders, sales, AOV |
| Abakira | **Auto-builds a starter funnel, switched off** (best-seller 15% → accept: related 15% / decline: same 25%), one button to go live | Funnel up to 3 levels, accept/decline branches | Yes | Yes | A/B/C/D on $49.99 plan | **Block builder (≤6), each block targeted by what the buyer did on the one-click page** | **Funnel tree with numbers on each step** |
| Intelligems | "Run a Test" vs "Create a Personalization" | Form with **IF / THEN SHOW** rules, 4 use-case templates | Single step only ("in development") | **Live preview tab** | **Bayesian: probability to beat control** | — | Profit per visitor, 95% intervals, 300 orders/group guidance |

What everyone shares:
- The post-purchase page uses Shopify's checkout branding, so apps differ by blocks, not looks.
- The standard layout is one hero product with: timer, progress bar, badge, variant and quantity selectors, compare-at price, and Pay now / Decline.
- Every app needs the merchant to select it in **Settings → Checkout → Post-purchase page**.

Common complaints:
- "Offers not showing" (the top problem everywhere).
- Text you can only change by contacting support (Selleasy).
- "Weeks of setup" (Selleasy).
- Features removed in updates (Kaching).
- A confusing editor (Upsell.com).
- Doubled quantities (Zipify).

## The one design we're building

For each part we take the best-proven pattern, then fix the shared complaints.

### 1. Install → live in under 5 minutes (Abakira + AfterSell + Upsell.com)
1. On first open, **auto-build a starter funnel, switched off**, from the store's best-sellers (Abakira's 15% / 25% pattern). Ask one question: "Maximum discount you're comfortable with?" (default 20%). The steps share it out (AfterSell / Upsell.com).
2. The Home page shows a **3-step checklist that ticks itself** (AfterSell), with **live status detection** (Upsell.com's "Detected"):
   - Set as post-purchase app. We deep-link to the Shopify setting, then detect it.
   - Add the thank-you block. We deep-link to the checkout editor, then detect it.
   - Turn on the funnel.
3. A permanent **"Is it working?" status panel** fixes the #1 complaint across all apps. It shows: last offer shown, last accepted, the post-purchase app setting, the thank-you block, and stores with manual capture.

### 2. Navigation
**Home** (checklist, status, 30-day KPIs) · **Funnels** · **Analytics** · **Eligibility** · **Billing ledger** · **Settings**

Eligibility and the Billing ledger are our differentiators. No competitor has them.

### 3. Funnel editor: tree on the left, tabs on the right, live preview (AfterSell + Kaching + Zipify)
- **Left: the funnel tree** (AfterSell / Abakira / Selleasy). Offer 1 → Accepted → Offer 2 / Declined → Downsell, max 3 levels (Shopify allows 3 accepts). The thank-you fallback shows as the last node: "if the post-purchase page didn't show".
- **Right: the selected step in 3 tabs** (Kaching):
  - **Triggers**: sentence-style rules (Kaching / Intelligems IF–THEN), e.g. "If the order **contains** [Coffee beans] **and** subtotal **≥** £30 **and** country **is** GB, IE".
  - **Offer**: source (Pick products / Collection / Same product / Recommended (AI) / Bundle), the Candy Rack set. Then discount type, quantity, variant choice, stock floor, schedule (Zipify / Selleasy).
  - **Design**: text edited inline on the preview, never via support (fixes Selleasy). Toggles for timer (real end time only), badge and reviews.
- **Preview pane** with a Mobile / Desktop switch (Zipify). How it works:
  - It's our own replica rendered in the admin. Shopify has no supported way to embed the real post-purchase or thank-you page (Zipify, AfterSell and Rebuy all build replicas too). The live extension and the preview render from **one shared offer definition** with mirrored components, and the fixed Shopify header and footer are drawn by us.
  - **Styling:**
    - **First choice:** read `checkoutAndAccountsConfiguration` → `branding.designTokens` (colours, corner radius, typography), scope `read_checkout_and_accounts_configurations`. Its schema description has no Plus-only restriction; still to test on a non-Plus store. The old `checkoutBranding` query is deprecated and was Plus/dev-only per docs.
    - **Fallback:** if a store's branding can't be read, a one-time **"Match my checkout"** form (logo, background, accent/button colours), like Zipify's workaround. Failing that, Shopify's default checkout look.
    - Totals, tax and shipping in the preview are placeholders. Shopify only calculates them in a real checkout.
  - **What merchants can and can't edit** (Shopify post-purchase UX rules / App Store 5.8.x):
    - **Editable inline:** headline, the one banner at the top, body and description lines, discount wording.
    - **Locked (lock icon):** accept button "Pay now · {total}" (or "Add now · Free"), decline button "Decline upsell offer", the Shopify header and footer, and **product title, price and image**, which must match the store. Button text is translated, never merchant-edited. This resolves the Abakira vs Intelligems conflict: the API accepts any text, but the rules forbid letting merchants change it.
    - Styling is limited to Shopify's preset options (size, emphasis, alignment). No custom CSS or hex colours on the real page.
  - Text is edited inline, saves to the per-language copy metafield, and has a language switcher.
  - Widths are ~390 px (mobile) and ~1,000 px (desktop).
  - It updates live with triggers, products, discount and the selected A/B version.
  - Text Shopify doesn't let apps change shows a lock icon.
  - Character limits apply, with a warning when a headline wraps badly on mobile.
  - A **"Test on your store"** button places a test order so the merchant sees the real page. The preview is labelled "close, not exact".
  - Two checks before building (architecture.md items 12–13): which text is editable, and how closely the preview matches the real page.
- **A/B on each step (v1)**: an "A/B test" tab on every step (AfterSell, Kaching, Abakira):
  - **Arms:** 2–4 versions of the step, each changing product, discount, headline or layout. Optional **holdout arm** (show nothing).
  - **Split:** weighted, default even. Assignment is sticky per order (hash of the checkout `referenceId`).
  - **Results** Intelligems-style: revenue per eligible order, accept rate, and "probability to beat A". Shows **"Not enough data yet"** until each arm has ≥ 300 eligible orders and ≥ 7 days (Intelligems' own guidance). One-click "Make winner the default".
  - **Guardrails:** one running test per step, no edits to a running arm (duplicate instead), and an estimated-days-to-result shown up front from the store's order volume.
- **Templates** gallery (AfterSell), e.g. "Restock", "Complete the set", "Quantity upgrade", "Gift".

### 4. Buyer post-purchase page (industry standard + transparency)
Two layouts in v1. The merchant picks per step.

- **Single product (default):** headline, image, title, short reason ("Pairs with…"), price with compare-at, variant/quantity selector, **total incl. tax and shipping** (from `calculateChangeset`), **Pay now** / **Decline**.
- **Multi-product (v1):** 2–6 products (Zipify's max is 6; AfterSell allows 12, but six keeps the 64 KB extension and mobile layout manageable).
  - **"Pick any":** a list or grid with a checkbox and variant picker per item. A running total updates via `calculateChangeset`, and one **Pay now** charges everything ticked.
  - **"Bundle":** a fixed set, one price, one button.
  - All chosen items go into **one changeset** (multiple `add_variant` changes), so it counts as one of the 3 accepts per order.

Both layouts can show two optional extras: a timer only for a real end time, and "Ships in the same parcel" when true.

### 5. Thank-you / order status (Abakira's block builder)
Up to 6 blocks, edited in our app and placed with one Shopify block. Each block is **targeted by the post-purchase outcome**: never eligible (wallet / BNPL) · declined · accepted · no post-purchase app. Block types: upsell list, reorder, survey (later). No third-party ads.

### 6. Analytics (AfterSell + Candy Rack + Abakira + Zipify)
- KPI row with change vs previous period (Candy Rack): upsell revenue net of refunds, accept rate, **revenue per order**, eligible %.
- **Funnel tree with numbers on every node** (Abakira), clickable to filter (AfterSell).
- Split by mobile / desktop and by surface (Zipify).
- CSV export everywhere.
- Plus our two screens: **Eligibility** (why orders couldn't see the offer) and **Billing ledger** (every fee and every reversal).

### 7. Accessibility (target WCAG 2.2 AA on all three UIs)

Source: `research_notes/Schema security accessibility/accessibility_requirements.md`.

**Why this matters:**
- **EU (European Accessibility Act):** e-commerce checkouts selling to EU consumers have been covered since 28 Jun 2025, and payment functions are named explicitly. The duty is the merchant's, so it reaches us through them. Microenterprises are exempt.
- **UK (Equality Act):** requires reasonable adjustments, with no technical standard and no small-business exemption.
- **US:** e-commerce is the majority of ADA web lawsuits.
- **Shopify's own checkout** is only partly conformant on 13 criteria (its Mar 2026 report), so using its components isn't proof.
- **Our job:** publish a conformance report for the buyer-facing parts.

**Changes to the design:**
- **Timers:** default to a static "Offer ends 8 Dec" date, not a ticking countdown. No session timers under 20 h. Any live countdown gets a "Hide timer" control and never auto-redirects. No timers on the thank-you page (also an App Store rule).
- **Running total (multi-product):** the post-purchase Button can't take a separate screen-reader label, and the docs show no way to announce updates. Put the total in the button text ("Pay now · £22.40") and show "Updating total…" while it recalculates. Test with VoiceOver and TalkBack on real phones.
- **No colour-only meaning:** status dots, KPI arrows, selected chips and tabs all get text labels. Red is only for errors, so "Declined" and falling KPIs use neutral styling plus text.
- **Funnel tree:** a nested list of buttons with a logical keyboard order, no drag-only actions, and a "Skip to step settings" link.
- **Text editing:** the **Design tab form is the primary way to edit**, with a labelled field for every editable string. Inline editing on the preview is a shortcut. Preview buttons are not keyboard-focusable. Locks show an icon plus "Locked by Shopify" text.
- **A/B results:** a "Result" text column ("Not enough data", "B ahead (early)", "B wins"), a one-sentence summary, and no green for non-significant numbers. "Make B the default" is disabled with the reason shown.
- **Charts:** a single bar colour with direct text labels, ≥ 3:1 contrast, and a "View as table" option.
- **Contrast and size:**
  - The compare-at price needs ≥ 4.5:1: `#888` on white fails at 3.54:1, so use ≈ `#6b6b6b` or darker.
  - The checkbox border needs ≥ 3:1: `#bbb` fails at 1.92:1.
  - Chips and targets need to be ≥ 24 px. Minimum text size 12 px.
- **Thank-you page:** never show the buyer internal targeting reasons like "Shown because: paid with Apple Pay". That line is for the admin preview only.

### What we deliberately don't copy
Third-party ads on the thank-you page (Rokt / PostProfit), support-only text edits, fake timers, plan-gated basics like the thank-you fallback, and AI setup claims that only half work (Kaching's MCP is "insights only").
