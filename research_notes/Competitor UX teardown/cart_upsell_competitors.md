# Cart-upsell competitor UX teardown (merchant-facing)

Researched 2026-11-25. Scope: merchant UX only (listing, onboarding, admin, card design, analytics, reviews). Theme/DOM integration is out of scope (covered separately).

Conventions: every claim has a source URL. **[Inference]** marks my own interpretation (usually from reading a screenshot or joining two sources). Listing numbers are from the live listing fetched 2026-11-25 (`?locale=en`).

## 0. Which 4 apps and why

| Candidate (from brief) | Listing status / reviews on 2026-11-25 | Picked? |
|---|---|---|
| Selleasy (Logbase) | 4.9, **2,818** reviews; subtitle leads with "In cart upsell" — https://apps.shopify.com/upsell-cross-sell-kit-1 | Yes |
| Kaching CartDrawer Cart Upsell | 5.0, **1,692** reviews, Built for Shopify — https://apps.shopify.com/cart-upsell | Yes |
| Upcart (Rokt, formerly AfterSell) | 4.8, **962** reviews — https://apps.shopify.com/upcart-cart-builder | Yes |
| iCart Cart Drawer Cart Upsell | 4.7, **455** reviews — https://apps.shopify.com/icart | Yes |
| Candy Rack | 5.0, 270 reviews (now an "All-in-One Upsell" with a drawer) — https://apps.shopify.com/candyrack | No (fewer reviews) |
| Monster Cart Upsell + Free Gift | Page says "This app is not currently available on the Shopify App Store" — https://apps.shopify.com/monster-upsells | No (delisted) |
| Rebuy | `apps.shopify.com/rebuy` returns the same "not currently available" shell page (checked via curl) | No (not listed) |

Note: "Essent Cart Drawer Cart Upsell" (1,252 reviews) shows up in "More apps like this" on the iCart page (https://apps.shopify.com/icart) and outranks iCart on review count, but it was not on the brief's list.

Selleasy is a general upsell suite (product page, cart, checkout, post-purchase), not a drawer replacement, but it is the most-reviewed app on the list and "In cart upsell" is the first thing in its subtitle. It is also the closest match to *our* model (we inject cards into the merchant's existing cart, we don't replace the drawer). **[Inference]**

---

## 1. Upcart — Cart Drawer Cart Upsell (Rokt)

### 1.1 Listing
Source for this section: https://apps.shopify.com/upcart-cart-builder
- **Name:** "Upcart—Cart Drawer Cart Upsell". Developer: Rokt (Beam Commerce Inc., Vancouver). Launched 19 Jul 2021.
- **Rating:** 4.8 from 962 reviews (93% 5★, 4% 1★ / 38 reviews).
- **Title-tag subtitle:** "Boost AOV w/ slide cart, reward bar, upsell cart &..."
- **Headline:** "Upcart — custom slide cart with full design control to increase AOV and reduce cart abandonment"
- **Bullets:** in-cart upsells/cross-sells; custom templates in HTML, CSS and JSX; rewards, progress bars and free-shipping goals; in-cart discounts and free gifts; sticky slide cart.
- **Pricing (USD/month, order-volume tiers):** Free (dev/partner stores only); $29.99 (0–200 orders); $34.99 (201–500); $54.99 (501–1,000); 14-day trial. Every tier has the same modules: Design, Announcements, Upsells, Rewards, Add-Ons, custom HTML/CSS.
- **Screenshots** (alt text from the listing; descriptions are mine from viewing each image):
  1. Promo, alt "Earn Additional Revenue From Every Shopper With UpCart!" — black-to-magenta gradient; left: "Unlock more revenue from every cart" plus logos (Tushy, Kind Patches, grüns, ARMRA); right: two angled phone mockups of branded carts with subscription-upgrade blocks and green ADD buttons. https://cdn.shopify.com/app-store/listing_images/8cce16328fae7303f55e346b8a81ec07/promotional_image/CJiOjNylvpIDEAE=.png
  2. "Fully custom carts built for conversion" — a collage of 4–5 angled phones showing very different merchant carts (blue/orange/red themes, "Complete your bathroom" upsell, "ADD MORE. SAVE MORE." block). https://cdn.shopify.com/app-store/listing_images/8cce16328fae7303f55e346b8a81ec07/desktop_screenshot/COeRltylvpIDEAE=.png
  3. "Conversion driven rewards" — a phone cart with a 3-tier bar ("You're $96.00 away from free shipping", nodes Free gift / 5% off / Free shipping) pulled out as a callout. https://cdn.shopify.com/app-store/listing_images/8cce16328fae7303f55e346b8a81ec07/desktop_screenshot/CN7gntylvpIDEAE=.png
  4. "AI powered in-cart upsells" — a phone cart with the "You'll love these" section; the callout card shows a square image on the left, then title, ★★★★★ (100 reviews), $699, a variant dropdown ("Ice") and a black **Add** button beside it. Bullets: "Show multiple offers / Custom trigger logic / AI recommended offers". https://cdn.shopify.com/app-store/listing_images/8cce16328fae7303f55e346b8a81ec07/desktop_screenshot/CIvy2eKqvpIDEAE=.png
  5. "Cart add-ons" — a Shipping Protection row ($33.00) with an on/off toggle. https://cdn.shopify.com/app-store/listing_images/8cce16328fae7303f55e346b8a81ec07/desktop_screenshot/CNfMm4utvpIDEAE=.png
  6. "Timers & announcements" — a pink banner, "Your products are reserved for 04:50 minutes!". https://cdn.shopify.com/app-store/listing_images/8cce16328fae7303f55e346b8a81ec07/desktop_screenshot/CInnuNylvpIDEAE=.png
  7. "Build social proof with trust badges" — a 3-icon row under checkout (4.8 stars/70K reviews, Pause or cancel anytime, 30-day money back). https://cdn.shopify.com/app-store/listing_images/8cce16328fae7303f55e346b8a81ec07/desktop_screenshot/CIqkwdylvpIDEAE=.png
  8. "Express payments" — Shop Pay and G Pay buttons under the cart. https://cdn.shopify.com/app-store/listing_images/8cce16328fae7303f55e346b8a81ec07/mobile_screenshot/CKv1-K7YwpIDEAE=.png
  9. "Discount codes" — a discount field with an Apply button. https://cdn.shopify.com/app-store/listing_images/8cce16328fae7303f55e346b8a81ec07/mobile_screenshot/CJPw0dylvpIDEAE=.png
  10. "Simplify order personalization" — an order-notes textarea. https://cdn.shopify.com/app-store/listing_images/8cce16328fae7303f55e346b8a81ec07/mobile_screenshot/CImx2tylvpIDEAE=.png
  11. "Edit CSS & HTML for full design control" — a collage of heavily customised carts. https://cdn.shopify.com/app-store/listing_images/8cce16328fae7303f55e346b8a81ec07/mobile_screenshot/CIGo4tylvpIDEAE=.png
  12. "Mobile Optimized Designs" — three phones side by side. https://cdn.shopify.com/app-store/listing_images/8cce16328fae7303f55e346b8a81ec07/mobile_screenshot/CKed6tylvpIDEAE=.png
  13. "Multiple cart experience" — **the only admin screenshot**. The Shopify admin has an app sub-nav of *Carts / Sticky cart / Analytics / Help & Support*. The "All Carts" page has a LIVE CART card (conv. rate 26.67%, added revenue $221.44, a "live" pill, Edit, Preview) and a DRAFT CARTS list (Spring Sale, Experiment – New Layout, Back to School, Black Friday), each row with a draft pill, Edit and a magenta Publish button. https://cdn.shopify.com/app-store/listing_images/8cce16328fae7303f55e346b8a81ec07/mobile_screenshot/CN2kq7yAzZMDEAE=.png
- The visual pattern is a dark gradient background, a big two-line headline with one magenta word, 3–4 check-mark bullets, and a phone mockup with **one element pulled out as a white callout card**. **[Inference, from viewing the screenshots]**

### 1.2 Onboarding after install
- **Template-first flow:** "During onboarding, you are also prompted to design your first cart using templates at the end of the setup flow." Step 1 is choosing a base style from a grid. If Upcart can read your theme's colours and fonts, a **"Your Live Theme"** card appears that copies them. Step 2 is toggling module cards (Upsells, Rewards, Recommendations, Add ons, Announcements, Subscriptions). Then "Save as draft", which opens the editor. — https://docs.aftersell.com/upcart/creating_a_cart_from_templates.md
- **Quickstart order:** review module Enable/Disable badges → Design → Announcements → Rewards → Upsells (turn on AI recs with the "Related" algorithm and Smart Variant Matching) → optional add-ons → **Publish** from *Manage All Carts* → enable the theme app embed. — https://aftersell.mintlify.app/upcart/quickstart_guide_to_upcart.md
- **App embed:** the instructions are manual navigation (Online Store → Themes → Customize → App embeds → "Upcart Bridge"). The docs mention no deep-link button. The live cart shows a **yellow "App embed off" badge** until the embed is enabled, then a green "Live" badge. — https://docs.aftersell.com/upcart/multicart.md
- **Theme compatibility:** this is a docs article, not an in-app check. It lists Trade as unsupported, Shrine/Impulse/Impact/Prestige as "may cause issues", and recommends testing on a duplicated theme. — https://docs.aftersell.com/upcart/theme_compatibility_with_upcart.md. A 1★ review says it didn't work with Horizon and support told them to switch to Dawn — https://apps.shopify.com/upcart-cart-builder/reviews?ratings%5B%5D=1
- **Time to first live upsell:** not stated. **[Inference]** It is about 6–8 steps if the merchant follows the quickstart, but fewer with AI recs on, because AI is the default upsell path.

### 1.3 Admin layout
- **Nav:** Carts, Sticky cart, Analytics, Help & Support (screenshot 13 above).
- **Home:** the current live cart with a "Manage all carts" button. The All Carts page has live/draft sections with per-cart analytics and publish / edit / preview / duplicate / translate / delete. — https://docs.aftersell.com/upcart/multicart.md
- **Cart editor:** one cart at a time. The top bar has the cart name, live/draft status, Publish/Unpublish, a cart-switcher dropdown, and a "Show items in cart / Show empty cart" toggle. Saving uses Shopify's save bar. Saving a live cart updates the storefront immediately. — https://docs.aftersell.com/upcart/multicart.md. The settings panel has a **live cart preview beside it** — https://aftersell.mintlify.app/upcart/quickstart_guide_to_upcart.md
- **Upsell editor (Cart Editor → Upsells):**
  - **AI Recommended Upsells** toggle, which uses Shopify's product-recommendations API. The intent is *Related* (products must share a collection) or *Complementary* (must be configured in Search & Discovery).
  - **Smart Variant Matching** pre-selects the matching colour or size.
  - **Manual upsells** are only available when AI is off. "Configure Manual Upsells" → "Add New Upsell" rows of **Trigger** (specific products / a collection / all products) → **Upsell** (products or a collection). Rows are drag-ordered, top to bottom.
  - Reviews can show on cards via 16 supported review apps.
  - Source: https://docs.aftersell.com/upcart/upsells_module.md
- **Upsell settings:** show if already in cart; limit the number shown; Upsell title (rich text, default "You'll love these"); button text; position Top/Bottom; direction **Carousel** (left-right slider with arrows) or **Block** (stacked vertically, with "Bottom" recommended). — https://docs.aftersell.com/upcart/upsells_module_settings.md
- **Design module:** inherit theme fonts; strikethrough (compare-at) prices; subtotal line; width (desktop Default/Wide, mobile Full/Nearly full); colours (background, a **cart accent colour that also fills the upsell cards**, text, savings, subtotal); button corner radius 0–40px and button colour shared by the checkout and upsell buttons. The docs warn that the preview may not match the live store. — https://docs.aftersell.com/upcart/design_module.md
- **Other:** multiple draft carts, A/B tests, live-storefront preview of a draft via `?upcart-sandbox-mode=1` — https://docs.aftersell.com/upcart/multicart.md

### 1.4 Storefront upsell card
- From screenshot 4 and https://docs.aftersell.com/upcart/upsells_module_settings.md: a section title ("You'll love these") above **horizontal row cards**. Each card has a square thumbnail on the left; on the right, title (truncated), star rating + count, price, then a variant `<select>` and a small black **Add** button on one line. The card background uses the "cart accent" colour.
- In Carousel mode one card is visible with ‹ › arrows. In Block mode cards stack. It sits below the line items and above add-ons, discount field and checkout (screenshots 3–9). **[Inference, from the screenshots]**
- Compare-at shows as strikethrough when enabled (design module).

### 1.5 Analytics
- **Home:** live and draft cart tables, each with Impressions, Cart conversion rate, and **Added revenue** ("revenue added through that cart's Upcart offers").
- **Analytics page:** a left selector (Cart tab: All / Live / Draft; Test tab: A/B tests). Then a Revenue chart (filter Add-ons / Upsells / Subscriptions), Cart impressions, Checkouts completed, a Conversion-rate chart (Checkout vs Order lines), and Top performing products (Product, Qty, Revenue, Module).
- **Attribution as explained:** "Upcart only counts revenue from products added through Upcart offers." Draft orders, POS and direct checkout links are excluded. Conversion rate is computed as a ratio of sums. "There is nothing to switch on." The docs tell merchants to look at 7–14 days of data.
- Source for this section: https://docs.aftersell.com/upcart/analytics_in_upcart.md

### 1.6 Merchant complaints and praise
- **Praise:** Shopify Magic summary: "non-pushy upsells… highly customizable yet easy to set up… fast, hands-on support". — https://apps.shopify.com/upcart-cart-builder
- **Billing surprise (the most frequent 2★):** "they hide their pricing from their app within shopify… $30 plus an extra $60… 'usage fees'"; "$14.99… However… $75 per month"; the plan "charges based on the total number of orders… not only the orders that are directly influenced". — https://apps.shopify.com/upcart-cart-builder/reviews?ratings%5B%5D=2 and https://apps.shopify.com/upcart-cart-builder/reviews?ratings%5B%5D=3
- **Upsell list UX:** "There is no visual identifier to see at a glance what an installed Upsell even refers to… I have to open each one" (3★, 3-year user). — https://apps.shopify.com/upcart-cart-builder/reviews?ratings%5B%5D=3
- **Theme/i18n:** fails on Horizon (1★); "no translation possibilities" for multi-language (1★); multi-market/TLD unsupported (3★). iOS zoom on inputs (1★). — https://apps.shopify.com/upcart-cart-builder/reviews?ratings%5B%5D=1
- **Rules bugs:** tiered rewards ignore exclusions (3★). — https://apps.shopify.com/upcart-cart-builder/reviews?ratings%5B%5D=3

---

## 2. Kaching CartDrawer Cart Upsell (Kaching Bundles & Upsells)

### 2.1 Listing
Source for this section: https://apps.shopify.com/cart-upsell
- **Name:** "Kaching CartDrawer Cart Upsell" (some locales show "Kaching Cart Drawer AI Upsell"). Built for Shopify. Launched 9 Dec 2024. UK-based.
- **Rating:** 5.0 from 1,692 reviews (98% 5★; only 6 reviews are 1★).
- **Subtitle:** "Boost your AOV: slide cart, upsell cart & free shipping bar"
- **Intro line:** "Build a slide cart drawer with upsells, gift and free shipping bars and A/B tests to help raise AOV."
- **Bullets:** upsell slider of FBT products; gift-wrap/shipping-protection toggle; A/B test cart designs / several carts per store; free-shipping and gift bars; countdown timers. 7 languages.
- **Pricing:** Free (dev stores); $9.99 for 99 orders/mo; $14.99 for 199; $24.99 for 499; 14-day trial. Every tier has the same features.
- **Screenshots:**
  1. Promo, alt "Increase your AOV with slide cart upsells." — light grey with a green pixel-dither pattern; headline "Increase your **AOV** with cart drawer upsells!"; a numbered legend (1 Trust badges … 6 Payment icons) keyed to numbered callouts on a white drawer mockup. A **separate vertical "You may also like" column sits to the LEFT of the drawer**, with 3 stacked cards (image, title, price + strikethrough, black "+ Add to cart"). https://cdn.shopify.com/app-store/listing_images/68fb141894d97ac3b012640f6ff95529/promotional_image/CIWwg_7H65cDEAE=.png
  2. "Cart drawer with plenty of upsell features to drive AOV." — the same composition as 1. https://cdn.shopify.com/app-store/listing_images/68fb141894d97ac3b012640f6ff95529/desktop_screenshot/CIvojf7H65cDEAE=.png
  3. "User friendly setup, no coding needed." — **the editor**. Header "Kaching Cart" with Discard changes / Save. Left column: cart name "Default" + an "Cart is enabled" toggle + **A | B** variant tabs. Then collapsible module rows with on/off toggles: General (Brand colors, Translations buttons), Top bar, Timer, Promotions progress bar, Products in cart, Product upsell, Trust badges, Side product upsell, Footer. Right column: "Preview: Active cart · Default market" showing a dark-themed drawer. https://cdn.shopify.com/app-store/listing_images/68fb141894d97ac3b012640f6ff95529/desktop_screenshot/CN-xmf7H65cDEAE=.png
  4. "Upsell rules to show the right product to each shopper." — an **"Upsell rule" modal**: Rule name (internal use) "Protein upsells"; **Display conditions** "Cart value is greater than EUR 50 AND Product is any of Complete Shake" + Add condition; **Upsell products 2/25** list with drag handles, each row having its own discount ("Discounted % 15") and a "Select default variant" link. https://cdn.shopify.com/app-store/listing_images/68fb141894d97ac3b012640f6ff95529/desktop_screenshot/CPiCpP7H65cDEAE=.png
  5. "Easily customize every part of the cart to match your needs." — 5 drawer variants in different brand colours (red, purple, teal, orange). The upsell block is a **single compact row**: section label ("YOU MAY ALSO LIKE" / "PAIRS WELL WITH" / "COMPLETE YOUR ORDER"), small thumbnail, title, price + strikethrough, coloured "+ Add" pill on the right. https://cdn.shopify.com/app-store/listing_images/68fb141894d97ac3b012640f6ff95529/desktop_screenshot/CLaLrv7H65cDEAE=.png
  6. "Built in A/B testing to find your best cart configuration." — Cart A vs Cart B, each with Visitors / Conversion / Avg. order value; Cart B (with upsell) has the "Winner · +28% AOV" badge. https://cdn.shopify.com/app-store/listing_images/68fb141894d97ac3b012640f6ff95529/desktop_screenshot/CIOwuP7H65cDEAE=.png
  7. "Customer support ready 24/7…" — an Intercom-style chat ("Under 3 minutes" reply time). https://cdn.shopify.com/app-store/listing_images/68fb141894d97ac3b012640f6ff95529/desktop_screenshot/COHPwv7H65cDEAE=.png

### 2.2 Onboarding after install
Source for this section: https://www.kachingappz.com/help/cart/quickstart/
- **Built-in "Quick Setup Guide"** on the home page creates your cart and turns on the app embed.
- Steps: (1) open/create the cart and flip the status switch from **Off** to on; (2) customise modules; (3) **check cart-drawer compatibility**; (4) activate the theme extension; (5) optional sticky cart.
- **Conflict detection:** "If another cart drawer app is on, the Kaching Cart home page tells you": the guide adds a step "Deactivate the other cart drawer app" (or shows a warning) with an **"Open theme settings"** button that goes to App embeds.
- **App embed deep link:** "click **Store widget is disabled** at the top, or **Activate** in the Quick Setup Guide… You'll be taken to Shopify's theme settings". The status then reads "Store widget is enabled".
- **Time:** "get started in just a few minutes" (vendor claim).
- **Scheduling:** "Schedule a cart to go live" (changelog dated 2026-11-24) — https://www.kachingappz.com/changelog/2026-11-24-schedule-a-cart-to-go-live/ (linked from https://www.kachingappz.com)

### 2.3 Admin layout
- **Nav:** Home (shows "Your carts" list with a toggle per cart) and **Sticky Cart** "in the left menu". — https://www.kachingappz.com/help/cart/quickstart/. **[Inference]** There are probably also Settings and Analytics entries. The listing tags "A/B testing, Conversion rates, Recommendation performance" (https://apps.shopify.com/cart-upsell), but I found no nav doc.
- **Editor:** a two-column layout. On the left is a module stack in the cart's own visual order (General, Top bar, Timer, Promotions progress bar, Products in cart, Product upsell, Trust badges, Side product upsell, Footer), each collapsible with an enable toggle. On the right is a live drawer preview with a market selector. There are A/B tabs at the top. (Screenshot 3; module list confirmed at https://www.kachingappz.com/help/cart/quickstart/)
- **Upsell editor:**
  - **Upsell rules** are named rules. Each has display conditions (cart value, product, collection; AND logic) and up to 25 products, each with a per-product discount and a default variant (screenshot 4). "Choose which upsells show based on cart value, products or collections" — https://www.kachingappz.com/apps/cart/
  - **AI recommendations** are a fallback "when your rules have nothing to show". The setting is "Recommendation algorithm" *Related* (automatic) or *Complementary* (manual in Search & Discovery, deep-linked via a "configured" link). It is not available in an empty cart. — https://www.kachingappz.com/help/cart/cart-aware-upsells/
  - There is an option to "Hide upsell if product in cart already". The docs note that the editor preview always shows the upsell. — https://www.kachingappz.com/help/cart/hide-upsell-in-cart/
  - Variants: "Product upsell" (in-drawer) and "**Side product upsell**" (a column beside the drawer), plus an "Upsell toggle" for shipping protection that creates a Shopify product. — https://www.kachingappz.com/help/cart/upsell-not-showing/
- **Design:** Brand colors, Translations, cart position/background, "custom layouts and styles" for Product upsell. — https://www.kachingappz.com/help/cart/quickstart/ and screenshot 3.

### 2.4 Storefront upsell card
- From screenshots 1, 5 and 6: a **compact horizontal row card** with a small square image, title, price (bold) + compare-at strikethrough, and a right-aligned "+ Add" pill in brand colour. There is a section label in small caps above it. It sits between the line items and the add-on toggle / discount / checkout. The listing calls it a "slider", so multiple products scroll horizontally.
- The alternative **Side product upsell** is a vertical column of tall cards to the left of the drawer on desktop (image on top, title, price/compare-at, full-width "+ Add to cart").
- Variant selector: line items show dropdowns, but the upsell row in screenshot 5 doesn't. Rules carry a "default variant". **[Inference]**

### 2.5 Analytics
- The A/B screenshot shows Visitors, Conversion and AOV per cart, with a winner badge (screenshot 6 at https://apps.shopify.com/cart-upsell). The listing tags are "A/B testing, Conversion rates, Recommendation performance".
- Kaching also offers "Ask Claude which upsells, rewards and add-ons drive revenue" via a read-only MCP. — https://www.kachingappz.com/apps/cart/
- **Attribution:** no public doc found. A 2★ review (Nov 2026): "The app is overreporting on revenue added… if a user chooses default option, not bundle… the app still report it as value." — https://apps.shopify.com/cart-upsell/reviews?ratings%5B%5D=2

### 2.6 Merchant complaints and praise
- **Praise:** "Setup is described as easy with a clear UI and live preview. Support is… exceptionally fast" (Shopify Magic). — https://apps.shopify.com/cart-upsell
- **Discoverability:** "I really have to click everything first before I know where I can change everything. Would be nice if you click right it immediately shows where you can click to change" (3★). That is a request for **click-to-edit in the preview**. — https://apps.shopify.com/cart-upsell/reviews?ratings%5B%5D=3
- **Discount lost via PDP:** upsell discounts only apply if added from the drawer; a click-through to the product page loses it (1★). — https://apps.shopify.com/cart-upsell/reviews?ratings%5B%5D=1
- "where is the AI in this app? There isnt any. Very misleading" (1★); "No encuentro la prueba gratis" (1★). — same URL

---

## 3. iCart Cart Drawer Cart Upsell (iCart / Identixweb)

### 3.1 Listing
Source for this section: https://apps.shopify.com/icart
- **Name:** "iCart Cart Drawer Cart Upsell". Developer: iCart (Surat, India). Launched 16 Jun 2020.
- **Rating:** 4.7 from 455 reviews (90% 5★, **4% 1★ / 18**).
- **Subtitle (seasonal):** "Boost BFCM sale using slide cart drawer or cart popup with cart discounts, progress bar, cart upsell"
- **Bullets:** sticky cart (drawer, popup or full cart page); upsell & cross-sell with AI recs; progress bar / free-shipping bar / free gift; volume, BOGO and bundle discounts; "No code editor… drag & drop". Works with Sidekick.
- **Pricing:** Free for the first 100 orders ("for lifetime"); then $9 (0–100 orders/mo), $19 (101–200), $29 (201–500). Every tier has all features. — https://apps.shopify.com/icart
- **Promo video:** "Boost AOV for BFCM: Shopify Slide Cart Drawer & Cart Upsell App | iCart" (YouTube `_D5smUjGnZM`; title via oEmbed; the description could not be fetched).
- **Screenshots** (black background, lime-green accent, "iCart" badge bottom-left, product UI framed with **lime "sticker" labels**):
  1. "Boost AOV by showing AI upsells & recommendations in cart" — a desktop drawer with a pull-out "AI Upsell" card ("Add item with 20% discount", 55:08 timer, image, title, variant dropdown, qty stepper, strikethrough + price, "Add to cart") and an "AI recommendations" **3-column grid** "You might also like" (image, title, variant select, compare-at/price, qty, "Add to cart" each). https://cdn.shopify.com/app-store/listing_images/9ab80f357263dfca71a6e19296300595/desktop_screenshot/CPiigpjQ4ZcDEAE=.png
  2. "Motivate customers to spend more with multi-tier progress bar" — a condition flow (Cart $178 → $200 → $230) next to a phone. https://cdn.shopify.com/app-store/listing_images/9ab80f357263dfca71a6e19296300595/desktop_screenshot/CNfajJjQ4ZcDEAE=.png
  3. "Sell more and earn more with product bundle deals" — a 3-product "+" bundle card and a BOGO tier table. https://cdn.shopify.com/app-store/listing_images/9ab80f357263dfca71a6e19296300595/desktop_screenshot/CLnwlpjQ4ZcDEAE=.png
  4. "Setup cart in minutes with zero coding" — **editor**: a top bar with ‹ Progress bar, "Need help?", a cart-type dropdown "Quick cart (Cart drawer)", a device icon and **Preview**. Left panel is a settings form (Widget heading, Title, layout "Animated status bar", colours, discount tiers). Right panel is the live drawer. https://cdn.shopify.com/app-store/listing_images/9ab80f357263dfca71a6e19296300595/desktop_screenshot/CN2noZjQ4ZcDEAE=.png
  5. "Detailed analytics to track the performance of cart offers" — "Revenue generated by the app $2,940.00 / 15.81%", an iCart vs Store line chart, Overview cards (Store: orders/AOV/revenue; iCart: orders/AOV/revenue), and Quick cart vs Full cart revenue. https://cdn.shopify.com/app-store/listing_images/9ab80f357263dfca71a6e19296300595/desktop_screenshot/CJ_Iq5jQ4ZcDEAE=.png
  6. "Works with sidekick…" — editor with **Widgets | General settings** tabs, a widget list (Progress bar, Cart items, Checkout button, + Add widget) with eye/drag icons, a "Quick cart · Live" badge, and a Sidekick chat overlay. https://cdn.shopify.com/app-store/listing_images/9ab80f357263dfca71a6e19296300595/desktop_screenshot/CO6MtpjQ4ZcDEAE=.png
  7. "Increase revenue from volume discounts & BOGO offers" — the drawer with a "Buy 2+ save 10% / Buy 5+ save 20%" tier table. https://cdn.shopify.com/app-store/listing_images/9ab80f357263dfca71a6e19296300595/mobile_screenshot/CITMwZjQ4ZcDEAE=.png

### 3.2 Onboarding after install
- On install a charge-approval screen appears; you can defer it via "Approve the charges" on the dashboard. The dashboard shows a free-order usage bar, an **auto-created discount code**, **Application status → Enable**, then turn on the "iCart Snippet" app embed. There's no explicit checklist; a "Finish setup" button offers Full cart / Cart popup. — https://icartupsell.com/blog/icart-complete-guide (published 2 Oct 2026)
- **Theme selection** is in-app: Settings → General Settings → "Activate app on themes" dropdown (published or unpublished themes), then enable the embed in the customiser. There is no compatibility detection or deep link described. — https://icartupsell.com/helpdesk/general-settings/activate-app-on-themes
- "Application status" only appears on the dashboard while the app is disabled. — https://icartupsell.com/helpdesk/getting-started/dashboard

### 3.3 Admin layout
- **Nav:** Dashboard, Analytics, General settings (cart header, drawer width, styling, button style, cart bubble, custom CSS), Referral program. — https://icartupsell.com/blog/icart-complete-guide
- **Dashboard:** Application status; **Cart types** cards (Side/Quick cart, Popup, Full cart), each with Preview + Customize; a Conversion funnel section; revenue insights comparing store vs iCart. — https://icartupsell.com/helpdesk/getting-started/dashboard and https://icartupsell.com/blog/icart-complete-guide
- **Cart editor:** "works like the Shopify theme editor". The widget list is on the left (Cart items and Checkout button are fixed; add Progress bar, Upsell, Recommendation, Bundle…), each widget is configured separately per cart type, and the drawer preview is on the right. — https://icartupsell.com/blog/icart-complete-guide and screenshot 6
- **Product Upsell widget:**
  - **Product to display:** Shopify recommendations / cheapest or most expensive in cart / specific product / random from a collection / recent views or purchases. If the product is already in the cart: hide or show an alternative. Exclusion tags.
  - **Card settings:** variant selection, qty picker, vendor, price display (store / compare-at + store / discounted / mix), "Save amount" label, star reviews.
  - **Discount:** free shipping / % / fixed per item / fixed.
  - **Countdown timer** with expiry actions.
  - **Rules:** cart value, cart items, URLs, user location.
  - **Button:** text + background/text colour.
  - Source: https://icartupsell.com/helpdesk/cart-widgets/product-upsell
- **Layouts:** carousel/list/grid exist for the *Product Recommendation* and *Bundle* widgets, not the single Upsell widget. — https://icartupsell.com/blog/icart-complete-guide

### 3.4 Storefront upsell card
- **Single "Upsell" widget** (screenshot 1): a header strip ("Add item with 20% discount"), a timer row, then a horizontal card with the image on the left, then title + variant dropdown, with price (strikethrough red compare-at over bold price) + qty stepper + black "Add to cart" on the right.
- **"Recommendation" widget:** a 3-up grid/carousel of vertical cards (image, title, variant select, compare-at/price, qty, full-width "Add to cart"), titled "You might also like".
- **Placement:** the screenshots show upsell blocks both mid-drawer and below the checkout area. Placement is per widget order in the editor. **[Inference]**

### 3.5 Analytics
- Filters: date range and cart. **Revenue generated by the app** (total, % of store revenue, sales-over-time chart); Overview of store vs iCart orders, AOV and revenue; Quick-cart vs Full-cart revenue; Impressions and conversion rate. **Widget performance** table: page type, impressions, clicks, sales, revenue, CTR, CVR, with Active / Inactive / Deleted tabs. — https://icartupsell.com/blog/icart-complete-guide
- **Attribution:** not explained in the docs I found (https://icartupsell.com/helpdesk/getting-started/dashboard has no definition).

### 3.6 Merchant complaints and praise
- **Praise:** "customizable cart drawer, progress bars, and clean, on-brand design… Support is frequently described as exceptional" (Shopify Magic); "easy to use and customise… without making the cart feel cluttered". — https://apps.shopify.com/icart
- **Theme breakage / leftover code (the dominant 1★ theme):** "Code wasn't automatically removed when I deleted the app"; "IT WILL RUIN YOUR CODE"; "Slowed down my site ten-fold, overwrote so much code"; "left tons of code in my theme". — https://apps.shopify.com/icart/reviews?ratings%5B%5D=1
- **Design/UX:** "There are no cart drawer design templates, and the CSS is insufficient. The UI/UX is not user-friendly… Custom JS needs to be added for 'add to cart' triggers" (1★). — same URL
- **Subscriptions broken**; "buggy… issues have been theme-specific… Dawn" (3★). — https://apps.shopify.com/icart/reviews?ratings%5B%5D=3
- Post-uninstall "email and text harassment" (1★). — https://apps.shopify.com/icart/reviews?ratings%5B%5D=1

---

## 4. Upsell & Cross Sell — Selleasy (Logbase)

### 4.1 Listing
Source for this section: https://apps.shopify.com/upsell-cross-sell-kit-1
- **Name:** "Upsell & Cross Sell — Selleasy". Developer: Logbase. Launched 15 Jul 2021.
- **Rating:** 4.9 from 2,818 reviews (97% 5★, 1% 1★ / 25).
- **Subtitle:** "In cart upsell, checkout upsell & product add ons to…"
- **Headline:** "AOV+ with related products, cart page upsell, bundle products, upsell popup & post purchase upsell."
- **Pricing:** Free (unlimited orders, **up to 5 campaigns**, 18 strategies, Shopify + manual recs); Starter $9 (unlimited campaigns, 50 AI recs, free setup call, 30-day trial); Pro $29 (1,000 AI recs, AI campaign optimizer, Plus checkout upsell, advanced targeting); Max $59 (2,500 AI recs, rules engine, AOV advisor). These flat prices are new for installs on or after 27 Oct 2026; older installs keep order-based pricing. — https://apps.shopify.com/upsell-cross-sell-kit-1 and https://selleasy-help.logbase.io/selleasy-basics/4k1VL76U7xMBPhneHSuzG1/understand-selleasy-pricing-model/4vL2DRYdM2AMZGpvANKUTG
- **Video:** "Selleasy | Upsell & Cross Sell app for Shopify Stores" (YouTube `D8xOG_h68jA`; the description could not be fetched).
- **Screenshots** (dark navy background, a coloured bar along the bottom per feature, coloured "layout" pill labels above each widget mockup):
  1. "Selleasy AI Automatic ChatGPT recommendation engine" — the admin "Selleasy AI" card (What to show: Complementary/Similar; AI instructions textarea; "Generate upsell pitch"; "Rotate non-performing recommendations") → an "AI Explorer" result → a storefront "You may like these!" widget with an AI pitch line and checkbox rows. https://cdn.shopify.com/app-store/listing_images/50d1becb99d333549c4316fc695bc00e/desktop_screenshot/CIWfp9Oo7JADEAE=.png
  2. "Amazon-style frequently bought together…" — List, Classic and Amazon FBT layouts. https://cdn.shopify.com/app-store/listing_images/50d1becb99d333549c4316fc695bc00e/desktop_screenshot/COLrsNOo7JADEAE=.png
  3. "One click upsell and post purchase upsell app…" (shows **Product add-ons** in Grid / Carousel / List layouts with checkboxes). https://cdn.shopify.com/app-store/listing_images/50d1becb99d333549c4316fc695bc00e/desktop_screenshot/CIK6udOo7JADEAE=.png
  4. "In-cart upsell and cross sell with product addons." (shows **Shop the collection** in Grid / Carousel / List; "3 carousel styles Modern – Compact – Traditional"). https://cdn.shopify.com/app-store/listing_images/50d1becb99d333549c4316fc695bc00e/desktop_screenshot/CMiSwtOo7JADEAE=.png
  5. "AOV increase with bundling accessories and cart funnels." — add-to-cart popups: "Show multiple add-ons" and "Upsell & down sell one by one". https://cdn.shopify.com/app-store/listing_images/50d1becb99d333549c4316fc695bc00e/desktop_screenshot/CI-Ky9Oo7JADEAE=.png
  6. "Automatic product recommendations for cross sell widgets." — **the in-cart upsell slide**. Left: "A compact style for the cart drawer" (a greyed wireframe drawer; one row card "Your outfit isn't complete yet" with ‹ › arrows, cap image, title, price + strikethrough, blue "Add"). Right: "A carousel style suitable for your cart page" (4 vertical cards, each with image, title, price/compare-at, full-width blue Add, plus a scroll indicator). https://cdn.shopify.com/app-store/listing_images/50d1becb99d333549c4316fc695bc00e/desktop_screenshot/COjy09Oo7JADEAE=.png
  7. "Shopify cart page upsell popups…" — a checkout-click popup "Your cart is almost ready!". https://cdn.shopify.com/app-store/listing_images/50d1becb99d333549c4316fc695bc00e/mobile_screenshot/CKbA3NOo7JADEAE=.png
  8. "Checkout upsell for Shopify" (Plus only). https://cdn.shopify.com/app-store/listing_images/50d1becb99d333549c4316fc695bc00e/mobile_screenshot/COGB5tOo7JADEAE=.png
  9. "Shopify post purchase upsell". https://cdn.shopify.com/app-store/listing_images/50d1becb99d333549c4316fc695bc00e/mobile_screenshot/CMmi79Oo7JADEAE=.png
  10. "…thank you page upsell and order status page upsell". https://cdn.shopify.com/app-store/listing_images/50d1becb99d333549c4316fc695bc00e/mobile_screenshot/CMuD-NOo7JADEAE=.png
  11. "Easy to setup and customise cross sell campaigns" — **a 4-step setup**: 01 Choose the campaign (gallery of layout thumbnails with Preview / Create); 02 Select the triggers & offers (Offers: Type "Specific Products" + Browse, product list with eye/× icons); 03 Optional: setup discount ("Use Selleasy discount functions (Recommended)"); 04 Customize with live preview (widget theming form on the left, preview on the right). https://cdn.shopify.com/app-store/listing_images/50d1becb99d333549c4316fc695bc00e/mobile_screenshot/CN-_gNSo7JADEAE=.png
  12. "Mix and match bundles, volume discounts…" — cross-promo for the sister app Dealeasy. https://cdn.shopify.com/app-store/listing_images/50d1becb99d333549c4316fc695bc00e/mobile_screenshot/CKSUidSo7JADEAE=.png

### 4.2 Onboarding after install
- The model is campaign → trigger → offer → optional discount. "When you create a campaign for the first time, Selleasy will guide you through testing it… An alert message after campaign creation will prompt you to enable the Selleasy app embed and add app blocks in your theme editor." — https://selleasy-help.logbase.io/selleasy-basics/4k1VL76U7xMBPhneHSuzG1/how-selleasy-works-/4mNM5p5BTykuHfisffCWC9
- **Cart page:** after Save, click the "In-cart carousel" block in a popup. **The app adds the block to the cart template in the theme editor** (deep link). Then "View campaign in your online store". — https://selleasy.helpkit.so/campaign-creation-/4k1VL76U7vF4uDY7gmP7ZE/how-to-create-an-in-cart-upsell-carousel-campaign-/4mNM5p5BTz2fUUKRMfeotj
- **Cart drawer:** "custom positioning is the only way to do it". The merchant opens Chrome DevTools, finds the drawer footer class, tests `document.querySelectorAll('.CLASS')`, and pastes the selector into Customize → Edit Widget → "Position in cart drawer". Alternatively, ask for free setup help. — https://selleasy-help.logbase.io/customization/4puy3QxGycjQSw6wJX8Xgt/how-to-position-widgets-in-cart-drawer-using-htmlcss-selectors/4tYbkyZuZV7QzERcPbP6WV
- **Forced trial:** "now i am forced to get Free Trail… in app screen there is no other option but only proceed" (1★). — https://apps.shopify.com/upsell-cross-sell-kit-1/reviews?ratings%5B%5D=1

### 4.3 Admin layout
- **Pages referenced in the docs:** Home (account-level metrics), Offers / campaigns list (compare offers; each offer has a details page), **Customize** (positioning and styling per widget type, custom CSS, translations), Pricing, Help. — https://lb-upsell-app.tawk.help/article/analytics, https://selleasy-help.logbase.io/customization/4puy3QxGycjQSw6wJX8Xgt and https://selleasy-help.logbase.io/selleasy-basics/4k1VL76U7xMBPhneHSuzG1/how-selleasy-works-/4mNM5p5BTykuHfisffCWC9
- **Campaign editor (In-cart upsell Carousel/List):**
  - Name (internal).
  - **Trigger:** all / specific products / tags / collections / variants, + advanced conditions.
  - **Offer:** Manual (products, variants, product metafield) / Shopify recommendations (related or complementary) / Selleasy AI (ChatGPT). On Max, stacked offer rules.
  - **Discount:** Selleasy discount function / dynamic codes / existing code.
  - **Schedule:** start/end.
  - **Text:** title and subtitle.
  - **Priority:** number.
  - **Settings:** qty picker, hide if in cart, randomise, limit count, prefill qty, "show recs for all eligible cart products".
  - Source: https://selleasy.helpkit.so/campaign-creation-/4k1VL76U7vF4uDY7gmP7ZE/how-to-create-an-in-cart-upsell-carousel-campaign-/4mNM5p5BTz2fUUKRMfeotj
- **Design:** Add ↔ View button swap (https://selleasy-help.logbase.io/campaign-overview/4uq9aDeFrGNDU5UxTpLWwF/overview-of-in-cart-upsell-carousel-campaign/4uq9aDeFrLiEemAid89oE8). The widget theming form has a live preview (screenshot 11). A 2022 review said colour/position changes needed a Zoom call (https://apps.shopify.com/upsell-cross-sell-kit-1/reviews?ratings%5B%5D=3). **[Inference]** This has probably improved, given screenshot 11.

### 4.4 Storefront upsell card
- **Drawer ("compact"):** one horizontal row card under the line items. There is a heading ("Your outfit isn't complete yet") with ‹ › arrows on the right of the heading row. The card has the image on the left, title, price + strikethrough compare-at, and a small Add button bottom-right (screenshot 6).
- **Cart page ("carousel"):** 4 vertical cards across, each with image, title, price/compare-at and a full-width Add button, plus a scroll indicator (screenshot 6).
- Recommended placement: "In the cart drawer, it works best at the end of the items"; on the cart page, above or below the cart section. — https://selleasy-help.logbase.io/campaign-overview/4uq9aDeFrGNDU5UxTpLWwF/overview-of-in-cart-upsell-carousel-campaign/4uq9aDeFrLiEemAid89oE8

### 4.5 Analytics
- **Metrics:** Views, Clicks ("added to cart"), Conversions ("a clicked offer, also converted into an order"), **Conversion value** ("Additional sales that happened due to upsell & cross sell"). These are at account level (home) and per offer (Offers page, with time filters). — https://lb-upsell-app.tawk.help/article/analytics
- **Attribution as explained:** only the click → order chain above. The vendor openly says "Accurately measuring upsell conversions, especially pre-purchase upsells, is difficult", which is why it doesn't charge commission. — https://selleasy-help.logbase.io/selleasy-basics/4k1VL76U7xMBPhneHSuzG1/understand-selleasy-pricing-model/4vL2DRYdM2AMZGpvANKUTG

### 4.6 Merchant complaints and praise
- **Praise:** "Fast and easy setup… between ChatGPT and their super fast chat support"; Shopify Magic: "in-cart offers… customization and theme compatibility, plus clear reporting". — https://apps.shopify.com/upsell-cross-sell-kit-1
- **Bulk setup / visibility:** "No bulk, no spreadsheets, no 'related' or tags. So its one at a time… there is no way of seeing what is live, on what product at a glance" (3★, 2024). — https://apps.shopify.com/upsell-cross-sell-kit-1/reviews?ratings%5B%5D=3
- **Billing:** "charges you based on the amount of orders you make, even if it did not help you"; "hidden cost". — https://apps.shopify.com/upsell-cross-sell-kit-1/reviews?ratings%5B%5D=1
- **Reliability:** "in-cart upsell widget suddenly disappeared"; popups "freeze… stuck at checkout"; a $0 checkout incident; a security breach communicated badly (1★, 2025–26). — same URL
- **Limits:** "doesn't allow multiple discount offer in one order" (2★); free-gift quantity not enforced (3★); "Editing is very limited… keeps pushing a higher plan" (3★). — https://apps.shopify.com/upsell-cross-sell-kit-1/reviews?ratings%5B%5D=2 and https://apps.shopify.com/upsell-cross-sell-kit-1/reviews?ratings%5B%5D=3

---

## 5. Patterns

### 5.1 What all 4 do the same
- **Two-pane editor:** settings on the left, live drawer preview on the right (Upcart, Kaching, iCart screenshots; Selleasy step 04).
- **Product sourcing:** a manual picker *plus* Shopify's Product Recommendations API (Related / Complementary via Search & Discovery) as the "AI". Only Selleasy adds its own LLM recommender. (Sources: the upsells_module doc, Kaching's cart-aware-upsells doc, the iCart product-upsell doc, the Selleasy carousel doc.)
- **Trigger → offer rules** with collection triggers, an "all products" fallback, "hide if already in cart" and a max-count limit.
- **Card anatomy:** image, title, price, compare-at strikethrough, an Add button with editable text, and optionally a variant dropdown, stars or qty.
- **Pricing tiers by total store orders, not upsell-driven orders.** This is the most-resented billing model (Upcart and Selleasy reviews).
- **The app embed is the go-live switch**, and only Kaching (and partly Upcart's badge) makes its state obvious.
- **Support is the marketed differentiator** (24/7 chat, free setup calls, "we'll fix your theme").

### 5.2 Where they differ
| | Upcart | Kaching | iCart | Selleasy |
|---|---|---|---|---|
| Model | Replaces drawer | Replaces drawer | Replaces drawer/popup/page | Injects widget into the existing cart |
| Unit of config | Cart (multi-cart, drafts) | Cart (+A/B tabs) | Cart type → widgets | Campaign |
| Upsell layouts | Carousel / Block | Row slider / Side column | Single card; grid/carousel for recs | Compact row / Carousel / List |
| Rules | Trigger rows; AI XOR manual | Named rules (cart value AND product), AI fallback | Cart value / items / URL / location | Trigger + priority + schedule |
| Per-offer discount | No (separate module) | Yes, per product | Yes, + timer | Yes, discount functions |
| Embed help | Badge "App embed off" | Deep-link button + conflict detection | In-app theme dropdown | Popup that adds the app block |
| Attribution doc | Clear (offer-added revenue) | None public | None public | Click → order chain |

### 5.3 Best idea from each
- **Upcart:** a status badge on the cart ("App embed off" in yellow, then "Live" in green). Draft carts with a storefront preview URL. Analytics that say plainly what counts as upsell revenue and what doesn't.
- **Kaching:** the home Quick Setup Guide **detects other cart apps** and **deep-links** to App embeds ("Store widget is disabled" → click). The rules modal reads like a sentence ("Cart value > €50 AND Product is any of…"), with a per-product discount on each row.
- **iCart:** the Product Upsell source dropdown includes **"cheapest / most expensive in cart"** and "random from collection". A per-widget performance table (impressions, clicks, CTR, CVR, revenue) with Active / Inactive / Deleted tabs.
- **Selleasy:** campaign creation ends with a popup that **inserts the app block into the cart template for you**, then "View campaign in your online store". Priority numbers for overlapping campaigns.

### 5.4 Most common pain points we could beat
1. **Billing tied to total store orders.** "Usage fees" surprises are the top 2–3★ theme for Upcart and Selleasy. A flat price, or one tied to upsell-attributed orders, shown in-app, beats this. (Upcart r2/r3, Selleasy r1)
2. **No at-a-glance view of what's live.** "No visual identifier to see… what an installed Upsell even refers to" (Upcart). "No way of seeing what is live, on what product at a glance" (Selleasy). Fix: a list row that shows *trigger thumbnails → offer thumbnails*, a status chip and the last 7 days' revenue. **[Inference]**
3. **Drawer placement needs dev skills.** Selleasy's drawer path is DevTools plus CSS selectors. iCart reviewers needed custom JS. Upcart and iCart break on some themes (Horizon, Dawn), and iCart left code behind after uninstall. Our approach of adding to the existing cart page/drawer via the embed, with auto-detect, is exactly the gap (coordinate with the theme-integration research).
4. **Preview ≠ live.** Upcart's docs warn about this twice. Kaching's preview "always shows the upsell" even when the hide rule applies. Kaching reviewers want click-to-edit in the preview. Fix: a preview that respects the rules, plus a "test on my store" link. **[Inference]**
5. **Attribution trust.** Kaching is accused of "overreporting". iCart and Kaching publish no definition. Fix: one sentence on the dashboard ("Counted when a product added from an upsell card is in a paid order") plus an order list that links to the Shopify orders. This matches our "purchases that came from the upsell" dashboard. **[Inference]**
6. **Multi-language / markets** (Upcart 1★/3★) and **discount lost when clicking through to the PDP** (Kaching 1★).
