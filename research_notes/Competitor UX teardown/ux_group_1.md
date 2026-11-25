# Competitor UX Teardown, Group 1: Essential Upsell, AfterSell, Zipify OCU, Upsell.com (ex ReConvert)

Research date: 2026-11-24. Sources are App Store listings, official help docs and vendor blogs. App Store listings expose only 3-6 written reviews per page, so the review evidence is thin (see Gaps). Doc screenshot URLs from Intercom (Zipify) are signed and expire. Crisp (Upsell.com) and Mintlify (AfterSell) image URLs appear stable.

Snapshot of listing stats (App Store, fetched 2026-11-24):
- Essential Upsell & Cross Sell: 5.0 from 2,524 reviews. Built for Shopify. Launched June 10, 2024. Free plan up to $100 of extra revenue, then $9.99 / $19.99 / $39.99 tiers based on revenue — [App Store](https://apps.shopify.com/essential-post-purchase-upsell)
- AfterSell (developer Rokt): 4.9 from 1,139 reviews. Post-Purchase plan $34.99/mo, Pre-Purchase $59.99, Complete $79.99, each with a 30-day trial — [App Store](https://apps.shopify.com/aftersell)
- Zipify OCU: 4.6 from 580 reviews. Billed on upsell revenue: $9.95 up to $200, $25 for $200-$2,500, $149 above that, capped at $999 — [App Store](https://apps.shopify.com/zipify-oneclickupsell)
- Upsell.com (ex ReConvert): 4.8 from 3,154 reviews. Free up to 50 orders or $50 of upsell revenue, then $9.99-$39.99 tiers based on order volume — [App Store](https://apps.shopify.com/reconvert-upsell-cross-sell)

## A. Onboarding: what happens after install, number of steps, time to first live offer

### Takeaway
The four apps fall along a range. Essential has no visible wizard: the merchant creates an offer from a form and turns on the post-purchase setting by hand. AfterSell has a self-checking home-page setup checklist with three areas. Zipify has a one-click "Quickstart" pre-built AI funnel. Upsell.com has the most guided flow: a "Quick Start" wizard that auto-builds widgets from a max-discount input, then walks through each Shopify editor step with "Detected" status checks. Every app requires selecting it as the post-purchase app in Shopify Settings > Checkout.

### Cited Findings
**Essential Upsell**
- The documented setup has two parts. First, in Shopify Admin go to Settings > Checkout and select Essential Upsell as the post-purchase app ("only one post-purchase app can be active at a time"). Then in the app: "Create offer" > "Post purchase page upsell" > configure > customise design > publish. Last, place a test order with the Bogus Gateway and test both accept and decline — [Post Purchase Page Setup Guide](https://help.essential-apps.com/article/86-post-purchase-page-setup-guide)
- Screenshot of the Shopify checkout setting step: https://d33v4339jhl8k0.cloudfront.net/docs/assets/62cd6beeee710d0f8ad8a564/images/6895d87a1b95894033ca4057/file-ScJOXhQu48.png — [Setup Guide](https://help.essential-apps.com/article/86-post-purchase-page-setup-guide)
- Storefront widgets also need the app embed turned on in "Shopify Theme Editor → App embeds". This is not needed for post-purchase — [Offer Types guide](https://help.essential-apps.com/article/109-a-simple-guide-to-upsell-offer-types-in-essential-upsell)
- Reviewers describe setup as fast. One wrote "within 2 minutes, everything is up and ready to go" (search-result snippet of an App Store review). The Shopify AI summary says "quick to set up" — [App Store reviews](https://apps.shopify.com/essential-post-purchase-upsell/reviews?ratings%5B%5D=5); [App Store](https://apps.shopify.com/essential-post-purchase-upsell)

**AfterSell**
- The home page has a **Setup guide** at the top of a "Grow your store" column. It has three areas, each with its own progress counter (e.g. "2 of 3"), and steps tick off automatically:
  - (1) "Set up post-purchase upsells": Enable Aftersell in Shopify settings → Create and activate your first funnel → Enable Smart Funnel. When done it relabels to "Post-purchase upsells are live".
  - (2) "Set up checkout page": create a checkout page, then place the app block (Plus).
  - (3) "Set up Rokt Thanks": enable it → place the app block on the Thank you page → enroll in Earn & Save.
  - Dismissing the guide replaces it with "Quick actions". If the Rokt area is incomplete, the guide comes back.
  - [Home: Setup guide](https://docs.aftersell.com/aftersell/home/setup-guide.md)
- The first visit to Post-purchase Funnels shows a "Start with a template" gallery (Classic upsell, Bestseller bundle, Thank-you boost) with a "Use this template" button. "Add funnel > Create manually" is the alternative — [Quickstart guide](https://docs.aftersell.com/aftersell/quickstart_guide_to_aftersell.md)
- The "Get started" screen offers "Guided funnel setup" (marked *Recommended*) or "Start from scratch". The template confirmation modal previews the steps, sets a **max discount from 0 to 100 (default 30%)**, and picks active or inactive. Discounts are spread automatically across steps: Upsell 1 gets half the max, later steps get the full max — [Post-purchase overview](https://docs.aftersell.com/aftersell/post_purchase_overview.md)
- The other home-page modules are an Analytics bar, Quick actions, Peer benchmarks (PPU), App block status, Needs attention, and Help & announcements — [Guides index](https://docs.aftersell.com/_llms/en/aftersell/guides.txt)
- Funnel flow GIF: https://mintcdn.com/aftersell/SnVX3h-PpMMxQMDU/images/aftersell/quickstart-post-purchase-funnel-flow.gif?s=5f6c287834ff27e20f16e8dec199fe3a — [Quickstart](https://docs.aftersell.com/aftersell/quickstart_guide_to_aftersell.md)
- One listing screenshot caption is "Easy To Get Started" — [App Store](https://apps.shopify.com/aftersell)

**Zipify OCU**
- Quickstart: Funnels tab → "Add New Funnel" → choose the pre-built funnel. A pop-up shows the default discounts and offer types. Then "Save & Publish". The vendor says this takes "under a minute". The funnel has four offers: a pre-purchase cart pop-up of up to 5 bestsellers; a post-purchase offer of more of the item just bought; an AI upsell if that is accepted; and an AI downsell with a higher discount if it is declined. The default trigger is "Any Product". It required the Unlimited plan as of 2024 — [Zipify blog, Oct 2024](https://zipify.com/blog-oneclickupsell-pre-built-funnel/)
- Screenshots: https://zipify.com/wp-content/uploads/2024/10/Pre-built-funnel.png ; https://zipify.com/wp-content/uploads/2024/10/save-and-publish.png ; Quickstart side menu https://zipify.com/wp-content/uploads/2024/10/quick-start-guide.png ; demo video https://zipify.com/wp-content/uploads/2024/10/OCU-Pre-Built-Funnel-Demo-16x9-Cut-2-Captions-3.mp4 — [Zipify blog](https://zipify.com/blog-oneclickupsell-pre-built-funnel/)
- After publishing, a "Quickstart menu" on the right gives quick edits and republishing — [Zipify blog](https://zipify.com/blog-oneclickupsell-pre-built-funnel/)
- OCU must be selected as the active post-purchase app in Shopify Checkout settings before offers show — [Zipify help: selecting OCU](https://help.zipify.com/en/articles/5342625-selecting-ocu-for-your-post-purchase-page-in-shopify-admin-ocu) (via search result)
- The 2026 listing says Sidekick, ChatGPT or Claude can set up and optimise upsells ("OCU upsells work with Sidekick, ChatGPT, Claude"). It also promises 24/7 support on every plan, including the trial — [App Store](https://apps.shopify.com/zipify-oneclickupsell)

**Upsell.com (ex ReConvert)**
- After install the merchant chooses "Quick Start (recommended)", "Manual" (opens the Flow Builder) or "Revert to legacy (not recommended)" — [Onboarding article](https://help.upsell.com/en/article/how-to-set-up-upsellcom-quickly-first-time-setup-onboarding-shopify-1nzscw0/)
- The Quick Start wizard has five steps:
  1. Set a maximum discount, which the app spreads across pages, and choose pages/widgets ("Select all" is recommended). Click "Get Started", and the app builds the widgets and slots in the background.
  2. Thank you page: "click here" opens the Shopify checkout editor → "Add App Block" → "Thank You Page Slot 1" → Save. Back in the wizard, "Check Status" must show "Detected".
  3. The same for the Order status page.
  4. Set as post-purchase app: "click here" opens Settings > Checkout > "Post-purchase page" > select Upsell.com.
  5. Checkout page (Plus only). The wizard ends on a congratulations screen.
  - Each app block takes "less than a minute".
  - [Onboarding article](https://help.upsell.com/en/article/how-to-set-up-upsellcom-quickly-first-time-setup-onboarding-shopify-1nzscw0/)
- Wizard screenshots: widget selection https://storage.crisp.chat/users/helpdesk/website/a78a283618511000/helpdesk-crisp-1_1hoz217.png ; "Detected" status https://storage.crisp.chat/users/helpdesk/website/a78a283618511000/onboarding123131-reconvert-sho_1dxf5if.png ; set post-purchase app GIF https://storage.crisp.chat/users/helpdesk/website/a78a283618511000/jun-04-2024-12-46-24-1_1lcj5ox.gif — [Onboarding article](https://help.upsell.com/en/article/how-to-set-up-upsellcom-quickly-first-time-setup-onboarding-shopify-1nzscw0/)
- The listing claims setup takes about 5 minutes. One reviewer (Oct 2026) wrote: "The setup was insanely easy with the AI setup. One click and 6(?) upsell campaigns were automatically set up." — [App Store](https://apps.shopify.com/reconvert-upsell-cross-sell)

### Inferences
- Time to first live offer, ranked from the docs (inferred): Zipify Quickstart (under 1 min to publish, plus the Shopify checkout setting) ≈ AfterSell template (2-3 clicks plus status toggle) < Upsell.com Quick Start (5 wizard steps, several new-tab trips into Shopify editors, about 5 min) < Essential (manual form, no template documented).
- Upsell.com's "Detected" status check after each new-tab trip, and AfterSell's auto-completing checklist, are the strongest patterns for the "set as post-purchase app" and "place app block" problem. Neither Essential nor Zipify document an equivalent check.
- Three apps (AfterSell, Zipify, Upsell.com) start from a single "max discount" input or pre-set discounts and auto-distribute them across steps. This is now the norm for quick-start flows.

### Gaps
- No source showed Essential Upsell's first-run screen (wizard, checklist or video). Its help center has no getting-started article for Upsell, though it has one for its sister apps.
- I could not find Zipify's post-install first screen (e.g. whether the Quickstart funnel is offered automatically). The 2026 AI/Sidekick setup flow is not documented in what I read.
- No YouTube transcripts were retrieved for any app.

## B. Admin navigation

### Takeaway
All four apps are embedded Shopify admin apps. AfterSell and Upsell.com have the most documented sidebars. AfterSell's analytics has tabs (Summary/Funnels/Checkout/Product Page Upsells/Tests). Upsell.com centres on a Dashboard plus a "Flow builder". Zipify is organised around Dashboard → Funnels, with separate Statistics and Settings sections. Essential's nav is not documented.

### Cited Findings
- **AfterSell:** the left sidebar includes **Post-purchase Funnels** — [A/B testing doc](https://docs.aftersell.com/aftersell/post_purchase_a_b_testing.md). The doc taxonomy suggests these other sections: Home, Post-Purchase Upsells, Thank You Page, Checkout Upsells (Plus), Rokt Thanks, Aftersell Cart, Product Page Upsells, Analytics (with Reports, Explorer), Integrations, Billing — [Guides index](https://docs.aftersell.com/_llms/en/aftersell/guides.txt). Analytics tabs are Summary, Funnels, Checkout, Product Page Upsells, Tests — [Analytics doc](https://docs.aftersell.com/aftersell/analytics_in_aftersell.md)
- **Zipify OCU:** the path to the offer editor is "Dashboard → Funnels → select the funnel → click the post-purchase offer card" — [Offer page editor](https://help.zipify.com/en/articles/4534774-working-with-the-post-purchase-offer-page-editor-ocu). Separate "Statistics section" and "Settings" articles exist (Settings includes "Skip Cart") — [Adding offers into a funnel](https://help.zipify.com/en/articles/6381036-adding-offers-into-a-funnel)
- **Upsell.com:** the Dashboard has a "Flow builder" button and a timeframe filter. The sidebar under Apps > Upsell.com lists:
  - "Checkout" (Plus)
  - "Social automation"
  - "Activity report"
  - "Referral program"
  - "Settings": enable/disable, set as post-purchase app, admin language, integrations, and order options (emails, payment methods, reserve times, fulfillment, tags/notes/holds)
  - "Help & pricing" (Upsell.com Academy)
  - The dashboard bottom shows "Recommended apps" cross-promos with "Try it for free" buttons.
  - [Dashboard article](https://help.upsell.com/en/article/how-do-i-use-and-understand-the-upsellcom-dashboard-shopify-1tzqmh4/)
  - Dashboard screenshot: https://storage.crisp.chat/users/helpdesk/website/a78a283618511000/image_pm1tmz.png
- **Essential Upsell:** the docs only say the app appears in the app menu as "Essential Upsell & Cross Sell", with a "Create offer" CTA — [Setup Guide](https://help.essential-apps.com/article/86-post-purchase-page-setup-guide)

### Inferences
- Zipify's top-level areas are probably Dashboard, Funnels, Statistics and Settings (inferred from article names and breadcrumbs, not seen directly).
- Upsell.com's sidebar mixes non-upsell items (Social automation, Referral program, Recommended apps). This may add clutter. It matches the "shady app design" complaint below, but that link is inferred.

### Gaps
- No full left-nav listing for AfterSell, Zipify or Essential. Screenshots would be needed.

## C. Offer/funnel editor (form vs. wizard vs. visual builder vs. funnel tree; triggers, product picking, discounts, downsells, A/B, scheduling, preview, templates)

### Takeaway
- **Essential:** a simple **form** (trigger products, offer products, discount/shipping, one downsell, then design).
- **AfterSell:** a **funnel diagram plus a widget-sidebar page editor**, with templates, 10+ trigger types, AI "Smart Funnel", A/B tests of up to 5 layouts, and multivariate testing.
- **Zipify:** a **slot-based Funnel Builder** (Pre-Purchase → Post-Purchase Upsell 1 → Upsell 2 / Downsell → Thank-you), with a **visual inline-edit, drag-and-drop page editor** and Desktop/Tablet/Mobile preview.
- **Upsell.com:** a **Flow Builder** (Pages → ordered Conditions → Slots → Widgets), with a 4-panel drag-and-drop widget editor. Upsell/downsell branching uses "Previous Offer" conditions rather than a visual tree.

### Cited Findings
**Essential Upsell**
- The configuration has four parts:
  - **Product Selection**: products that trigger the offer, and products to offer.
  - **Discount and Shipping**: percentage or fixed-amount discount, with free or paid shipping.
  - **Downsell offer**: "one more post-purchase upsell that appears if the customer declines".
  - Customise the design, then publish.
  - [Setup Guide](https://help.essential-apps.com/article/86-post-purchase-page-setup-guide)
- The listing tags mention a "Drag-and-drop editor", "custom rules" and "AI recommendations" (app-wide, not specific to post-purchase) — [App Store](https://apps.shopify.com/essential-post-purchase-upsell)
- The button colour comes from Shopify Checkout branding (Settings > Checkout > Customize). The in-app preview may show a different colour — [Setup Guide](https://help.essential-apps.com/article/86-post-purchase-page-setup-guide)
- A/B testing is sold as a separate app (Essential CRO Split AB Testing). No post-purchase A/B testing is documented in Upsell — [Help center index](https://help.essential-apps.com/)

**AfterSell**
- **Templates:**
  - Classic upsell: 4 steps (Upsell 1, Upsell 2, Downsell 1, Downsell 2).
  - Bestseller bundle: 4 steps.
  - Thank-you boost.
  - Subscription Upgrades: beta, with its own wizard.
  - [Overview](https://docs.aftersell.com/aftersell/post_purchase_overview.md); [Quickstart](https://docs.aftersell.com/aftersell/quickstart_guide_to_aftersell.md)
- **Triggers** can be combined:
  - specific products, collections, discount codes, regions, cart value, customer tags, order history, random sample, date/time, and product/collection exclusions;
  - a "Show for All Customers" fallback trigger, set to lowest priority;
  - funnel priority ordering.
  - [Quickstart](https://docs.aftersell.com/aftersell/quickstart_guide_to_aftersell.md)
- **Products:**
  - Single Product: a specific product; "Automatic upsell" (Shopify AI suggestion based on the cart); or the most or least expensive item in the cart.
  - Multi Product: specific products (up to 12), a collection, or automatic upsell.
  - [Quickstart](https://docs.aftersell.com/aftersell/quickstart_guide_to_aftersell.md)
- **Branching:** "If declined → downsell; if accepted → further 'if accepted' follow-ups." The flow is shown as a diagram; the Analytics "Filter offers" opens a clickable **funnel diagram** of offer nodes — [Overview](https://docs.aftersell.com/aftersell/post_purchase_overview.md); [Analytics](https://docs.aftersell.com/aftersell/analytics_in_aftersell.md)
- **Editor widgets:** Text, Timer, Upsell Product (one-time / subscription / both, discount, badge), and Image. "Funnel-wide widgets" sit in a group in the editor sidebar (e.g. Progress bar) — [Quickstart](https://docs.aftersell.com/aftersell/quickstart_guide_to_aftersell.md); [Progress bars & badges](https://docs.aftersell.com/aftersell/progress_bars_product_badges.md). Sidebar GIF: https://mintcdn.com/aftersell/SnVX3h-PpMMxQMDU/images/aftersell/progress-bars-badges-upsell-editor-sidebar-funnel.gif?s=d42039add0fe9339dc962050863a57de
- **Smart Funnel (AI):**
  - Enabled from a panel and runs at "Priority 0".
  - Settings: Traffic Allocation, Max Discount, Default Products, Skip Products in Original Order, Highlighted Product, and "Require Confirmation Click to Accept".
  - Dialog screenshot: https://mintcdn.com/aftersell/SnVX3h-PpMMxQMDU/images/aftersell/quickstart-edit-smart-funnel-dialog.png?fit=max&auto=format&n=SnVX3h-PpMMxQMDU&q=85&s=ca4bb89ea1637bdd0de9be455c7c1bb9
  - [Quickstart](https://docs.aftersell.com/aftersell/quickstart_guide_to_aftersell.md)
- **A/B testing:**
  - Steps: in a funnel, "Create Test" → "A/B Test" → configure Layout A-E (up to 5 full offers) → "Start Test".
  - Traffic is split evenly; custom splits are not possible.
  - Products, discount, copy, images, timer, default quantity and design can all vary.
  - Actions: pause, edit, reset analytics, or "select a winner". The test never stops automatically.
  - **Multivariate**: define variables (discount type, timer duration, product type) and the app tests all combinations.
  - [A/B testing doc](https://docs.aftersell.com/aftersell/post_purchase_a_b_testing.md)
- **Other offer settings:**
  - "Order Tag" field (40 characters max).
  - Branding: on Plus, edited in AfterSell; on other plans, in the Shopify checkout editor. The preview shows default colours until a test order is placed.
  - [Quickstart](https://docs.aftersell.com/aftersell/quickstart_guide_to_aftersell.md)
- **Funnel list:** a Status toggle per funnel (screenshot https://mintcdn.com/aftersell/SnVX3h-PpMMxQMDU/images/aftersell/quickstart-funnel-list-status-toggle.png?fit=max&auto=format&n=SnVX3h-PpMMxQMDU&q=85&s=1b9ea22e5541cfdcdbe04a33a4bd70f6), plus bulk enable/disable/delete under "More actions" — [Quickstart](https://docs.aftersell.com/aftersell/quickstart_guide_to_aftersell.md); [Overview](https://docs.aftersell.com/aftersell/post_purchase_overview.md)
- The listing caption reads "No Code Drag And Drop Builder" — [App Store](https://apps.shopify.com/aftersell)

**Zipify OCU**
- **Funnel Builder** has five slots: "Pre-Purchase Upsell Offer" → "Post-purchase Upsell 1" → "Post-Purchase Upsell Offer #2 (Optional)" → "Downsell Offer (Optional)" → "Thank you page".
  - Each slot has "+ Add Upsell Offer", and post-purchase slots also have "✨ Generate AI Offer".
  - Popups offer "Add product(s) to the customer's order" (up to 6 products) or "Copy an existing offer". Products are chosen in an "Add product" picker.
  - Clicking the product card edits the offer page. "Publish Funnel" is top-right.
  - [Adding offers into a funnel](https://help.zipify.com/en/articles/6381036-adding-offers-into-a-funnel)
- **Pre-purchase options:** a placement radio (cart vs a page with a buy box); "Add product(s)" (up to 5, or dynamic "Same product as bought"); "Upgrade an existing product in the cart"; or copy — [Adding offers](https://help.zipify.com/en/articles/6381036-adding-offers-into-a-funnel)
- Funnel slots screenshot (signed URL, expires): https://downloads.intercomcdn.com/i/o/649000482/528c52d4e0c2bd45ed82a264/image.png?expires=1795562100&signature=e63ad755d58c013195d8dcfe41914f67cf5d55fbe80973eeac25efcbecda78bd&req=ciQuFsl%2BmYldFb4f3HP0gEGwlz1NRPMUHtsYOXY8Yr%2BQQ074eJbDI%2BZdu946%0AlumzfTNbhk4MZ2kuuw%3D%3D%0A — [Adding offers](https://help.zipify.com/en/articles/6381036-adding-offers-into-a-funnel)
- **Triggers:** "Trigger Conditions" are chosen per funnel. The default is "Any Product", which can be narrowed to SKUs or collections. "Configure Manually" lets you set discounts, offers and triggers. Funnels can be **scheduled** to publish later — [Zipify blog](https://zipify.com/blog-oneclickupsell-pre-built-funnel/); [FAQ](https://help.zipify.com/en/articles/6818007-all-your-frequently-asked-questions-about-ocu-faq-ocu) (via search)
- **Page editor:**
  - Sidebar sections: "Display Offer", "Progress Bar", "Heading", "Countdown Timer", "Upsell Product".
  - The canvas is a live preview with inline text editing and drag-to-reorder blocks.
  - Preview modes: Desktop / Tablet / Mobile. "Preview on Store" gives a shareable URL.
  - "Save" and "Save as Default" (a template for new offers).
  - Shortcodes such as `{{ product_title }}` and `{{ discount }}`, and an "AI Writing" button in the text toolbar.
  - [Offer page editor](https://help.zipify.com/en/articles/4534774-working-with-the-post-purchase-offer-page-editor-ocu)
- The 2026 editor update moved text editing inline ("not in side panels"). It added drag-anywhere blocks, per-block padding, instant preview, per-language/region layouts, and checkout branding for non-Plus stores — [Zipify blog, Jun 2026](https://zipify.com/blog-upgrade-your-post-purchase-offers-with-these-new-features/)
- **Discounts** are set per offer: "None / Percentage / Fixed amount", "Quantity Tiers" (up to 3), and shipping ("Free Shipping" or "Charge for Shipping", per-unit or advanced rates) — [Offer page editor](https://help.zipify.com/en/articles/4534774-working-with-the-post-purchase-offer-page-editor-ocu)
- **A/B testing:** the listing caption reads "A/B test of two upsell offers with conversion and revenue". A "Split Testing Offers [OCU]" article exists but was not read — [App Store](https://apps.shopify.com/zipify-oneclickupsell); [Statistics article](https://help.zipify.com/en/articles/6381046-understanding-funnel-offer-statistics-ocu)

**Upsell.com (ex ReConvert)**
- **Flow Builder** is laid out left to right:
  - **Pages**. As of the article, only "Checkout" appears under Pages; post-purchase pages are referenced separately.
  - **Conditions**: "Add condition", evaluated in list order. A non-deletable "Default condition" sits at the bottom.
  - **Slots**: up to 10 per condition. Each has a fixed number for Shopify-editor placement and a renameable name.
  - **Actions menu** on the right.
  - "Create a slot" opens the Editor with a "product upsell widget" by default. Widget cards can be edited, deleted, toggled on/off, or show analytics.
  - [Flow Builder / conditions article](https://help.upsell.com/en/article/how-to-use-the-upsellcom-to-add-conditions-and-upsells-shopify-120kpr5/)
  - Screenshots: conditions https://storage.crisp.chat/users/helpdesk/website/a78a283618511000/image_t05txb.png ; widget editor https://storage.crisp.chat/users/helpdesk/website/a78a283618511000/image_krlcsy.png
- **Upsell/downsell branching:**
  - On "Post-purchase 2nd" page: "Add Condition" → "Previous Offer".
  - Operator 1: "Previous Offer [Accepted/Declined]". Operator 2: the page where it happened. Operator 3: "Any condition" or "Specific condition(s)".
  - Branching is rule-based, not a drawn tree.
  - [Previous offer conditions](https://help.upsell.com/en/article/setting-up-previous-offer-conditions-upsells-downsells-on-post-purchase-pages-shopify-1n8zrgm)
  - Screenshot: https://storage.crisp.chat/users/helpdesk/website/a78a283618511000/image_jm8kdi.png
- **Editor** has four parts:
  - Left sidebar: widget list, "Add widget", drag by the 6-dot handle.
  - Right Actions menu: widget settings, "Remove widget", contextual help article.
  - Centre preview: click to select.
  - Top bar: Save, on/off toggle, Undo/Redo, Mobile/Desktop preview, help video, "Live/Draft" status, slot name, "Return to Flow Builder".
  - [Editor article](https://help.upsell.com/en/article/how-to-use-the-reconvert-editor-wcligf/)
  - Overview screenshots: https://storage.crisp.chat/users/helpdesk/website/a78a283618511000/image_aps0zs.png ; https://storage.crisp.chat/users/helpdesk/website/a78a283618511000/image_1rb3qfr.png
- **Other features:**
  - The listing advertises A/B testing ("A/B test of two bundle upsell offers with performance results"), segmentation, and AI product recommendations — [App Store](https://apps.shopify.com/reconvert-upsell-cross-sell)
  - Quick Start auto-distributes a max discount across pages — [Onboarding](https://help.upsell.com/en/article/how-to-set-up-upsellcom-quickly-first-time-setup-onboarding-shopify-1nzscw0/)

### Inferences
- The editor archetypes map onto three UI patterns worth benchmarking:
  - **Form** (Essential).
  - **Linear slot funnel**, with fixed Upsell1/Upsell2/Downsell positions (Zipify and the AfterSell templates).
  - **Rule list + slot containers** (Upsell.com). This is the most flexible but the most abstract; a "condition → slot → widget" hierarchy plus "Previous Offer" operators is a high cognitive load (inferred).
- AfterSell has the most advanced testing: 5-way A/B plus multivariate plus profit-per-visit ranking. Zipify has the richest per-offer page editor (seven Upsell Product sections, content blocks, video, quantity tiers).
- Only Zipify documents funnel **scheduling**. None of the docs mention per-offer start/end dates (AfterSell has "date/time rules" among its triggers).

### Gaps
- No documentation found for Essential's offer-design editor or its live preview.
- Discount-configuration UI for AfterSell beyond "max discount" and per-product discount, and Zipify's split-test setup steps, were not read.
- Upsell.com's full widget catalogue for post-purchase pages was not found in the docs I read.

## D. Buyer-facing post-purchase page design

### Takeaway
All four render inside Shopify's post-purchase extension, so fonts, colours and buttons inherit Shopify **checkout branding**. The common layout is a single-product hero with:
- a headline/banner;
- a countdown timer;
- a progress bar (Cart → Checkout → Special Offer → Thank you);
- an image (single or carousel) with a badge;
- variant and quantity selectors;
- price with compare-at and savings;
- a subtotal/total breakdown;
- "Pay now" plus "Decline" buttons.

Multi-product offers are supported by AfterSell (up to 12) and Zipify (up to 6).

### Cited Findings
- **Zipify OCU** page elements:
  - **Progress Bar** ("Minimal" or "Circle steps": Cart, Checkout, Special Offer, Thank you).
  - **Heading** banner.
  - **Countdown Timer** (3/5/10 min; on expiry, redirects to the Shopify TY page).
  - **Media**: "Single Image / Custom Image / Image Carousel", S/M/L, Fit/Fill, border, "Image Badge" with presets like "Bestseller" or "Free Shipping".
  - **Product**: title, "Offer Description", variants, "Autoselect variant", "Hide Variant Selector", an "Additional Notes" field, legacy "Star Rating".
  - **Discount & Quantity**: "Compare-at price", "Savings Label", "Hide Quantity Selector", "Quantity Tiers".
  - **Shipping line**.
  - **Pricing Breakdown** (hide Subtotal/Total).
  - **Buttons & Trust**: "Accept above decline" or "Accept beside Decline", a "Payment Disclaimer" (50 chars), and USP text/image under Decline.
  - **Content blocks**: Text+Image, Text+Video, Heading, Text (1-3 columns), Image (up to 3), Divider, Video (YouTube/Vimeo/Loom/Wistia), extra Timer, extra "Buy Box".
  - Styles inherit from Shopify Checkout. The "Pay now" text is set in Checkout language settings.
  - [Offer page editor](https://help.zipify.com/en/articles/4534774-working-with-the-post-purchase-offer-page-editor-ocu)
- Zipify screenshots (signed): Upsell Product overview https://downloads.intercomcdn.com/i/o/z65deqe8/2675851251/017face09a6d500516f84129a50d/image.png?expires=1795562100&signature=f863e0695ec6d97b8e98b70f0630d5f84a7bf9bea9c96d5cefe042cdf61a34ea&req=diYgE8F7nINaWPMW1HO4zSd%2FZE2VE2L2WUDC2jPKpgruHAWuLE7AgpJPB98f%0AOg7lbORV2li3GKtMz70%3D%0A ; post-purchase example (mobile/desktop) https://downloads.intercomcdn.com/i/o/255423511/d599a4bbf3a474e2c95c560e/image.png?expires=1795562100&signature=fa1c93f66d57a4d3de9ee8910543b9f5392d85ae400df316d93fda10a9d5897a&req=diUiEst9mIBeFb4f3HP0gPUgkj3UB3l0dcQCsi5S8ZTqEd2RInSHmesT5XUd%0Ay%2BFPFnMatXBlB5Jctg%3D%3D%0A — [Zipify help](https://help.zipify.com/en/articles/4534774-working-with-the-post-purchase-offer-page-editor-ocu); [Adding offers](https://help.zipify.com/en/articles/6381036-adding-offers-into-a-funnel)
- Zipify's 2026 update added badges with icons and per-language text, a full-width timer option, and image sizes from Small to Large — [Zipify blog](https://zipify.com/blog-upgrade-your-post-purchase-offers-with-these-new-features/). Listing caption: "One-click post-purchase upsell with offer timer after payment" — [App Store](https://apps.shopify.com/zipify-oneclickupsell)
- **AfterSell** page elements:
  - Text (headline/description), Timer, and the Upsell Product (one-time/subscription choice, discount, badge).
  - **Progress bar** styles: "Minimal", "Minimal with labels", "Maximal"; appearances: Black / White.
  - **Badges**: "Bestseller", "Trending", "New", "Lowest Price", "Ships Free", in 4 appearance styles. Positions: "Above Product Title", "Adjacent to Product Price", "Below Product Price".
  - Optional "Require Confirmation Click to Accept" for Smart Funnel.
  - Multi-product offers (up to 12, or a collection). Only one product per offer can be accepted unless the offer is multi-step.
  - [Quickstart](https://docs.aftersell.com/aftersell/quickstart_guide_to_aftersell.md); [Progress bars & badges](https://docs.aftersell.com/aftersell/progress_bars_product_badges.md)
  - Listing captions: "Boost Conversions with Urgency & Scarcity Triggers", "Personalized Offers" — [App Store](https://apps.shopify.com/aftersell)
  - Style previews: Maximal https://mintcdn.com/aftersell/SnVX3h-PpMMxQMDU/images/aftersell/progress-bars-badges-maximal-style-milestones.gif?s=c480f2cb09be0ca53092012ef4e46357
- **Essential:** only a single image is documented. Its post-purchase example image is https://d33v4339jhl8k0.cloudfront.net/docs/assets/62cd6beeee710d0f8ad8a564/images/694dcf360c83682fb4ba91ed/file-BKV2M0Prgn.png — [Offer Types guide](https://help.essential-apps.com/article/109-a-simple-guide-to-upsell-offer-types-in-essential-upsell). The listing screenshot "Essential Shopify Post Purchase upsell app" is https://cdn.shopify.com/app-store/listing_images/ddc901de538fba4cee75f53bf6c0832e/desktop_screenshot/CJ2v6vmIx5ADEAE=.png — [App Store](https://apps.shopify.com/essential-post-purchase-upsell). The button colour comes from Shopify checkout settings — [Setup Guide](https://help.essential-apps.com/article/86-post-purchase-page-setup-guide). A reviewer (search snippet) asked for more design options such as colours for the post-purchase offer — [App Store reviews](https://apps.shopify.com/essential-post-purchase-upsell/reviews?ratings%5B%5D=5)
- **Upsell.com:** the listing caption reads "One-click post-purchase upsell with countdown timer". Post-purchase pages are widget-based (default "product upsell widget"). A styling guide covers matching the checkout and post-purchase areas to the theme — [App Store](https://apps.shopify.com/reconvert-upsell-cross-sell); [Flow Builder article](https://help.upsell.com/en/article/how-to-use-the-upsellcom-to-add-conditions-and-upsells-shopify-120kpr5/); [Help search result](https://help.upsell.com/en/category/upsellcom-for-shopify-1bthmhi/)

### Inferences
- Because Shopify controls checkout branding, design differentiation happens through block composition (badges, progress bars, video and content blocks, quantity tiers), not through visual styling. Zipify exposes the most blocks.
- Timer expiry behaviour (Zipify redirects to the TY page) is a detail that the other apps' docs do not state.

### Gaps
- Upsell.com and Essential post-purchase widget lists (reviews, quantity selector, compare-at display) are not documented in what I read. Listing screenshot image URLs for Upsell.com and Zipify were not fully extracted (only one desktop and one mobile URL for Zipify).

## E. Thank-you / order status page widgets

### Takeaway
All except Essential offer TY/order status widgets. They are placed as **app blocks in Shopify's checkout editor** (Thank you and Order status pages separately), while content is edited in the app's own editor. Monetised third-party offers are a new trend: AfterSell has "Rokt Thanks" and Zipify has "PostProfit".

### Cited Findings
- **AfterSell:**
  - "Edit Extensions Page" opens the editor.
  - Widgets: Product Recommendations (specific / automatic / collection), FAQ, Text, Image, Testimonials.
  - Blocks must be added in the Shopify editor on **both** the Thank you and Order status pages. Inactive widgets need "Enable".
  - Accepted items either modify the original order or create a new draft order.
  - Rokt Thanks partner offers pay "up to $0.80 per order".
  - [Quickstart](https://docs.aftersell.com/aftersell/quickstart_guide_to_aftersell.md); [Guides index](https://docs.aftersell.com/_llms/en/aftersell/guides.txt); [Overview](https://docs.aftersell.com/aftersell/post_purchase_overview.md); [App Store](https://apps.shopify.com/aftersell)
  - Placement GIFs: https://mintcdn.com/aftersell/SnVX3h-PpMMxQMDU/images/aftersell/quickstart-prompt-place-thank-you-widgets.gif?s=549a8a854399724a84933fc6bd4e2efb ; https://mintcdn.com/aftersell/SnVX3h-PpMMxQMDU/images/aftersell/typ-extensions-ty-recommendation-order-status.gif?s=0bedc4c11ae74d98e58c24fcca92fef4
- **Zipify OCU:**
  - The Thank you page is the funnel's last slot ("+ Add Upsell Offer" → "Create new offer" or "Copy an existing offer"), with a separate "TY Page offer editor".
  - Listing captions: "Thank you page upsell added to the original order" and "Thank you page showing PostProfit offers from partner brands" (Disney+, Hulu).
  - [Adding offers](https://help.zipify.com/en/articles/6381036-adding-offers-into-a-funnel); [App Store](https://apps.shopify.com/zipify-oneclickupsell)
- **Upsell.com:**
  - Thank-you and order-status widgets go in numbered slots (e.g. "Thank You Page Slot 1"), placed through "Add App Block" in Shopify's checkout editor. The onboarding wizard confirms placement with "Detected".
  - Widgets include product upsells, product recommendations, bundles and banners.
  - Judge.me star ratings can appear in upsell and recommendation sections.
  - [Onboarding](https://help.upsell.com/en/article/how-to-set-up-upsellcom-quickly-first-time-setup-onboarding-shopify-1nzscw0/); [Help search result: post-purchase widgets via theme editor](https://help.upsell.com/en/article/how-to-add-pre-made-upsellcom-widgets-to-your-post-purchase-flows-via-shopifys-theme-editor-shopify-huvkvb/); [Judge.me help](https://judge.me/help/en/articles/8340827-adding-product-reviews-to-thank-you-page-with-reconvert)
  - Listing caption: "Thank-you page upsell and order status page product offers" — [App Store](https://apps.shopify.com/reconvert-upsell-cross-sell)
  - G2 describes ReConvert as a "page builder to design thank you pages that convert & upsell" — [G2](https://www.g2.com/products/reconvert/reviews) (via search)
  - Sidebar items "Social automation" and "Referral program" suggest social and referral features beyond upsells — [Dashboard article](https://help.upsell.com/en/article/how-do-i-use-and-understand-the-upsellcom-dashboard-shopify-1tzqmh4/)
- **Essential Upsell:** no TY/order-status widget is documented. Its offer placements are Product Page, Cart Page, Post-Purchase and Pop-Up — [Offer Types guide](https://help.essential-apps.com/article/109-a-simple-guide-to-upsell-offer-types-in-essential-upsell)

### Inferences
- Legacy ReConvert was known for TY-page surveys, reorder buttons and social widgets. I did **not** confirm these in current Upsell.com docs, so treat them as unverified.
- Splitting the work between the app editor (content) and Shopify's checkout editor (placement) is the main friction point. Upsell.com's "Detected" check and AfterSell's "App block status" home module address it directly.

### Gaps
- No current source lists survey, reorder, social-share or tracking widgets for any of the four apps.

## F. Analytics dashboard

### Takeaway
- **AfterSell** has the deepest analytics: tabs, profit-per-visit metrics, a funnel-diagram offer filter, test reporting, CSV/Excel export, and Reports/Explorer.
- **Zipify** has a per-funnel and per-offer stats table (Views, Conversion, Revenue, Rev./Visit) with Desktop/Mobile split and AI product-level drilldown.
- **Upsell.com** has KPI tiles (Revenue, Accepted offers, ROI, Conversion rate), a per-page table and an activity log.
- **Essential** advertises "advanced analytics" and funnel performance, with no doc detail.

### Cited Findings
- **AfterSell:**
  - Tabs: Summary, Funnels, Checkout, Product Page Upsells, Tests.
  - Funnels tab: a "Select a funnel" dropdown and a "Filter offers" funnel diagram. Metrics are "Revenue per visit" and "Product profit per visit", split by post-purchase vs Thank You page. Also a Top Performing Products table (CSV) and a per-offer "Reset analytics".
  - Tests tab: test card (status, variables, start date, impression progress bar), "Top 3 Groups" sorted by Profit Per Visit / Profit / RPV / Revenue / Conversion Rate, and "Performance by Variable".
  - Charts have "Export to CSV", expand, and Compare. There is a tab-level Excel export.
  - [Analytics doc](https://docs.aftersell.com/aftersell/analytics_in_aftersell.md)
  - Also: Peer benchmarks (PPU insights) and Reports/Explorer — [Guides index](https://docs.aftersell.com/_llms/en/aftersell/guides.txt)
- **Zipify OCU:**
  - Per funnel (expand ">"): stats by offer type (Product Page, Pre-Purchase, In-Checkout, Post-Purchase, TY Page), each with Views, Conversion, Revenue and Rev./Visit.
  - Offer cards in the Funnel Builder show the same stats, with a Desktop/Mobile split.
  - AI offers: "View products (N) →" opens "Products in this AI offer", with search, sort and "Download full CSV".
  - Date range defaults to "last 30 Days". Columns are sortable.
  - Orders are tagged (e.g. "OCU Zipify Post-Purchase Upsell Bought").
  - No charts are described.
  - [Statistics article](https://help.zipify.com/en/articles/6381046-understanding-funnel-offer-statistics-ocu)
- **Upsell.com:**
  - Dashboard KPIs: "Revenue generated by the app", "Accepted offers", "ROI", "Conversion rate".
  - Pages table: Page, Impressions, Clicks, CTR %, Conversions, Revenue.
  - Activity report: Time, Order, Customer, Page, Event, Value, with "Download report" (CSV).
  - Timeframe presets plus a custom range.
  - [Dashboard article](https://help.upsell.com/en/article/how-do-i-use-and-understand-the-upsellcom-dashboard-shopify-1tzqmh4/)
  - Screenshots: pages table https://storage.crisp.chat/users/helpdesk/website/a78a283618511000/image_1vvth6p.png ; activity report https://storage.crisp.chat/users/helpdesk/website/a78a283618511000/image_1iq9ijl.png
  - Per-widget analytics are reachable from widget cards — [Flow Builder article](https://help.upsell.com/en/article/how-to-use-the-upsellcom-to-add-conditions-and-upsells-shopify-120kpr5/)
- **Essential:** the listing caption reads "Essential Shopify upsell app with advanced analytics" (mobile screenshot https://cdn.shopify.com/app-store/listing_images/ddc901de538fba4cee75f53bf6c0832e/mobile_screenshot/CJiNhfqIx5ADEAE=.png), with the tag "funnel performance" — [App Store](https://apps.shopify.com/essential-post-purchase-upsell)

### Inferences
- AfterSell's "profit per visit" (which uses product cost) is a differentiator against the others' revenue-only metrics.
- Upsell.com's per-page view (TY / Order status / Post-purchase / Checkout) matches its page-centric Flow Builder. Zipify's view is funnel-centric.

### Gaps
- Essential's analytics screen contents are undocumented. No chart types are documented for Zipify or Upsell.com.

## G. Notable UX strengths and complaints

### Takeaway
The visible review text is overwhelmingly positive about setup speed, especially auto-setup in Upsell.com and Zipify. The documented UI complaints are:
- one Upsell.com review calling the editor "terrible" and a "shady app design", and alleging a five-star-only feedback gate;
- Zipify reviews about offers not showing or confusion over why no upsells were generated, plus a checkout-breaking support fix;
- an Essential request for more post-purchase design options;
- an older ReConvert complaint about limited TY-page button-colour customisation.

### Cited Findings
- **Essential:**
  - Praise: "easy to use and offers useful features at a very reasonable price" (Soto Studios); "very customisable and offers a lot of control" (Pipemate); "has all the configurations and design elements I need" (thepoppybrand) — [App Store](https://apps.shopify.com/essential-post-purchase-upsell)
  - Complaint: "they advertise a free plan but then force you to sign up for a free trial" (Feb 2026, 2-star) — [2-star reviews](https://apps.shopify.com/essential-post-purchase-upsell/reviews?ratings%5B%5D=2)
- **AfterSell:** the visible reviews are about revenue ("crank this all the way up to $16.74"). The Shopify AI summary says "easy to set up, reliable, and better converting than alternatives". 25 one-star and 9 two-star reviews exist, but their text was not visible — [App Store](https://apps.shopify.com/aftersell)
- **Zipify OCU:**
  - Praise: "Easy to use and set up and definitely works" and "hmm this doesn't seem to be generating any upsells what am I doing wrong" (Drea's Garden, a positive review that mentions early confusion).
  - Praise: "Simple set up… I then spent an hour or so implementing these - so simple!" (PAWD DRINKS).
  - Complaint (Cheoni): "The pre-purchase upsell and cross-sell offers never showed". A support fix then doubled quantities at checkout; the reviewer called it "the worst app experience".
  - There are 31 one-star reviews (about 5%), the highest share among the four.
  - [App Store](https://apps.shopify.com/zipify-oneclickupsell)
- **Upsell.com:**
  - Complaint (Der Baukasten, Nov 2026): "Editor is terrible, its a shady app design". The reviewer also said the in-app feedback form only accepted 5-star ratings.
  - Praise (FormulaFanatics): "The setup was insanely easy with the AI setup."
  - [App Store](https://apps.shopify.com/reconvert-upsell-cross-sell)
  - Older praise: "the drag-and-drop editor makes customizing the thank-you page a breeze" and "UI is similar to Shopify". An older complaint about the "appearance of the checkout thank you page and… button color customization" was acknowledged by the developer — [App Store reviews, via search](https://apps.shopify.com/reconvert-upsell-cross-sell/reviews)
- **Platform constraints that show up as UX friction in all four apps:**
  - Only one post-purchase app can be active.
  - Styling is controlled by checkout branding.
  - Some payment methods and COD skip post-purchase.
  - Pre-purchase offers conflict with accelerated checkout buttons (Zipify).
  - [Essential Setup Guide](https://help.essential-apps.com/article/86-post-purchase-page-setup-guide); [Zipify Adding offers](https://help.zipify.com/en/articles/6381036-adding-offers-into-a-funnel); [Zipify search result on COD](https://apps.shopify.com/zipify-oneclickupsell)

### Inferences
- "Offers not showing" is the dominant support theme. Essential's help center has two separate articles on it ("Why Post Purchase Offers Don't Appear", "Upsell Not Showing"), and Zipify reviews mention it too ([Essential help index](https://help.essential-apps.com/)). Setup checks like Upsell.com's "Detected" and AfterSell's "App block status" and "Needs attention" modules target this pain directly. This is an opportunity area for a new entrant (inferred).
- Rating distributions point to the same pattern (inferred, not validated against review text). Essential has 0% of 1-3-star reviews. Zipify has about 5% one-star. Its full-funnel complexity, with pre-purchase pop-ups and cart interactions, likely creates more failure modes than post-purchase-only setups.

### Gaps
- The App Store shows only 3-6 reviews per listing page, so I could not do a systematic sample of UI-related complaints. Filtering 1-2-star pages for each app would be needed.
- No Reddit, YouTube or blog-walkthrough UX critiques were retrieved within the tool budget.
