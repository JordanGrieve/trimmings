# Competitor UX Teardown, Group 2: Kaching Post Purchase Upsell, Candy Rack, Selleasy

Research date: 2026-11-24. Sources are App Store listings, official help docs, and one third-party review blog. I could not log into any of the three apps, so I have not seen the admin screens directly. Anything not stated in a source is marked **(inferred)**.

Quick profile:
- **Kaching Post Purchase Upsell** (Kaching Bundles & Upsells / Kaching Appz)
  - Launched Feb 28, 2024; rated 5.0 from 458 reviews; has the "Built for Shopify" badge.
  - Pricing: free on dev stores, then $4.99 (99 orders), $7.99 (199 orders), and $19.99 (499 orders) per month, with a 14-day trial. Every tier gets unlimited funnels. — [App Store](https://apps.shopify.com/kaching-post-purchase-upsell)
- **Candy Rack • All-in-One Upsell** (Digismoothie)
  - Rated 5.0 from 269 reviews.
  - Pricing: free only for trial and dev stores; Lite $29.99 (0–50 orders), Starter $39.99 (51–200 orders), Growth $59.99 (201–500 orders); 8-day trial. — [App Store](https://apps.shopify.com/candyrack)
  - Note: the URL `apps.shopify.com/candy-rack` returns 404. The correct slug is `/candyrack`.
- **Upsell & Cross Sell — Selleasy** (Logbase)
  - Launched Jul 15, 2021; rated 4.9 from 2,816 reviews.
  - Pricing: Free (5 campaigns), Starter $9, Pro $29, Max $59 per month. — [App Store](https://apps.shopify.com/upsell-cross-sell-kit-1)
  - Conflict: a search snippet showed "Pro $49/mo," which is probably an older price. The live listing says $29.

Kaching is the only one of the three built purely for post-purchase. Candy Rack and Selleasy are multi-placement upsell suites (product page, cart, checkout, post-purchase, thank-you), and post-purchase is one placement among many.

---

## A. Onboarding: what happens after install, number of steps, time to first live offer

### Takeaway
None of the three has a documented multi-screen onboarding wizard. All three rely on a "create first offer" path plus one manual step: choosing the app in **Shopify Settings > Checkout > Post-purchase page**. Kaching puts that step first and offers an AI auto-setup option. Candy Rack's dashboard opens on a choice between manual setup and AI-recommended offers. Selleasy puts the step at the end, behind a "Test in store" pop-up, and leans on free human setup calls.

### Cited Findings
**Kaching**
- The official quickstart has 9 steps:
  1. Enable the app in Shopify settings: select "Kaching Upsell" for the post-purchase page and save.
  2. Click "Create upsell offer."
  3. Set the upsell type.
  4. Set triggers.
  5. Choose the offer product.
  6. Add a downsell.
  7. Set the style.
  8. Click "Publish."
  9. Place a test order.
  
  — [Kaching help: Quickstart](https://www.kachingappz.com/help/post-purchase/quickstart/)
- The help article's title promises setup "in Minutes." It is backed by a YouTube video: https://www.youtube.com/watch?v=UATp-2YVjXE (thumbnail https://i.ytimg.com/vi/UATp-2YVjXE/maxresdefault.jpg). — [Kaching help: Quickstart](https://www.kachingappz.com/help/post-purchase/quickstart/) (old URL support.kachingappz.com/en/articles/13193677 now redirects here)
- "Create upsell offer" opens a choice of 3 offer types:
  - "Automatic AI setup": AI picks the offer per order.
  - "Bundle deal": a quantity deal or Buy X Get Y, or an import from the Kaching Bundles app.
  - "Add a product once": manual control.
  
  — [Kaching help: Quickstart](https://www.kachingappz.com/help/post-purchase/quickstart/)
- A third-party review calls the AI option "One-Click AI Setup" that "builds upsell funnels automatically." It also notes that dev stores are free, so funnels can be built and tested before launch. — [ShopSideK review](https://shopsidek.com/kaching-post-purchase-upsell-review/)
- Shopify's AI review summary cites "quick no-code setup," and the listing says "Easy setup." The listing describes no setup steps. — [App Store](https://apps.shopify.com/kaching-post-purchase-upsell)

**Candy Rack**
- The help center has a "Getting started" collection with 3 video articles: "Enable app inside your theme," "Create your first upsell offer," and "Recommended upsell strategy." — [Digismoothie help: Candy Rack collection](https://help.digismoothie.com/en/collections/1805194-candy-rack)
- The app opens on a **Dashboard** with two options: **"Set up manually"** or **"Create recommended offers."** The second option uses AI mode to create top-performing offers, which the merchant reviews and activates. A "New offer" button is also available at the top right. — [Help: Create your first upsell offer](https://help.digismoothie.com/en/articles/10774394-create-your-first-upsell-offer-video)
- First-offer flow: pick a placement, set targeting, choose an upsell type, set a discount, adjust additional settings, then click "Save" (bottom right). The offer "goes live" on save. — [Help: Create your first upsell offer](https://help.digismoothie.com/en/articles/10774394-create-your-first-upsell-offer-video)
- Post-purchase needs a separate step: Shopify admin > Settings > Checkout > Post-purchase page > select Candy Rack > Save. This is documented under "Integrations" rather than Getting started. — [Help: Enable Candy Rack for the post-purchase page](https://help.digismoothie.com/en/articles/12275325-enable-candy-rack-for-the-post-purchase-page)
- Storefront placements also need the theme app embed to be enabled ("Enable app inside your theme"). — [Digismoothie help collection](https://help.digismoothie.com/en/collections/1805194-candy-rack)
- Shopify's summary of reviews cites "fast setup." — [App Store](https://apps.shopify.com/candyrack)

**Selleasy**
- The post-purchase campaign guide has 8 steps:
  1. Create campaign.
  2. Choose trigger.
  3. Choose offer products and the funnel chain.
  4. Set discounts.
  5. Set a schedule.
  6. Set priority.
  7. Adjust settings, then Save.
  8. Click "Test in store," then use the "Go to store settings" pop-up to open Shopify checkout settings. Select Selleasy under "Post-purchase page," save, return, click refresh, and test.
  
  — [Selleasy help: Create post-purchase upsell/down-sell campaign](https://selleasy.helpkit.so/campaign-creation-/4k1VL76U7vF4uDY7gmP7ZE/how-to-create-post-purchase-upsell-down-sell-campaign/4mNM5p5BTxPTuP3TAcypLP)
- The Starter plan includes "Free setup on a call with us," and every plan includes chat, email, and Zoom support. — [App Store](https://apps.shopify.com/upsell-cross-sell-kit-1)
- The help docs link a Calendly setup booking page: https://calendly.com/logbase/shopify-setup. — [Selleasy help](https://selleasy.helpkit.so/campaign-creation-/4k1VL76U7vF4uDY7gmP7ZE/how-to-create-post-purchase-upsell-down-sell-campaign/4mNM5p5BTxPTuP3TAcypLP)
- Reviewers say "a setup meeting got us all setup per our theme." One reviewer says the "mandatory checks required for the post-purchase upsell to work" arrived by email and may have landed in spam. — via search snippets of [Selleasy reviews](https://apps.shopify.com/upsell-cross-sell-kit-1) (not verified on the full review page)
- Negative review: "It took me weeks of set up to realize that." The reviewer was referring to configuring products one at a time, with no bulk tools or visibility into what's live. Logbase replied that bulk upload via Excel is done by its tech team. — Hip Mommies, Aug 13 2024, [Selleasy 1–3★ reviews](https://apps.shopify.com/upsell-cross-sell-kit-1/reviews?ratings%5B%5D=1&ratings%5B%5D=2&ratings%5B%5D=3)

### Inferences
- **(inferred)** Time to a first live offer is probably under 5–10 minutes for all three if the merchant follows the docs. Kaching's AI option and Candy Rack's "Create recommended offers" option could reduce it to roughly one click plus the Shopify settings toggle. No source gives a measured time.
- **(inferred)** Selleasy's late placement of the "select as post-purchase app" step, plus its reliance on emails and setup calls, suggests that is where activation drops. Kaching avoids this by making it step 1.
- **(inferred)** None of the docs describe an auto-created first offer appearing on install. Candy Rack's AI "Create recommended offers" is the closest, but it is merchant-initiated.

### Gaps
- Whether any of the three shows an in-app setup checklist, progress bar, or welcome modal. These are not visible without installing.
- Measured time to first live offer for any app.
- The content of the Candy Rack and Kaching tutorial videos. I did not retrieve transcripts.

---

## B. Admin navigation (menu items)

### Takeaway
Exact menu labels are poorly documented. Kaching has at least a **Funnels** section, an offer list behind "Create upsell offer," and an **Orders** page that shows each order's upsell display status. Candy Rack has **Dashboard**, offers ("New offer"), **Customization**, **Analytics**, and a Slide cart area. Selleasy's admin is organized around **Campaigns**, grouped by placement.

### Cited Findings
- Kaching's documented areas:
  - Upsell offers ("Create upsell offer").
  - A **Funnels** section ("Create Upsell Funnel" / "Create funnel").
  - An **Orders** page that shows whether an upsell was displayed (status "NOT SHOWN").
  
  — [Kaching help: Funnels](https://kachingappz.com/help/post-purchase/funnels/); [Quickstart](https://www.kachingappz.com/help/post-purchase/quickstart/); [Offer not shown](https://kachingappz.com/help/post-purchase/offer-not-shown/)
- The Kaching help nav also lists pages for subscription offers, swap-to-subscription, thank-you page on the original order, PayPal automatic payments, and "Kaching MCP — Connect your AI assistant." — [Kaching help: Funnels](https://kachingappz.com/help/post-purchase/funnels/)
- Candy Rack's admin areas:
  - The Dashboard is the landing page.
  - The "New offer" button sits at the top right.
  - Customization covers pop-up texts, colors, custom CSS, and localization.
  - Analytics has an "Export" button at the top right.
  
  — [Create first upsell](https://help.digismoothie.com/en/articles/10774394-create-your-first-upsell-offer-video); [How to use Analytics](https://help.digismoothie.com/en/articles/4824650-how-to-use-analytics)
- Candy Rack help collections mirror the product areas: Slide cart (rewards bar, free gift, line-item upsells, CSS), Upsell offers, Customization, Integrations, and FAQs. — [Help collection](https://help.digismoothie.com/en/collections/1805194-candy-rack)
- Selleasy: clicking "Create campaign" opens a picker grouped by placement. The post-purchase group offers "Post purchase upsell," "Post purchase upsell / down sell," and "Thank you & order status page upsell." Each has a "Create" button. — [Selleasy help: create PP campaign](https://selleasy.helpkit.so/campaign-creation-/4k1VL76U7vF4uDY7gmP7ZE/how-to-create-post-purchase-upsell-down-sell-campaign/4mNM5p5BTxPTuP3TAcypLP); [Campaign overview](https://selleasy.helpkit.so/campaign-overview/4uq9aDeFrGNDU5UxTpLWwF)
- Selleasy's full campaign catalog spans 4 placement groups and 19 campaign/layout variants. Product page: FBT List/Amazon/Classic, Add-ons List/Grid/Carousel/Pop-up, Upsell/down-sell pop-up, Shop the collection ×3. Cart: In-cart List/Carousel, Cart add-ons pop-up, Cart upsell/down-sell pop-up. Checkout: Checkout upsell. Post-purchase: the 3 types above. — [Selleasy help: Campaign overview](https://selleasy.helpkit.so/campaign-overview/4uq9aDeFrGNDU5UxTpLWwF)

### Inferences
- **(inferred)** Selleasy uses a "template catalog" mental model, where the merchant picks a layout first. Candy Rack uses "placement first, then upsell type." Kaching uses "offer first, then funnel." Kaching is the narrowest and simplest.

### Gaps
- Exact left-nav or top-tab labels for all three apps. I found no screenshot or doc that lists them.

---

## C. Offer/funnel editor

### Takeaway
All three are **form-based editors**, not visual page builders or drag-and-drop funnel trees.
- **Kaching** uses a tabbed form (Triggers > Offer > Style) with a "Next step" button. It has inline downsell/Upsell #2 toggles, a mobile preview, A/B tests, and a separate rule-sentence **Funnels** builder that chains Checkout > Post-purchase > Thank-you.
- **Candy Rack** uses a single form: placement > targeting > upsell type (AI / products / collections / same product) > discount > settings.
- **Selleasy** uses a long numbered form with an explicit 3-level accept/decline offer chain, scheduling, and priority. Its AI option is ChatGPT-powered but limited to one product.

### Cited Findings
**Kaching**
- **Triggers tab**:
  - "Upsell Type": "Post Purchase Upsell," or "Checkout Upsell" (Plus only).
  - "Show upsell when customer orders": "Specific selected products," using the Shopify product picker (inferred).
  - Optional extra conditions, e.g. "Order total greater than 50."
  - "Next step" button.
  
  — [Kaching Quickstart](https://www.kachingappz.com/help/post-purchase/quickstart/)
- **Offer tab**:
  - "Select product" button.
  - A discount % field.
  - "Exclude products already in customer's order" checkbox.
  - Toggle **"Downsell offer"**: shown after a decline; the docs suggest a 15–20% discount.
  - Toggle **"Upsell offer #2"**: shown after an accept.
  
  — [Kaching Quickstart](https://www.kachingappz.com/help/post-purchase/quickstart/)
- **Style tab**:
  - Brand colors.
  - "Timer" section.
  - Layout style choice.
  - "Show reviews" and "Show reviews count" toggles, plus a reviews platform selector.
  - "Quantity selector" toggle.
  - **Mobile preview**.
  - **"Create A/B test"** button.
  - Then "Publish."
  
  — [Kaching Quickstart](https://www.kachingappz.com/help/post-purchase/quickstart/)
- Listing targeting includes "min. order value, UTM tags" and "custom rules." A screenshot captioned "A/B tests" exists. — [App Store](https://apps.shopify.com/kaching-post-purchase-upsell)
- **Funnels builder**:
  - Opened with "Create Upsell Funnel."
  - Default name, editable.
  - A "Choose upsells" section with "Select Upsell" per page, in the fixed order Checkout (Plus) > Post-purchase > Thank you page.
  - A "Funnel rules" section with "Add Rule." Rules read as a sentence: *"If customer [accepts / declines/ignores] upsell at [page] then [hide same product / skip upsell / end funnel] at next touchpoint."*
  - A warning icon appears if a page has no offer.
  - Save options: "Save," "Save & Enable," and "Save as draft."
  
  — [Kaching help: Funnels](https://kachingappz.com/help/post-purchase/funnels/)
- Offer types include Bundle deals (quantity / BOGO / import from Kaching Bundles) and Subscription offers. — [Quickstart](https://www.kachingappz.com/help/post-purchase/quickstart/); [Subscription offers](https://support.kachingappz.com/en/articles/12702898-subscription-offers-in-post-purchase-page)
- A third-party review describes the dashboard as letting you "toggle between Post Purchase Upsell and Thank You Page Upsell, configure your Upsell #1 and Upsell #2 offers, set your discount percentage, and preview the offer live." — via search snippet of [ecomrated review](https://www.ecomrated.com/kaching-post-purchase-upsell-review/) (secondary)
- **AI and assistants:**
  - The "Automatic AI setup" offer type picks offers per order. — [Quickstart](https://www.kachingappz.com/help/post-purchase/quickstart/)
  - The App Store "Works with" list includes **ChatGPT, Claude, Sidekick**. — [App Store](https://apps.shopify.com/kaching-post-purchase-upsell)
  - **Kaching MCP** connects Claude, ChatGPT (custom app), or Claude Code. The steps are: add the connector, approve it in Shopify admin, then ask questions.
  - **Important limitation:** "Only Bundles can create or edit deals. Subscriptions, Cart, Post-purchase Upsell, and Popup provide insights only." So for the post-purchase app, the AI assistants give analytics Q&A only. They cannot set up offers.
  
  — [Kaching MCP](https://www.kachingappz.com/mcp/)
- Kaching admits a gap: "Cannot specify trigger by variant" (review, Sept 2024). Kaching replied that the feature would be added. — [Kaching 2/4★ reviews](https://apps.shopify.com/kaching-post-purchase-upsell/reviews?ratings%5B%5D=2&ratings%5B%5D=4)

**Candy Rack**
- **Placement step:**
  - Product page: Pop-up, or Embedded in Checkbox / Button / Bundle layouts.
  - Cart: Pop-up, or Slide cart block.
  - Checkout: embedded (Plus only).
  - Post-purchase: Page, or Embedded block on the Thank you / Order status page.
  
  — [Create first upsell](https://help.digismoothie.com/en/articles/10774394-create-your-first-upsell-offer-video); [Offer placements](https://intercom.help/digismoothie/en/articles/5595517-offer-placements-explained)
- **Targeting:** "All Products" by default, or specific products or collections, plus "Additional conditions." — [Create first upsell](https://help.digismoothie.com/en/articles/10774394-create-your-first-upsell-offer-video)
- **Upsell type**, 4 options:
  - **AI mode**, using the Shopify Product Recommendations API. The listing also says Google Gemini or Candy Rack AI.
  - Specific products (up to 10).
  - Specific collections, with sorting (best selling, cheapest first).
  - Same product.
  
  — [Create first upsell](https://help.digismoothie.com/en/articles/10774394-create-your-first-upsell-offer-video); [App Store](https://apps.shopify.com/candyrack)
- **Discount:** a percentage or fixed amount. Candy Rack generates and applies the discount code automatically. — [Create first upsell](https://help.digismoothie.com/en/articles/10774394-create-your-first-upsell-offer-video)
- **Additional settings:** Product upgrade (true upsell), Link to parent product, Hide if already in cart, Customer text input, Show at the top, Match parent product's quantity, Display quantity selector. Availability varies by placement. — [Create first upsell](https://help.digismoothie.com/en/articles/10774394-create-your-first-upsell-offer-video)
- **A/B testing** goes through the Intelligems integration, not a native feature. — [App Store](https://apps.shopify.com/candyrack); [Help: Intelligems](https://help.digismoothie.com/en/articles/12105839-intelligems-a-b-test-offers-price-tests)
- **Bulk tools:** CSV import of offers, and Shopify Flow. Sidekick appears under "Works with," but no details are given. — [Help collection](https://help.digismoothie.com/en/collections/1805194-candy-rack); [App Store](https://apps.shopify.com/candyrack)
- Digismoothie also makes a separate dedicated post-purchase app, **Last | Post-purchase Upsell**, which it suggests for post-purchase. — via search snippet of [digismoothie demo page](https://digismoothie.com/apps/candy-rack/demo); [Last listing](https://apps.shopify.com/last-upsell-post-purchase)
- I found no documented multi-step downsell chain for Candy Rack's post-purchase page.

**Selleasy**
- **Trigger** options: All products / Specific products / Specific tags / Specific collection / Specific variants, plus optional "Advanced conditions." — [Selleasy help](https://selleasy.helpkit.so/campaign-creation-/4k1VL76U7vF4uDY7gmP7ZE/how-to-create-post-purchase-upsell-down-sell-campaign/4mNM5p5BTxPTuP3TAcypLP)
- **Offer chain**, entered as a form tree:
  - Offer #1.
  - Offer #2 (if #1 accepted) and Offer #2 (if #1 declined).
  - Offer #3 (if #2 accepted) and Offer #3 (if #2 declined).
  
  — [same](https://selleasy.helpkit.so/campaign-creation-/4k1VL76U7vF4uDY7gmP7ZE/how-to-create-post-purchase-upsell-down-sell-campaign/4mNM5p5BTxPTuP3TAcypLP)
- **Per-product text:** banner title, subtitle, and custom description. Blank fields fall back to the widget default text. — [same](https://selleasy.helpkit.so/campaign-creation-/4k1VL76U7vF4uDY7gmP7ZE/how-to-create-post-purchase-upsell-down-sell-campaign/4mNM5p5BTxPTuP3TAcypLP)
- **"Selleasy AI (powered by ChatGPT)"** generates one recommended product. "AI offers cannot be funnel-type," so it is limited to a single product. The listing's first screenshot is captioned "Selleasy AI Automatic ChatGPT recommendation engine." Plan quotas: Starter 50 AI recommendations, Pro 1,000/month, Max 2,500/month. The Pro plan adds an "AI campaign optimizer." — [Selleasy help](https://selleasy.helpkit.so/campaign-creation-/4k1VL76U7vF4uDY7gmP7ZE/how-to-create-post-purchase-upsell-down-sell-campaign/4mNM5p5BTxPTuP3TAcypLP); [App Store](https://apps.shopify.com/upsell-cross-sell-kit-1)
- **Discounts:** "Discount by items" (per item) or "Combined discount," or none. Listing-level discount types include flat, %, free shipping, and bulk. — [Selleasy help](https://selleasy.helpkit.so/campaign-creation-/4k1VL76U7vF4uDY7gmP7ZE/how-to-create-post-purchase-upsell-down-sell-campaign/4mNM5p5BTxPTuP3TAcypLP); [App Store](https://apps.shopify.com/upsell-cross-sell-kit-1)
- **Scheduling:** Start and optional End datetime in the store timezone. A future start sets the status to "Scheduled." **Priority:** a number, where higher wins. **Settings:** "Show quantity picker," "Don't show products if it's already in cart or order." — [Selleasy help](https://selleasy.helpkit.so/campaign-creation-/4k1VL76U7vF4uDY7gmP7ZE/how-to-create-post-purchase-upsell-down-sell-campaign/4mNM5p5BTxPTuP3TAcypLP)
- **Preview:** a "Test in store" button that previews on the live storefront. I found no documented in-admin preview pane for post-purchase. — [same](https://selleasy.helpkit.so/campaign-creation-/4k1VL76U7vF4uDY7gmP7ZE/how-to-create-post-purchase-upsell-down-sell-campaign/4mNM5p5BTxPTuP3TAcypLP)
- Selleasy help screenshots (helpkit proxy of S3) cover:
  - Create campaign: https://media.helpkit.co/proxy?url=https%3A%2F%2Fprod-files-secure.s3.us-west-2.amazonaws.com%2F5c88bb2d-e8b8-4914-92d1-abdb63d7bb23%2Fb138348b-2c2d-4ce0-83fd-5d63fb36e1eb%2FCreate_campaign.png&blockId=32831e6b-f665-8043-aab6-ebce44f3a3b1&projectId=3419
  - Schedule: https://media.helpkit.co/proxy?url=https%3A%2F%2Fprod-files-secure.s3.us-west-2.amazonaws.com%2F5c88bb2d-e8b8-4914-92d1-abdb63d7bb23%2F94da477e-701c-47ad-8c78-e66b1ac3242b%2Fschedule.png&blockId=33e31e6b-f665-80bf-a62b-d38133a44918&projectId=3419
  - Shopify post-purchase setting: https://media.helpkit.co/proxy?url=https%3A%2F%2Fprod-files-secure.s3.us-west-2.amazonaws.com%2F5c88bb2d-e8b8-4914-92d1-abdb63d7bb23%2F1f4c4f8a-7ac1-4c50-840d-d50584bc9a98%2FPostpurchase_shopify_settings.png&blockId=26b31e6b-f665-800f-8732-f5d0d2f5910a&projectId=3419
  
  — [Selleasy help](https://selleasy.helpkit.so/campaign-creation-/4k1VL76U7vF4uDY7gmP7ZE/how-to-create-post-purchase-upsell-down-sell-campaign/4mNM5p5BTxPTuP3TAcypLP)

### Inferences
- **(inferred)** Kaching has the most modern editor pattern of the three: a stepper with tabs, inline downsell toggles, a style tab with mobile preview, and native A/B testing. Its separate "rule sentence" funnel builder across checkout, post-purchase, and thank-you pages is a distinctive pattern worth benchmarking.
- **(inferred)** Selleasy's 5-slot accept/decline tree is the most explicit funnel branching, but it is entered as a flat form, not a visual tree.
- **(inferred)** Kaching's "setup via ChatGPT/Claude/Sidekick" claim is overstated for the post-purchase app. Per its own MCP page, the assistants are read-only (insights) for Post-purchase Upsell. Only Kaching Bundles supports create/edit via AI.

### Gaps
- Whether any app offers prebuilt offer templates for post-purchase beyond Kaching's 3 offer types and Selleasy's layout catalog.
- Whether Kaching or Candy Rack support scheduling. Neither is documented.
- How Sidekick integration works for any of the apps.

---

## D. Buyer-facing post-purchase page design

### Takeaway
All three render inside Shopify's constrained post-purchase extension, a page between payment and the Thank-you page. All three show one offer at a time with optional timer and quantity controls, and styling is limited. Kaching exposes the most design controls: colors, timer, layout style, reviews with count, quantity selector, and mobile preview. Selleasy says outright that styling is limited and default text can only be changed by contacting support. Candy Rack's docs describe the page only as "a prominent offer with a large image."

### Cited Findings
- **Kaching** page elements configurable in the Style tab: brand colors, Timer, layout style, product reviews with review count (from a chosen reviews platform), and quantity selector. Preorder badges do not display, so the docs suggest putting "(Pre-order)" in the title. — [Kaching Quickstart](https://www.kachingappz.com/help/post-purchase/quickstart/)
- Kaching listing screenshots (all under `https://cdn.shopify.com/app-store/listing_images/37d150e3533c9ffe873b9e0d0afd6540/`):
  - promotional_image/CJLF25X-3pcDEAE=.png, "Increase your AOV with post purchase upsells!"
  - desktop_screenshot/CJ-P5pX-3pcDEAE=.png, "One click upsell! At every step!"
  - desktop_screenshot/CLPF8ZX-3pcDEAE=.png, "Personalize with targeting"
  - desktop_screenshot/CK-M_JX-3pcDEAE=.png, "Customize appearance"
  - desktop_screenshot/CPqChpb-3pcDEAE=.png, "Detailed analytics"
  - desktop_screenshot/CN6KkJb-3pcDEAE=.png, "A/B tests"
  - desktop_screenshot/CO3Hm5b-3pcDEAE=.png, "Live chat support, integrations and more!"
  
  — [App Store](https://apps.shopify.com/kaching-post-purchase-upsell)
- Kaching help screenshots (relative to kachingappz.com):
  - /help-images/post-purchase/quickstart/opt/06-image-e5e449ae-891x804-891.webp (design tab)
  - /help-images/post-purchase/quickstart/opt/07-image-76d5d7e6-3000x1696-1200.webp (testing)
  - /help-images/post-purchase/funnels/opt/01-screenshot-2026-11-04-at-10-25-19-7b0b85c8-2232x714-1200.webp (funnels)
  
  — [Quickstart](https://www.kachingappz.com/help/post-purchase/quickstart/); [Funnels](https://kachingappz.com/help/post-purchase/funnels/)
- Shopify's summary of Kaching reviews cites a "clean and non-pushy design." Customization complaints: "better customization opzions would make it perfect" (Evely Rose Boutique, Sept 2026) and "just wish I can customize it a lot more because it kinda is limited" (Truvana, Nov 2025). — [App Store](https://apps.shopify.com/kaching-post-purchase-upsell); [Kaching 2/4★ reviews](https://apps.shopify.com/kaching-post-purchase-upsell/reviews?ratings%5B%5D=2&ratings%5B%5D=4)
- **Candy Rack** post-purchase page: "a prominent offer with a large image," suited to visual products such as apparel. Accepting adds the product to the order and charges the saved payment method. Shopify holds the order up to 60 minutes. Cons: no custom note field. The page is not shown for multi-currency checkouts, local delivery, Klarna/Affirm/Apple Pay/Google Pay, or gift cards. — [Offer placements](https://intercom.help/digismoothie/en/articles/5595517-offer-placements-explained)
- Candy Rack customization is done via "Customization" (pop-up texts, colors, custom CSS, localization), promotional badges and descriptions, and individual offer titles. A quantity selector and customer text input are available in offer settings (placement-dependent). — [Create first upsell](https://help.digismoothie.com/en/articles/10774394-create-your-first-upsell-offer-video); [Help collection](https://help.digismoothie.com/en/collections/1805194-candy-rack)
- Candy Rack listing screenshots (base `https://cdn.shopify.com/app-store/listing_images/4053cc5063e1ba6f735695ab645e7b88/`):
  - promotional_image/CPOKlt6l4JcDEAE=.png
  - desktop_screenshot/COfXx6fKz5YDEAE=.png ("AI mode")
  - desktop_screenshot/CO2a3afKz5YDEAE=.png ("Embed upsells directly into product pages or checkout")
  - desktop_screenshot/COjq8afKz5YDEAE=.png ("Detailed analytics")
  - mobile_screenshot/COeZ-c6M0Y8DEAE=.png ("A/B testing")
  
  None of these is labelled specifically as the post-purchase page. — [App Store](https://apps.shopify.com/candyrack)
- **Selleasy** post-purchase page: one product at a time, up to 3 offer stages, "You can add a timer for urgency / FOMO." Payment uses the vaulted method and the product is added to the same order. "Styling customizations are limited as this campaign is natively integrated with Shopify Checkout." Default text can only be changed by contacting customer support. — [Selleasy help: PP upsell/down-sell overview](https://selleasy-help.logbase.io/campaign-overview/4uq9aDeFrGNDU5UxTpLWwF/overview-of-post-purchase-upselldown-sell-campaign/4uq9aDeFrKUJA3NdBCFzEi)
- Selleasy editable per-offer text: banner title, subtitle, and custom description (which overrides the Shopify description). A "View more info" link opens the product page in a new tab. An optional quantity picker is available. — [Selleasy help](https://selleasy.helpkit.so/campaign-creation-/4k1VL76U7vF4uDY7gmP7ZE/how-to-create-post-purchase-upsell-down-sell-campaign/4mNM5p5BTxPTuP3TAcypLP)
- Selleasy listing mobile screenshot "Shopify post purchase upsell": `https://cdn.shopify.com/app-store/listing_images/50d1becb99d333549c4316fc695bc00e/mobile_screenshot/CMmi79Oo7JADEAE=.png`. — [App Store](https://apps.shopify.com/upsell-cross-sell-kit-1)
- Eligibility constraints:
  - Selleasy: only Shopify Payments credit card or PayPal Express, and only in the store's default currency.
  - Kaching: base currency only; PayPal needs reference transactions; Klarna and Sofort are unsupported.
  
  — [Selleasy overview](https://selleasy-help.logbase.io/campaign-overview/4uq9aDeFrGNDU5UxTpLWwF/overview-of-post-purchase-upselldown-sell-campaign/4uq9aDeFrKUJA3NdBCFzEi); [Kaching Quickstart](https://www.kachingappz.com/help/post-purchase/quickstart/); [ShopSideK](https://shopsidek.com/kaching-post-purchase-upsell-review/)

### Inferences
- **(inferred)** Because all three use Shopify's post-purchase UI extension components, the buyer pages likely share a common structure: a headline/banner, a timer bar, a product image (or gallery), the title, a price with a compare-at strike-through when discounted, variant and quantity selectors, a total breakdown, and a primary "Pay now"/"Add to order" button with a secondary "Decline" link. None of the docs I read spell out this layout, and I found no source on compare-at display or progress bars.

### Gaps
- Exact button labels, compare-at price display, progress indicators, and variant picker behavior on the buyer page for each app. Viewing the listing screenshots directly would answer this.
- Whether Kaching's "layout style" options are named templates.

---

## E. Thank-you / order status page widgets

### Takeaway
All three support upsells on the Thank you and Order status pages via Shopify checkout UI extension app blocks. Accepting creates a new checkout (Selleasy, and Kaching's default) or edits the order as partially paid (Candy Rack). Kaching positions thank-you offers as the fallback for buyers who are ineligible for the post-purchase page, but its thank-you implementation draws complaints. Selleasy says thank-you styling is limited.

### Cited Findings
- **Kaching:**
  - A Thank You Page upsell "create[s] a separate order," while a post-purchase upsell adds to the same order.
  - Docs recommend a Thank You page upsell for orders in non-base currencies.
  - There is a help article "thank-you-page-original-order" (title suggests an option to add to the original order).
  - Thank-you is a step in the Funnels builder.
  
  — [Kaching Quickstart](https://www.kachingappz.com/help/post-purchase/quickstart/); [Funnels](https://kachingappz.com/help/post-purchase/funnels/) (nav link /help/post-purchase/thank-you-page-original-order/)
- Kaching complaints:
  - Pureva (edited Jul 1 2026): an update "removed many of the features from the previous version," the Thank You page "feels unfinished and is missing essential functionality," and styling options are "very limited."
  - Design & Dine (May 2025): "couldnt get it intergrated on my thank you page" until support helped.
  
  — [Kaching 2/4★ reviews](https://apps.shopify.com/kaching-post-purchase-upsell/reviews?ratings%5B%5D=2&ratings%5B%5D=4)
- **Candy Rack:**
  - The "Embedded block" is placed on the Thank you / Order status pages and works on all plans with the new pages.
  - Accepting redirects the buyer to checkout to pay. The order is marked partially paid until then. If unpaid, the app removes the product after a configured time and emails the customer.
  - Not shown on fulfilled orders or local delivery orders.
  - Placement uses app blocks in the checkout editor.
  
  — [Offer placements](https://intercom.help/digismoothie/en/articles/5595517-offer-placements-explained); [Embed app blocks to checkout pages](https://help.digismoothie.com/en/articles/10410161-embed-app-blocks-to-checkout-pages)
- Offer IDs can link specific offers to specific app blocks. — [Linking offers to app blocks](https://help.digismoothie.com/en/articles/13943174-linking-specific-offers-to-app-blocks)
- **Selleasy:**
  - "Thank you & order status page upsell" campaign shows a list of related/recommended products with an optional timer.
  - Recommended placement is below the order summary.
  - Merchants can show it on the Thank you page, the Order status page, or both.
  - Purchase opens a new checkout, and the follow-up order is tagged with the original order number.
  - "Styling customizations are limited."
  
  — [Selleasy help: TY/OS overview](https://selleasy-help.logbase.io/campaign-overview/4uq9aDeFrGNDU5UxTpLWwF/overview-of-thank-you--order-status-page-upsell-campaign/4uq9aDeFrJY7DscRcRX1CS)
- The Selleasy listing advertises "AI-recommended products and FBT offers on the thank-you and order status pages." Screenshot: `https://cdn.shopify.com/app-store/listing_images/50d1becb99d333549c4316fc695bc00e/mobile_screenshot/CMuD-NOo7JADEAE=.png`. — [App Store](https://apps.shopify.com/upsell-cross-sell-kit-1)

### Inferences
- **(inferred)** In all three apps, the merchant configures the offer in the app and then places the block via the Shopify checkout/customer-accounts editor ("app blocks"). This matches Candy Rack's docs explicitly. For Kaching and Selleasy it is likely but undocumented in what I read.

### Gaps
- Kaching's exact steps for editing the thank-you widget, and its design options.
- Selleasy's thank-you campaign creation steps. The relevant article ("How to create a Thank you & order status page upsell (List) campaign?") was linked but not fetched.

---

## F. Analytics dashboard

### Takeaway
Candy Rack's analytics are the best documented: KPI tiles with period-over-period change, offer and product leaderboards, placement comparison, per-offer take rate, and export. Kaching advertises "detailed analytics" and has an Orders page with per-order upsell status, but the metrics aren't documented. Selleasy lists click-through rate, conversion rate, and recommendation performance.

### Cited Findings
- **Candy Rack** main dashboard tiles show the value and % change against the previous period: Views, Incremental sales, Total sales, Average order value, Total orders. The dashboard also has an Offers performance ranking, Top offered products, and Placements. — [How to use Analytics](https://help.digismoothie.com/en/articles/4824650-how-to-use-analytics)
- Candy Rack detail view:
  - Toggles between Views and Incremental sales, with a dotted comparison line.
  - Per-offer table with Added to cart, Products sold, Take rate (sold ÷ views), and Placement.
  - Drill-down from offer to products and from product to offers.
  - AOV for orders with vs. without upsells.
  - "Export" button.
  - Limited data retention.
  - Older sales may show as "Unknown product."
  
  — [How to use Analytics](https://help.digismoothie.com/en/articles/4824650-how-to-use-analytics)
- Candy Rack analytics screenshots (signed, expiring Intercom URLs): dashboard overview https://downloads.intercomcdn.com/i/o/i0xnw688/1924143413/87632d99403e5ad194b5756aaa86/image.png. The full signed URLs are on the help page. There is also a separate article, "View Candy Rack sales on orders." — [How to use Analytics](https://help.digismoothie.com/en/articles/4824650-how-to-use-analytics); [Help collection](https://help.digismoothie.com/en/collections/1805194-candy-rack)
- **Kaching:**
  - The listing advertises "Detailed analytics," "conversion rates," and a screenshot captioned "Detailed analytics."
  - Shopify's review summary cites "simple analytics."
  - A third-party review cites a "Real-Time Dashboard Analytics" view tracking added revenue, with an upsell status "NOT SHOWN."
  - MCP allows natural-language analytics Q&A from Claude or ChatGPT.
  
  — [App Store](https://apps.shopify.com/kaching-post-purchase-upsell); [ShopSideK](https://shopsidek.com/kaching-post-purchase-upsell-review/); [Kaching MCP](https://www.kachingappz.com/mcp/)
- **Selleasy:** the listing's analytics are "click-through rates, conversion rates, recommendation performance." Max includes an "AOV advisor," and Pro includes an "AI campaign optimizer." — [App Store](https://apps.shopify.com/upsell-cross-sell-kit-1)
- Selleasy complaint: no "visibility into what's live" during setup (Hip Mommies, Aug 2024). — [Selleasy 1–3★ reviews](https://apps.shopify.com/upsell-cross-sell-kit-1/reviews?ratings%5B%5D=1&ratings%5B%5D=2&ratings%5B%5D=3)

### Inferences
- **(inferred)** Kaching's per-order "shown / NOT SHOWN" status on its Orders page is a useful debugging pattern, because it explains why an offer didn't appear. Neither competitor documents an equivalent.

### Gaps
- Kaching's dashboard metrics and charts, and per-offer or A/B stats.
- Selleasy's dashboard layout and per-campaign stats.

---

## G. Notable UX strengths and complaints from reviews (UI/setup)

### Takeaway
All three have near-perfect ratings, driven mainly by support responsiveness. Recurring UX complaints are **limited styling and customization** (Kaching, Selleasy), **thank-you page gaps** (Kaching), **one-at-a-time setup with no bulk tools or visibility** (Selleasy), and **features that sit behind higher plans or custom code** (Selleasy). Candy Rack shows almost no UI complaints: 264 of 269 reviews are 5★, and only 1 is 1★.

### Cited Findings
**Kaching**
- Strengths: "easy to use and setup" (Floatsup, Oct 2026). Shopify's summary cites a clean, non-pushy design, quick no-code setup, and fast support. — [App Store](https://apps.shopify.com/kaching-post-purchase-upsell)
- Complaints:
  - Limited customization (Truvana; Evely Rose Boutique).
  - Thank-you page "unfinished" and an update "removed many of the features" (Pureva, 2026).
  - No variant-level trigger (Pixie Wing, 2024).
  - Merchants asking how to add upsells to the thank-you page (BuckleUp Belts, 2024), which suggests poor discoverability at the time.
  - UI bugs: changing colors jumped back to the product gallery, and selected bundles became deselected. Support fixed both (Lumaore, Oct 2026).
  
  — [Kaching 2/4★ reviews](https://apps.shopify.com/kaching-post-purchase-upsell/reviews?ratings%5B%5D=2&ratings%5B%5D=4); [App Store](https://apps.shopify.com/kaching-post-purchase-upsell)
- Rating breakdown: 447 5★, 8 4★, 3 2★, 0 1★. — [App Store](https://apps.shopify.com/kaching-post-purchase-upsell)

**Candy Rack**
- Strengths: "It integrates easily, is simple to manage" (Alma Mater Daughter, Aug 2026). Shopify's summary cites "native-looking design," a "clear dashboard," and "fast setup." It also notes that reviews mention "large CSV imports." — [App Store](https://apps.shopify.com/candyrack)
- I found no UI complaints. The single 1★ review was not retrievable.
- Listing discrepancy: the listing claims "no sensitive data collected," but the app requests access to customer names, emails, phones, and addresses. — [App Store](https://apps.shopify.com/candyrack)

**Selleasy**
- Strengths:
  - "Fast and easy setup," with some settings "weren't quite as intuitive as I expected" (291 Colorado, Nov 2026).
  - "It is easy to use" (AIM Studio Co).
  - Free setup calls are a recurring theme.
  
  — [App Store](https://apps.shopify.com/upsell-cross-sell-kit-1)
- Complaints:
  - "Editing is very limited… support… keeps pushing a higher plan" (Paper+Plans, Jul 2026). Logbase replied that custom code is Pro-only.
  - "Weeks of set up" with no bulk tools (Hip Mommies, 2024).
  - Prices on bundles don't update when a variant changes (The Jaipur Wala, 2025).
  - FBT add-ons are pre-selected and the total doesn't update (greenhouse-ireland, 2024).
  - Pop-ups freezing at checkout (Skin & Bare It, 2024).
  - A $1,199 item checked out at $0 (VORO MOTORS, Jul 2026).
  - Security-incident communication (RMIT Student Life Store, Oct 2026).
  
  — [Selleasy 1–3★ reviews](https://apps.shopify.com/upsell-cross-sell-kit-1/reviews?ratings%5B%5D=1&ratings%5B%5D=2&ratings%5B%5D=3)

### Inferences
- **(inferred)** Opportunities against this group:
  - Richer but still Shopify-compliant post-purchase styling, plus self-serve text editing (Selleasy requires support for this).
  - A polished thank-you page editor (Kaching's weak spot).
  - Bulk and AI offer creation with a clear "what's live" overview.
  - Per-order "why not shown" diagnostics (Kaching's good pattern).
  - Making the "select as post-purchase app" step impossible to miss.
- **(inferred)** Kaching's AI-assistant story (ChatGPT/Claude/Sidekick in "Works with") is a marketing differentiator. For post-purchase it is currently read-only analytics, which leaves room for a competitor that actually builds funnels through an AI assistant.

### Gaps
- Candy Rack's 1★ and 4★ review texts, and Kaching's 3 two-star texts individually (the filtered page didn't show star values per review).
- YouTube tutorial transcripts for all three apps. I did not retrieve them.
