# Shopify App Store "taken" map: upsell / cross-sell / cart / bundles / AOV

Research date: 2026-11-25. Product: in-cart upsell app (adds suggestions to a store's existing cart drawer or cart page, with "every sale linked to an order" reporting). Working title "Nudge".

## Method

- Scraped apps.shopify.com search results (the results load in a Turbo frame, `search_page`), paginated:
  `upsell` (8 pages), `cart` (5), `cart drawer` (4), `cross sell` (5), `aov` (4), `bundle` (6), `upsell cart`, `slide cart`, `cart upsell`, `in cart upsell`, `frequently bought together`, `post purchase upsell`, `product recommendations` (3 each), `free gift`, `nudge` (2 each), `boost` (3). 24 apps per page.
- Scraped category listings (`/categories/<slug>/all`, frame `category_page`):
  - Upsell and cross-sell: `marketing-and-conversion-upsell-and-bundles-upsell-and-cross-sell` (10 pages)
  - Cart customization: `marketing-and-conversion-checkout-cart-customization` (10 pages). The old `store-design-cart-customization` URL now returns 404; the category has moved under Checkout.
  - Product bundles: `marketing-and-conversion-upsell-and-bundles-product-bundles` (8 pages)
- That produced 809 unique apps. 683 of them are in the target space: they are in the Upsell or Cart customization category, or their name or tagline mentions upsell, cross-sell, cart, bundle, AOV, gifts, BOGO, quantity breaks, add-ons, post-purchase, checkout, free shipping or rewards. All 683 are listed in section 3.
- Developer names come from each app's own listing page. The App Store rate-limits (HTTP 429), so developers were fetched only for the most prominent ~360 apps, meaning those found in the most searches and categories. The rest show "—" and the URL identifies them.
- Candidate words were checked in three ways: an exact `?q=WORD` search, scanning the first 24 results for apps whose name or handle contains the word; a direct `apps.shopify.com/WORD` handle check; and a web search.
- Caveat: App Store search is semantic, not exact-match. An app with the word deep in its name and few installs could rank below the first 24 results. For any finalist, repeat the check by hand, and also check USPTO/EUIPO and domains.

## 1. Naming patterns in the category

### The dominant title template: `[Brand] + [keyword stuffing]`

Shopify caps app names at 30 characters, and almost every app spends most of them on search keywords. The brand word sits in front:

- `[Brand] Cart Drawer Cart Upsell`: Kaching, Essent, AOV.ai, Snap, Ego (ex-Opus), Elite, Adoric, iCart, Kazam, Rapid… (13 exact matches; 49 names combine "cart drawer" and "upsell")
- `[Brand] Slide Cart Drawer (Upsell)`: Amp, Yuko, Cartly, Qikify, Unicart
- `[Brand] Bundles App & Upsells`: Kaching, SMART, Appstle
- `[Brand] Upsell & Cross Sell`: Selleasy, Essential, Fly, Honeycomb, Qikify, Bold, UFE
- `Frequently Bought Together [2-3 letter suffix]`: CBB, WB, FT, …
- `[Brand] Post Purchase Upsell`: Aftersell, Kaching, Encore, Zipify OCU, ReConvert (now "Upsell.com")

### Overused words (count of app names, out of 683)

| Word / stem | Approx. names | Notes |
|---|---|---|
| Upsell(s) | 223 | In 1 of every 3 names. Generic. |
| Bundle / Bundles / Bundl- | 165 | Includes compounds: Bundler, Bundly, Bundlex, Bundlero, BundleUp, BundleMax, BundlePlus, BundleSuite, BundleBox, BundleLift, BundleFlow, BundleAI, Bundlesync, MaxBundle, NeatBundles |
| Cart | 166 (+~50 compounds) | Upcart/UpCart (3 different developers), iCart, Unicart, Cartly, Carty, Cartie, Carti, Cartix, Cartivo, Cartivate, Cartify, Cartfix, CartBoost, BoostlyCart, SmartCart, Supercart, GoCart, AutoCart, BlueCart, CartStar, CartServe, CartOrbit, CartPerks, CartKeeper, CartWisp, Firecart, Flowcart, FoxCart, RushCart, ShareCart, TxtCart, Dcart |
| Drawer / Slide cart / Side cart | 70 / 22 | Category descriptor |
| AI | 57 | Fast-growing 2025-26 suffix: "AI Upsell", "BundleAI", "AOV.ai" |
| Quantity breaks / Volume discount | 43 | |
| Free gift / Gift | 35+ | Giftly, GiftPilot |
| Cross sell | 33 | |
| Post purchase | 29 | |
| Progress bar / Free shipping bar | 22 | |
| BOGO | 21 | BOGOS, BOGOX, BOGO+ |
| Plus / + | 17 | UpsellPlus, BundlePlus, Checkout Plus |
| Pro | 10 | Pro Upsells, "… Pro" |
| AOV | 8 | AOV.ai (several apps), UpCartAOV; also in most taglines ("Boost AOV…") |
| Smart / SMART | 8 | SMART Bundles, SmartCart, Smart Fees |
| Easy / -easy | 6+ | Easy Bundles, EasySell, Selleasy, Dealeasy, Easify |
| Boost | 5 (+ compounds) | Basket Boost, CartBoost, BoostlyCart, Xboost; the most common verb in taglines |
| Ultimate | ~0 | Uncommon here but generic |
| Kaching | 4+ apps | One developer running a portfolio (Bundles, CartDrawer, Post-Purchase, Discount Upsell Popup) |

### Brand-word styles

1. **Sell/Up mashups** (the most crowded style): Selleasy, Sellify, SellUp, SellMore, SellStack, Selluxe, EasySell, FoxSell, BiSell, Zotasell, Aftersell, Resell, BestUpsell, WeUpsell, UpsellPlus, Upsellity, UpServe, Upnova, Uppush, Upzella, Upcharge, Upfront, Uplinkly, ReConvert, Rebuy, Rebolt.
2. **Cart-+suffix / prefix+cart**: Upcart, iCart, Cartly, Carty, Unicart, etc. (above). Saturated, and "Upcart" alone is used by three unrelated developers.
3. **-ify**: Zipify, Qikify, Oxify, Easify, Cartify, Sellify, Appify, Blockify, Goalify, Amendify, Progressify, Protectify, Nudgify, Addify, Klify, Savify, Sortify.
4. **-ly**: Cartly, Bundly, Addly, Pairly, Nudgely, Giftly, Breakly, Kivoly, Foxly, Uplinkly, Attribuly. Very crowded, and the -ly forms of candidate words are often already taken.
5. **Onomatopoeia / playful coined words**: Kaching, Kazam, Zap, Snap, Hype, Candy Rack, Unicorn, Koala, Moon, Panda, Owl, Fox (FoxKit, FoxSell, Foxr), Honeycomb, Biscuits, Sugar, Llama, Rabbit, Mamba, Kraken, Beez. Animals and food are common.
6. **Short abstract tech names**: Ego, Amp, Yuko, Wiz, Flex, Neo, Kai, Kip, Rumi, Vex, Ecto, Brix, Glood, Kefi, Kite, Orbit, Atlas.
7. **Initialisms** (low brand value): FBP, UFE, CBB, XB, EG, TL, AB, BA, CK, MBC, EPA, HS, RS, GP.

**What stands out:** the memorable leaders are short, distinctive brand words that are *not* "cart/upsell/bundle" compounds: Kaching, Rebuy, ReConvert, Zipify, Candy Rack, Honeycomb, Wiser, Corner, Vitals, Aftersell. Real English words with a warm, human meaning are rare in this category: Encore, Companion and Corner are among the few. That is the open lane, though many such words are already used elsewhere in the store (see section 2).

### Notable leaders / reference points
Kaching (Bundles & CartDrawer), Upcart + Aftersell (both now Rokt), ReConvert (rebranded "Upsell.com"), Zipify OCU, Selleasy, iCart, Amp Slide Cart, Essential/Essent, Fast Bundle (FBP), Bundler, Simple Bundles (Freshly Commerce), Frequently Bought Together & Also Bought (Code Black Belt), Candy Rack, Wiser, Honeycomb, Corner Cart, Bold Upsell, Vitals, GoKwik, UFE, Dynamatic (ex-Navidium), ICU In Cart Upsell.
Note: `apps.shopify.com/rebuy` returned an "app not currently available" page on 2026-11-25. Rebuy's listing may have moved, or be temporarily unavailable.

## 2. Candidate brand words: collision check

Status key: **TAKEN** = an app with the exact word as its brand exists. **TAKEN-ADJ** = exact word taken, but in an unrelated category. **SIMILAR** = a near form exists (-ly/-ify/plural/compound) or the word is generic and crowded. **CLEAR** = no app found using it.

| Candidate | Status | Conflicting app(s) (developer) | URL(s) |
|---|---|---|---|
| **Nudge** | **TAKEN (direct competitor)** | **"Nudge: Cart Upsells"** (JV Professional Marketing): "Show product add-ons and cross-sells before checkout". Also: "Nudge" (Deckhand, cart spending-threshold messages; listing now unavailable but handle held); "Nudge - Checkout Optimizer" (TACTECH; now unavailable); Nudgify Social Proof (Nudgify); Nudgely (Nudgely.io); Nudgely: Popups & Banners (Mercha); Nudgr - Low Stock Nudge (Jason Batten); Reorder Nudge (Alex Medina) | /jv-nudge-cart-upsells, /nudge, /nudge-checkout-optimizer, /nudgify, /nudgely-1, /widget-pro, /low-stock-nudge, /reorder-nudge |
| **Cartwise** | **TAKEN (direct competitor)** | "Cartwise" (appaza): "Boost AOV with a slide cart that recommends bundles". Also CartWisp: Checkout Validation | /cartwise |
| **Addly** | **TAKEN (direct competitor)** | "Addly Bundle—Frequently Bought" (Ninety9 Dev, 115 reviews) | /addly |
| **Plusone** | **TAKEN (direct competitor)** | "PlusOne" (joycraft): "Manual product recommendations at checkout. You pick, they add" | /upsell-pro-2 |
| **Encore** | **TAKEN (x4, two direct)** | "Encore - Upsell & Cart Drawer" (Merqio App); "Encore Post-Purchase Upsell" (TrackWise); "Encore: Free Gift & BOGO" and "Encore: Loyalty Program" (Encore); `/encore` handle held (unavailable listing) | /encore-2, /encore-upsell-post-purchase, /encore-free-gift-bogo, /encore-loyalty-program |
| **Cartly** | **TAKEN (direct competitor)** | "Cartly Slide Cart Drawer" (CAPITALIPLY LLC, 98 reviews); `/cartly` handle held (unavailable); Cartlytics (cart analytics) | /cartly-cart-drawer-upsell, /cartlytics |
| **Trolley** | **TAKEN (handles held, both delisted)** | "Trolley" (Bismuth Media, LLC; unavailable); "Trolley Cart Drawer Upsell" (`/trolley-1`, unavailable). Neither is live, but the name has been used twice, once for exactly this product | /trolley, /trolley-1 |
| **Tagalong** | **TAKEN (adjacent)** | "TagAlong" (Handeeman LLC, launched May 2026): "Waive add-on shipping when bundled with a main order". It is about add-ons, so it sits right next to the cart/AOV space | /tagalong |
| **Companion** | **TAKEN (x10+, one checkout-upsell)** | "Conversion Companion" (FERO): "personalized checkouts and upsells"; "Companion: AI Weekly Report" (Companion) owns `/companion`; Workflow Companion, Theme Companion, Vipps/MobilePay Companion, Svea Companion, Maestra Companion, Companion: WhatsApp Chat, Banner Companion, instore: companion, SKAWR Search Companion | /fero-conversion-iq, /companion |
| **Addon** | **SIMILAR / crowded** | "AddOn Suggest: Product Upsell" (Essenify) is an exact brand use; plus ~10 "Product Addons" apps (Aco, EPA, Zoww "Product Addons Upsells engine", Star, Kivli, HD, GA, XB, Monet). Generic feature term | /smart-suggest-pro, /product-addons-2 |
| **Extra** | **SIMILAR / generic** | "JD Store Credits Extra" (JD Ecommerce), "EXPO - Extra Product Options" (SeedGrow Apps), "ANG Extra menu", plus many "Extra Fees" surcharge apps (Kai, Chargeup, CHARGIFY, Magical, VOL). `/extra` is free, but the word is generic | /store-credit-4, /expo |
| **Bundl** | **SIMILAR (saturated)** | Bundly (Next Version Software), Bundlex (Bundlex, 244 reviews), Bundler (Bundler.app), Bundlero, BundleUp, etc. `/bundl` itself is free | /bundly, /bundlex, /bundler-product-bundles |
| **Tuck** | **TAKEN-ADJ** | "Tuck Virtual Try On" (Xapien Innovatus Private Limited): AR try-on, unrelated category | /tuck-hyper-realistic-try-on |
| **Kin** | **TAKEN-ADJ** | "Kin Custom Fashion Dropshipper" (Kin Custom): unrelated. `/kin` is free. Short, and appears inside many other words | /kincustom |
| **Nook** | **SIMILAR** | "Nooko: Hide Payment Methods" (Nooko): checkout-adjacent, near-identical sound. `/nook` is free | /nooko-payment-rules |
| **Alsobuy** | **SIMILAR** | No exact match, but "Also Bought CBB" (Code Black Belt, 372 reviews, the category veteran) and "R Also Bought Together Upsells" are close enough to confuse | /also-bought, /upsell-genius |
| **Basketly** | **SIMILAR (light)** | No exact match. "Basket Boost: Bought Together" (DevShopHub) is in the same space | /basket-boost |
| **Pairwell** | **SIMILAR (light)** | No exact match. "Pairly: AI Complete the Look" (Pinico) and "PairShelf" (PairShelf; "product pairings and timely cart recommendations") are near | /pairly-ai-bought-together, /pairshelf |
| **Pairing** | **SIMILAR** | No app branded "Pairing", but Pairly and PairShelf own the "pair" root, and "pairings" is used descriptively | as above |
| **Topup** | **CLEAR (watch)** | No brand use. "Top-up" appears as a store-credit feature (JD Store Credits Extra, Pabloo Store Credit). That meaning (wallet/credit top-up) could confuse | — |
| **Sidecar** | **CLEAR (watch)** | No app. But "Side Cart" is a generic descriptor (Side Cart Bear by Conversion Bear), and Sidecar is an established ecommerce-marketing company outside Shopify; check trademark | — |
| **Nextup** | **CLEAR** | No app. Nearest: "Next Pick" (unavailable), NexTags | — |
| **Garnish** | **CLEAR** | No app (nearest by search: "Burnish", "Vanish") | — |
| **Dovetail** | **CLEAR (store)** | No app ("Dovail - Back in Stock" is the nearest). Dovetail is a well-known UX-research SaaS brand, a trademark risk outside Shopify | — |
| **Lagniappe** | **CLEAR** | Zero matches; search returned a single unrelated result | — |

(URLs are relative to https://apps.shopify.com.)

### Shortlist implications
- **Drop:** Nudge, Cartwise, Addly, PlusOne, Encore, Cartly, Trolley (all used for upsell/cart apps already), plus Companion, Addon, Extra, Bundl (crowded/generic).
- **Usable but with a near neighbour:** Tagalong (taken exactly, for add-on shipping), Tuck, Kin, Nook, Alsobuy, Basketly, Pairwell/Pairing.
- **Clear in the App Store:** Lagniappe, Garnish, Nextup, Topup, Sidecar, Dovetail. Lagniappe ("a little something extra") fits the product's meaning best, but it is hard to spell. Garnish is the cleanest short real word with a fitting "small extra on top" meaning. Sidecar and Dovetail need trademark checks outside Shopify.

## 3. Full list: apps in the upsell / cross-sell / cart / bundles / AOV space (683)

"Found in" codes: `C-Upsell` = Upsell & cross-sell category, `C-Cart` = Cart customization category, `C-Bundles` = Product bundles category; quoted strings = search queries the app appeared for. Sorted by how many searches and categories surfaced the app, so the most prominent apps come first.

| # | App name (as listed) | Developer | URL | Found in |
|---|---|---|---|---|
| 1 | Amp Slide Cart Drawer Upsell | App HQ Pte. Ltd. | https://apps.shopify.com/slide-cart | "upsell", "cart", "cart drawer", "cross sell", "aov", "upsell cart", "slide cart", "cart upsell", "frequently bought together", "product recommendations", "free gift", "in cart upsell", C-Upsell, C-Cart |
| 2 | Kaching CartDrawer Cart Upsell | Kaching Bundles & Upsells | https://apps.shopify.com/cart-upsell | "upsell", "cart", "cart drawer", "cross sell", "aov", "upsell cart", "slide cart", "cart upsell", "frequently bought together", "product recommendations", "in cart upsell", C-Upsell, C-Cart, "boost" |
| 3 | Essent Cart Drawer Cart Upsell | Essential Apps | https://apps.shopify.com/essential-cart-drawer | "upsell", "cart", "cart drawer", "cross sell", "aov", "upsell cart", "slide cart", "cart upsell", "frequently bought together", "product recommendations", "in cart upsell", C-Upsell, C-Cart |
| 4 | Essential Upsell & Cross Sell | Essential Bundles & Upsells | https://apps.shopify.com/essential-post-purchase-upsell | "upsell", "cart", "cart drawer", "cross sell", "aov", "upsell cart", "cart upsell", "frequently bought together", "post purchase upsell", "product recommendations", "in cart upsell", C-Upsell, C-Cart |
| 5 | Rapid Cart Drawer Cart Upsell | Rapid Bundle / Upsells / Cart Drawer / Subscriptions | https://apps.shopify.com/rapid-cart | "upsell", "cart", "cart drawer", "cross sell", "aov", "upsell cart", "slide cart", "cart upsell", "product recommendations", "in cart upsell", C-Upsell, C-Cart, "boost" |
| 6 | Unicorn ‑ Upsell Cart Drawer | Vibal Agency | https://apps.shopify.com/unicorn | "upsell", "cart", "cart drawer", "cross sell", "aov", "upsell cart", "slide cart", "cart upsell", "frequently bought together", "product recommendations", "free gift", "in cart upsell", C-Upsell |
| 7 | Upsell & Cross Sell — Selleasy | Logbase | https://apps.shopify.com/upsell-cross-sell-kit-1 | "upsell", "cart drawer", "cross sell", "aov", "bundle", "cart upsell", "frequently bought together", "post purchase upsell", "product recommendations", "in cart upsell", C-Upsell, C-Bundles, "boost" |
| 8 | AOV.ai Cart Drawer Cart Upsell | AOV.ai | https://apps.shopify.com/aov-cart-drawer | "upsell", "cart", "cart drawer", "aov", "upsell cart", "slide cart", "cart upsell", "frequently bought together", "product recommendations", "in cart upsell", C-Upsell, C-Cart |
| 9 | Essential Free Shipping Bar | Essential Apps | https://apps.shopify.com/essential-order-value-booster | "upsell", "cart", "cart drawer", "cross sell", "aov", "cart upsell", "frequently bought together", "product recommendations", "free gift", "in cart upsell", C-Upsell, C-Cart |
| 10 | Free Shipping Bar Cart Upsell | Hoppy Apps | https://apps.shopify.com/hoppy-free-shipping | "upsell", "cart", "cart drawer", "cross sell", "aov", "upsell cart", "cart upsell", "frequently bought together", "product recommendations", "free gift", "in cart upsell", C-Upsell |
| 11 | GoKwik Cart Drawer & Upsell | GoKwik Commerce Solutions Pvt. Ltd. c/o Fineshift Software Inc. | https://apps.shopify.com/kwik-cart-slide-cart-drawer | "upsell", "cart", "cart drawer", "aov", "upsell cart", "cart upsell", "frequently bought together", "product recommendations", "in cart upsell", C-Upsell, C-Cart, "nudge" |
| 12 | Moon Bundles CartDrawer Upsell | CScorp LLC | https://apps.shopify.com/moonbundle | "upsell", "cart drawer", "aov", "bundle", "upsell cart", "slide cart", "cart upsell", "frequently bought together", "post purchase upsell", "free gift", "in cart upsell", C-Bundles |
| 13 | Snap Cart Drawer Cart Upsell | SnapSell (WizzCommerce) | https://apps.shopify.com/snap-cart-drawer-cart-upsell | "upsell", "cart", "cart drawer", "aov", "upsell cart", "slide cart", "cart upsell", "frequently bought together", "product recommendations", "in cart upsell", C-Cart, "boost" |
| 14 | Upsell ‑ Post Purchase Upsell | Upsell.com ex ReConvert | https://apps.shopify.com/reconvert-upsell-cross-sell | "upsell", "cart", "cart drawer", "cross sell", "upsell cart", "cart upsell", "frequently bought together", "post purchase upsell", "product recommendations", "in cart upsell", C-Upsell, C-Cart |
| 15 | Cartly Slide Cart Drawer | CAPITALIPLY LLC | https://apps.shopify.com/cartly-cart-drawer-upsell | "upsell", "cart", "cart drawer", "cross sell", "aov", "upsell cart", "slide cart", "cart upsell", "in cart upsell", C-Upsell, C-Cart |
| 16 | FBP: Fast Bundles & Upsell App | Fast Bundle | https://apps.shopify.com/fast-bundle-product-bundles | "upsell", "cart drawer", "cross sell", "aov", "bundle", "frequently bought together", "product recommendations", "free gift", C-Upsell, C-Bundles, "boost" |
| 17 | Simple Bundles & Kits | Freshly Commerce | https://apps.shopify.com/simple-bundles | "upsell", "cart drawer", "cross sell", "aov", "bundle", "cart upsell", "frequently bought together", "product recommendations", "in cart upsell", C-Upsell, C-Bundles |
| 18 | SMART Bundles App & Upsells | SMART Bundle / Bundles & Upsells | https://apps.shopify.com/smart-automatic-discounts | "upsell", "cross sell", "aov", "bundle", "cart upsell", "frequently bought together", "product recommendations", "free gift", "in cart upsell", C-Upsell, C-Bundles |
| 19 | Upcart—Cart Drawer Cart Upsell | Rokt | https://apps.shopify.com/upcart-cart-builder | "upsell", "cart", "cart drawer", "cross sell", "aov", "upsell cart", "slide cart", "cart upsell", "in cart upsell", C-Upsell, C-Cart |
| 20 | Aftersell Post Purchase Upsell | Rokt | https://apps.shopify.com/aftersell | "upsell", "cart drawer", "cross sell", "aov", "cart upsell", "frequently bought together", "post purchase upsell", "product recommendations", "in cart upsell", C-Upsell |
| 21 | Bundler » Product Bundles App | Bundler.app | https://apps.shopify.com/bundler-product-bundles | "upsell", "cart drawer", "cross sell", "bundle", "cart upsell", "frequently bought together", "product recommendations", "in cart upsell", C-Upsell, C-Bundles |
| 22 | Corner Cart Drawer & Free Gift | Corner: Referrals, Upsell & Rewards | https://apps.shopify.com/cornercart | "upsell", "cart", "cart drawer", "cross sell", "slide cart", "cart upsell", "free gift", "in cart upsell", C-Upsell, C-Cart |
| 23 | Ego Cart Drawer Cart Upsell | Egohub Team | https://apps.shopify.com/opus-cart-drawer-cart-upsell | "upsell", "cart", "cart drawer", "upsell cart", "slide cart", "cart upsell", "free gift", "in cart upsell", C-Upsell, C-Cart |
| 24 | Elite Cart Drawer Cart Upsell | GEFA Technology | https://apps.shopify.com/elite-cart-upsell | "upsell", "cart", "cart drawer", "cross sell", "upsell cart", "slide cart", "cart upsell", "in cart upsell", C-Upsell, C-Cart |
| 25 | Kaching Post Purchase Upsell | Kaching Bundles & Upsells | https://apps.shopify.com/kaching-post-purchase-upsell | "upsell", "cart", "cross sell", "aov", "frequently bought together", "post purchase upsell", "product recommendations", C-Upsell, C-Cart, "boost" |
| 26 | Pro Upsells: FBT & Upsell | Selo | https://apps.shopify.com/pro-upsells-cross-sell | "upsell", "cross sell", "aov", "upsell cart", "slide cart", "cart upsell", "frequently bought together", "free gift", "in cart upsell", C-Upsell |
| 27 | Yuko Slide Cart Drawer Upsell | Yuko | https://apps.shopify.com/cart-upsell-drawer | "upsell", "cart", "cart drawer", "cross sell", "upsell cart", "slide cart", "cart upsell", "in cart upsell", C-Upsell, C-Cart |
| 28 | Adoric Cart Drawer Cart Upsell | Adoric | https://apps.shopify.com/adoric-cart | "upsell", "cart", "cart drawer", "upsell cart", "slide cart", "cart upsell", "in cart upsell", C-Upsell, C-Cart |
| 29 | Carty: Cart Upsell Cart Drawer | CartyLabs | https://apps.shopify.com/fast-checkout-sales-bundle | "upsell", "cart", "cart drawer", "upsell cart", "slide cart", "cart upsell", "in cart upsell", C-Upsell, C-Cart |
| 30 | Fly Upsell & Cross Sell | Skai Lama | https://apps.shopify.com/fly-bundles | "upsell", "cross sell", "aov", "bundle", "frequently bought together", "product recommendations", C-Upsell, C-Bundles, "boost" |
| 31 | Frequently Bought Together CBB | Code Black Belt | https://apps.shopify.com/frequently-bought-together | "upsell", "cross sell", "aov", "bundle", "frequently bought together", "product recommendations", C-Upsell, C-Bundles, "boost" |
| 32 | Frequently Bought Together WB | Webrex | https://apps.shopify.com/webrex-up-sell-cross-sell | "upsell", "cross sell", "aov", "bundle", "cart upsell", "frequently bought together", "in cart upsell", C-Upsell, C-Bundles |
| 33 | Hitsy Cart Progress Bar | Hitsy Apps | https://apps.shopify.com/hitsy-progress-bar | "upsell", "cart", "cart drawer", "cross sell", "aov", "cart upsell", "in cart upsell", C-Upsell, C-Cart |
| 34 | HUE Cart Drawer | HUE – A Helixo Company | https://apps.shopify.com/hue-cart-drawer-cart-upsell | "upsell", "cart", "cart drawer", "cross sell", "slide cart", "cart upsell", "in cart upsell", C-Upsell, C-Cart |
| 35 | iCart Cart Drawer Cart Upsell | iCart | https://apps.shopify.com/icart | "upsell", "cart", "cart drawer", "upsell cart", "slide cart", "cart upsell", "in cart upsell", C-Upsell, C-Cart |
| 36 | ICU• In Cart Upsell Cross Sell | In Cart Upsell | https://apps.shopify.com/in-cart-upsell | "upsell", "cart", "cart drawer", "cross sell", "upsell cart", "cart upsell", "in cart upsell", C-Upsell, C-Cart |
| 37 | Kazam Cart Drawer Cart Upsell | KazamApps | https://apps.shopify.com/kazam-cart | "upsell", "cart", "cart drawer", "upsell cart", "slide cart", "cart upsell", "in cart upsell", C-Upsell, C-Cart |
| 38 | Oxify Cart Drawer & Upsell | Oxify App | https://apps.shopify.com/ia-cart-drawer-free-gifts | "upsell", "cart", "cart drawer", "cross sell", "upsell cart", "slide cart", "post purchase upsell", C-Upsell, C-Cart |
| 39 | Qikify Slide Cart Drawer | Qikify | https://apps.shopify.com/sticky-cart-by-qikify | "upsell", "cart", "cart drawer", "aov", "slide cart", "cart upsell", "in cart upsell", C-Upsell, C-Cart |
| 40 | Releasit COD Form & Upsells | Releasit | https://apps.shopify.com/releasit-cod-order-form | "upsell", "cart drawer", "cross sell", "cart upsell", "frequently bought together", "post purchase upsell", "product recommendations", "in cart upsell", C-Upsell |
| 41 | WeUpsell‑AI Cart Upsell Drawer | Aimbrill Technology | https://apps.shopify.com/ai-upsell-cross-sell-by-weupsell | "upsell", "cart", "aov", "upsell cart", "slide cart", "cart upsell", "in cart upsell", C-Upsell, C-Cart |
| 42 | XB: AI Cart Upsell Cart Drawer | Xboost | https://apps.shopify.com/xb-sticky-add-to-cart-upsell | "upsell", "cart", "cart drawer", "upsell cart", "slide cart", "cart upsell", "in cart upsell", C-Upsell, C-Cart |
| 43 | Ymq Cart Drawer & Cart Upsell | Ymq | https://apps.shopify.com/ymq-cart-drawer-cart-upsell | "upsell", "cart", "cart drawer", "upsell cart", "slide cart", "cart upsell", "in cart upsell", C-Upsell, C-Cart |
| 44 | Bundlex Product Bundles Upsell | Bundlex | https://apps.shopify.com/bundlex | "upsell", "cross sell", "aov", "bundle", "frequently bought together", C-Upsell, C-Bundles, "boost" |
| 45 | Dakaas AI Upsell & Cross Sell | Dakaas | https://apps.shopify.com/smart-product-prreview | "upsell", "cross sell", "aov", "bundle", "frequently bought together", C-Upsell, C-Bundles, "boost" |
| 46 | EA Sticky Add to Cart Drawer | EasyApps | https://apps.shopify.com/ea-sticky-add-to-cart-bar | "upsell", "cart", "cart drawer", "upsell cart", "slide cart", "cart upsell", C-Upsell, C-Cart |
| 47 | EasySell COD Form & Upsells | Tyslo FZE-LLC | https://apps.shopify.com/easy-order-form | "upsell", "cart drawer", "cross sell", "cart upsell", "frequently bought together", "post purchase upsell", "in cart upsell", C-Upsell |
| 48 | FoxKit: Upsell & Bundles App | FoxEcom | https://apps.shopify.com/foxkit | "upsell", "cross sell", "aov", "bundle", "cart upsell", "in cart upsell", C-Upsell, C-Bundles |
| 49 | Kaching Bundles App & Upsells | Kaching Bundles & Upsells | https://apps.shopify.com/bundle-deals | "upsell", "cross sell", "aov", "bundle", "frequently bought together", "product recommendations", C-Upsell, C-Bundles |
| 50 | Kai Progress bar & Free Gift | Scalix eCom | https://apps.shopify.com/progress-bar-shipping-gift | "cart", "cart drawer", "cart upsell", "frequently bought together", "product recommendations", "free gift", "in cart upsell", C-Cart |
| 51 | Mix and Match Bundle Builder | Mageworx | https://apps.shopify.com/grouped-products | "upsell", "cross sell", "aov", "bundle", "frequently bought together", "product recommendations", C-Upsell, C-Bundles |
| 52 | Product Recommendations • ES | EcomStar | https://apps.shopify.com/ecomstar-pre-post-upsell | "upsell", "cross sell", "bundle", "upsell cart", "post purchase upsell", "product recommendations", C-Upsell, C-Bundles |
| 53 | Sale max ‑ Slide Cart Drawer | Gm infotech inc | https://apps.shopify.com/sale-max-upsell-cross-sell | "upsell", "cart", "cart drawer", "slide cart", "cart upsell", "in cart upsell", C-Upsell, C-Cart |
| 54 | TL: Free Gifts BOGO & Upsell | Tek Labs | https://apps.shopify.com/salepify | "upsell", "cart drawer", "cross sell", "aov", "cart upsell", "free gift", "in cart upsell", C-Upsell |
| 55 | UFE Cross Sell & Upsell Bundle | UFE - Upsell Funnel Engine | https://apps.shopify.com/upsell-funnel-engine-upsells | "upsell", "cross sell", "bundle", "cart upsell", "post purchase upsell", "in cart upsell", C-Upsell, C-Bundles |
| 56 | AB Slide Cart Drawer & Upsells | AB Apps | https://apps.shopify.com/appify-cart-drawer-dev | "upsell", "cart", "cart drawer", "cross sell", "slide cart", C-Upsell, C-Cart |
| 57 | AOV.ai Bundles Volume Discount | AOV.ai | https://apps.shopify.com/aov-bundle-upsell | "upsell", "cross sell", "aov", "bundle", "frequently bought together", C-Upsell, C-Bundles |
| 58 | AOV.ai Free Gifts BOGO Offer | AOV.ai | https://apps.shopify.com/avada-upsell | "upsell", "cart drawer", "cross sell", "aov", "free gift", "in cart upsell", C-Upsell |
| 59 | AOV.ai Post Purchase Upsell | AOV.ai | https://apps.shopify.com/aov-post-purchase-upsell | "upsell", "aov", "cart upsell", "post purchase upsell", "product recommendations", "in cart upsell", C-Upsell |
| 60 | Checkout Plus | Plus Apps | https://apps.shopify.com/checkoutplus | "upsell", "cross sell", "aov", "frequently bought together", "product recommendations", "free gift", C-Upsell |
| 61 | Easify Product Bundle Builder | Easify Thrive | https://apps.shopify.com/easify-box-builder | "upsell", "cross sell", "bundle", "frequently bought together", "product recommendations", C-Upsell, C-Bundles |
| 62 | Libautech: Upsell & Bundle App | Libautech | https://apps.shopify.com/add-upsell-cross-sell | "upsell", "cross sell", "bundle", "cart upsell", "in cart upsell", C-Upsell, C-Bundles |
| 63 | One Click Upsell ‑ Zipify OCU | Zipify Apps | https://apps.shopify.com/zipify-oneclickupsell | "upsell", "cart", "aov", "post purchase upsell", C-Upsell, C-Cart, "boost" |
| 64 | OrderEditing.com | Order Editing | https://apps.shopify.com/order-editing | "upsell", "cross sell", "upsell cart", "frequently bought together", "post purchase upsell", "product recommendations", C-Upsell |
| 65 | RS: Cart Upsell & Cross Sell | Rapid Search | https://apps.shopify.com/rapid-ai-upsell | "upsell", "cart", "cross sell", "cart upsell", "in cart upsell", C-Upsell, C-Cart |
| 66 | Sam Shipping Protection Suite | ShopWil | https://apps.shopify.com/sam-shipping-protection | "upsell", "cart drawer", "cross sell", "cart upsell", "frequently bought together", "in cart upsell", C-Upsell |
| 67 | Section Store & Cart Drawer | Section Store | https://apps.shopify.com/section-factory | "cart", "cart drawer", "cart upsell", "frequently bought together", "product recommendations", "in cart upsell", C-Cart |
| 68 | SMART Checkout Upsells & Rules | SMART Upsells & Checkout | https://apps.shopify.com/smart-checkout-rules | "upsell", "cross sell", "aov", "frequently bought together", "post purchase upsell", "product recommendations", C-Upsell |
| 69 | Upnova ‑ Cart Upsell & Offers | Upnova | https://apps.shopify.com/upnova | "upsell", "cart", "slide cart", "cart upsell", "in cart upsell", C-Upsell, C-Cart |
| 70 | Wiser ‑ AI Search & Upsell App | Expert Village Media Technologies | https://apps.shopify.com/recommended-products-wiser | "upsell", "cross sell", "slide cart", "frequently bought together", "post purchase upsell", "product recommendations", C-Upsell |
| 71 | XB: Free Shipping Bar Upsell | Xboost | https://apps.shopify.com/xb-free-shipping-bar-upsell | "upsell", "cross sell", "aov", "cart upsell", "in cart upsell", C-Upsell, "boost" |
| 72 | Addly Bundle—Frequently Bought | Ninety9 Dev | https://apps.shopify.com/addly | "upsell", "cross sell", "bundle", "frequently bought together", C-Upsell, C-Bundles |
| 73 | Appstle℠ Bundles App & Upsells | Appstle Bundles | https://apps.shopify.com/appstle-bundles | "upsell", "aov", "bundle", "frequently bought together", "post purchase upsell", C-Bundles |
| 74 | Bundlex Cart Drawer | Bundlex | https://apps.shopify.com/bundlex-cart | "upsell", "cart", "cart drawer", "slide cart", C-Upsell, C-Cart |
| 75 | Candy Rack • All‑in‑One Upsell | Digismoothie | https://apps.shopify.com/candyrack | "upsell", "cart drawer", "cross sell", "bundle", C-Upsell, C-Bundles |
| 76 | Cartify Ai cart upsells | Spikecom group FZCO | https://apps.shopify.com/cartify-9 | "upsell", "cart", "cart upsell", "in cart upsell", C-Upsell, C-Cart |
| 77 | Checkout Components | Checkout Components | https://apps.shopify.com/anvil-checkout | "upsell", "cross sell", "frequently bought together", "post purchase upsell", "product recommendations", C-Upsell |
| 78 | Dori: AI Shopping Assistant | Dori | https://apps.shopify.com/dori | "upsell", "cross sell", "frequently bought together", "product recommendations", "in cart upsell", C-Upsell |
| 79 | Kefi Product Bundle Builder | Kefi Commerce | https://apps.shopify.com/kefi-bundles-app | "aov", "bundle", "slide cart", "frequently bought together", "post purchase upsell", C-Bundles |
| 80 | MaxBundle: Product Bundles App | Codexade | https://apps.shopify.com/maxbundle-product-bundles | "upsell", "cross sell", "aov", "bundle", C-Upsell, C-Bundles |
| 81 | Navidium Shipping Protection | Navidium Apps | https://apps.shopify.com/navidium-shipping-protection | "upsell", "cross sell", "slide cart", "cart upsell", "in cart upsell", C-Upsell |
| 82 | OC: Bundle App Volume Discount | OrichiCommerce | https://apps.shopify.com/orichi-bundle-discount | "upsell", "cross sell", "aov", "bundle", C-Upsell, C-Bundles |
| 83 | REZ Bundles & Quantity Breaks | REZ Commerce | https://apps.shopify.com/rez-bundles-quantity-breaks | "upsell", "cross sell", "aov", "bundle", C-Upsell, C-Bundles |
| 84 | Sellify Post Purchase Upsell | Sellify app | https://apps.shopify.com/sellify-post-purchase-upsell | "upsell", "cross sell", "aov", "post purchase upsell", C-Upsell, "boost" |
| 85 | Shipping Protection —Shipcheck | Appiers | https://apps.shopify.com/shipcheck | "upsell", "cart drawer", "cross sell", "cart upsell", "in cart upsell", C-Upsell |
| 86 | Sparrow Upsell & Cross Sell | Startstorez | https://apps.shopify.com/startstorez-upsell | "upsell", "cross sell", "aov", "post purchase upsell", C-Upsell, C-Cart |
| 87 | Upsell Cart Drawer—ShopCart | DevIT | https://apps.shopify.com/shopcart | "upsell", "cart drawer", "upsell cart", "slide cart", C-Upsell, C-Cart |
| 88 | uShopAid: Mix and Match Bundle | uShopAid | https://apps.shopify.com/ushopaid | "upsell", "cross sell", "aov", "bundle", C-Upsell, C-Bundles |
| 89 | VOL Product Upsell, Cross Sell | VOL Apps | https://apps.shopify.com/upsell-cross-sell-bundles | "upsell", "cross sell", "aov", "upsell cart", C-Upsell, C-Cart |
| 90 | Wrapped: Gift Wrap & Messages | Alacart Apps | https://apps.shopify.com/wrapped | "upsell", "cart drawer", "cross sell", "cart upsell", "in cart upsell", C-Upsell |
| 91 | AB Bundles App & Bundle Upsell | AB Apps | https://apps.shopify.com/bundlesapp-bundles-upsells | "upsell", "cross sell", "bundle", C-Upsell, C-Bundles |
| 92 | AB Upsell | AB Apps | https://apps.shopify.com/appify-post-purchase-upsell | "upsell", "cross sell", "post purchase upsell", C-Upsell, C-Cart |
| 93 | Adoric Post Purchase Upsell | Adoric | https://apps.shopify.com/adoric-post-purchase-upsell | "upsell", "aov", "post purchase upsell", C-Upsell, C-Cart |
| 94 | AE: Order Editing & Upsell | Account Editor | https://apps.shopify.com/account-editor | "upsell", "cross sell", "frequently bought together", "post purchase upsell", C-Upsell |
| 95 | AS Upsell Cross‑Sell & Bundles | Augmentum Studios Ltd | https://apps.shopify.com/as-upsells-bundles | "upsell", "cross sell", "upsell cart", C-Upsell, C-Cart |
| 96 | Biscuits Bundle Builder BYOB | Sundae Lane | https://apps.shopify.com/biscuits-bundles | "upsell", "cross sell", "bundle", C-Upsell, C-Bundles |
| 97 | BOGOS: Free Gift Bundle Upsell | BOGOS | https://apps.shopify.com/freegifts | "upsell", "bundle", "frequently bought together", "free gift", C-Bundles |
| 98 | Bristm Upsell & Bundles App | Bristm LLP | https://apps.shopify.com/bundle-products-by-thimatic | "upsell", "cross sell", "bundle", C-Upsell, C-Bundles |
| 99 | BundleSuite Bundle Builder | Love Commerce Apps LTD | https://apps.shopify.com/bundlesuite | "upsell", "aov", "bundle", "frequently bought together", C-Bundles |
| 100 | Cart Drawer & Upsells ‑ Breeze | Juspay Technologies PVT LTD | https://apps.shopify.com/cart-by-breeze | "cart", "cart drawer", "aov", "upsell cart", C-Cart |
| 101 | Cart Drawer by Selluxe | Selluxe | https://apps.shopify.com/selluxe-cart | "cart", "cart drawer", "slide cart", C-Upsell, C-Cart |
| 102 | CartBot: Gift with Purchase | Bundler.app | https://apps.shopify.com/cartbot-auto-add-to-cart | "cart", "cart drawer", "product recommendations", "free gift", C-Cart |
| 103 | CartServe: Cart Drawer Upsells | Grumspot Ltd. | https://apps.shopify.com/cartserve | "cart", "cart drawer", "upsell cart", "slide cart", C-Cart |
| 104 | Dynamatic Cart & Upsell Engine | Navidium Apps | https://apps.shopify.com/navidium-cart-and-upsells | "upsell", "slide cart", "cart upsell", "in cart upsell", C-Cart |
| 105 | Flash: Cart Drawer & Upsell | Zenkai Apps | https://apps.shopify.com/flash-cart-drawer | "cart", "cart drawer", "upsell cart", "slide cart", C-Cart |
| 106 | Flex Upsell Cart Auto Discount | Flex Upsell | https://apps.shopify.com/upsell-checkbox | "upsell", "cart", "upsell cart", C-Upsell, C-Cart |
| 107 | Fokkio Free Gift With Purchase | Fokkio | https://apps.shopify.com/free-gift-in-cart | "cart", "aov", "free gift", C-Cart, "boost" |
| 108 | FoxSell Bundle Builder | FoxSell | https://apps.shopify.com/foxsell-bundles-plus | "upsell", "bundle", "frequently bought together", C-Upsell, C-Bundles |
| 109 | Frequently Bought Together FT | Fether | https://apps.shopify.com/fether | "aov", "bundle", "frequently bought together", "product recommendations", C-Bundles |
| 110 | G: Volume Discounts & Bundles | Grouptify | https://apps.shopify.com/g-volume-discounts | "aov", "bundle", "frequently bought together", C-Bundles, "boost" |
| 111 | GP Auto Add to Cart FREE Gifts | Productive Passengers | https://apps.shopify.com/gift-pro-free-gifts-auto-add-to-cart | "upsell", "cart drawer", "cross sell", "free gift", C-Upsell |
| 112 | Happy Bundle: Bundles App | Moose Media LLC | https://apps.shopify.com/happybundle | "upsell", "cross sell", "bundle", C-Upsell, C-Bundles |
| 113 | Hextom: Upsell Sales Boost | Hextom | https://apps.shopify.com/ultimate-sales-boost | "upsell", "cross sell", "post purchase upsell", C-Upsell, "boost" |
| 114 | Hoppy Cross Sell & Upsell App | Hoppy Apps | https://apps.shopify.com/upsell-cross-sell-2 | "upsell", "cross sell", "aov", "frequently bought together", C-Upsell |
| 115 | Kaching Discount Upsell Popup | Kaching Bundles & Upsells | https://apps.shopify.com/popup-upsell | "upsell", "cross sell", "frequently bought together", "product recommendations", C-Upsell |
| 116 | Pareto: Bundles Quantity Break | Pareto | https://apps.shopify.com/quantity-price-breaks-limit-purchase | "aov", "bundle", "frequently bought together", C-Bundles, "boost" |
| 117 | Perfect Cart ‑ Upsell & AI | Abox Agency | https://apps.shopify.com/perfect-cart | "upsell", "cart", "cart upsell", "in cart upsell", C-Cart |
| 118 | Post Purchase Upsell Hero | HeroSoftware GmbH | https://apps.shopify.com/post-purchase-upsell-hero | "upsell", "aov", "post purchase upsell", C-Upsell, "boost" |
| 119 | Pumper AI Slide Cart Drawer | Henqq eCommerce LLC - Pumper Cart | https://apps.shopify.com/pumper-ai-slide-cart-drawer | "cart", "cart drawer", "aov", "slide cart", C-Cart |
| 120 | Qikify Upsell Cross‑sell BOGO | Qikify | https://apps.shopify.com/qikify-upsell-bundle | "upsell", "cross sell", "frequently bought together", C-Upsell, C-Cart |
| 121 | Releasit Bundles App & Upsells | Releasit | https://apps.shopify.com/releasit-bundle | "upsell", "cross sell", "bundle", C-Upsell, C-Bundles |
| 122 | Revize: Order Editing & Upsell | Untechnickle | https://apps.shopify.com/revize | "upsell", "cross sell", "frequently bought together", "product recommendations", C-Upsell |
| 123 | REZ Cart Drawer Cart Upsell | REZ Commerce | https://apps.shopify.com/rez-cart-upsell-cart-drawer | "upsell", "cart drawer", "slide cart", "cart upsell", "in cart upsell" |
| 124 | RH: Product Quiz Builder | RevenueHunt | https://apps.shopify.com/product-recommendation-quiz-revenuehunt | "cross sell", "frequently bought together", "product recommendations", C-Upsell, "boost" |
| 125 | TL: AI Mix and Match Bundles | Tek Labs | https://apps.shopify.com/tek-labs-bundle | "upsell", "bundle", "frequently bought together", C-Upsell, C-Bundles |
| 126 | Upsell Kit: BOGO, Bundle & 30+ | Upsell Kit | https://apps.shopify.com/upsell-kit | "upsell", "bundle", "post purchase upsell", C-Upsell, C-Bundles |
| 127 | UpsellPlus Checkout Upsell | UpsellPlus | https://apps.shopify.com/upsellpluscheckout | "upsell", "cross sell", "aov", "post purchase upsell", C-Upsell |
| 128 | Vex Auto Add To Cart Free Gift | Advan Software | https://apps.shopify.com/vex-auto-add-to-cart-free-gift | "cart", "aov", "free gift", C-Cart, "boost" |
| 129 | Vitals: Reviews, Bundles & 40+ | Vitals | https://apps.shopify.com/vitals | "bundle", "cart upsell", "frequently bought together", "in cart upsell", C-Bundles |
| 130 | Zap Bundles Upsell Cross Sell | Axilweb Limited | https://apps.shopify.com/zapio-bundles-upsells | "upsell", "cross sell", "bundle", C-Upsell, C-Bundles |
| 131 | Zoorix: Bundles & Cross Sell | Zoorix | https://apps.shopify.com/zoorix | "cross sell", "bundle", C-Upsell, C-Bundles |
| 132 | 0rto COD Form & Upsells OTP | Behelpme | https://apps.shopify.com/0rto-cod-form-upsells-otp | "upsell", "cross sell", "post purchase upsell", C-Upsell |
| 133 | AI Personalisation & Upsell | Letscooee | https://apps.shopify.com/cooee-engage-your-customers | "upsell", "cross sell", "aov", C-Upsell |
| 134 | AI Product Bundle Builder | Essenify | https://apps.shopify.com/bundle | "upsell", "bundle", "frequently bought together", C-Bundles |
| 135 | Amose: Bundle, Cart & Upsell | Apotheose | https://apps.shopify.com/amose-bundle | "bundle", "cart upsell", "in cart upsell", C-Bundles |
| 136 | AppHero Free Gifts BOGO Upsell | AppHero | https://apps.shopify.com/apphero-free-gift-upsell-bogo | "upsell", "cart drawer", "free gift", C-Upsell |
| 137 | AppHero: Post Purchase Upsell | AppHero | https://apps.shopify.com/apphero-post-purchase-upsell | "upsell", "post purchase upsell", C-Upsell, C-Cart |
| 138 | BestUpsell ‑AOV/Bundle/Upsells | Standhigher Inc | https://apps.shopify.com/bestupsellapp | "upsell", "cross sell", "aov", C-Upsell |
| 139 | Bold AI Upsell & Cross‑Sell | Bold | https://apps.shopify.com/product-upsell | "upsell", "cross sell", "post purchase upsell", C-Cart |
| 140 | BoostlyCart Cart Drawer Upsell | Zepto Apps | https://apps.shopify.com/boostlycart-cart-drawer-upsell | "cart drawer", "upsell cart", "slide cart", C-Cart |
| 141 | BundleMax: Bundles & Upsells | The Meno Lab | https://apps.shopify.com/bundlemax-bundles-upsells | "upsell", "bundle", C-Upsell, C-Bundles |
| 142 | Bundlesync: Bundles & Discount | Vexa Studio | https://apps.shopify.com/bundlesync-bundles-upsells | "cross sell", "bundle", C-Upsell, C-Bundles |
| 143 | Easy Bundles Quantity Breaks | Easy Bundles & Upsells | https://apps.shopify.com/cartmax | "aov", "bundle", "frequently bought together", C-Bundles |
| 144 | Easy Bundles: Bundle Builder | Skai Lama | https://apps.shopify.com/bundle-builder | "upsell", "aov", "bundle", C-Bundles |
| 145 | EG Auto Add to Cart Free Gift | 506 | https://apps.shopify.com/gifter-cart-auto-include | "cart", "product recommendations", "free gift", C-Cart |
| 146 | Foxr ‑ Cart Drawer & Upsells | FOXR APP | https://apps.shopify.com/foxr-cart-drawer-upsell | "cart", "cart drawer", "slide cart", C-Cart |
| 147 | Free Giftly ‑ Auto Add to Cart | 247 Apps US | https://apps.shopify.com/ai-auto-add-to-cart-free-gift | "cart", "upsell cart", "free gift", C-Cart |
| 148 | HA: Frequently Bought Together | Hoppy Apps | https://apps.shopify.com/hoppy-frequently-bought | "bundle", "frequently bought together", C-Upsell, C-Bundles |
| 149 | Koala Bundles Volume Discounts | ProfitKoala | https://apps.shopify.com/profitkoala-upsell-bundle | "bundle", "frequently bought together", "post purchase upsell", C-Bundles |
| 150 | MBC Bundle Builder BYOB | CPTN Limited | https://apps.shopify.com/mbc-bundle-builder | "cross sell", "bundle", C-Upsell, C-Bundles |
| 151 | Nitro: Upsell & Cross‑Sell | Nitro Apps | https://apps.shopify.com/nitro-ai-store-builder | "upsell", "cross sell", C-Upsell, C-Cart |
| 152 | PAL ‑ Gift Wrap, Gift Note | Shree Balajee Technologies | https://apps.shopify.com/pal | "upsell", "aov", C-Upsell, "boost" |
| 153 | Post Purchase Upsell—ReSell | DevIT | https://apps.shopify.com/resell | "upsell", "cross sell", "post purchase upsell", C-Upsell |
| 154 | Product Addons Upsells engine | Zoww Apps | https://apps.shopify.com/product-addons-2 | "upsell", "cross sell", "aov", C-Upsell |
| 155 | Pumper Bundles Quantity Breaks | Profit Pumper Bundle | https://apps.shopify.com/pumper-quantity-breaks-product-bundles-discounts | "aov", "bundle", "free gift", C-Bundles |
| 156 | Qikify Volume Discounts Bundle | Qikify | https://apps.shopify.com/qikify-bundles-quantity-break | "aov", "bundle", C-Bundles, "boost" |
| 157 | Quick Bundle Slide Cart Drawer | Quick Win | https://apps.shopify.com/quick-bundle-builder | "cart drawer", "bundle", "slide cart", C-Bundles |
| 158 | Rabbit Product Bundle App | Startstorez | https://apps.shopify.com/startstorez-bundle | "upsell", "bundle", C-Upsell, C-Bundles |
| 159 | Shopinou Bundles & Upsell | Shopinou Solutions | https://apps.shopify.com/shopinou-bundles-upsell | "upsell", "bundle", C-Upsell, C-Bundles |
| 160 | Sleek Bundles App | Ecom Swift LLC (Formerly M_SE0) | https://apps.shopify.com/sleek-bundles-upsell | "cross sell", "bundle", C-Upsell, C-Bundles |
| 161 | Square: Sticky Add to Cart Bar | Square Apps | https://apps.shopify.com/sticky-add-to-cart-1 | "cart", "aov", C-Cart, "boost" |
| 162 | Sticky Cart: Slide Cart Drawer | Kaktus | https://apps.shopify.com/kaktus-in-cart | "cart drawer", "upsell cart", "slide cart", C-Cart |
| 163 | Supercart: Slide Cart Drawer | ApollosWave, LLC | https://apps.shopify.com/supercart-1 | "cart", "cart drawer", "slide cart", C-Cart |
| 164 | Supr Bundle & Subscription App | Super Simple | https://apps.shopify.com/subscriptions-app | "aov", "bundle", "frequently bought together", C-Bundles |
| 165 | Tipo Bundle Builder & Upsell | tipo.io | https://apps.shopify.com/globo-related-products | "upsell", "cross sell", "frequently bought together", C-Upsell |
| 166 | Upsell Cart Drawer: Upcart | Codes wrapper | https://apps.shopify.com/quick-upsell | "cart drawer", "upsell cart", "slide cart", C-Cart |
| 167 | V Bundles: Upsell & Bundle App | Codeimo | https://apps.shopify.com/bundle-volume-discount | "upsell", "bundle", C-Upsell, C-Bundles |
| 168 | Verve • Slide Cart Drawer 50+ | volition.one | https://apps.shopify.com/v1-better-cart | "cart drawer", "slide cart", C-Bundles, C-Cart |
| 169 | VOL Cart Drawer & Cart Upsell | VOL Apps | https://apps.shopify.com/vol-cart-upsell | "upsell", "cart drawer", "cart upsell", "in cart upsell" |
| 170 | Wizio: Bundle Free Gift Upsell | Wizio | https://apps.shopify.com/wizio-product-bundle-upsell | "bundle", "upsell cart", "free gift", C-Bundles |
| 171 | XB: Bundles Quantity Breaks | Xboost | https://apps.shopify.com/xboost-upsell | "aov", "bundle", C-Bundles, "boost" |
| 172 | Yaco Progress Bar | Yaco Studio | https://apps.shopify.com/upsellprogressbar | "upsell", "cart", C-Upsell, C-Cart |
| 173 | 7S: Cart Upsell & Cross Sell | 7SEA MARKETING | https://apps.shopify.com/gamify-cart-drawer | "cart upsell", "in cart upsell", C-Cart |
| 174 | Addy — Free shipping bar cart | Ninety9 Dev | https://apps.shopify.com/addy-cart-drawer | "cart", "slide cart", C-Cart |
| 175 | Adoric Bundles Quantity Breaks | Adoric | https://apps.shopify.com/adoric-bundles-quantity-breaks | "aov", "bundle", C-Bundles |
| 176 | AmImA Cart Drawer ‑ AI Upsell | AmImA | https://apps.shopify.com/amima-cart | "cart drawer", "slide cart", C-Cart |
| 177 | Amp Bundles / Volume Discounts | HEL SG PTE LTD | https://apps.shopify.com/amp-bundles | "bundle", C-Upsell, C-Bundles |
| 178 | AMP Post Purchase Upsell | App HQ Pte. Ltd. | https://apps.shopify.com/amp-personalization-engine | "upsell", "post purchase upsell", C-Upsell |
| 179 | Amplify / Bundles & Upsell | Amplify | https://apps.shopify.com/product-kits-bundles-pickystory | "upsell", "bundle", C-Bundles |
| 180 | Assortion: Upsell & Bundles | Assortion | https://apps.shopify.com/assortion | "bundle", C-Bundles, C-Cart |
| 181 | BA Popup Upsell & Cross Sell | BetterApps | https://apps.shopify.com/not-another-popup-upsell | "upsell", "cross sell", C-Upsell |
| 182 | Blockify Checkout Customizer | Blockify | https://apps.shopify.com/blockify-checkout-rules | "aov", "post purchase upsell", "boost" |
| 183 | Brix: AI Upsell, Bundles & COD | DF Technologies | https://apps.shopify.com/thebrix-io | "cart upsell", "in cart upsell", C-Cart |
| 184 | BST Frequently Bought Together | The Shop Tinkerers | https://apps.shopify.com/beast-frequently-bought | "cross sell", "frequently bought together", C-Upsell |
| 185 | Bundle Kit ‑ Inventory Sync | BundleKit.com | https://apps.shopify.com/bundle-kit | "bundle", C-Upsell, C-Bundles |
| 186 | Bundly • Mix & Match Bundles | Next Version Software Inc. | https://apps.shopify.com/bundly | "aov", "bundle", C-Bundles |
| 187 | BuyScout AI Store Agent | NetPrism Inc. | https://apps.shopify.com/buyscout | "upsell", "cross sell", C-Upsell |
| 188 | BYOB Bundle Builder ‑ OB | 247 Apps US | https://apps.shopify.com/wolfpack-product-bundles-1 | "aov", "bundle", C-Bundles |
| 189 | BYOB ‑ Build Your Own Bundles | SillyCube Technology Ltd. | https://apps.shopify.com/byob-build-your-own-bundle | "bundle", C-Upsell, C-Bundles |
| 190 | Cartfix: Cart Drawer & Upsell | Appsentials | https://apps.shopify.com/cartfix | "cart drawer", "slide cart", C-Cart |
| 191 | Cartix Cart Discount + Upsell | Piric Group | https://apps.shopify.com/cart-drawer-discount-upsells | "upsell cart", "slide cart", C-Cart |
| 192 | CrossUp: Related Products | CrossUp | https://apps.shopify.com/crossup-related-products | "cross sell", C-Upsell, C-Bundles |
| 193 | drilly : Free Gift | drilly | https://apps.shopify.com/free-gift-1 | "free gift", C-Upsell, "nudge" |
| 194 | EA Bundles & Quantity Breaks | EasyApps | https://apps.shopify.com/ea-upsell-popups-cross-sell | "upsell", "cross sell", C-Upsell |
| 195 | Ego BOGO Free Gifts & Bundles | Egohub Team | https://apps.shopify.com/ego-free-gift | "bundle", "frequently bought together", "free gift" |
| 196 | Esse Checkout Customize Upsell | Essential Apps | https://apps.shopify.com/essential-checkout-extensions | "upsell", "aov", C-Upsell |
| 197 | Essential Free Gift BOGO BXGY | Essential Apps | https://apps.shopify.com/essential-free-gifts | "aov", "free gift", "boost" |
| 198 | EZ Bundles & Volume Discounts | Casual Ecommerce Apps | https://apps.shopify.com/bundlon | "aov", "bundle", C-Bundles |
| 199 | Fastrr Cart | Shiprocket | https://apps.shopify.com/shiprocket-smart-cart | "cart", "slide cart", C-Cart |
| 200 | Goalify: Free shipping bar PRO | Ninety9 Dev | https://apps.shopify.com/goalify | "upsell", "upsell cart", C-Upsell |
| 201 | Hoppy Bundle Offer, BYOB, BOGO | Hoppy Apps | https://apps.shopify.com/hoppy-bulk-discounts | "bundle", "free gift", C-Bundles |
| 202 | Hoppy Post Purchase Upsell App | Hoppy Apps | https://apps.shopify.com/hoppy-post-purchase | "upsell", "post purchase upsell", C-Upsell |
| 203 | HS Slide Cart Drawer Upsell | Heysenior | https://apps.shopify.com/swatches-popup-cart | "cart drawer", "slide cart", C-Cart |
| 204 | HUE Free Gifts Upsell | HUE – A Helixo Company | https://apps.shopify.com/free-gift-upsell | "cart upsell", "free gift", "in cart upsell" |
| 205 | Kairo ‑ Post Purchase Upsell | Kairo | https://apps.shopify.com/kairo-post-purchase-upsell | "upsell", "post purchase upsell", C-Upsell |
| 206 | Koala Upsell Free Gift & BOGO | ProfitKoala | https://apps.shopify.com/upsell-koala-gift | "upsell", "free gift", C-Upsell |
| 207 | MBC Mix and Match Bundles App | CAPITALIPLY LLC | https://apps.shopify.com/bundle-products-mbc | "bundle", "frequently bought together", C-Bundles |
| 208 | MCE Bundles Quantity Discounts | MCEaov | https://apps.shopify.com/mce-volume-discounts | "aov", "bundle", "boost" |
| 209 | Monk Free Gift with Purchase | Monk Commerce | https://apps.shopify.com/monk-free-gift-with-purchase | "cart upsell", "free gift", "in cart upsell" |
| 210 | Navito Cart Drawer Upsell | Navito | https://apps.shopify.com/navito-cart-drawer | "cart drawer", "slide cart", C-Cart |
| 211 | Oak Thank You Page Upsell | Oak Apps | https://apps.shopify.com/oak-post-purchase | "upsell", "post purchase upsell", C-Upsell |
| 212 | Post Purchase Upsell Abakira | Abakira LLC | https://apps.shopify.com/post-purchase-upsell-abakira | "upsell", "post purchase upsell", C-Upsell |
| 213 | Reovy: AI Post Purchase Upsell | Untechnickle | https://apps.shopify.com/reovy | "upsell", "post purchase upsell", C-Upsell |
| 214 | Rich Quantity Breaks | North JS Tech | https://apps.shopify.com/rich-quantity-breaks | "bundle", C-Upsell, C-Bundles |
| 215 | Rumi Bundles CartDrawer Free | RumiBundles | https://apps.shopify.com/rumibundles | "cart drawer", "bundle", C-Bundles |
| 216 | SelfServe Order Editing Upsell | Grumspot Ltd. | https://apps.shopify.com/selfserve-order-editing | "upsell", "post purchase upsell", C-Upsell |
| 217 | Shopify Bundles | Shopify | https://apps.shopify.com/shopify-bundles | "bundle", C-Upsell, C-Bundles |
| 218 | Speed Cart‑ Cart Drawer Upsell | ThemeIM | https://apps.shopify.com/speed-cart-drawer-abandon-cart | "cart drawer", "upsell cart", C-Cart |
| 219 | Sugar Rush: Upsell Cross Sell | StrikeBits | https://apps.shopify.com/sugar-rush-upsell | "upsell", "cross sell", C-Upsell |
| 220 | TL: Post Purchase Upsell | Tek Labs | https://apps.shopify.com/salemate | "upsell", "post purchase upsell", C-Upsell |
| 221 | Trigger Sales Discount & Popup | APPTIFY LTD | https://apps.shopify.com/trigger-sales | "upsell", "cross sell", C-Upsell |
| 222 | Unlimited Bundles & Discounts | Revy Apps | https://apps.shopify.com/product-bundles-discounts-by-revy | "aov", "bundle", C-Bundles |
| 223 | UpCart‑ Cart Drawer & Upsell | Digi Sidekick | https://apps.shopify.com/quickcart-1 | "cart drawer", "upsell cart", C-Cart |
| 224 | Upsell & Cross Sell Suite | SimpleSuite | https://apps.shopify.com/upsell-cross-sell-suite-app | "cross sell", "upsell cart", C-Cart |
| 225 | Upsell & Cross Sell ‑ AW | Aheadworks | https://apps.shopify.com/cross-sell-upsell-bundles-ai | "upsell", "cross sell", C-Bundles |
| 226 | Upsell & Cross‑Sell SmartFlow | AccessibilityWay | https://apps.shopify.com/smartflow | "upsell", "cross sell", C-Upsell |
| 227 | Upsell App by Essentialwolf | Codexade | https://apps.shopify.com/essentialwolf-upsell-crosssell | "upsell", "upsell cart", C-Cart |
| 228 | Upsell Popup by Jumi | Jumi Solutions Upsell Popup | https://apps.shopify.com/push-upsell-popup | "upsell", "cross sell", C-Upsell |
| 229 | Wide Bundles ‑ Quantity Breaks | Mat De Sousa | https://apps.shopify.com/widebundle | "bundle", "upsell cart", C-Bundles |
| 230 | ZS Bundles: Quantity Breaks | Zilancer LLC | https://apps.shopify.com/zs-bundles | "bundle", C-Upsell, C-Bundles |
| 231 | LimeSpot AI Bundles & Upsells | LimeSpot | https://apps.shopify.com/limespot | "bundle", C-Bundles |
| 232 | AB Email Popup & Upsell Pop Up | AB Apps | https://apps.shopify.com/appify-popup-upsell | "upsell", C-Upsell |
| 233 | Also Bought CBB | Code Black Belt | https://apps.shopify.com/also-bought | "product recommendations", C-Cart |
| 234 | Amplify / Power Slide Cart | Amplify | https://apps.shopify.com/slide-cart-drawer-pickystory | "slide cart", C-Cart |
| 235 | Appfox Bundles & Upsells | Appfox | https://apps.shopify.com/trust-bundles | "bundle", C-Bundles |
| 236 | Appify COD & Upsell | Appify Creations | https://apps.shopify.com/appify-cod-upsell | "upsell", C-Upsell |
| 237 | Aris Bundles Volume Discounts | Arisify Global | https://apps.shopify.com/aris-bundles | "bundle", C-Bundles |
| 238 | Atlas: AI Store Builder | Atlas | https://apps.shopify.com/dropshipt | "cart upsell", "in cart upsell" |
| 239 | Attravo: Cart Drawer Upsell | Attravo Commerce LLC | https://apps.shopify.com/attravo-drawer-cart-upsells | "cart drawer", C-Cart |
| 240 | Attribuly Abandoned cart | Attribuly | https://apps.shopify.com/attribuly | "cart", "boost" |
| 241 | AutoCart: Gift With Purchase | Nextools | https://apps.shopify.com/autocart-auto-add-to-cart | "cart", C-Cart |
| 242 | Axe Checkbox Upsell Order Bump | Axe-Commerce | https://apps.shopify.com/axe-check-my-box | "upsell", C-Upsell |
| 243 | BA Post Purchase Upsell & AOV | BetterApps | https://apps.shopify.com/ba-post-purchase-upsell | "aov", "post purchase upsell" |
| 244 | Beez ‑ Subscriptions & Bundles | Beez Subscription and Bundle App | https://apps.shopify.com/beez | "bundle", C-Bundles |
| 245 | BeSure Checkout Rules | StoreSpark | https://apps.shopify.com/checkout-rules | "cart", C-Cart |
| 246 | BiDeal Bundle Volume Discounts | Bify | https://apps.shopify.com/bideal-bundle-volume-discounts | "bundle", C-Bundles |
| 247 | Blockify: Shipping Protection | Blockify | https://apps.shopify.com/blockify-shipping-protection | "upsell", C-Upsell |
| 248 | BlueCart ‑ Upsell Progress Bar | Activory | https://apps.shopify.com/bluecart-progress-bar | "upsell", C-Cart |
| 249 | BOB: The Bundle Builder | KartSmith | https://apps.shopify.com/bob-the-bundle-builder | "bundle", C-Bundles |
| 250 | BOGO+ Free Gift & Buy X Get Y | WizzCommerce | https://apps.shopify.com/discos-smart-bogo-cart-upsell | "free gift", C-Upsell |
| 251 | BOGOX Bundles: Quantity Breaks | Bogox | https://apps.shopify.com/bogox-freegifts | "bundle", C-Bundles |
| 252 | BoomGate: Checkout Validation | Code57 | https://apps.shopify.com/boomgate | "cart", C-Cart |
| 253 | Boxi: Bundle Builder & BYOB | Boxi Apps | https://apps.shopify.com/boxi | "bundle", C-Bundles |
| 254 | Boxsmith: Mix & Match Bundles | Tristan Fischer Apps | https://apps.shopify.com/boxsmith | "bundle", C-Bundles |
| 255 | Brandye: AI Product FAQ & Quiz | Brandye | https://apps.shopify.com/brandye-quiz-ai-recommendation | "product recommendations", C-Upsell |
| 256 | Brew: Thank You Page Upsell | Byteex | https://apps.shopify.com/checkout-brew | "upsell cart", "post purchase upsell" |
| 257 | Build Your Own Bundle Builder | QeApps | https://apps.shopify.com/gift-box-creator | "bundle", C-Bundles |
| 258 | Bun Bundles Volume Discounts | Likma | https://apps.shopify.com/bun-bundles | "bundle", C-Bundles |
| 259 | Bundle Bear ‑ Volume Discounts | Conversion Bear | https://apps.shopify.com/bundles-bear | "bundle", C-Bundles |
| 260 | Bundle Builder: Build a Box | Ecombone | https://apps.shopify.com/ecombone-bundle-builder | "bundle", C-Bundles |
| 261 | Bundle discount quantity break | Tata Apps | https://apps.shopify.com/tata-bundle | "bundle", C-Bundles |
| 262 | Bundle Products | VantaApps | https://apps.shopify.com/bundle-master | "bundle", C-Bundles |
| 263 | BundleBox : Bundle Builder | Slash Themes | https://apps.shopify.com/slash-bundle | "bundle", C-Bundles |
| 264 | BundlePlus ‑ Bundle & Discount | Developer Console | https://apps.shopify.com/bundleplus | "bundle", C-Bundles |
| 265 | Bundles Curator AI Bundles App | LightningLab Solutions | https://apps.shopify.com/bundles-curator-ai | "bundle", C-Bundles |
| 266 | Bundles Inventory: Sets & Kits | Bundles Inventory | https://apps.shopify.com/bundles-inventory | "bundle", C-Bundles |
| 267 | Bundles.app ‑ Inventory Sync | Gazebo | https://apps.shopify.com/bundles | "bundle", C-Bundles |
| 268 | BundleUp Ai bunldes & upsells | Spikecom group FZCO | https://apps.shopify.com/bundle-up-1 | "bundle", C-Bundles |
| 269 | Buy Me: Sticky Add To Cart Bar | MakeProSimp | https://apps.shopify.com/mps-buy-me | "cart", C-Cart |
| 270 | Cart Me: Cart Drawer & Upsell | BM Global | https://apps.shopify.com/cartly-1 | "cart drawer", C-Cart |
| 271 | Cart Plus | HubSyntax | https://apps.shopify.com/cart-plus-3 | "slide cart", C-Cart |
| 272 | Cart Pro — Cart Progress Bar | 7Logic LLC | https://apps.shopify.com/cart-pro | C-Cart, "nudge" |
| 273 | Carti: AI Shopping Assistant | Carti | https://apps.shopify.com/hey-carti | C-Upsell, "nudge" |
| 274 | Cartie: Cart Drawer & Upsell | cartie | https://apps.shopify.com/cartie | "cart drawer", C-Cart |
| 275 | Cartivate AI Cart Drawer | Cartivate | https://apps.shopify.com/cartivate | "cart drawer", C-Cart |
| 276 | CartProgress: Free Shipping | F4 Labs | https://apps.shopify.com/cartprogress | C-Cart, "nudge" |
| 277 | CBB Shipping Rates Calculator | Code Black Belt | https://apps.shopify.com/shipping-rates-calculator-plus | "cart", C-Cart |
| 278 | Checkout Buddy | Keylay Apps | https://apps.shopify.com/checkout-buddy | "upsell", C-Upsell |
| 279 | CK: Free Gift with Purchase | Tessel Technologies | https://apps.shopify.com/cartking | "cart drawer", "free gift" |
| 280 | Codship — COD Offers & Upsells | INTROY LTD | https://apps.shopify.com/codship-cod-form-upsells | "upsell", C-Upsell |
| 281 | ConvertX ‑ Everything, One App | ConvertX | https://apps.shopify.com/convertx | "cart drawer", C-Upsell |
| 282 | COVA Bundle & Upsell | Cova Apps | https://apps.shopify.com/cova-bundles-and-upsell | "bundle", C-Bundles |
| 283 | CP: Order Editing & Upsell | Clickpost | https://apps.shopify.com/clickpost-order-edit-cancel | "upsell", C-Upsell |
| 284 | CROapp: Upsells & Trust badges | Ecom Swift LLC (Formerly M_SE0) | https://apps.shopify.com/auditify-cro-seo-audit | "upsell", C-Upsell |
| 285 | Dealeasy: Volume Discounts App | Logbase | https://apps.shopify.com/volume-discounts-dealeasy | "bundle", C-Bundles |
| 286 | Discounts, BOGO & Gifts ‑ AIOD | Cirkle Studio LLC | https://apps.shopify.com/all-in-one-automatic-discounts | "bundle", C-Bundles |
| 287 | Dondy: WhatsApp Marketing+Chat | Dondy | https://apps.shopify.com/dondy-marketing-ai | "cart", "product recommendations" |
| 288 | Dr Cart Shipping Rates & Rules | Shop Doctors 🏆 | https://apps.shopify.com/cart-shipping-calculator-pro | "cart", C-Cart |
| 289 | Dr Free Gift, BOGO Buy X Get Y | Shop Doctors 🏆 | https://apps.shopify.com/free-gift-on-cart-manager-pro | "free gift", "nudge" |
| 290 | Dr Stacked Discounts on Cart | Shop Doctors 🏆 | https://apps.shopify.com/discount-on-cart-pro | "cart", C-Cart |
| 291 | Elite Bundle Builder BYOB | FlowCtrl | https://apps.shopify.com/elite-bundle-builder | "bundle", C-Bundles |
| 292 | EPA‑ Easy Product Addons | Spice Gems | https://apps.shopify.com/spice-product-add-ons | "aov", C-Upsell |
| 293 | FAD: Upsell & Volume Discount | Cirkle Studio LLC | https://apps.shopify.com/auto-discounts | "bundle", C-Bundles |
| 294 | FB Buy 1 Get 1 Free Gift, BOGO | FulbiX | https://apps.shopify.com/upcart-gift-with-purchase | "free gift", C-Cart |
| 295 | Flash Cart‑ Drawer Cross‑sells | TrustApps | https://apps.shopify.com/flash-cart | "cart drawer", C-Cart |
| 296 | Flex Bundles | Handstand | https://apps.shopify.com/flex-bundles | "bundle", C-Bundles |
| 297 | Foxr ‑ Bundle Builder BYOB | FOXR APP | https://apps.shopify.com/foxr-bundle-builder | "bundle", C-Bundles |
| 298 | FullStack Bundle & Upsell App | Pardeep Rathore | https://apps.shopify.com/fullstack | "bundle", C-Bundles |
| 299 | Glood Product Recommendations | Glood.AI | https://apps.shopify.com/recommendation-kit | "product recommendations", C-Bundles |
| 300 | GoCart ‑ Auto Free Gift & BOGO | Stroke Infotech | https://apps.shopify.com/gocart-free-gift-bogo | "free gift", C-Cart |
| 301 | GoSho Bundles & Upsells | BIEN OU RIEN SP. Z.O.O. | https://apps.shopify.com/gosho-bundles | "bundle", C-Bundles |
| 302 | Growth Suite Boost Sales | Growth Hacking Studio | https://apps.shopify.com/growth-suite | "nudge", "boost" |
| 303 | Hulk Volume Discount Bundles | HulkApps | https://apps.shopify.com/volume-discount-by-hulkapps | "bundle", C-Bundles |
| 304 | Infinite Options | ShopPad Inc. | https://apps.shopify.com/custom-options | "bundle", C-Bundles |
| 305 | Insider One | Insider One | https://apps.shopify.com/insider | "cross sell", C-Upsell |
| 306 | K: Cross Sell+Related Products | Kaktus | https://apps.shopify.com/frequently-bought-together-6 | "cross sell", C-Bundles |
| 307 | Kanal: WhatsApp Marketing & AI | KANAL SAS | https://apps.shopify.com/kanal-marketing-ai | "cart", "post purchase upsell" |
| 308 | King Cart & Upsell | Conversions King LLC | https://apps.shopify.com/king-cart-one-to-rule-em-all | C-Cart, "nudge" |
| 309 | Kip: Sort Hide Payment Methods | Advan Software | https://apps.shopify.com/kip-customize-payment-methods | "cart", C-Cart |
| 310 | Kitenzo ‑ Bundle Builder | Kitenzo | https://apps.shopify.com/bundlebuilder | "bundle", C-Bundles |
| 311 | Kivoly Bundles Quantity Breaks | Kivolyn App | https://apps.shopify.com/ai-bundles-quantity-breaks | "bundle", C-Bundles |
| 312 | Klify ‑ BFCM & Bulk Discounts | Keylogic Infotech PVT LTD | https://apps.shopify.com/klify-shipping-bar-deals | "cross sell", C-Upsell |
| 313 | Kraken Cart Drawer Cart Upsell | CommerceWiser | https://apps.shopify.com/kraken-cart | "cart drawer", C-Cart |
| 314 | Llama Cart & Upsells | Llama Commerce LLC | https://apps.shopify.com/upsell-prod | "slide cart", C-Cart |
| 315 | Magic Bundles Quantity Breaks | Uptek | https://apps.shopify.com/magic-bundles | "bundle", C-Bundles |
| 316 | ModeMagic ‑ Store Conversions | Mason | https://apps.shopify.com/store-conversions-modemagic | C-Cart, "nudge" |
| 317 | Modern Sliding Cart Drawer | Digitalcubez | https://apps.shopify.com/sliding-cart | "slide cart", C-Cart |
| 318 | Mojo Bundles | Mojo Bundles | https://apps.shopify.com/mojo-bundles | "bundle", C-Bundles |
| 319 | MVR Free Shipping Bar Pro | Mediavar | https://apps.shopify.com/mvr-free-shipping-bar-upsell | C-Upsell, C-Cart |
| 320 | NeatBundles: BYOB Box Builder | Neat Merchant | https://apps.shopify.com/neat-bundles | "bundle", C-Bundles |
| 321 | Neo COD Form & Upsell | Neo Apps | https://apps.shopify.com/neo-cod-form-upsell-pixel-otp | "upsell", C-Upsell |
| 322 | NERD Discount/Bundle Functions | Bosidev | https://apps.shopify.com/nerd-functions | "bundle", C-Bundles |
| 323 | Oak Prepaid Discount | Sentalis | https://apps.shopify.com/oak-payment-discount | C-Cart, "nudge" |
| 324 | OCT Hide Shipping Methods | Octolize LTD | https://apps.shopify.com/octolize-hide-sort-shipping | "cart", C-Cart |
| 325 | One Stop Volume Discounts | SalesSurge Labs | https://apps.shopify.com/one-stop-volume-discounts | "bundle", C-Bundles |
| 326 | Optionfier: Options & Bundles | REAL Studio | https://apps.shopify.com/optionfier | "bundle", C-Bundles |
| 327 | Outline ‑ Upsell & Discounts | Outline | https://apps.shopify.com/outline-2 | "upsell", C-Upsell |
| 328 | Owl Bundles Quantity Breaks | Owllinx | https://apps.shopify.com/owl-bundles-quantity-break | "bundle", C-Bundles |
| 329 | Oxify Bundles Quantity Breaks | Oxify App | https://apps.shopify.com/oxify-product-bundles | "bundle", C-Bundles |
| 330 | Pairly: AI Complete the Look | Pinico | https://apps.shopify.com/pairly-ai-bought-together | C-Upsell, C-Bundles |
| 331 | Panda Bundles Volume Discounts | — | https://apps.shopify.com/panda-bundle-and-volume-discount | "bundle", C-Bundles |
| 332 | Parcel Shipping Protection | — | https://apps.shopify.com/easy-shipping-protection | "upsell", C-Upsell |
| 333 | Payflow: COD & Payment Methods | — | https://apps.shopify.com/payflow | "cart", C-Cart |
| 334 | Payfy: Hide Payment Rules | Cirkle Studio LLC | https://apps.shopify.com/payfy-conditional-payments | "cart", C-Cart |
| 335 | Persistent Cart ‑ Sync Devices | Customer First focus | https://apps.shopify.com/cart-persistify | "cart", "upsell cart" |
| 336 | Planet Discounts & Upsells | Planet Dataset | https://apps.shopify.com/planet-dataset | "upsell", C-Upsell |
| 337 | Product Accessories & Upsell | GLOBUS | https://apps.shopify.com/smart-product-accessories | "upsell", C-Upsell |
| 338 | Profit Bundles & Mystery Boxes | — | https://apps.shopify.com/bundles-5 | "bundle", C-Bundles |
| 339 | Push Bundle ‑ Build a Box BYOB | — | https://apps.shopify.com/push-bundle | "bundle", C-Bundles |
| 340 | Quanix Bundles Quantity Breaks | — | https://apps.shopify.com/quanix | "bundle", C-Bundles |
| 341 | Quiz Kit: Product Quiz Maker | — | https://apps.shopify.com/quiz-kit | "product recommendations", C-Upsell |
| 342 | Quizify ‑ Product Quiz Builder | — | https://apps.shopify.com/quizify-product-quiz-feedback | "product recommendations", C-Upsell |
| 343 | R Terms and Condition Checkbox | Relentless Apps | https://apps.shopify.com/ez-terms-and-conditions-checkbox | "cart", C-Cart |
| 344 | Recheck Order Editing & Upsell | Recheck | https://apps.shopify.com/recheck | "upsell", C-Upsell |
| 345 | Recomma: Product Quiz Builder | — | https://apps.shopify.com/quiz-builder-3 | "product recommendations", C-Upsell |
| 346 | ReConv Post Purchase Upsell | Hessyo | https://apps.shopify.com/post-purchase-upsell-funnel | "upsell", "post purchase upsell" |
| 347 | Reorder Hero ‑ Repeat Order | — | https://apps.shopify.com/reorder-hero | C-Upsell, C-Cart |
| 348 | Required: Cart page fields | Cashew Tree Software Inc. | https://apps.shopify.com/required | "cart", C-Cart |
| 349 | Resell ‑ Post Purchase Upsell | — | https://apps.shopify.com/post-purchase-6 | "post purchase upsell", C-Cart |
| 350 | Rich Bundle Builder BYOB | — | https://apps.shopify.com/rich-landing-bundle | "bundle", C-Bundles |
| 351 | Rich Cart Drawer And Upsells | North JS Tech | https://apps.shopify.com/rich-cart-drawer-and-upsell | "cart drawer", C-Cart |
| 352 | Rosetta: AI Upsell Suite | — | https://apps.shopify.com/rosetta-aov-uplifter | C-Bundles, "nudge" |
| 353 | RT: Terms and Conditions Box | — | https://apps.shopify.com/terms-and-conditions-in-cart | "cart", C-Cart |
| 354 | Sales Motivator ‑ Free Gifts | — | https://apps.shopify.com/sales-motivator-free-gifts | "aov", "free gift" |
| 355 | Scala Payment Method Discount | SCALA | https://apps.shopify.com/scala-desconto-pix-e-boleto | "cart", C-Cart |
| 356 | SellStack: Bundles & Upsells | — | https://apps.shopify.com/sellstack-bundles-upsells | "bundle", C-Bundles |
| 357 | SellUp: Add‑ons & Upsell popup | — | https://apps.shopify.com/upseller-product-upsell | "upsell", "post purchase upsell" |
| 358 | SEOWILL ‑ Sticky Add To Cart | CWILL | https://apps.shopify.com/sticky-cart-and-sticky-add-to-cart-button | "cart", C-Cart |
| 359 | Shipy ‑ Hide Shipping Rules | Cirkle Studio LLC | https://apps.shopify.com/shipfy-delivery-customization | "cart", C-Cart |
| 360 | SL Auto Add to Cart Free Gift | — | https://apps.shopify.com/sl-auto-add-to-cart-free-gift | "free gift", C-Upsell |
| 361 | Smart Slide Cart | — | https://apps.shopify.com/smart-slidecart | "slide cart", C-Cart |
| 362 | Snap Bundles Volume Discounts | — | https://apps.shopify.com/snap-bundle-volume-discount | "bundle", C-Bundles |
| 363 | Sternify AI Page Builder | Sternify | https://apps.shopify.com/sternify | "cart drawer", "upsell cart" |
| 364 | Sticky Add To Cart Bar Pro | Great Apps Factory | https://apps.shopify.com/sticky-add-to-cart | "cart", C-Cart |
| 365 | STKY ‑ Sticky Add To Cart Bar | Codeinero | https://apps.shopify.com/sticky-add-to-cart-bar | "cart", C-Cart |
| 366 | STKY: Sticky Add To Cart Bar | Effective Apps | https://apps.shopify.com/cart-auto-update | "cart", C-Cart |
| 367 | Styld Bundles & Discounts | — | https://apps.shopify.com/styld-product-bundles | "bundle", C-Bundles |
| 368 | Sumi: Mix Match Bundle Builder | — | https://apps.shopify.com/sumi | "bundle", C-Bundles |
| 369 | Super Upsell & Cross‑Sell | TechnoThrone | https://apps.shopify.com/super-upsell-cross-sell-1 | "upsell", "cross sell" |
| 370 | Super: Gift Wrap, Gift Message | — | https://apps.shopify.com/super-gift-wraps | "upsell cart", C-Upsell |
| 371 | Text ‑ AI Agent & Live Chat | Text | https://apps.shopify.com/text-ai-customer-service | "cross sell", C-Upsell |
| 372 | TicTac ‑ Timer, Bar & Upsell | — | https://apps.shopify.com/tictac | "cart upsell", "in cart upsell" |
| 373 | TN Term and Condition Checkbox | Effective Apps | https://apps.shopify.com/terms-and-conditions-checkbox | "cart", C-Cart |
| 374 | Turbo Bundles App & Upsell | — | https://apps.shopify.com/turbo-bundles | "bundle", C-Bundles |
| 375 | Turbo Cart Progress Bar & Gift | — | https://apps.shopify.com/turbo-progress-bar | "cart", C-Cart |
| 376 | TxtCart AI: SMS Marketing | TxtCart | https://apps.shopify.com/txtcart-plus | "cart", "product recommendations" |
| 377 | UpCartAOV: Cart Drawer Upsell | ControlF5 | https://apps.shopify.com/upcartaov | "cart drawer", "slide cart" |
| 378 | Upcharge Surcharge Fee Tariff | — | https://apps.shopify.com/product-fees | "cart", C-Cart |
| 379 | UpServe: Bundles & Upsells | Grumspot Ltd. | https://apps.shopify.com/upserve-pre-purchase-upsells | "upsell", C-Upsell |
| 380 | Vanga AI Upsell App Order Bump | — | https://apps.shopify.com/upsellin | "upsell cart", C-Cart |
| 381 | VOL Shipping Protection Upsell | VOL Apps | https://apps.shopify.com/vol-shipping-protection | "upsell", C-Upsell |
| 382 | WhatFlow WhatsApp Business API | Scrptble | https://apps.shopify.com/whatflow-official-api | "cart", "product recommendations" |
| 383 | WhatFlow: Whatsapp Automation | Scrptble | https://apps.shopify.com/whatflow | "cart", "product recommendations" |
| 384 | Wi Buy Now: Sticky Add to Cart | — | https://apps.shopify.com/wi-add-to-cart-prod | "cart", C-Cart |
| 385 | Wiz: Checkout Upsell | Skai Lama | https://apps.shopify.com/checkout-pro | "upsell", C-Upsell |
| 386 | Wow Bundle & Volume Discounts | — | https://apps.shopify.com/wow-product-bundle-volume-discounts | "bundle", C-Bundles |
| 387 | YT Bundles: BYOB & Upsell | — | https://apps.shopify.com/bundlegenie | "bundle", C-Bundles |
| 388 | Zyga Bundles / Mix and Match | — | https://apps.shopify.com/zyga-bundles | "bundle", C-Bundles |
| 389 | CartOrbit ‑ Cart Sync | — | https://apps.shopify.com/cartorbit-cart-sync | C-Cart |
| 390 | EasyOrder COD Form&Order form | — | https://apps.shopify.com/easyorder | C-Cart |
| 391 | Ace ‑ Shop the look | — | https://apps.shopify.com/zoomy-shop-the-look | C-Bundles |
| 392 | Add to cart button ‑ FoxCart | — | https://apps.shopify.com/add-to-cart | C-Cart |
| 393 | Addify ‑ Quick Buy Now Button | — | https://apps.shopify.com/quick-buy-now-button | C-Cart |
| 394 | AddMate ‑ Auto Add To Cart | — | https://apps.shopify.com/free-gift-bogo | C-Cart |
| 395 | Addora / Buy Now Ship Later | — | https://apps.shopify.com/buy-now-ship-later | C-Cart |
| 396 | Advance Reorder ‑ Repeat Order | — | https://apps.shopify.com/advance-reorder-by-identixweb | C-Cart |
| 397 | AETHER Blocks: Bundles | — | https://apps.shopify.com/aether-blocks | "upsell cart" |
| 398 | AfterShip Personalization | — | https://apps.shopify.com/automizely-personalization | C-Cart |
| 399 | AI Product Recommendations+ | — | https://apps.shopify.com/easy-ai-product-recommendations | "product recommendations" |
| 400 | AI Shop the Look & Lookbooks | — | https://apps.shopify.com/fourcore-shop-the-look | C-Upsell |
| 401 | AiSensy ‑ WhatsApp Marketing | — | https://apps.shopify.com/aisensy-whatsapp-marketing | "cart" |
| 402 | Ajax Cart Pro ‑ Smart Purchase | — | https://apps.shopify.com/ajax-cart-pro | C-Cart |
| 403 | Ally Bundles | — | https://apps.shopify.com/ally-bundles | C-Bundles |
| 404 | Amendify ‑ Order Edit & Upsell | — | https://apps.shopify.com/amendify-edit-order-and-upsell | "upsell" |
| 405 | AndOr Checkout Rules & Upsells | — | https://apps.shopify.com/andor-checkout-rules | C-Cart |
| 406 | AOD External Links Button | — | https://apps.shopify.com/add-external-links-button | C-Cart |
| 407 | AOV.ai Checkout Rules & Upsell | — | https://apps.shopify.com/aov-ai-checkout-upsell | "aov" |
| 408 | AOV.ai PreOrder Back in Stock | — | https://apps.shopify.com/aov-ai-pre-order | "aov" |
| 409 | Apex Cart Progress Bar | — | https://apps.shopify.com/apex-cart-progress-upsell | C-Cart |
| 410 | Appify Bundles | — | https://apps.shopify.com/appify-bundles | C-Bundles |
| 411 | Appify Persistent Cart Saver | — | https://apps.shopify.com/persistent-cart-abandoned-cart | "cart" |
| 412 | Appify Search & Discovery | — | https://apps.shopify.com/appify-search-discovery-dev | C-Upsell |
| 413 | Appstle℠ Subscriptions App | — | https://apps.shopify.com/subscriptions-by-appstle | "bundle" |
| 414 | AR: Abandoned cart on WhatsApp | — | https://apps.shopify.com/ar-whatsapp-marketing-chat | "cart" |
| 415 | Aris Product Options, Variants | — | https://apps.shopify.com/aris-product-options | "boost" |
| 416 | Attravo: Bundles & Qty Breaks | — | https://apps.shopify.com/attravo-bundles-volume-sale | C-Bundles |
| 417 | autoBuy / Buy Button Channel | — | https://apps.shopify.com/autobuy-1 | C-Cart |
| 418 | Awesome Quantity Breaks | — | https://apps.shopify.com/awesome-quantity | C-Bundles |
| 419 | B: WhatsApp, Voice, SMS & Chat | — | https://apps.shopify.com/bitespeed-fb-messenger-chatbot | "cart" |
| 420 | Bandle | — | https://apps.shopify.com/bandle | C-Bundles |
| 421 | Barn2 Bulk Quantity Discounts | — | https://apps.shopify.com/barn2-bundles-bulk-discounts | C-Bundles |
| 422 | Bee Bundle Box | — | https://apps.shopify.com/build-your-bundle-box | C-Bundles |
| 423 | Bevy Share Cart ‑ Social Link | — | https://apps.shopify.com/bevy-share-cart-social-link | C-Cart |
| 424 | BIRSE: Visual Search | — | https://apps.shopify.com/birse-visual-search | "product recommendations" |
| 425 | BiSell Upsell & Cross Sell | — | https://apps.shopify.com/upsell-cross-sell | C-Bundles |
| 426 | bitCRM WhatsApp Abandoned Cart | — | https://apps.shopify.com/bitcrm-whatsapp-automation-1 | "cart" |
| 427 | Bitrecs AI Upsell & Cross Sell | — | https://apps.shopify.com/bitrecs-ai-recommendations | C-Cart |
| 428 | BOGO Bundle Quantity Breaks | — | https://apps.shopify.com/bundle-product-upsell-cross-sell-kit | C-Bundles |
| 429 | BON Loyalty Program & Rewards | — | https://apps.shopify.com/bon-loyalty-rewards | "boost" |
| 430 | Bonde Subscriptions & Bundles | — | https://apps.shopify.com/bonde-subscription-upsells | C-Bundles |
| 431 | Boost Black Friday Cart | — | https://apps.shopify.com/boost-your-store | C-Cart |
| 432 | BOT: Buy X Get Y, Free Gifts | — | https://apps.shopify.com/kaktus-bot-add-to-cart | "free gift" |
| 433 | Breakly: Cart Drawer & Upsell | — | https://apps.shopify.com/breakly-cart | "slide cart" |
| 434 | BulkPerk Bundles & Discounts | — | https://apps.shopify.com/bulkperk | C-Bundles |
| 435 | Bundable ‑ Customizable Kits | — | https://apps.shopify.com/product-bundler-by-sovi-apps | C-Bundles |
| 436 | BUNDLE KIT | — | https://apps.shopify.com/bundle-kit-1 | "bundle" |
| 437 | Bundle Wave By Xavier | — | https://apps.shopify.com/bundle-wave | C-Bundles |
| 438 | BundleAI | — | https://apps.shopify.com/bundleai | C-Bundles |
| 439 | BundleFlow: Bundle Builder | — | https://apps.shopify.com/bundleflow-2 | C-Bundles |
| 440 | BundleLift | — | https://apps.shopify.com/bundlelift | C-Bundles |
| 441 | Bundlero Bundles & Upsells | — | https://apps.shopify.com/bundlero-bundles | C-Bundles |
| 442 | Buy Again & Reorder Reminders | — | https://apps.shopify.com/buy-again | C-Cart |
| 443 | Buy Button channel | — | https://apps.shopify.com/buy-button | C-Cart |
| 444 | Buy Button Plus Channel | — | https://apps.shopify.com/blog-product-cards-1 | C-Cart |
| 445 | Buy Button: Sticky Add To Cart | — | https://apps.shopify.com/ga-sticky-add-to-cart-bar | C-Cart |
| 446 | Buy X Get Y Free Gifts & BOGOs | — | https://apps.shopify.com/free-gift-helper | "free gift" |
| 447 | CA: WhatsApp Chat Order Button | — | https://apps.shopify.com/ca-chat-order-button-widget | "cart" |
| 448 | Cart & Upsell by Navidium | — | https://apps.shopify.com/navidium-ai-cart-and-upsell | "cart upsell" |
| 449 | Cart Drawer Cart Upsell | — | https://apps.shopify.com/bundle-upsell | "upsell cart" |
| 450 | Cart Pencil | — | https://apps.shopify.com/edit-cart | C-Cart |
| 451 | Cart Relay ‑ Persistent Sync | — | https://apps.shopify.com/cart-relay | "cart" |
| 452 | Cart Whisper / Live Carts Pro | — | https://apps.shopify.com/cartwhisper-checkoutsaver | "cart" |
| 453 | CartBoost Slide Cart & Upsell | — | https://apps.shopify.com/cartboost-slide-cart-upsell | "slide cart" |
| 454 | Cartivo: Slide Cart & Upsells | — | https://apps.shopify.com/cartivo | "slide cart" |
| 455 | CartKeeper: AI Cart Recovery | — | https://apps.shopify.com/sp-recovery-monkey | "cart" |
| 456 | Cartly Abandoned Cart Recovery | — | https://apps.shopify.com/care-cart | "cart" |
| 457 | Cartlytics ‑ Cart Analytics | Cartlytics | https://apps.shopify.com/cartlytics | "cart" |
| 458 | CartPerks | — | https://apps.shopify.com/cart-perks-1 | C-Cart |
| 459 | CartRules | — | https://apps.shopify.com/cartrules | C-Cart |
| 460 | Cartsaver CoD | — | https://apps.shopify.com/cartsaver-otp-cod | "post purchase upsell" |
| 461 | CartSpy: Live Cart Analytics | — | https://apps.shopify.com/cartspy | "cart" |
| 462 | CartStar Slide Cart & Upsell | — | https://apps.shopify.com/cartstar | "slide cart" |
| 463 | CartWisp: Checkout Validation | — | https://apps.shopify.com/cartwisp | C-Cart |
| 464 | Carty: Add To Cart Button | — | https://apps.shopify.com/collection-cart-button | C-Cart |
| 465 | Checkito ‑ COD fee and QR code | — | https://apps.shopify.com/checkout-rules-1 | C-Cart |
| 466 | Checkout Customizer Ninja | — | https://apps.shopify.com/checkout-ninja-blocks | C-Upsell |
| 467 | Checkout Logic | — | https://apps.shopify.com/checkout-logic | C-Cart |
| 468 | Checkout Sortify | — | https://apps.shopify.com/checkout-sortify | C-Cart |
| 469 | CheckoutFlow‑Hide Sort Rename | — | https://apps.shopify.com/checkoutflow | C-Cart |
| 470 | Chek Checkout Rules Validation | — | https://apps.shopify.com/chek-address-validator | C-Cart |
| 471 | CK: WhatsApp Marketing & Chat | — | https://apps.shopify.com/carthike-recovery | "cart" |
| 472 | Cleverific Order Edit & Upsell | — | https://apps.shopify.com/edit-order | "post purchase upsell" |
| 473 | COD Form & Upsell ‑ CodMonster | — | https://apps.shopify.com/codmonster | "post purchase upsell" |
| 474 | Commetiq: MOQ & Order Limits | — | https://apps.shopify.com/commetiq-order-limits | C-Cart |
| 475 | Coupon & Discount Code Display | — | https://apps.shopify.com/available-discount-coupon-list-on-cart-page | C-Cart |
| 476 | CSS: Cart Save and Share | — | https://apps.shopify.com/cart-save-and-share | C-Cart |
| 477 | CW: WhatsApp, SMS & AI Chatbot | — | https://apps.shopify.com/sms-notifications-1 | "cart" |
| 478 | Datora / Share Cart Link | — | https://apps.shopify.com/datora-share-cart-link | C-Cart |
| 479 | Datos Boleta/Factura Chile | — | https://apps.shopify.com/app51-facturacion | C-Cart |
| 480 | DC: WhatsApp Marketing + API | — | https://apps.shopify.com/delightchat-ecommerce-customer-service | "cart" |
| 481 | Dcart ‑ Discount in Cart | — | https://apps.shopify.com/discount-in-cart | C-Cart |
| 482 | Desplegable Comunas Exactas CL | — | https://apps.shopify.com/lab51-cart-comunas | C-Cart |
| 483 | Discount in Cart & Link Banner | — | https://apps.shopify.com/discount-before-checkout | C-Cart |
| 484 | Discount Kit: Discounts app | — | https://apps.shopify.com/discount-kit | "aov" |
| 485 | Discount Mix: Volume discounts | — | https://apps.shopify.com/discount-mix | "free gift" |
| 486 | Discount Saved Message ‑ SBT | — | https://apps.shopify.com/discount-saved | C-Cart |
| 487 | Donum: Free Gift with Purchase | — | https://apps.shopify.com/ds-auto-gift-discount | "free gift" |
| 488 | easyPoints | — | https://apps.shopify.com/easy-points | C-Upsell |
| 489 | ECM Post Purchase Upsell | — | https://apps.shopify.com/upsell-after-checkout | "post purchase upsell" |
| 490 | eCommerce Bots & RPAs | — | https://apps.shopify.com/tapcliqbots | "upsell cart" |
| 491 | EcomRise Post Purchase Upsell | — | https://apps.shopify.com/ecomrise-post-purchase-upsell | "post purchase upsell" |
| 492 | Ecto ‑ Persistent Cart Sync | — | https://apps.shopify.com/cross-device-cart | "cart" |
| 493 | Ego Sticky Add to Cart Bar | — | https://apps.shopify.com/ego-sticky-add-to-cart-bar | C-Cart |
| 494 | Elite Post Purchase Upsell | — | https://apps.shopify.com/elite-post-purchase | "post purchase upsell" |
| 495 | Encore ‑ Upsell & Cart Drawer | Merqio App | https://apps.shopify.com/encore-2 | "upsell cart" |
| 496 | Essent Loyalty Program Rewards | — | https://apps.shopify.com/essential-loyalty-rewards-program | "boost" |
| 497 | ET Cart Timer | — | https://apps.shopify.com/urgency-cart-elite | C-Cart |
| 498 | Everfield ‑ Product Options | — | https://apps.shopify.com/everfield-product-options | "slide cart" |
| 499 | Every Possible Discount | — | https://apps.shopify.com/every-possible-discount | "aov" |
| 500 | Extendons Direct Checkout | — | https://apps.shopify.com/direct-checkout-buy-it-now | C-Cart |
| 501 | FAST Bundles: Quantity Breaks | — | https://apps.shopify.com/boxhead-bundles | C-Bundles |
| 502 | FBT‑Frequently Bought Together | — | https://apps.shopify.com/fbt-frequently-bought-together | "frequently bought together" |
| 503 | Feesible – Fees & Deposits | — | https://apps.shopify.com/feesible | C-Cart |
| 504 | Firecart: Persistent Cart Sync | — | https://apps.shopify.com/firecart | C-Cart |
| 505 | Fiscal ID: B2B VAT & Tax ID | — | https://apps.shopify.com/fiscal-id | C-Cart |
| 506 | Flash Box Bundle Builder BYOB | — | https://apps.shopify.com/flash-box-builder | "bundle" |
| 507 | Flash Free Gift Upsell | — | https://apps.shopify.com/flash-free-gift-upsell | "nudge" |
| 508 | Flowcart Whatsapp Chat+AI+CRM | — | https://apps.shopify.com/sukhiba-whatsapp-chat-checkout | "nudge" |
| 509 | Flying Cart Drawer Upsell Cart | — | https://apps.shopify.com/aod-flying-cart | "upsell cart" |
| 510 | Fodane: 40 Vital Apps in One | — | https://apps.shopify.com/fodane | "upsell cart" |
| 511 | FOSCart: Slide Cart & Upsells | — | https://apps.shopify.com/foscart | "slide cart" |
| 512 | Fox Cart Drawer & Cart Upsell | — | https://apps.shopify.com/fox-cart-drawer-cart-upsell | "upsell cart" |
| 513 | Free Shipping Bar & Free Gift | — | https://apps.shopify.com/oak-progress-bar | C-Cart |
| 514 | Free Shipping Bar, Upsell | — | https://apps.shopify.com/skywalk-free-shipping | C-Cart |
| 515 | Frequently Bought Together IA | — | https://apps.shopify.com/frequently-bought-together-bundles | "frequently bought together" |
| 516 | Fuze: COD Post Purchase Upsell | — | https://apps.shopify.com/fuze-cross-sell-upsell | "post purchase upsell" |
| 517 | Ghost / AI Product Bundles | — | https://apps.shopify.com/ghostbundle | C-Bundles |
| 518 | Gift Box • Free Gift Purchase | — | https://apps.shopify.com/gift-box | "free gift" |
| 519 | Gift Card Factory | — | https://apps.shopify.com/gift-card-factory | "boost" |
| 520 | Gift Options Plus | — | https://apps.shopify.com/gift-option | C-Upsell |
| 521 | GiftPilot | — | https://apps.shopify.com/giftpilot | C-Cart |
| 522 | Givnori | — | https://apps.shopify.com/givnori | C-Cart |
| 523 | Globe Pickup Points & Shipping | — | https://apps.shopify.com/globe | "cart drawer" |
| 524 | GP Free Shipping Bar | — | https://apps.shopify.com/gp-free-shipping-bar | "nudge" |
| 525 | Grapevine Post Purchase Survey | — | https://apps.shopify.com/grapevine | "aov" |
| 526 | GraphicMeat Smart Cart | — | https://apps.shopify.com/graphicmeat-smart-cart | "nudge" |
| 527 | Gro One Click Upsell Funnels | — | https://apps.shopify.com/gro-upsell | "post purchase upsell" |
| 528 | GSC Countdown Timer Bar | — | https://apps.shopify.com/getsitecontrol-countdown-timer | "boost" |
| 529 | Honeycomb Upsell & Cross Sell | — | https://apps.shopify.com/honeycomb-upsell-funnels | "cross sell" |
| 530 | Hotspot Studio: Shop the Look | — | https://apps.shopify.com/hotspot-studio-shop-the-look | C-Upsell |
| 531 | Hype Cart Drawer & Upsell | — | https://apps.shopify.com/hype-cart-drawer | "slide cart" |
| 532 | Hype Discounts Free Gift BOGO | — | https://apps.shopify.com/hype-discounts | "free gift" |
| 533 | Hype Post Purchase Upsell | — | https://apps.shopify.com/hype-upsell | "post purchase upsell" |
| 534 | Instant Checkout ‑ Buy button | — | https://apps.shopify.com/buy-now-direct-checkout | C-Cart |
| 535 | Judge.me Email Marketing | — | https://apps.shopify.com/judgeme-email | "product recommendations" |
| 536 | K: Terms and Conditions Box | — | https://apps.shopify.com/k-terms-and-conditions-box | C-Cart |
| 537 | Kedra Checkout Rules & Upsells | — | https://apps.shopify.com/kedra-checkout-rules-1 | "post purchase upsell" |
| 538 | Keystone Loyalty Rewards | — | https://apps.shopify.com/keystone-loyalty-rewards | "nudge" |
| 539 | Kite Discount, Free Gift, BOGO | — | https://apps.shopify.com/kite-free-gift | "free gift" |
| 540 | Koin Store Credit & Rewards | — | https://apps.shopify.com/koin-store-credit | "boost" |
| 541 | Kovo: BOGO & Tiered Discounts | — | https://apps.shopify.com/kovo | "nudge" |
| 542 | Krunch Bundle & Inventory Sync | — | https://apps.shopify.com/bundles-inventory-sync | C-Bundles |
| 543 | Kwik COD & Checkout | — | https://apps.shopify.com/kwikcheckout | "post purchase upsell" |
| 544 | KwikEngage: Whatsapp Marketing | — | https://apps.shopify.com/kwikengage | "cart" |
| 545 | Lantern Product Quiz Builder | — | https://apps.shopify.com/lantern-ai-quiz-builder | C-Upsell |
| 546 | Libautech: Sticky Add to Cart | — | https://apps.shopify.com/add-sticky-checkout | C-Cart |
| 547 | Madgic COD Form & Upsells | — | https://apps.shopify.com/mt-cod-form | "post purchase upsell" |
| 548 | Magic Notes | — | https://apps.shopify.com/ordernote-prompt | C-Cart |
| 549 | Magic Upsell & Cross Sell | — | https://apps.shopify.com/magic-upsell | C-Bundles |
| 550 | Mamba Bought Together Upsell | — | https://apps.shopify.com/mamba-upsell | "upsell" |
| 551 | Meeri Abandoned Cart Recovery | — | https://apps.shopify.com/meeripush-push-notifications | "cart" |
| 552 | MixMaxer: Bundles & Discounts | — | https://apps.shopify.com/mixmaxer | "nudge" |
| 553 | Monet • AI Popup Bundle Addons | Ninety9 Dev | https://apps.shopify.com/monet | C-Bundles |
| 554 | Moose WhatsApp Chat+Marketing | — | https://apps.shopify.com/moose-whatsapp-chat-button | "boost" |
| 555 | myuser.ai Spin Wheel & Popups | — | https://apps.shopify.com/myuser-ai-spin-wheel-popups | C-Cart |
| 556 | Natureovedic Mix and Match | — | https://apps.shopify.com/natureovedic-mix-match | C-Bundles |
| 557 | Nex Minimum Order Amount MOQ | — | https://apps.shopify.com/checkout-validator | C-Cart |
| 558 | Nexora Cart Upsell Cart Drawer | — | https://apps.shopify.com/nexora-cart-drawer | "upsell cart" |
| 559 | NOPARCELS Shipping Bar | — | https://apps.shopify.com/noparcels-freeshipping | C-Cart |
| 560 | Normalize Slide Cart Drawer | — | https://apps.shopify.com/normalize-cart-drawer | "slide cart" |
| 561 | Nova: Bundle Deals | — | https://apps.shopify.com/nova-bundles | C-Bundles |
| 562 | NovaPay Checkout Rules | — | https://apps.shopify.com/novapay-checkout-rules | C-Cart |
| 563 | Nudge: Cart Upsells | — | https://apps.shopify.com/jv-nudge-cart-upsells | "nudge" |
| 564 | One‑Click Clear Cart | — | https://apps.shopify.com/addify-clear-cart | C-Cart |
| 565 | Ongoing Subscriptions App | — | https://apps.shopify.com/ongoing-subscriptions | C-Bundles |
| 566 | Orbit Upsells & Cross Sell | — | https://apps.shopify.com/orbit-upsells-cross-sell | "post purchase upsell" |
| 567 | Order Editing.app & Upsell | — | https://apps.shopify.com/editmyorder | "post purchase upsell" |
| 568 | OSCP Hide Shipping & Payment | — | https://apps.shopify.com/oscp-hide-shipping-methods | C-Cart |
| 569 | PayCurb: Hide Payment Methods | — | https://apps.shopify.com/paycurb-hide-payment-methods | C-Cart |
| 570 | PayFee‑Payment Method Discount | — | https://apps.shopify.com/payment-method-based-fee | C-Cart |
| 571 | payFn: Payment Method Rules | — | https://apps.shopify.com/payfn-hide-payment-methods | C-Cart |
| 572 | PaySelect ‑ Payment Discounts | — | https://apps.shopify.com/payselect | C-Cart |
| 573 | PayTune: Payment Customization | — | https://apps.shopify.com/paytune | C-Cart |
| 574 | Pify Cart Field Builder | — | https://apps.shopify.com/customized-attribute | C-Cart |
| 575 | PluralCart: Save Carts & Share | — | https://apps.shopify.com/cart-saver | C-Cart |
| 576 | Product Bundle | — | https://apps.shopify.com/product-bundle-boost | C-Bundles |
| 577 | Progress Bar pro | — | https://apps.shopify.com/cart-drawer-4 | C-Cart |
| 578 | Progress Bar ‑ Shipping Bar | — | https://apps.shopify.com/premium-bundle | C-Upsell |
| 579 | Progressify: Free Shipping Bar | — | https://apps.shopify.com/progressify | "upsell cart" |
| 580 | Promo Party Pro ‑ Free Gift | — | https://apps.shopify.com/promo-party-fgwp | "free gift" |
| 581 | Propel Upsell Popup Cross Sell | — | https://apps.shopify.com/upsell-now | C-Cart |
| 582 | Protectify Shipping Protection | — | https://apps.shopify.com/protectify-shipping-protectio | C-Upsell |
| 583 | Pushdaddy Add to Cart Animator | — | https://apps.shopify.com/add-to-cart-animator-shaker | C-Cart |
| 584 | Quick Quote ‑ Request a Quote | — | https://apps.shopify.com/request-quote-w3 | C-Cart |
| 585 | Quick Upsell Cart Drawer | — | https://apps.shopify.com/quick-mini-cart-by-qimify | "upsell cart" |
| 586 | QuizMatch Product quiz builder | — | https://apps.shopify.com/quiz-product-finder | C-Upsell |
| 587 | QX ‑ Quantity Discount Price | — | https://apps.shopify.com/quantity-x-volume-discounts | C-Upsell |
| 588 | Radius Bundles Quantity Breaks | — | https://apps.shopify.com/radius-bundles | C-Bundles |
| 589 | Reco: WhatsApp Chat, Cart & AI | — | https://apps.shopify.com/recoverly | "cart" |
| 590 | Rekit Subscriptions & Bundles | — | https://apps.shopify.com/rekit | C-Bundles |
| 591 | Relish AI Chatbot + ChatGPT | — | https://apps.shopify.com/relish-ai-shopping-assistant | "nudge" |
| 592 | Reorder Buy Again Repeat Order | — | https://apps.shopify.com/simple-reorder | C-Cart |
| 593 | ReplyAce:  WhatsApp Chat & AI | — | https://apps.shopify.com/replyace | "nudge" |
| 594 | Retainley: Retention & Rewards | — | https://apps.shopify.com/retainley | "nudge" |
| 595 | RewardLift: Games & Free Gifts | — | https://apps.shopify.com/rewardlift-app | C-Cart |
| 596 | Rightly Cart Drawer Upsell | — | https://apps.shopify.com/rightly-cart-drawer-upsell | "slide cart" |
| 597 | Rly: WhatsApp Abandoned Cart | — | https://apps.shopify.com/whatsapp-integration-lite | "cart" |
| 598 | Rocket Keep Share Cart | — | https://apps.shopify.com/rocketkeepsharecart | C-Cart |
| 599 | RuffRuff Order Bonus | — | https://apps.shopify.com/ruffruff-order-bonus | C-Cart |
| 600 | Ruleo Payment & Shipping Rules | — | https://apps.shopify.com/ruleo-payment-shipping-rules | C-Cart |
| 601 | RushCart: Cart Countdown Timer | — | https://apps.shopify.com/rushcart-cart-countdown-timer | C-Cart |
| 602 | Salify ‑ Bundles & Upsells | — | https://apps.shopify.com/salify-bundles-upsells | C-Bundles |
| 603 | Savify Automatic Discounts | — | https://apps.shopify.com/savify | C-Cart |
| 604 | SC Product Options | — | https://apps.shopify.com/product-options | "aov" |
| 605 | Scala Hide Payments & Shipping | — | https://apps.shopify.com/scala-payment-customizations | C-Cart |
| 606 | ScaleChart: Size Chart & Guide | — | https://apps.shopify.com/scalechart | "post purchase upsell" |
| 607 | ScaleWin Boost | — | https://apps.shopify.com/scalewin-boost | "upsell cart" |
| 608 | Scarcity+ Cart Countdown Timer | — | https://apps.shopify.com/scarcity-ai-countdown-timer | C-Cart |
| 609 | Section Kit Bundles | — | https://apps.shopify.com/sectionkit-bundle | "bundle" |
| 610 | Section Modulo: Theme Sections | — | https://apps.shopify.com/modulo-sections-bundles | "cart drawer" |
| 611 | SectionMonster: Theme Sections | — | https://apps.shopify.com/section-monster | "cart drawer" |
| 612 | SellMore Post Purchase Upsell | — | https://apps.shopify.com/sellmore-post-purchase-upsell | "post purchase upsell" |
| 613 | SELLY ‑ Promotion & Pricing | — | https://apps.shopify.com/selly | C-Bundles |
| 614 | Share Cart: Link, Social, Chat | — | https://apps.shopify.com/share-cart-app | C-Cart |
| 615 | ShareCart ‑ Social Pay | — | https://apps.shopify.com/sharecart-social-pay | C-Cart |
| 616 | Share‑A‑Cart for Your Store | — | https://apps.shopify.com/share-a-cart-for-your-store | C-Cart |
| 617 | Shipder: Hide/Rename Shipping | — | https://apps.shopify.com/shipder-shipping-customizer | C-Cart |
| 618 | Shipfn: Hide shipping method | — | https://apps.shopify.com/shipfn-hide-shipping-method | C-Cart |
| 619 | ShipInsure Shipping Protection | — | https://apps.shopify.com/shipinsure-order-protection | C-Cart |
| 620 | ShipMeter: Free Shipping Bar | — | https://apps.shopify.com/shipmeter-free-shipping-bar | C-Cart |
| 621 | ShopGenie: Volume Discounts | — | https://apps.shopify.com/shopgenie-discounts | "nudge" |
| 622 | ShoppingGives ‑ Donation App | — | https://apps.shopify.com/shoppinggives | C-Cart |
| 623 | SimiCart ‑ Mobile App Builder | — | https://apps.shopify.com/simicart-mobile-app-builder | "boost" |
| 624 | Slide Carty ‑ Upsell & Gift | — | https://apps.shopify.com/slidecart-aov | C-Cart |
| 625 | SmartCart ‑ Slide Cart Drawer | — | https://apps.shopify.com/smartcart-3 | "slide cart" |
| 626 | SMG Bundle Extension | — | https://apps.shopify.com/bundle-extension | C-Bundles |
| 627 | SMSGo: Abandoned Cart Recovery | — | https://apps.shopify.com/sms-marketing-abandoned-cart | "cart" |
| 628 | Solid Bundles | — | https://apps.shopify.com/solidbundles | C-Bundles |
| 629 | SP Checkout Customizer | — | https://apps.shopify.com/sp-checkout-rules | C-Cart |
| 630 | Sticky Add to Cart Bar by Cat | — | https://apps.shopify.com/sac-by-catapp | C-Cart |
| 631 | Sticky Add To Cart ‑ TVARKA | — | https://apps.shopify.com/tvarka-sticky-add-to-cart | C-Cart |
| 632 | SwapStop: Default Address | — | https://apps.shopify.com/no-auto-default-address-swap | C-Cart |
| 633 | Switchboard: Checkout Rules | — | https://apps.shopify.com/switchboard-checkout-rules | C-Cart |
| 634 | TackOn: Cart Fees & Surcharges | — | https://apps.shopify.com/tackon | C-Upsell |
| 635 | Takeoff Product Bundles | — | https://apps.shopify.com/takeoff-product-bundles | C-Bundles |
| 636 | Tax & Duty King – Import Costs | — | https://apps.shopify.com/tax-duty-king | C-Cart |
| 637 | Terms and Conditions  Checkbox | — | https://apps.shopify.com/terms-and-conditions-checkbox-2 | C-Cart |
| 638 | Terms and Conditions Check Box | — | https://apps.shopify.com/terms-and-conditions-pro | C-Cart |
| 639 | Termzy ‑ I Agree To Terms | — | https://apps.shopify.com/i-agree-to-terms | C-Cart |
| 640 | TierUp Quantity Break Pricing | — | https://apps.shopify.com/tierup-1 | "nudge" |
| 641 | Timex BFCM Low Stock Urgency | — | https://apps.shopify.com/countdown-pro | C-Cart |
| 642 | Tuesday AI Upsell & Bundles | — | https://apps.shopify.com/tuesday-bundles | C-Bundles |
| 643 | Tweakday: Auto Fees per Item | — | https://apps.shopify.com/tweakday-checkout-rules | C-Cart |
| 644 | Unicart ‑ Slide Cart Drawer | — | https://apps.shopify.com/unicart | "slide cart" |
| 645 | Updatrr WhatsApp AI Automation | — | https://apps.shopify.com/prizma-updatrr | "cart" |
| 646 | Upfront: COD & Partial Payment | — | https://apps.shopify.com/upfront-cod-partial-payment-1 | C-Cart |
| 647 | Uplinkly Sticky Cart | — | https://apps.shopify.com/sticky-cart-by-uplinkly | C-Cart |
| 648 | Uppush Abandoned Cart Recovery | — | https://apps.shopify.com/pushup-notification-marketing | "cart" |
| 649 | UpRevApps Progress Bar & Gift | — | https://apps.shopify.com/uprevapps-progress-bar-gift | C-Cart |
| 650 | Upsell Cross‑Sell Smart Tool | — | https://apps.shopify.com/upsell-cross-sell-smart-tool | "upsell cart" |
| 651 | Upsell Engine by Square | — | https://apps.shopify.com/upsell-engine-by-square | C-Bundles |
| 652 | Upsell Shark Bundles | — | https://apps.shopify.com/upsell-shark | C-Bundles |
| 653 | Upsellity AI Cart, Upsell, FBT | — | https://apps.shopify.com/upsellity-ai | "nudge" |
| 654 | Upzella: Bundle Builder | — | https://apps.shopify.com/upzella-bundle-builder | C-Bundles |
| 655 | Vayu Cart Fields: Gift Message | — | https://apps.shopify.com/vayu-cart-fields | C-Cart |
| 656 | Virtue Charity Donations | — | https://apps.shopify.com/virtue | C-Cart |
| 657 | Vista Checkout Rule & Discount | — | https://apps.shopify.com/vista-payment-rules | C-Cart |
| 658 | Vivid Discounts Manager PRO | — | https://apps.shopify.com/advanced-discounts-manager | C-Cart |
| 659 | VQB: AI Product Quiz Builder | — | https://apps.shopify.com/product-recommendation-quiz | C-Upsell |
| 660 | Wa: WhatsApp Chat, WhatsApp AI | — | https://apps.shopify.com/wava-abandoned-cart-recovery | "cart" |
| 661 | Wati: WA Cart Recovery & AI | — | https://apps.shopify.com/wati-abandonedcart-recovery | "cart" |
| 662 | WhatsApp | — | https://apps.shopify.com/whatsapp | "cart" |
| 663 | Wisepops: Popup Builder & CRO | — | https://apps.shopify.com/pop-up-builder-wisepops | "upsell cart" |
| 664 | Wiz AI Email & Abandoned Cart | — | https://apps.shopify.com/emailwiz | "cart" |
| 665 | Wizio: Post Purchase Upsell | — | https://apps.shopify.com/wizio-post-purchase-upsell | "post purchase upsell" |
| 666 | Wrapin ‑ Gift Wrap & Options | — | https://apps.shopify.com/wrapin-gift-wrap | C-Upsell |
| 667 | Wrapit Gift Wrap & Message | — | https://apps.shopify.com/wrapit | C-Upsell |
| 668 | XB: Post Purchase Upsell | — | https://apps.shopify.com/xboost-post-purchase-upsell | "post purchase upsell" |
| 669 | Xcotton Post Purchase Guard | — | https://apps.shopify.com/xcotton-free-return | "boost" |
| 670 | Xperts Bundles Volume Discount | — | https://apps.shopify.com/xperts-volume-discount | C-Bundles |
| 671 | Ymq Upsell & Cross Sell | — | https://apps.shopify.com/ymq-upsell-cross-sell | "upsell cart" |
| 672 | YourLio AI Chatbot & Live Chat | — | https://apps.shopify.com/helio-ai | "nudge" |
| 673 | YOYO: Loyalty & Memberships | — | https://apps.shopify.com/yoyoloyalty | "nudge" |
| 674 | YSMS ‑ SMS Marketing | — | https://apps.shopify.com/ysms | "boost" |
| 675 | Yuko Bundle Builder BYOB | — | https://apps.shopify.com/product-bundles-offers | "aov" |
| 676 | Yuko Post Purchase Upsell | — | https://apps.shopify.com/yuko-post-purchase-upsell | "post purchase upsell" |
| 677 | ZenBox: Bundle Builder | — | https://apps.shopify.com/boxup-product-builder | C-Bundles |
| 678 | Zigpoll Customer Surveys | — | https://apps.shopify.com/zigpoll | "aov" |
| 679 | Zoko WhatsApp Marketing & Chat | — | https://apps.shopify.com/whatsapp-button-chat | "cart" |
| 680 | Zooomy: Sales Pop ups & Social | — | https://apps.shopify.com/zooomy-sales-pop | "nudge" |
| 681 | Zoorix Sticky Add To Cart Bar | — | https://apps.shopify.com/zoorix-sticky-add-to-cart | "slide cart" |
| 682 | Zotasell: AI Upsell & Bundles | — | https://apps.shopify.com/zotasell-ai-smart-upsell-cross-sell | C-Cart |
| 683 | Zotek COD Form Bundles Upsells | — | https://apps.shopify.com/zotek-cod | "post purchase upsell" |