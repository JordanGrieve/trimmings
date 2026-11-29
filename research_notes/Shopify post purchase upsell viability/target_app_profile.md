# Target App Profile: "Essential Post Purchase Upsell" (now listed as "Essential Upsell & Cross Sell") by Essential Apps

Research date: 24 Nov 2026. Unless a date is given, all figures come from live pages fetched on that day.

**Identity note:** The URL slug `essential-post-purchase-upsell` now resolves to an app named **"Essential Upsell & Cross Sell"**. The original post-purchase focus has grown into a general upsell/cross-sell widget app covering the product page, cart, pop-up and post-purchase surfaces. The slug suggests it launched as a post-purchase app, but I found no dated record of the name change.

## 1. What it does, the full feature list, and the Shopify surfaces it uses

### Takeaway
The app is a low-cost, multi-surface upsell widget app. It has 4 placement types: product page, cart page/cart drawer, pop-up, and post-purchase one-click (the page between payment and the Thank-you page). Its offer types are cross-sell, frequently bought together (FBT), add-on, bundles and BOGO, with automatic discounts applied through Shopify Functions. It is **not** a checkout-step or Thank-you/Order-status-page upsell app; the developer sells that as a separate app. Its "AI recommendations" and "A/B testing" are thin or absent compared with dedicated funnel tools.

### Cited Findings
- **Listing name and tagline:** "Essential Upsell & Cross Sell". It is described as "Upsell and cross-sell that shows frequently bought together products and related items." The summary reads: customizable upsell, cross-sell and add-to-cart widgets for product pages, cart drawers and post-purchase, with bundles, buy X get Y, one-click upsells and automatic discounts. — [Shopify App Store listing](https://apps.shopify.com/essential-post-purchase-upsell)
- **App Store categories:** Upsell and cross-sell; Cart customization. — [Listing](https://apps.shopify.com/essential-post-purchase-upsell)
- **Feature tags on the listing:**
  - Customization: cart upsell, product page upsell, one-click add-ons, drag-and-drop editor, multi-currency, multi-language, custom rules.
  - Offers: warranties, shipping protection, product add-ons, product recommendations, FBT, bundles, "AI recommendations", priority processing.
  - Analytics: funnel performance.
  - Cart: custom styles, promotions, mobile responsive, cart drawer.
  - Upselling: buy more save more, bulk discounts.
  - Checkout customization: automatic discounts, one-click upsell.
  — [Listing](https://apps.shopify.com/essential-post-purchase-upsell)
- **Highlights:** FBT/related products on product pages and cart drawers; post-purchase upsells and cross-sells including add-ons and bundles; automatic discounts on upsell products; one-click upsells and BOGO bundles on the product page; cart-drawer upsells and add-ons. — [Listing](https://apps.shopify.com/essential-post-purchase-upsell)
- **"Works with" list:** Checkout (extension), Shopify Admin, Bundles, Discounts, Functions, Essent Cart Drawer Cart Upsell, Essent Preorder Back in Stock, Essential Subscriptions App (the last three are sister apps), and PageFly Landing Page Builder. — [Listing](https://apps.shopify.com/essential-post-purchase-upsell)
- **Placements and offer types, from the official docs:**
  1. **Product page** (near Add to Cart; triggered by the viewed product): Cross-Sell, FBT (items pre-selected, one-click add), and Add-On (picked add-ons are added together with the main product).
  2. **Cart page / cart drawer** (triggered by cart contents): Cross-Sell, Add-On (checkbox), FBT.
  3. **Post-purchase** (after payment, before the Thank-you page; triggered by the completed order): one-click acceptance with no need to re-enter payment details. The doc says "Shopify doesn't allow upsells during checkout itself."
  4. **Pop-up** (triggered by Add to Cart on the product page, or by the Checkout click in the cart/drawer): Cross-Sell, Add-On, FBT.

  The app embed must be enabled in the theme editor. — [Help: Offer types guide](https://help.essential-apps.com/article/109-a-simple-guide-to-upsell-offer-types-in-essential-upsell)
- **Post-purchase setup:** Choose the app under Shopify Admin > Settings > Checkout as the post-purchase app. Only one post-purchase app can be active at a time. The guide recommends 15–30% discounts on complementary products and testing through Shopify's Bogus Gateway. — [Help: Post Purchase Page Setup Guide](https://essentials-docs.helpscoutdocs.com/article/86-post-purchase-page-setup-guide) (summarized from search result)
- **Post-purchase limitations, according to the developer's troubleshooting doc:**
  - Unsupported payment methods: BNPL (Klarna, Affirm, Afterpay, Sezzle), Shop Pay express/accelerated, Apple/Google/Amazon Pay, PayPal's yellow express button, gift-card-only orders, COD, and bank transfers such as iDeal.
  - Supported payment methods: Shopify Payments, Shop Pay as a payment method, standard PayPal (requires Reference Transactions approval), legacy Stripe, Authorize.net, and Braintree without CVV.
  - Orders must be at least $0.50 and in the store's default currency only ("no workaround").
  - Local delivery orders are skipped.
  - A bundle as the trigger skips the page; a bundle as the offer fails when accepted.
  - Shopify may skip the post-purchase page at high traffic.

  The doc frames these as Shopify platform limits that affect all post-purchase apps. It does not mention Shopify Plus, the Thank-you page or the Order Status page. — [Help: Troubleshooting](https://help.essential-apps.com/article/87-why-your-post-purchase-offers-aren-t-showing-troubleshooting-guide)
- **Other help topics:** discount not applied, how post-purchase upsells affect order fulfillment, how customer data is handled, and Add-On offer setup. — [Help collection](https://help.essential-apps.com/collection/58-essential-upsell-cross-sell)
- **Quantity-limit setting:** A "Limit quantity of discounted products" setting exists. It was cited in an Oct 2026 developer reply after a merchant found that a 100%-discounted product could be added in unlimited quantity. — [Reviews, filtered to 1–3★](https://apps.shopify.com/essential-post-purchase-upsell/reviews?ratings%5B%5D=1&ratings%5B%5D=2&ratings%5B%5D=3)
- **Translated handles:** Widget targeting was changed from product handle to product ID after a French merchant reported widgets missing on pages with translated handles (developer reply, Feb 2026). — [Reviews, filtered](https://apps.shopify.com/essential-post-purchase-upsell/reviews?ratings%5B%5D=1&ratings%5B%5D=2&ratings%5B%5D=3)
- **Separate sister apps:** A/B testing, checkout-step customization and the cart drawer are each sold as separate apps by the same company: "Essential CRO Split AB Testing", "Esse Checkout Customize Upsell" and "Essent Cart Drawer Cart Upsell". — [Developer page](https://apps.shopify.com/partners/essentials25); [Help sidebar](https://help.essential-apps.com/collection/58-essential-upsell-cross-sell)
- **Demo resources:** a [demo store](https://app-demo-store-bcyzu63v.myshopify.com) and a [tutorial video](https://www.youtube.com/watch?v=iPcDnAG1C4w), both linked from the listing.

### Inferences
- **Extension points used:**
  - Theme app embed / app blocks for the product page, cart, drawer and pop-up.
  - The Shopify **post-purchase checkout extension** (selected under Settings > Checkout) for the one-click offer.
  - **Shopify Functions** (discount functions) for automatic discounts.

  I found no evidence that this app uses Checkout UI extensions (in-checkout, Thank-you or Order-status blocks). That surface appears to be handled by the sister app "Esse Checkout Customize Upsell", which has only 16 reviews.
- **Plus requirement:** Based on Shopify platform rules as I know them, and not verified in this session, the post-purchase extension works on all Shopify plans. In-checkout (information/shipping/payment step) UI-extension upsells require Shopify Plus. The developer's docs say "Shopify doesn't allow upsells during checkout itself", which matches the app not offering Plus-only checkout-step upsells.
- **"AI recommendations":** This is a listing tag, but none of the docs I read describe an AI engine. Treat it as automatic/related-product selection. Reviews and the Shopify Magic summary mention "automatic offer selection".
- **A/B testing and multi-step funnels:** Neither the listing nor the offer-type doc mentions A/B testing of upsell offers or multi-step post-purchase funnels (accept/decline branching). Compared with ReConvert, AfterSell or Zipify OCU, this is a simpler, widget-first product.

### Gaps
- I found no public changelog, and no date for the rename from "Essential Post Purchase Upsell" to "Essential Upsell & Cross Sell".
- I could not confirm whether the post-purchase offer supports multiple sequential offers or downsells, or upsell A/B testing.
- I could not confirm whether the app has any Thank-you page or Order Status page blocks (no doc mentions them).
- I could not confirm what the "AI recommendations" tag actually does.

## 2. Pricing (as of Nov 2026)

### Takeaway
There is a free plan, plus flat monthly tiers gated by **app-attributed additional revenue**: Free (up to $100), Starter $9.99 (up to $500), Essential $19.99 (up to $1,000), Growth $39.99 (up to $2,500). Each paid tier has a 14-day trial. Plans **auto-upgrade** as attributed revenue grows. This is a revenue-tiered flat fee, not a percentage revenue share. Cart-page offers need the $19.99 Essential plan or higher.

### Cited Findings
- **Plans, as listed on 24 Nov 2026:**

  | Plan | Price | Additional-revenue cap | Cart page offers | Trial |
  |---|---|---|---|---|
  | Free | $0 | up to $100 | No | none listed |
  | Starter | $9.99/mo | up to $500 | No | 14-day |
  | Essential | $19.99/mo | up to $1,000 | Yes | 14-day |
  | Growth | $39.99/mo | up to $2,500 | Yes | 14-day |

  All plans include product page offers, post-purchase offers, analytics and translations. Billing is in USD every 30 days, with recurring and usage-based charges. No tier above $2,500 is shown. — [Listing](https://apps.shopify.com/essential-post-purchase-upsell)
- **Pricing mechanics, per the official doc:**
  - A store starts with "No Active Plan" and must approve the Free plan through Shopify billing (authorization only) before publishing offers. Approval starts a 14-day trial.
  - Pricing is revenue-based after the trial. Plans upgrade automatically **only on additional revenue generated by the app**, not on traffic or order volume. Merchants are emailed when upgraded, can switch manually at any time, and are not charged if they uninstall within 14 days.
  - "Added revenue" means the value of products added through the app's buttons in completed orders. The FBT trigger item is excluded.
  - Merchants approve a "maximum app charge".

  — [Help: How Pricing Plans Work](https://help.essential-apps.com/article/107-how-pricing-plans-work-in-essential-upsell-cross-sell-app)
- **Aggregator view:** Letsmetrix shows the same free tier plus $9.99/$19.99/$39.99 tiers. — [Letsmetrix pricing (search snippet)](https://letsmetrix.com/app/essential-post-purchase-upsell/pricing)
- **Billing complaints:**
  - Feb 2026: a merchant complained that the "free plan" forces a trial/billing approval. The developer explained that Shopify approval is required.
  - Oct 2026: a UK merchant was charged £14.92 after uninstalling. The developer said the charge covered active paid days and was refunded in full.

  — [Reviews, filtered](https://apps.shopify.com/essential-post-purchase-upsell/reviews?ratings%5B%5D=1&ratings%5B%5D=2&ratings%5B%5D=3)

### Inferences
- **Price comparison:** The top tier is $39.99/mo for up to $2,500 in attributed revenue, which is at least 1.6% of attributed revenue. At the low end, Starter ($9.99 for up to $500) is at least 2%. That is cheap next to post-purchase specialists that charge by order volume or a percentage of revenue.
- **Uncapped top tier:** No plan is listed above $2,500. Either the Growth plan is effectively uncapped (a store doing more than $2,500/mo in upsells still pay $39.99), or hidden tiers or usage charges apply ("usage-based charges" is mentioned). This could not be confirmed.

### Gaps
- What happens above $2,500/mo of attributed revenue: an uncapped Growth plan, usage charges, or a hidden enterprise tier.
- Pricing history (for example, earlier prices in 2024–25). No dated source was found.

## 3. Rating, reviews, velocity, praise and complaints

### Takeaway
The app is rated 5.0 from **2,524 reviews**: 97% five-star and only 12 reviews at 3★ or below. Most reviews arrived in the first ~10 months after the June 2024 launch, and a large share were written within minutes to hours of install, which suggests in-app review solicitation. The current pace is roughly 25–35 reviews a month. Praise centres on ease of setup, support speed, customization and the free/cheap plans. The few complaints cover expanded customer-data permissions, billing/trial friction, compatibility (cart drawers, translated handles) and a discount-quantity loophole.

### Cited Findings
- **Overall rating:** 5.0 from 2,524 reviews.
  - 5★: 97% (~2.5K)
  - 4★: 53
  - 3★: 6
  - 2★: 1
  - 1★: 5
  — [Reviews page](https://apps.shopify.com/essential-post-purchase-upsell/reviews)
- **Other review counts:**
  - StoreLeads (updated 20 Nov 2026) shows 2,517 reviews. — [StoreLeads](https://storeleads.app/reports/shopify/app/essential-post-purchase-upsell)
  - Letsmetrix shows 2,521 and gives the app "Top Rated" and "Trending" badges. — [Letsmetrix](https://letsmetrix.com/app/essential-post-purchase-upsell)
  - An older, undated search snapshot showed "Reviews (2,048)". — via [web search result](https://apps.shopify.com/essential-post-purchase-upsell/reviews?page=27)
- **Review velocity evidence:** The app has 253 review pages at 10 per page.
  - Page 5 has reviews dated 4–12 Oct 2026. — [Reviews p5](https://apps.shopify.com/essential-post-purchase-upsell/reviews?page=5)
  - Page 60 has reviews dated 4 Apr – 2 May 2025. — [Reviews p60](https://apps.shopify.com/essential-post-purchase-upsell/reviews?page=60)
  - Page 1 has reviews dated 15 Oct – 24 Nov 2026. — [Reviews p1](https://apps.shopify.com/essential-post-purchase-upsell/reviews)
- **Usage time at review:**
  - On page 60, 4 of 10 reviews were written after 33 minutes or less of use (10, 14, 21 and 33 minutes). Others were written after 1–7 hours. One reviewer praises the app as "free". — [Reviews p60](https://apps.shopify.com/essential-post-purchase-upsell/reviews?page=60)
  - On page 5 (Oct 2026), reviews include usage of about 9 hours, about 19 hours and 14 days, as well as several months or over a year. — [Reviews p5](https://apps.shopify.com/essential-post-purchase-upsell/reviews?page=5)
- **Praise (recent reviews):**
  - "considerably boosted revenue" (thepoppybrand, US, Nov 2026).
  - About $2k a month more in upsells across several storefronts (The Tuner Store, US, Nov 2026).
  - Upsell take rate rose from 30% to 50% (Salkan, UK, Oct 2026).
  - Easy setup, including multi-language translations, and a free starter plan (Stabil Posture, SE).
  - Good value for small businesses (Soto Studios, US).
  - Fast support from a named rep (CRAZY CANVAS, DE).
  - A minor wish: lower the €20 minimum spend for a cart upsell (Peak Hydratation, FR).
  — [Reviews p1](https://apps.shopify.com/essential-post-purchase-upsell/reviews)
- **Shopify Magic summary:** Merchants report AOV/revenue gains ("some around $2k extra in 30 days"), quick setup, flexible customization, automatic offer selection, clean design, responsive support, and value on pricing/free plan. — [Listing](https://apps.shopify.com/essential-post-purchase-upsell)
- **Complaints (3★ and below):** All are from the filtered reviews page. — [Reviews filtered 1–3★](https://apps.shopify.com/essential-post-purchase-upsell/reviews?ratings%5B%5D=1&ratings%5B%5D=2&ratings%5B%5D=3)
  - **Data permissions:**
    - Ix Tech (US, edited Apr 2025): moved to 1★ and uninstalled over new terms requiring customer PII and 60 days of orders.
    - Mr S.W. (US, edited Jun 2025): uncomfortable with access to customer name, email, phone, address, IP and geolocation, and leaving.
    - The developer replied that the data is needed "only for performance analytics" and stays within Shopify.
    - The listing confirms the app requests customer device/activity data (geolocation, IP), view customers, and view orders (last 60 days). — [Listing](https://apps.shopify.com/essential-post-purchase-upsell)
  - **Billing:** "advertise a free plan but then force you to sign up for a free trial" (US, Feb 2026). A charge after uninstall (Nuvelle, UK, Oct 2026) was refunded.
  - **Compatibility:**
    - "Didn't work on my store. Waste of time." (byMATTER, UK, Sep 2025). The developer cited a cart-drawer conflict.
    - Widgets were missing with translated handles (Mincidelice, FR, Nov 2025). Fixed by targeting product IDs.
  - **Logic bug:** a 100%-discount product could be added in unlimited quantity (KANKA.cl, Chile, Oct 2026). Resolved by a setting.
- **Developer responsiveness:** The developer replies to nearly all reviews, including negative ones. One reply is dated earlier than the review edit it answers, which suggests a template or an earlier version of the review. — [Reviews filtered](https://apps.shopify.com/essential-post-purchase-upsell/reviews?ratings%5B%5D=1&ratings%5B%5D=2&ratings%5B%5D=3)

### Inferences
- **Velocity:** This assumes the review list is roughly newest-first. Page 1's spread (15 Oct – 24 Nov) overlaps page 5 (4–12 Oct), so page 1 may be sorted by "relevance" rather than date.
  - About 600 reviews arrived between Apr 2025 and Nov 2026, roughly 30–35 a month.
  - About 1,900 arrived between Jun 2024 and Apr 2025, roughly 190 a month.
  - This points to an aggressive early review-acquisition phase (in-app prompts soon after install) that has since slowed sharply. Treat these as my estimates, not published figures.
- **Rating inflation:** Many reviews written within minutes of install mean the 5.0 rating partly reflects ease of onboarding and the support experience, not proven upsell ROI.
- **Low complaint volume:** Only 12 reviews of 3★ or below. Recurring friction themes are worth monitoring in competitors: permission/PII creep, "free plan requires billing approval", cart-drawer/theme conflicts, and post-purchase limits (no express wallets, no BNPL, default currency only).

### Gaps
- No dated time series of review counts was available. Letsmetrix's review-growth charts did not render.
- Star ratings for individual reviews were not visible in the fetched text.

## 4. Developer: company, team, funding, portfolio, installs and revenue estimates

### Takeaway
The app is published under a dedicated partner account, **"Essential Bundles & Upsells"** (a 1-app account). The parent brand is **Essential Apps** (essential-apps.com), a Vilnius, Lithuania developer co-founded by **Justas Galaburda** and **Katre Zienkaitė** (per Crunchbase). Essential Apps runs a main partner account with 13 apps, all Built for Shopify and all rated 5.0, and claims 250,000+ stores across its apps. StoreLeads shows the upsell app on **22,698 stores**, flat over the last quarter and year. I found no funding, team size or revenue disclosures.

### Cited Findings
- **Publishing account:**
  - The app is published under partner "Essential Bundles & Upsells", which has 1 app, 2,524 reviews and a 5.0 average. — [Partner page](https://apps.shopify.com/partners/essential-bundles-upsells)
  - The listing gives the developer address as Baltupio 45-27, Vilnius, 08324, Lithuania. "Based in" shows the United Kingdom. The website is essential-apps.com. — [Listing](https://apps.shopify.com/essential-post-purchase-upsell)
- **Founders and history:**
  - Crunchbase lists Justas Galaburda and Katre Zienkaitė as co-founders. A LinkedIn post by Galaburda calls himself founder of Essential Apps and says "thousands of Shopify merchants install Essential Apps every day" (self-reported). — via [web search summarizing Crunchbase/LinkedIn](https://www.crunchbase.com/organization/essential-apps); [LinkedIn](https://lt.linkedin.com/in/justas-galaburda-82882056). The Crunchbase page itself returned 403, so I could not verify it directly.
  - Essential Apps "started as a small side project with a modest goal of earning $500 a month" and has grown to "nearly 250,000 merchants". — [Outfy blog, updated 25 Oct 2026](https://www.outfy.com/blog/?p=21976)
  - The site footer reads "© 2020–2026", which suggests the company started around 2020. A LinkedIn URL slug hints that the first app was submitted "almost 5 years ago" (unconfirmed). — [essential-apps.com](https://essential-apps.com); [Outfy](https://www.outfy.com/blog/?p=21976)
- **Company claims:** 250,000+ Shopify stores using its apps, 14 Shopify apps, a 5.0 average rating, and support replies "usually within 10 minutes". No revenue claims. — [essential-apps.com](https://essential-apps.com)
- **Portfolio on the main partner account "Essential Apps"** (13 apps, all Built for Shopify, all rated 5.0):

  | App | Reviews |
  |---|---|
  | Essential Countdown Timer Bar | 1,762 |
  | Essent Preorder Back in Stock | 1,414 |
  | Essential Announcement Bar | 1,324 |
  | Essent Cart Drawer Cart Upsell | 1,251 |
  | Essential Trust Badges & Icons | 1,166 |
  | Essent Estimated Delivery Date | 1,071 |
  | Essential Free Shipping Bar | 991 |
  | Essent Loyalty Program Rewards | 501 |
  | Essential AI SEO: AI Blog Post | 420 |
  | Essential Free Gift BOGO BXGY | 43 |
  | Essential CRO Split AB Testing | 28 |
  | Esse Checkout Customize Upsell | 16 |
  | Essential Subscriptions App | 16 |

  That is about 10,000 reviews; adding the upsell app gives about 12,500 across the brand. — [Partner page essentials25](https://apps.shopify.com/partners/essentials25)
- **Company website:** The site lists 14 apps, including Upsell & Cross Sell, Cart Drawer, A/B Testing, Checkout Customizer, Subscriptions and AI Blog Writer, and mentions a "Sticky Add to Cart" app. — [essential-apps.com](https://essential-apps.com)
- **Install base (StoreLeads, updated 20 Nov 2026):**
  - Essential Upsell & Cross Sell is installed on **22,698 stores**: −0.1% quarter-over-quarter and −1.0% year-over-year.
  - Top category is Apparel (27.0%), followed by Beauty & Fitness (12.9%) and Home & Garden (12.3%).
  - Top countries are the US (26.7%), the UK (9.7%) and India (7.0%).
  - The most common catalog size is 100–249 products (16.9%).
  - Top installing stores include BulkSupplements.com (rank 1,342) and Battle Sports (rank 1,359).
  — [StoreLeads](https://storeleads.app/reports/shopify/app/essential-post-purchase-upsell)
- **Sister app installs:** Essential Countdown Timer Bar is on 38,556 stores (+42.4% YoY) per StoreLeads, via search summary. — [StoreLeads countdown](https://storeleads.app/reports/shopify/app/essential-countdown-timer)
- **Not to be confused with Kaching:** A Shopify news article (28 Apr 2026) about a Lithuanian developer with $4.3M ARR, more than $1M MRR and 40 staff is about **Erikas Mališauskas of Kaching Appz**, not Essential Apps. Kaching is a direct competitor; "Kaching CartDrawer Cart Upsell" appears in the listing's "similar apps". — [Shopify News](https://www.shopify.com/news/billion-dollar-ecosystem); [Listing](https://apps.shopify.com/essential-post-purchase-upsell)

### Inferences
- **Revenue estimate (my own, not published):** Assume about 22.7K installs and that 80–90% are on the Free plan or the $9.99 tier, given the revenue caps of $100/$500 and an SMB-heavy base. If 10–20% are paying an average of about $15–20/mo, app MRR is roughly **$35K–$90K/mo (about $0.4M–$1.1M ARR)**. Treat this as very rough. No third-party revenue estimate was found.
- **Install trend:** Installs are flat (−1% YoY) despite steady new reviews, which suggests churn is roughly equal to new installs. The app looks mature or plateaued less than 2.5 years after launch.
- **Distribution strategy:** Separate partner accounts ("Essential Bundles & Upsells" alongside "Essential Apps") and many single-purpose apps with cross-promotion ("works with" sister apps) look like a portfolio approach aimed at App Store search and category real estate.

### Gaps
- No public funding, team size, legal entity name or revenue figure was found for Essential Apps.
- Crunchbase was blocked (403). No founder podcast or IndieHackers interview was found in this pass.
- No SimilarWeb data was retrieved.

## 5. Launch date, Built for Shopify, languages, integrations, positioning

### Takeaway
The app launched on **10 June 2024**, holds the **Built for Shopify** badge, is offered in 20 languages, and is positioned as an affordable, easy, all-in-one AOV widget for small and mid-size merchants. It competes more with Kaching, Essent/Upcart cart drawers and FBT apps than with premium post-purchase funnel tools.

### Cited Findings
- **Launch and badges:** Launched 10 June 2024; Built for Shopify: Yes; "Popular with stores like yours"; self-described as "3rd-Party Tested". — [Listing](https://apps.shopify.com/essential-post-purchase-upsell); launch date also on [Letsmetrix](https://letsmetrix.com/app/essential-post-purchase-upsell)
- **Languages (20):** English, French, German, Italian, Spanish, Portuguese (BR/PT), Japanese, Czech, Danish, Finnish, Korean, Norwegian, Polish, Swedish, Thai, Turkish, Chinese (Simplified/Traditional), Dutch. — [Listing](https://apps.shopify.com/essential-post-purchase-upsell)
- **Similar apps shown on the listing:** Kaching CartDrawer Cart Upsell (5.0, 1,686 reviews), Essent Cart Drawer Cart Upsell (5.0, 1,251, a sister app), Upcart (4.8, 961). — [Listing](https://apps.shopify.com/essential-post-purchase-upsell)
- **Data access requested:** customer device/activity data, store-owner contact details, view customers, edit products, view orders (60 days), edit discounts, view theme, and view locales/markets/inventory/selling plans. — [Listing](https://apps.shopify.com/essential-post-purchase-upsell)

### Inferences
- **Positioning:** The app is priced and messaged for SMBs: a free plan, $9.99–$39.99 tiers, "easy", "value for money". Post-purchase is one of four surfaces, not the core.
- **Gap for a post-purchase specialist:** There is room for a post-purchase-first product with funnels, A/B testing, Thank-you/Order-status page offers, and Plus checkout upsells. That product would not be competing head-on with Essential's widget breadth or price.

### Gaps
- I did not verify whether the app has earned any Shopify Staff Pick or category-rank positions. Letsmetrix rank data did not load.
- No YouTube or Reddit r/shopify discussion of this specific app was found in this pass.
