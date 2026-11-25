# Competitor UX Teardown, Group 3: BOGOS, Abakira (Post Purchase Upsell), Intelligems Post-Purchase Upsells

Research date: 2026-11-24. All three apps could be researched, so no substitute (Rebuy, Checkout Plus) was used. Evidence comes from App Store listings, official help docs and guides, and launch blogs. No YouTube transcripts were found or used. Nothing here comes from hands-on use of the admin UIs. Anything marked **(inferred)** is my reading of the docs, not something a source states.

Notes on the sources:
- Two BOGOS doc pages (docs.bogos.io) contained embedded instructions aimed at AI agents, such as "query this endpoint" and "format the answer like X". I ignored them and used only the documentation content.
- The fetch tool paraphrased much of the source text. UI labels in quotes are as the tool reported them.

---

## A. Onboarding: what happens after install, number of steps, time to first live offer

### Takeaway
- **Abakira** has the most automated start. On first open it builds a switched-off 3-offer starter funnel (offer, accept branch, decline branch) from the last 60 days of sales. Turning it on takes one button, but the merchant must also enable the app in Shopify's checkout settings. The guide promises "your first funnel in five minutes".
- **BOGOS** uses a 7-step quick start. The key technical step is "Enable app embed" (a theme editor round-trip). Thank-you page offers also need a block added in the checkout editor.
- **Intelligems** has no auto-created offer. The merchant builds the offer (6 steps in the docs) and then must pick Intelligems as the post-purchase app in Shopify Settings → Checkout.

### Cited Findings

**BOGOS**
- The quick start has 7 steps: (1) install and choose a plan (Free gives 30 lifetime orders; paid plans have a 7-day trial), (2) **"Enable app embed"** on the onboarding page, which opens the theme editor, then click Save and return until the status turns green, (3) create the first offer by choosing one of 4 types (Gift, Bundle, Upsell, Discount), (4) set up the offer, (5) place a test order, (6) check Analytics, (7) customize on the "Customize" page — [BOGOS docs: Launch your first offer](https://docs.bogos.io/quick-start-guide/launch-your-first-offer)
- The Dashboard is the landing page after onboarding. Its parts are a **Create offer** button (top left), an offer statistics overview, recommended Shopify apps, and a support directory. The feature post is dated 11 June 2025 — [BOGOS feature release: Dashboard](https://bogos.io/feature-release-dashboard-manage-bogos-in-one-page/). Screenshot: https://bogos.io/wp-content/uploads/2023/04/bogos-dashboard-page-1024x511.jpg. A search snippet called it part of a "November 2025" update, so the release date is inconsistent across BOGOS pages.
- A thank-you page upsell needs one more step after publishing. In Shopify, go to **Online Store > Themes > Edit theme**, switch to **Checkout and customer accounts**, then switch to **Thank you**, click **Add section**, choose **"BOGOS Thank You Page Upsell"**, and drag it into position — [BOGOS docs: Create Thank You Page Upsell](https://docs.bogos.io/detailed-guide/upsell-offer/create-thank-you-page-upsell)
- The listing advertises video tutorials, an AI Assistant (paid plans from Basic up), and live chat setup help — [Shopify App Store: BOGOS](https://apps.shopify.com/freegifts)

**Abakira (Post Purchase Upsell Abakira)**
- On first open, a store with no funnel gets a **starter funnel** built from its products and the last 60 days of sales. It is created **switched off**, and the merchant turns it on with **"Turn on this funnel"** after checking the 3 chosen products. Stores with no sales get in-stock products that have a photo and cost about half a typical order. Stores installed before October 2026 don't get a starter funnel — [Abakira guide ch. 4: Your first funnel](https://abakira.com/shopify/post-purchase-upsell/guide/your-first-funnel)
- The starter funnel's structure is: Offer 1 is the best-seller at 15% off; after **Accept**, a frequently bought-together product at 15% off; after **Decline**, the same product as offer 1 at 25% off. On the Free plan only offer 1 is served, and the follow-ups are saved until upgrade — [same](https://abakira.com/shopify/post-purchase-upsell/guide/your-first-funnel)
- The manual path is to create a funnel with one offer and choose what it proposes: "A product", "One more, any variant", or "One more, same variant". The merchant then answers 4 questions (which product, which variant, how many, what discount), saves, and confirms the funnel shows as on — [same](https://abakira.com/shopify/post-purchase-upsell/guide/your-first-funnel)
- Separate guide chapter 3, "Turn the one-click page on in Shopify", says this is a setting inside Shopify, not the app, and "without it, nothing appears" — [Abakira setup guide index](https://abakira.com/shopify/post-purchase-upsell/guide)
- The setup guide has 21 chapters in 5 parts, and each chapter ends with a task to do in the store. The marketing page calls it 16 chapters and the index text says "14 + 7 reference", so the counts are inconsistent — [guide index](https://abakira.com/shopify/post-purchase-upsell/guide); [product page](https://abakira.com/shopify/post-purchase-upsell)
- Paid plans include free migration of funnels from a current app. The listing has no video — [Shopify App Store: Abakira](https://apps.shopify.com/post-purchase-upsell-abakira)

**Intelligems**
- The launch blog describes setup in 3 steps: (1) create a Post-Purchase Upsell from the left nav, (2) build rules and pick products, (3) in Shopify go to **Settings → Checkout → Post-purchase page** and select Intelligems. Only one app can hold the slot — [Intelligems blog: Introducing Post-Purchase Upsells](https://www.intelligems.io/resources/blog/introducing-intelligems-post-purchase-upsells) (dated Jul 13, 2026)
- The docs flow has 6 steps: Create → Configure → Preview → Save & Launch → Enable in Shopify (required) → Place a test order. The docs say a test order is the only way to see the real post-purchase page — [Intelligems docs: How to set up a Post-Purchase Upsell](https://docs.intelligems.io/post-purchase-experiences/getting-started-with-post-purchase-upsells/how-to-set-up-a-post-purchase-upsell-personalization-or-test.md)
- There is a separate **QA Checklist** doc — [Intelligems docs index](https://docs.intelligems.io/llms.txt)
- The sources disagree on availability. The getting-started doc requires the "Smart Checkout & Post-Purchase or Unlimited plan", and a search snippet quoted the docs as saying the feature is "currently in beta". The blog says it is included in "Core, Plus, and Blue plans" and available on all Shopify plans — [docs](https://docs.intelligems.io/post-purchase-upsells/getting-started-with-post-purchase-upsells) vs [blog](https://www.intelligems.io/resources/blog/introducing-intelligems-post-purchase-upsells)

### Inferences
- Abakira's "pre-built but OFF" starter funnel is the strongest time-to-value pattern of the three. It still leaves the Shopify checkout setting as a separate step that a merchant can miss.
- None of the sources mentions an in-app setup checklist or an in-app deep link to the Shopify post-purchase setting (inferred absence).
- Intelligems assumes the merchant already has an Intelligems account and script installed (inferred). Post-purchase is a module of a larger testing platform, not a standalone install.

### Gaps
- I found no screenshot-level description of BOGOS's onboarding page beyond the app-embed step. Whether it has a checklist is unknown.
- No public timings for time-to-first-live-offer, apart from Abakira's "five minutes" claim.
- I found no YouTube tutorials or transcripts for any of the three.

---

## B. Admin navigation (menu items)

### Takeaway
- **BOGOS:** Dashboard, offers list ("All offers" / Create offer), Customize, Analytics.
- **Abakira:** funnels list, funnel editor tabs, a page-wide "Buyer page" area, and a Results page.
- **Intelligems:** post-purchase is a "Post-Purchase" section in the platform's left nav, alongside other experience types.

### Cited Findings
- **BOGOS** names these pages: Dashboard (landing page), **All offers > Create offer** (offer type picker: Gift / Bundle / Upsell / Discount, with Upsell sub-types such as "Thank You Page Upsell"), **Customize**, and **Analytics** — [Launch your first offer](https://docs.bogos.io/quick-start-guide/launch-your-first-offer); [Create Thank You Page Upsell](https://docs.bogos.io/detailed-guide/upsell-offer/create-thank-you-page-upsell)
- **BOGOS** Upsell sub-types are Checkout upsell (Shopify Plus only), Frequently Bought Together (with "Frequently Bought Together" and "Product Add-on" widgets), and Thank-you page upsell. These docs list no one-click post-purchase (between checkout and thank-you) offer type — [BOGOS docs: Upsell offer](https://docs.bogos.io/detailed-guide/upsell-offer)
- **Abakira** areas named in the guide: the **funnels page**, a per-funnel editor with **Edit offer** and a **Thank-you page** tab, a page-wide **Buyer page** settings area, **Page layout** settings, and a **Results** page with a per-funnel view — [ch. 19: Dress the one-click page](https://abakira.com/shopify/post-purchase-upsell/guide/dress-the-one-click-page); [ch. 7: Thank-you page](https://abakira.com/shopify/post-purchase-upsell/guide/the-thank-you-page); [ch. 12: Read your numbers](https://abakira.com/shopify/post-purchase-upsell/guide/read-your-numbers)
- **Abakira** has an in-admin chat bubble that reaches the developers directly — [abakira.com](https://abakira.com)
- **Intelligems:** "Go to the 'Post-Purchase' section in the left-hand navigation" and "Click the type of modification you want to create". Screenshot of the nav: https://2052204893-files.gitbook.io/~/files/v0/b/gitbook-x-prod.appspot.com/o/spaces%2F2SvefuMLsJyJPAcVXeWc%2Fuploads%2FSJYsPqFQ4oms8oP8iCAp%2FScreenshot%202026-06-05%20at%2010.27.44%E2%80%AFAM.png?alt=media&token=ae7892ba-070b-48e9-870c-d6bbda63cc6b — [Intelligems: Getting started with Post-Purchase](https://docs.intelligems.io/post-purchase-upsells/getting-started-with-post-purchase-upsells)

### Inferences
- BOGOS's navigation is offer-type centric: post-purchase is one sub-type among about 30 discount types. Abakira's is funnel centric. Intelligems's is experiment centric (inferred).
- Each app likely also has Settings and Plans pages, but no source confirms them (inferred).

### Gaps
- No full menu list was available for any app. Help docs only mention pages in passing.

---

## C. Offer / funnel editor

### Takeaway
- **BOGOS** uses a long sectioned form: info and schedule, trigger, sub-conditions, upsell method, discount, advanced, discount code. It has no funnel or downsell concept, and its sources mention no A/B testing.
- **Abakira** uses a funnel tree: up to 3 levels with accept and decline branches, plus a separate thank-you page block builder with a live preview. It offers A/B/C/D tests on Scale, and the listing advertises Claude chat control.
- **Intelligems** uses a form with an IF/THEN rule builder and a real-time Preview tab. It is single-step only ("multi-step funnels are in development"). Each experience is launched as either a **Test** or a **Personalization**.

### Cited Findings

**BOGOS (Thank You Page Upsell offer form)**
- The sections run in this order:
  1. Upsell information: **Upsell Title**, **Start Time**, optional **End Time**. This is the scheduling.
  2. **Upsell Trigger**: Always display / Cart trigger (quantity or value, with per-currency values) / Specific product trigger (product or collection) / Customer trigger (tags with exclude, location with exclude, order history covering total spent, last order spend, and order count).
  3. Optional **sub-conditions**: specific link address, for email, social or affiliate links, or Markets. Combined conditions use AND.
  4. **Upsell method**: Manual (pick products), Auto (Shopify Search & Discovery "Complementary" or "Related" products), or Random (a pool from collections, vendors, or product types).
  5. **Discount**: Percentage or Amount, with per-currency amounts, plus an optional shipping discount with a "Label on widget".
  6. Advanced: "Exclude products in cart", and "Upsell product variant matching" (Manual method only).
  7. **Discount code**: custom code name, and combination with order or shipping discounts.
  8. Publish, then add the theme block.
  — [BOGOS docs: Create Thank You Page Upsell](https://docs.bogos.io/detailed-guide/upsell-offer/create-thank-you-page-upsell)
- The general offer setup screen has 4 sections (Offer information, Main & sub conditions, Rewards, Others) and **Publish** / **Draft** buttons. The eye icon next to the offer title previews it — [Launch your first offer](https://docs.bogos.io/quick-start-guide/launch-your-first-offer)
- The listing advertises templates, bulk editing, import/export, campaigns, stacking, geolocation targeting, and an **AI Assistant** on Basic and higher plans — [App Store: BOGOS](https://apps.shopify.com/freegifts)

**Abakira (funnel editor)**
- A funnel holds up to 3 offers in sequence, and each offer leads to an accept or a decline branch. The offer shown after a decline is the downsell. Free allows 1 step. Pro allows "three levels with a downsell each" and 20 funnels. The listing describes "three levels and seven offers" — [abakira.com product page](https://abakira.com/shopify/post-purchase-upsell); [App Store listing](https://apps.shopify.com/post-purchase-upsell-abakira)
- "A single offer is a complete funnel", and accept and decline branches can be added later without rebuilding — [ch. 4](https://abakira.com/shopify/post-purchase-upsell/guide/your-first-funnel)
- The offer choice is "A product" / "One more, any variant" / "One more, same variant", followed by product, variant, quantity, and discount — [ch. 4](https://abakira.com/shopify/post-purchase-upsell/guide/your-first-funnel)
- Targeting: multiple funnels are selected by **priority and conditions**, such as small vs large orders. Pro adds offers based on cart or order total — [guide ch. 13 summary](https://abakira.com/shopify/post-purchase-upsell/guide); [App Store](https://apps.shopify.com/post-purchase-upsell-abakira)
- **Preview** sits next to the settings and has mobile and desktop sizes. It renders the real one-click page, writes nothing, and charges nothing — [ch. 4](https://abakira.com/shopify/post-purchase-upsell/guide/your-first-funnel)
- **A/B testing**: up to 4 versions of an offer or block, judged on revenue, across the one-click, thank-you, order status, and checkout surfaces. It is on the Scale plan ($49.99/mo), and results show next to the test in the funnel editor — [guide index](https://abakira.com/shopify/post-purchase-upsell/guide); [ch. 12](https://abakira.com/shopify/post-purchase-upsell/guide/read-your-numbers)
- **AI / Claude**: the listing says merchants can request stats or change offers from a Claude chat, including on mobile. A screenshot caption shows "three Claude chats: upsell advice, best offer, discount changes". The website and guide pages I fetched don't mention it — [App Store: Abakira](https://apps.shopify.com/post-purchase-upsell-abakira)
- A screenshot caption reads "Funnel editor showing accepted and declined branches" — [App Store](https://apps.shopify.com/post-purchase-upsell-abakira). Image files are on cdn.shopify.com under `/app-store/listing_images/b1f5e802ce7082efc121d470a2dd55d5/`, but exact file names were not extracted.

**Intelligems (Post-Purchase Upsell editor)**
- Step 1 is to pick the upsell type. "Only the one-step offer is available now. Multi-step funnels are in development." Then choose under **"How do you want to run this experience?"**: **Run a Test** or **Create a Personalization** — [Intelligems setup doc](https://docs.intelligems.io/post-purchase-experiences/getting-started-with-post-purchase-upsells/how-to-set-up-a-post-purchase-upsell-personalization-or-test.md)
- General settings: Exclude out of stock items, Exclude products in order, **Number of products to show**, **Offer expires after (minutes)** (default and maximum 60) — [same](https://docs.intelligems.io/post-purchase-experiences/getting-started-with-post-purchase-upsells/how-to-set-up-a-post-purchase-upsell-personalization-or-test.md)
- Discount: none, percentage, or fixed amount, applied uniformly. Per-item discounts are not possible — [same](https://docs.intelligems.io/post-purchase-experiences/getting-started-with-post-purchase-upsells/how-to-set-up-a-post-purchase-upsell-personalization-or-test.md)
- **Order Rules**: rows of **IF … THEN SHOW …**, added with **+ Add Rule**, evaluated top to bottom with first match winning.
  - The IF options are: anything in order, specific products, products from collection, product with tag, cart subtotal, cart item count.
  - The THEN SHOW options are: **Shopify recommendations (recommended)**, specific products, collection, tag.
  - Values within a condition are ORed, and **+ AND condition** adds AND logic.
  - Screenshots: [OR](https://2052204893-files.gitbook.io/~/files/v0/b/gitbook-x-prod.appspot.com/o/spaces%2F2SvefuMLsJyJPAcVXeWc%2Fuploads%2Fq9iteQS1dzemOhvZPo58%2FScreenshot%202026-03-24%20at%204.07.07%E2%80%AFPM.png?alt=media&token=e6b01e84-94df-43e1-a848-d385998dd208), [AND](https://2052204893-files.gitbook.io/~/files/v0/b/gitbook-x-prod.appspot.com/o/spaces%2F2SvefuMLsJyJPAcVXeWc%2Fuploads%2FDIuUEim4wyWZCq9dxOdY%2FScreenshot%202026-03-24%20at%204.08.43%E2%80%AFPM.png?alt=media&token=fc5a78a3-f016-40a9-bd67-796413f88d9d)
  — [same](https://docs.intelligems.io/post-purchase-experiences/getting-started-with-post-purchase-upsells/how-to-set-up-a-post-purchase-upsell-personalization-or-test.md)
- The blog lists broader targeting than the setup doc: traffic source, Klaviyo segment, and first-time visitor status — [blog](https://www.intelligems.io/resources/blog/introducing-intelligems-post-purchase-upsells)
- **Preview** tab: "updates in real time as you edit", with an **Open Full Screen Preview** option — [setup doc](https://docs.intelligems.io/post-purchase-experiences/getting-started-with-post-purchase-upsells/how-to-set-up-a-post-purchase-upsell-personalization-or-test.md)
- Save → **Launch as personalization** or **Launch as test** — [same](https://docs.intelligems.io/post-purchase-experiences/getting-started-with-post-purchase-upsells/how-to-set-up-a-post-purchase-upsell-personalization-or-test.md)
- **Testable elements**: which products, discount level, headline and description copy, button text and CTA framing. The upsell product's price cannot be price-tested — [Getting started](https://docs.intelligems.io/post-purchase-upsells/getting-started-with-post-purchase-upsells)
- **Use-case templates**: "The Add-On Audition" (which add-on is accepted), "The Discount Decision" (discount margin cost vs acceptance lift), "Recs vs. Picks" (Shopify recommendations vs a hand-picked list), "The Countdown Question" (timer vs no timer) — [Intelligems: Post-purchase use cases](https://docs.intelligems.io/post-purchase-experiences/getting-started-with-post-purchase-upsells/post-purchase-experience-use-cases.md)
- Holdouts: the docs index has no holdout page. The nearest is "Mutually Exclusive Experiments" — [docs index](https://docs.intelligems.io/llms.txt)
- AI on the platform: Atlas AI (Atlas QA, Atlas Experience Agent "How to create an experience with Atlas"), an AI Visual Builder, and an MCP server including "Creating live Intelligems dashboards in Claude". Whether Atlas supports post-purchase experiences is not stated — [docs index](https://docs.intelligems.io/llms.txt)

### Inferences
- The three apps show three editor paradigms:
  - BOGOS: a long sectioned form with no live preview mentioned for the thank-you upsell. Widget styling happens separately in "Customize".
  - Abakira: a funnel tree plus a per-surface block builder with a side-by-side preview.
  - Intelligems: a form plus a rule table plus a live preview tab, with an up-front Test/Personalization fork.
- In Intelligems, a "test" likely means a control group vs variants with a traffic split, following the platform's general model. The post-purchase docs I read don't show the split or holdout UI (inferred).
- Abakira is the only one of the three with a branching downsell tree today. Intelligems explicitly lacks it.

### Gaps
- BOGOS: I found no evidence of A/B testing or downsell for thank-you or checkout upsells, and no confirmation of a live preview pane in the offer form.
- Intelligems: traffic-split, holdout, and variant UI for post-purchase tests is not documented on the pages I fetched. The "Tests vs. Personalizations" doc was not fetched.
- Abakira: there is no public screenshot or documentation of the Claude chat feature beyond listing captions.

---

## D. Buyer-facing post-purchase (one-click) page design

### Takeaway
- **BOGOS** has no Shopify post-purchase one-click page in its docs. Its buyer-facing upsells sit on the thank-you page and, for Shopify Plus only, in checkout.
- **Abakira** has the richest one-click page customization: banner image, progress steps, countdown, promise line, headline, up to 6 lines of argument text, up to 3 badges, custom image, optional price summary, and 2 layouts. It explicitly documents Shopify's limits.
- **Intelligems** offers a callout banner with first-name tokens, a countdown, product block options, and button text. Colors and fonts come from Shopify checkout branding.

### Cited Findings
- **BOGOS**: the upsell offer types are checkout (Plus only), FBT, and thank-you page. No post-purchase one-click page is listed — [BOGOS docs: Upsell offer](https://docs.bogos.io/detailed-guide/upsell-offer). BOGOS does publish a blog guide on Shopify post-purchase upsells and best apps — [BOGOS blog](https://bogos.io/shopify-post-purchase-upsell/) (not fetched).
- **Abakira**: the default page shows product, price, discount, and two buttons.
  - Element list: "order confirmed" top banner (always present, or replaced by a countdown), wide banner image with an optional taller phone version, up to 3 progress-step labels, countdown (in the banner or standalone), promise line, selling headline above the product name, product name and price with `{price}` `{amount}` `{save}` tokens, "Argument" of up to 6 lines, up to 3 badges in green, amber or red (or as an image), replacement product image (JPG/PNG/WebP/GIF, 3 MB maximum), and an optional price summary.
  - Layouts: large image beside the text, or a small thumbnail with the price on the right.
  - Text formatting: bold, strikethrough, bullets, separators, and colored passages.
  — [Abakira ch. 19: Dress the one-click page](https://abakira.com/shopify/post-purchase-upsell/guide/dress-the-one-click-page)
- **Abakira** lists Shopify's limits: button labels are fixed ("Add to my order" / "No thanks"), the product name and price cannot be replaced, the banner cannot be removed, exclamation marks are not allowed, no delivery or tracking content is allowed, images must not be externally hosted, and merchant text is not auto-translated. Elsewhere the app says it translates into 33 buyer languages — [ch. 19](https://abakira.com/shopify/post-purchase-upsell/guide/dress-the-one-click-page); [guide index](https://abakira.com/shopify/post-purchase-upsell/guide)
- **Abakira**: one-click acceptance adds the item to the same order on the same card ("One order, one parcel"). The page is shown only to card payers. Wallets, iDEAL and others fall back to the thank-you page — [App Store](https://apps.shopify.com/post-purchase-upsell-abakira); [ch. 12](https://abakira.com/shopify/post-purchase-upsell/guide/read-your-numbers)
- **Intelligems**:
  - Callout banner: title (blank hides it), body with dynamic variables such as `{{Product title}}` and `{{Saved percentage}}`, a `{}` token picker for **Customer first name** with fallback text ("Hi there"), alignment, background, border, and spacing (Tight or Relaxed).
  - Countdown timer: off by default, with duration no longer than the expiry, countdown text, and expired behavior and styling.
  - Product: image fit and aspect ratio, border, heading level, original and sale pricing, optional description, optional quantity with a maximum.
  - Button text defaults to "Accept offer".
  - "Colors and typography come from your Shopify checkout brand settings", with only basic presets.
  - Token screenshot: https://2052204893-files.gitbook.io/~/files/v0/b/gitbook-x-prod.appspot.com/o/spaces%2F2SvefuMLsJyJPAcVXeWc%2Fuploads%2FvlocfstoFeK9FHqDlJDW%2FCustomer%20First%20Name%20Token.png?alt=media&token=ec780a70-702c-4259-8597-eb832fbc8dbc
  — [Intelligems setup doc](https://docs.intelligems.io/post-purchase-experiences/getting-started-with-post-purchase-upsells/how-to-set-up-a-post-purchase-upsell-personalization-or-test.md)
- **Intelligems** can show multiple products ("Number of products to show"). The preview's tax is illustrative only, and shipping always shows $0 — [same](https://docs.intelligems.io/post-purchase-experiences/getting-started-with-post-purchase-upsells/how-to-set-up-a-post-purchase-upsell-personalization-or-test.md)
- **Intelligems**: accelerated checkouts (PayPal, Apple Pay, Google Pay, Amazon Pay, Klarna, Afterpay, Affirm) skip the page, but Shop Pay works. The page is also skipped for:
  - orders not in the primary currency
  - orders under $0.50
  - draft orders, local pickup, gift-card-only orders
  Accepting a native Shopify Bundles product causes a payment error — [Intelligems FAQs](https://docs.intelligems.io/post-purchase-experiences/post-purchase-upsell-faqs.md)
- The two apps' docs conflict on button text. Intelligems says it is customizable ("Accept offer" by default), while Abakira says Shopify fixes the labels — [Intelligems](https://docs.intelligems.io/post-purchase-experiences/getting-started-with-post-purchase-upsells/how-to-set-up-a-post-purchase-upsell-personalization-or-test.md) vs [Abakira](https://abakira.com/shopify/post-purchase-upsell/guide/dress-the-one-click-page). This may reflect different Shopify UI components or an Abakira design choice. Unverified.

### Inferences
- Both one-click page builders are settings panels plus a preview, not drag-and-drop canvases. Shopify's post-purchase extension constraints probably force this (inferred).

### Gaps
- I found no public screenshots of either app's live buyer page beyond listing captions.

---

## E. Thank-you / order status page widgets and how they're edited

### Takeaway
- **BOGOS** has a thank-you page upsell widget (Carousel or Stack) styled on its "Customize" page and placed via a Shopify checkout editor section.
- **Abakira** has a full block builder per funnel for both the thank-you and order status pages: Text, Banner, Single product, Carousel, Bundle, and Sequence blocks. Each block has its own audience rule and an add-to-same-order option.
- **Intelligems** documents no thank-you page widget for post-purchase. Declined buyers simply go to the thank-you page.

### Cited Findings
- **BOGOS** widget settings:
  - General: layout Carousel or Stack, image alignment, border radius.
  - Widget info: upsell message on/off and text, compare-at price on/off, button text.
  - Color: button style, background, price color, with an "Accent Color" option that syncs to the checkout theme.
  — [BOGOS docs: Customize Thank You Page Upsell](https://docs.bogos.io/detailed-guide/customize/customize-thank-you-page-upsell)
- **BOGOS** placement happens in Shopify's checkout editor: Thank you page → Add section → "BOGOS Thank You Page Upsell", dragged into position. The add button adds the item "to the checkout summary", and the offer uses a discount code — [Create TYP Upsell](https://docs.bogos.io/detailed-guide/upsell-offer/create-thank-you-page-upsell); [Customize TYP Upsell](https://docs.bogos.io/detailed-guide/customize/customize-thank-you-page-upsell)
- **BOGOS**: the App Store caption reads "BOGOS Checkout Upsell Frequently Bought Together Thank You Page". Image: https://cdn.shopify.com/app-store/listing_images/181c217c862c543710a39e03910a2c86/desktop_screenshot/CLi8yaXUqZYDEAE=.jpeg — [App Store: BOGOS](https://apps.shopify.com/freegifts)
- **Abakira** setup: add the **"Thank you page offer"** block once in Shopify's checkout editor, then build the page in the app's per-funnel **Thank-you page** tab. Each funnel holds up to 6 blocks, with a preview beside the settings that can be switched between buyer cases — [Abakira ch. 7](https://abakira.com/shopify/post-purchase-upsell/guide/the-thank-you-page)
- **Abakira** block types:
  - Text
  - Banner
  - Single product (own discount and quantity tiers)
  - Carousel (up to 8 products)
  - Bundle (2–4 products)
  - Sequence (offers one at a time, charged once at the end)
  — [ch. 7](https://abakira.com/shopify/post-purchase-upsell/guide/the-thank-you-page); [guide index](https://abakira.com/shopify/post-purchase-upsell/guide)
- **Abakira** "Show it to" rule options per block: Everyone / Buyers who did not see the one-click page / Buyers who accepted a specific offer / Buyers who accepted at least one offer / Buyers who refused everything. Outcome-based rules require Pro or higher — [ch. 7](https://abakira.com/shopify/post-purchase-upsell/guide/the-thank-you-page)
- **Abakira** "Where the purchase goes" options: "Same order, unless it has fully shipped" (default) / "Same order, only until the first parcel ships" / "Always a new checkout". Card buyers pay the difference on a Shopify payment page, and cash-on-delivery buyers have it added to the amount owed. The block countdown runs up to 72 hours from the order — [ch. 7](https://abakira.com/shopify/post-purchase-upsell/guide/the-thank-you-page)
- **Abakira**: the order status page uses the same blocks with its own display rules and timing, because buyers return there from emails days later — [guide index ch. 9](https://abakira.com/shopify/post-purchase-upsell/guide)
- **Abakira**: the website describes the thank-you card as product plus discount, where one tap opens a pre-filled cart and the first matching rule wins. Chapter 7 describes per-block rules where several blocks can show at once. The two descriptions differ slightly — [product page](https://abakira.com/shopify/post-purchase-upsell) vs [ch. 7](https://abakira.com/shopify/post-purchase-upsell/guide/the-thank-you-page)
- **Intelligems**: "Customers who decline are taken directly to the thank you page" — [FAQs](https://docs.intelligems.io/post-purchase-experiences/post-purchase-upsell-faqs.md). Intelligems has separate Checkout Experiences (single product upsell at checkout) — [docs index](https://docs.intelligems.io/llms.txt)

### Inferences
- Abakira treats the thank-you page as the fallback for wallet and non-card buyers and makes it outcome-aware. That is a notable gap in both BOGOS and Intelligems (inferred from the absence of such features in their docs).

### Gaps
- Whether Intelligems supports thank-you or order-status page upsell widgets was not found.
- BOGOS docs mention no order status page widget.

---

## F. Analytics dashboard

### Takeaway
- **BOGOS** offers simple commerce analytics: orders, total sales, and AOV, filterable by offer type, offer, and date, with an orders list and export.
- **Abakira** has a Results page with Shown, Accepted, Revenue, and Acceptance rate per offer, plus per-surface cards, a by-product table, and per-funnel tree diagrams with figures on each node and drop-off marked on each branch.
- **Intelligems** provides experiment-grade analytics: profit per visitor (margin, conversion lift, AOV), Bayesian probability to beat control and probability to be best, 95% uplift and value intervals, a post-purchase revenue chart, and a new orders filter.

### Cited Findings
- **BOGOS**: Analytics filters are offer type (Gift/Bundle/Upsell/Discount), specific offers, and date range. Metrics are Orders, total sales, and average order value. There is also an Orders list. Screenshot path: `1174860429-files.gitbook.io/.../uploads/x1UaIno7kgLJ8xQyzocX/unknown.png` — [BOGOS Launch your first offer](https://docs.bogos.io/quick-start-guide/launch-your-first-offer)
- **BOGOS**: the listing advertises "real-time analytics" on Free, and a caption reads "Powerful Analytics for Free Gifts and Bundle Offers". Image: https://cdn.shopify.com/app-store/listing_images/181c217c862c543710a39e03910a2c86/mobile_screenshot/CKiTu7iau5QDEAE=.jpeg — [App Store: BOGOS](https://apps.shopify.com/freegifts)
- **Abakira**: the Results page shows the last 30 days with revenue read from Shopify orders.
  - The top shows revenue earned, buyers who said yes, and acceptance rate, followed by one card per surface (one-click, thank-you, order status).
  - Per-offer metrics are Shown, Accepted, Revenue, and Acceptance rate.
  - A "By product" table covers all pages.
  - Paid plans show an "offers shown this month" counter.
  — [Abakira ch. 12](https://abakira.com/shopify/post-purchase-upsell/guide/read-your-numbers)
- **Abakira**: the per-funnel page "showing the decision tree with figures on each node", with drop-off marked on each branch. A/B results appear next to the test in the funnel editor, and thank-you and order status data can be exported as CSV. The guide warns about "the trap in the word 'shown'" — [ch. 12](https://abakira.com/shopify/post-purchase-upsell/guide/read-your-numbers); [guide index](https://abakira.com/shopify/post-purchase-upsell/guide)
- **Intelligems**: "profit per visitor on every post-purchase test, factoring in product margin, conversion lift, and AOV impact". The launch also added a new orders filter, a post-purchase revenue chart, and product table columns — [Intelligems blog](https://www.intelligems.io/resources/blog/introducing-intelligems-post-purchase-upsells)
- **Intelligems** significance display:
  - It uses a Bayesian model with Monte Carlo simulation.
  - It shows **Probability to beat control** and **Probability to be best**, with 95% as an example threshold.
  - An **Uplift confidence interval** is shown, for example profit per visitor +3.50% ± 2.50.
  - A **Value confidence interval** is shown per group.
  - It recommends at least 300 orders per group and 7+ days.
  - Screenshots: [uplift CI](https://2052204893-files.gitbook.io/~/files/v0/b/gitbook-x-prod.appspot.com/o/spaces%2F2SvefuMLsJyJPAcVXeWc%2Fuploads%2Fgit-blob-2ca5ada5361ade672ed916bc3bdc00f0936ec308%2FCleanShot%202025-03-24%20at%2009.57.43.png?alt=media), [value CI](https://2052204893-files.gitbook.io/~/files/v0/b/gitbook-x-prod.appspot.com/o/spaces%2F2SvefuMLsJyJPAcVXeWc%2Fuploads%2Fgit-blob-30ac58e7687d4bde3ec741f6f4548f2adccdcf43%2FCleanShot%202025-03-24%20at%2010.02.01.png?alt=media)
  — [Intelligems: Statistical significance](https://docs.intelligems.io/analytics/overview/experiment-analytics/statistical-significance.md)
- **Intelligems**: other analytics docs cover Metric Definitions (Profit, Revenue, Conversion), Experiment Filters, Time Series, Tagging Orders by Test Group in Shopify, and Exporting Experiment Data. There is also an MCP server for building live dashboards in Claude — [Experiment Analytics index](https://docs.intelligems.io/analytics/overview/experiment-analytics.md); [docs index](https://docs.intelligems.io/llms.txt)
- **Intelligems**: accepted-upsell revenue is "attributed to the correct offer or test variant" — [Getting started](https://docs.intelligems.io/post-purchase-upsells/getting-started-with-post-purchase-upsells)

### Inferences
- Of the three, only Intelligems frames results around profit and statistical confidence. Abakira frames them around acceptance rate and revenue, with an unusual tree-shaped funnel view. BOGOS treats upsell analytics as part of general offer reporting.
- Neither BOGOS nor Abakira documents significance or confidence for its A/B results. BOGOS documents no A/B testing at all.

### Gaps
- I found no documented accept-rate metric for Intelligems post-purchase, and no screenshot of a post-purchase-specific Intelligems results view.
- The BOGOS analytics chart types were not described.

---

## G. Notable UX strengths and complaints

### Takeaway
- **BOGOS:** 5.0★ from 4,813 reviews. Praise centers on fast support and flexibility. Visible reviews only hint at friction (mini-cart glitch, false out-of-stock), and the upsell surface is limited (thank-you page, checkout on Plus).
- **Abakira:** 5.0★ from 6 reviews. Praise is for easy setup, the useful downsell, and direct developer support. The app is too new for complaint patterns.
- **Intelligems:** no app-specific reviews were gathered. Its documented friction comes from platform limits: single-step only, uniform discount, wallets bypass the page, a 60-minute window, and Shopify Bundles errors.

### Cited Findings
- **BOGOS**:
  - Rating is 5.0 from 4,813 reviews (97% five-star, 1% one-star). The Shopify Magic summary praises complex rules, a clean interface, and support help with custom code and theme integration.
  - Recent reviews name support staff and praise the progress bar, offer blocks, and "multi-rule-to-one-secret-link".
  - Issues raised (and resolved) were a mini-cart glitch and a gift wrongly showing as out of stock. One reviewer read the 1-star reviews before installing in order to plan their testing.
  - Checkout upsell is on the Plus plan only ($109.99/mo).
  — [App Store: BOGOS](https://apps.shopify.com/freegifts)
- **BOGOS**: the thank-you widget won't appear unless the merchant manually adds the theme section. The docs' troubleshooting covers this first — [Create TYP Upsell](https://docs.bogos.io/detailed-guide/upsell-offer/create-thank-you-page-upsell)
- **Abakira**: launched Jul 22, 2026, rated 5.0 from 6 reviews.
  - Flow (US): the app paid for itself in its first month.
  - FURBOUND (US): "easy setup", no re-checkout, "downsell is useful".
  - Go Gember (NL): higher AOV, conversion rate, and revenue per visitor, and fast direct support.
  — [App Store: Abakira](https://apps.shopify.com/post-purchase-upsell-abakira)
- **Abakira** pricing is flat with no revenue commission: Free $0 (100 offers/month, then paused), Pro $19.99, Scale $49.99 (A/B/C/D testing, 3PL, Recharge/Loop), Scale Plus $79.99 (Plus only, adds checkout blocks and delivery protection) — [App Store](https://apps.shopify.com/post-purchase-upsell-abakira); [product page](https://abakira.com/shopify/post-purchase-upsell)
- **Abakira**: the guide warns that a slow click during a test order can make the offer fail, and that the one-click page is hidden from wallet and iDEAL buyers. A whole chapter explains "Who will actually see your offers" — [ch. 4](https://abakira.com/shopify/post-purchase-upsell/guide/your-first-funnel); [guide index](https://abakira.com/shopify/post-purchase-upsell/guide)
- **Abakira**: one Capterra listing shows 0 ratings, which conflicts with the Shopify count. Capterra also says the post-purchase page appears only for card payments — [Capterra NZ](https://www.capterra.co.nz/software/1113257/Post-Purchase-Upsell-Abakira)
- **Intelligems** limitations:
  - One-step offers only.
  - A uniform discount across items.
  - The maximum offer window is 60 minutes.
  - Accelerated wallets and BNPL skip the page.
  - Only the primary currency is supported.
  - Native Shopify Bundles cause payment errors.
  - It cannot be tested against another post-purchase app, since Shopify allows one.
  — [setup doc](https://docs.intelligems.io/post-purchase-experiences/getting-started-with-post-purchase-upsells/how-to-set-up-a-post-purchase-upsell-personalization-or-test.md); [FAQs](https://docs.intelligems.io/post-purchase-experiences/post-purchase-upsell-faqs.md)
- **Intelligems** strengths claimed: the same rule builder as Checkout Upsells, profit-per-visitor reporting, and availability on every Shopify plan. The blog says checkout and post-purchase are "free through Dec 31 with a paid modular plan" — [blog](https://www.intelligems.io/resources/blog/introducing-intelligems-post-purchase-upsells)

### Inferences
- Several patterns are worth borrowing:
  - Abakira's auto-built-but-off starter funnel.
  - Abakira's outcome-aware thank-you blocks as a wallet-payer fallback.
  - Abakira's per-node funnel stats.
  - Intelligems's Test-vs-Personalization fork at creation and its profit-per-visitor plus probability-to-beat framing.
  - Intelligems's {{token}} picker with fallback text.
- BOGOS's main UX risk is complexity: 30+ discount types, a long offer form, and setup split across the app and Shopify's theme and checkout editors. Post-purchase isn't its core (inferred).

### Gaps
- I didn't read the text of BOGOS's 1-star reviews (not shown on the listing page) or Intelligems's App Store reviews.
- I found no third-party blog walkthroughs or YouTube transcripts for Abakira or Intelligems post-purchase.
