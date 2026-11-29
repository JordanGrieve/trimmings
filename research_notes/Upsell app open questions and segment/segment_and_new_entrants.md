# Segment sizing and new entrants: Shopify post-purchase / thank-you upsell app (research date 24 Nov 2026)

Labels used below. **SOURCED** means a number taken from a cited page, with its data date. **ESTIMATE** means my own calculation from stated assumptions. Third-party install counts disagree with each other, sometimes by 2x, so treat every install figure as a detection estimate rather than ground truth.

## A1. How many Shopify stores exist, by country, plan, revenue band and vertical?

### Takeaway
StoreLeads counts about 3.35M live Shopify stores, of which about 63% are in the US, UK, CA, AU, FR and DE, and about 84k domains run Plus. No public source gives a distribution of stores by revenue band. The figure that matters for an upsell app (stores doing meaningful order volume) has to be estimated. My estimate is roughly 300k–500k stores at $10k+/month.

### Cited Findings
- **SOURCED (StoreLeads, updated Nov 20 2026):** 3,353,136 live Shopify stores. — [StoreLeads State of Shopify](https://storeleads.app/reports/shopify)
  - A search summary of the same page cites a "2026 Q3 snapshot of ~2.87M stores, +15% YoY". This looks like a different cut, possibly quarterly new or active stores, and the 3.35M headline is the live total. Earlier project notes cite 3,189,133 on Oct 23 2026, also from StoreLeads. — [StoreLeads](https://storeleads.app/reports/shopify)
- **SOURCED (StoreLeads, Nov 20 2026), stores by country:**

  | Country | Stores |
  |---|---|
  | US | 1,326,871 |
  | UK | 252,057 |
  | Canada | 152,560 |
  | Australia | 145,112 |
  | France | 120,985 |
  | Germany | 107,097 |

  These six countries total about 2.10M, or about 63% of all stores. StoreLeads has no single EU aggregate on the summary page. — [StoreLeads](https://storeleads.app/reports/shopify)
- **SOURCED (StoreLeads, Nov 20 2026), Plus:** "84,179 Shopify domains running Shopify Plus". This counts domains, not merchants, because one Plus merchant can run several expansion stores. Basic, Shopify and Advanced plan splits are not published on the free page. — [StoreLeads](https://storeleads.app/reports/shopify)
- **Other Plus counts (conflicting, unverified aggregators):**
  - 52,757 live Plus stores (DemandSage).
  - 66,806 live Plus websites, or 44,537 distinct merchants.
  - US Plus: 45,262 (DemandSage) versus 19,673 (attributed to StoreLeads).

  — [DemandSage](https://www.demandsage.com/shopify-statistics/); [LaunchTip](https://www.launchtip.com/blog/shopify-plus-adoption-stats-2026-upgrading-and-why). The realistic range is about **45k–85k Plus stores**, depending on whether domains or merchants are counted.
- **SOURCED (Shopify Q3 2026 results), investor data:**
  - Revenue was about $3.7B (+32% YoY) and GMV was $119B (+29.5%).
  - Plus was about 28% of subscription revenue (flat YoY). Another summary says Plus MRR grew 18% to 34% of MRR. The two summaries disagree.
  - Shopify does **not** disclose total merchant or Plus merchant counts and only says "millions of merchants".

  — [PPC Land](https://ppc.land/shopify-revenue-gains-32-to-3-7bn-as-ai-referred-orders-rise-3-3x/); [AlphaSense](https://www.alpha-sense.com/earnings/shop/)
- **Revenue bands:**
  - StoreLeads holds an estimated-monthly-sales field per store, but the band distribution sits behind its paywall. — [StoreLeads](https://storeleads.app/)
  - The only public "distribution" found is a qualitative and unsourced Sept 2026 table: the majority of stores are at $0–1k/mo, a "large" share at $1–10k, a "smaller" share at $10–100k, and "few" above $100k. — [Farabiulder](https://farabiulder.com/blog/average-shopify-store-revenue)
  - Mean revenue per store is about $10k/mo, which is about $378B of 2025 GMV divided by about 3.06M stores (per Chargeflow, cited secondhand). The median is said to be "under $1,000–$2,000 a month". — [Farabiulder](https://farabiulder.com/blog/average-shopify-store-revenue)
- **SOURCED (StoreLeads, Nov 20 2026), stores by category:**

  | Category | Stores |
  |---|---|
  | Apparel | 912,109 |
  | Beauty & Fitness | 359,304 |
  | Food & Drink | 223,044 |
  | Health | 146,196 |
  | Pets & Animals | 90,733 |

  Supplements and coffee are not broken out. Supplements most likely sit within Health, and coffee within Food & Drink. — [StoreLeads](https://storeleads.app/reports/shopify)

### Inferences
- **ESTIMATE, revenue bands.** This applies a heavy-tailed distribution consistent with a ~$10k mean and a ~$1–2k median, plus about 84k Plus domains. Shares are of 3.35M live stores.

  | Band (monthly revenue) | Share of stores | Stores |
  |---|---|---|
  | <$10k/mo | ~85–90% | ~2.9–3.0M |
  | $10–50k/mo | ~8–10% | ~270–335k |
  | $50k–$1M/mo | ~2–3% | ~65–100k |
  | >$1M/mo | ~0.2–0.4% | ~7–13k |

  - This is consistent with Plus being about 1.5–2.5% of stores, because Plus becomes economic at roughly $80k–$100k+/mo.
  - **Validate with a StoreLeads paid export (filter: estimated sales band × plan × country) before relying on these numbers.**
- The serviceable core is non-Plus stores at $10k–$1M/mo, roughly **330k–430k stores worldwide (ESTIMATE)**. Post-purchase one-click pages work on all plans through App Store apps. In-checkout offers are Plus-only.
- The verticals with repeat or consumable purchases add up to about 1.73M stores, or 52% of all stores. Category tags may overlap, so this is an upper bound:
  - apparel (912k): repeat purchase but not consumable
  - beauty & fitness (359k)
  - food & drink (223k)
  - health / supplements (146k)
  - pets (91k)

  Excluding apparel, the consumable verticals total about 820k stores (about 24%).

### Gaps
- No public count of stores by sales band or by non-Plus plan tier. This needs a StoreLeads or Store Census paid export.
- No public figure for a "EU" total, or for supplement and coffee subcategories.
- BuiltWith was not fetched in this pass. Earlier project notes cite about 6.8–7.0M Shopify *sites* on BuiltWith, which counts sites and is not comparable to StoreLeads' store count.

## A2. How many stores already run a post-purchase upsell app, and how large is the greenfield?

### Takeaway
The dedicated post-purchase incumbents together sit on roughly 55k–75k stores. That is about 2% of all Shopify stores, and an ESTIMATED 15–20% of stores doing $10k+/month. Most mid-size merchants have no post-purchase app, but each store can hold only one post-purchase page app, so displacing an incumbent means a full swap.

### Cited Findings
- **SOURCED (StoreLeads, updated Nov 20 2026), install counts by app:**

  | App | Stores | YoY | Top countries | Top categories |
  |---|---|---|---|---|
  | Rebuy | 14,489 | +9.8% | US 57.4% | Apparel 23.7%, Beauty & Fitness 16.9%, Food & Drink 12.6% |
  | AfterSell | 13,492 | +29.1% (QoQ −0.1%) | US 50.4%, UK 7.8%, NL 5.7%, AU 4.3% | Apparel 29.6%, Beauty & Fitness 14.9%, Health 13.3% |
  | Zipify OneClickUpsell | 9,832 | −15.9% | US 54.2%, UK 8.7%, AU 7.2%, CA 4.8% | Apparel 19.1%, Beauty & Fitness 17.3%, Health 13.2% |
  | ReConvert / Upsell.com | 9,608 | −34.0% | US 44.6% | Apparel 26.7% |

  — [StoreLeads AfterSell](https://storeleads.app/reports/shopify/app/aftersell); [StoreLeads Zipify OCU](https://storeleads.app/reports/shopify/app/zipify-oneclickupsell); [StoreLeads ReConvert](https://storeleads.app/reports/shopify/app/reconvert-upsell-cross-sell); [StoreLeads Rebuy](https://storeleads.app/reports/shopify/app/rebuy)
  - Rebuy is a full-funnel product, so only part of its base uses post-purchase.
  - StoreLeads also says Rebuy was "removed from the Shopify App Store on November 23, 2026". **This is unverified and could be a data artefact or a relisting. Check the listing directly.**
- **SOURCED (StoreLeads, Nov 20 2026, from an earlier project note):** Essential Post Purchase Upsell has about 22.7k installs, roughly flat YoY. — [StoreLeads Essential](https://storeleads.app/reports/shopify/app/essential-post-purchase-upsell)
- **SOURCED (StoreCensus, Nov 24 2026), top 25 upsell/cross-sell apps:**
  - Selleasy has 29,020 installs and lists post-purchase among its surfaces.
  - "Essential Upsell & Cross Sell" has 17,535.
  - AfterSell has 5,898.
  - Candy Rack has 3,535.
  - ReConvert has 2,049 (−57.7% over 90 days).
  - The top 25 total about 146k installs.

  StoreCensus figures are **much lower than StoreLeads for AfterSell (5.9k vs 13.5k) and ReConvert (2.0k vs 9.6k)**, so the two sources conflict. — [StoreCensus](https://www.storecensus.com/stats/most-popular-shopify-upsell-and-cross-sell-apps)
- Kaching post-purchase, Upsell.com as a separate listing, Intelligems and Abakira do not appear in StoreCensus's top 25. — [StoreCensus](https://www.storecensus.com/stats/most-popular-shopify-upsell-and-cross-sell-apps)
- Shopify lets only one app hold the post-purchase page slot at a time, set under Settings → Checkout → Post-purchase page. — [Intelligems launch post](https://www.intelligems.io/resources/blog/introducing-intelligems-post-purchase-upsells)

### Inferences
- **ESTIMATE, installed base.** Dedicated post-purchase apps add up as follows (StoreLeads basis):
  - Essential ~22.7k, AfterSell ~13.5k, Zipify OCU ~9.8k and ReConvert ~9.6k make about 55.6k.
  - Adding the post-purchase share of Rebuy, Selleasy, Candy Rack and the long tail (Upsell Master, ReSell, CartHook, Abakira and others) gives roughly **60k–80k stores**.
  - Overlap is low because of the one-slot rule. Thank-you-page widgets can coexist with it, though.
- **ESTIMATE, penetration.**
  - Against all 3.35M stores, penetration is about 2%.
  - Against the ~330–430k stores at $10k+/mo, it is roughly 15–25%. This assumes most installs are in that band, which is optimistic because many installs are small or free-plan stores.
  - **The greenfield among $10k+/mo stores is therefore about 75–85%.**
  - Many of those stores may have tried a post-purchase app and churned. The ReConvert (−34%) and OCU (−16%) declines suggest churn and switching are real.
- The category is consolidating toward AfterSell (Rokt-owned, +29%) and Essential. ReConvert and OCU are losing installs, and those **switchers are the warmest prospects** for a new entrant.

### Gaps
- No StoreLeads or BuiltWith pages were fetched for Candy Rack, Kaching post-purchase, Selleasy post-purchase or Intelligems.
- Shopify plan splits and revenue-band splits per app are paywalled.
- No data on how many stores tried and then uninstalled a post-purchase app.

## A3. TAM / SAM / SOM (all ESTIMATES unless stated)

### Takeaway
The realistic picture is a TAM of about $120–180M/yr in post-purchase app spend across eligible stores worldwide, a SAM of about $40–60M/yr in core-country consumable and repeat-purchase verticals, and a 3-year SOM of about $0.3–1.0M ARR for a new independent entrant.

### Cited Findings (inputs)
- 3,353,136 live stores, with the six core countries making up about 63% (Nov 20 2026). — [StoreLeads](https://storeleads.app/reports/shopify)
- Category counts above, with repeat and consumable verticals at about 52% including apparel (Nov 20 2026). — [StoreLeads](https://storeleads.app/reports/shopify)
- Price points in the market:
  - Abakira: $19.99 / $49.99 / $79.99.
  - AfterSell: from $34.99 (0–500 orders).
  - ReConvert: from $4.99.
  - Zipify OCU: from $8, rising with upsell revenue.
  - Candy Rack: $29.99–$399.99.

  — [Abakira listing](https://apps.shopify.com/post-purchase-upsell-abakira); [Uxify, Sept 2026](https://uxify.com/blog/post-purchase-upsell-apps-shopify/)

### Inferences
- **TAM (ESTIMATE).**
  - About 400k stores worldwide at $10k+/mo (A1 estimate), at a blended ~$30/mo, gives about **$144M/yr** (range $120–180M).
  - Adding the long tail of smaller stores on $5–10 plans raises this only modestly, by perhaps $10–20M.
- **SAM (ESTIMATE).**
  - 400k × 63% in core countries ≈ 250k.
  - × ~52% in repeat or consumable verticals ≈ **130k stores**.
  - × ~$35/mo blended ≈ **$55M/yr** (range $40–60M).
  - Excluding apparel gives about 60k stores and about $25M/yr.
  - Non-Plus makes up about 90% of the SAM. Plus-only in-checkout offers are an upsell tier, not the core.
- **SOM (ESTIMATE, 3 years).**
  - 0.5–1.5% of the SAM is about 650–2,000 paying stores.
  - At about $35/mo, that is about **$0.27–0.84M ARR**.
  - Benchmarks: Abakira has 6 reviews about 4 months after launch, and Essential reached about 22.7k installs in about 2.5 years with heavy free-plan use. That puts 1,000 paying stores in about 24–36 months at the ambitious-but-plausible edge for a solo or small team.
- **Key assumptions to validate:** the band counts, which need a StoreLeads export; the blended ARPU, where free-plan dilution is large; and the vertical-fit share.

### Gaps
- No sourced revenue-band distribution exists, so the TAM rests on the A1 estimate.
- No sourced paid-conversion rate for post-purchase apps specifically.

## B1. Intelligems post-purchase upsells

### Takeaway
Intelligems shipped one-click post-purchase upsells as part of its A/B-testing and profit-optimisation platform. It is not a standalone app. The differentiators are experimentation and profit-per-visitor measurement aimed at data-driven DTC brands, and it does not address billing or order-integrity concerns.

### Cited Findings
- **Release timeline:**
  - A May 21 2026 note called upsells "coming very soon".
  - The Q2 2026 recap says a June beta presented an offer between checkout and the thank-you page.
  - The full launch post is dated **Jul 13 2026**.
  - The launch post's page metadata shows Nov 24 2026, which conflicts with the post date.

  — [Intelligems launch post](https://www.intelligems.io/resources/blog/introducing-intelligems-post-purchase-upsells); [Q2 2026 recap](https://www.intelligems.io/resources/blog/q2-2026-product-recap); [May 21 2026 updates](https://www.intelligems.io/resources/blog/product-updates-may-21-2026)
- **Features:**
  - A one-click offer appears between checkout and the thank-you page, and the accepted item is added as a new line item on the same order.
  - Merchants can A/B test which products to show, how many and in what layout.
  - It uses the same IF/THEN rule builder as Checkout Upsells.
  - Targeting covers cart contents, collections, tags, subtotal, item count, traffic source, Klaviyo segment and first-time visitors.
  - Percent or flat discounts are supported.
  - Out-of-stock items and items already in the order are excluded.
  - Shopify Recommendations can pick offers automatically.
  - Every test reports **profit per visitor** (margin, conversion and AOV).
  - Analytics include post-purchase revenue charts.

  — [Intelligems](https://www.intelligems.io/resources/blog/introducing-intelligems-post-purchase-upsells)
- **Plans and pricing:**
  - Works on all Shopify plans, including non-Plus.
  - Included in the Intelligems Core, Plus and Blue plans.
  - A banner says Checkout and Post-Purchase are "free through Dec 31 with a paid modular plan".
  - No standalone price and no revenue-share model is stated.

  — [Intelligems](https://www.intelligems.io/resources/blog/introducing-intelligems-post-purchase-upsells)
- **September 2026 updates:**
  - Display options for the regular or compare-at price.
  - Offers now show for digital products and orders without a shipping address.

  — [Sept 30 2026 updates](https://www.intelligems.io/resources/blog/product-updates-september-30-2026)
- **Later launch:** Intelligems also launched on-site upsells driven by an "agentic rules engine", where rules are written in plain language (for example, "Cart over $200? Show an upsell in the $60–$80 range"). — [X post, Ecomm Cowboy](https://x.com/ecommcowboy/status/2113263352138912174)
- **Traction:** no customer results or adoption numbers were published for the post-purchase feature. — [Intelligems](https://www.intelligems.io/resources/blog/introducing-intelligems-post-purchase-upsells)

### Inferences
- Intelligems targets brands already paying for testing, which are mid-market and larger. Bundling post-purchase into its plan for free until Dec 31 is a land-grab on the one post-purchase slot in its existing customer base.
- Its positioning is "measured profit", not "trust" or "fair price". It competes with AfterSell and Rebuy for the upper end, not with $20/mo SMB tools.

### Gaps
- No Intelligems plan prices or post-purchase adoption counts were found, and no App Store review mentions the feature.

## B2. Abakira (Post Purchase Upsell Abakira)

### Takeaway
Abakira, a small developer operating as Abakira LLC in Albuquerque, NM, launched on **Jul 22 2026** with explicit **flat pricing, no commission, no third-party ads and "one order, one parcel"** positioning. That squarely occupies the fair-billing and order-integrity message. Its traction is minimal so far, with 6 reviews.

### Cited Findings
- **Listing:**
  - Developer: Abakira LLC, Albuquerque, NM.
  - Launched **Jul 22 2026**.
  - 5.0 rating from **6 reviews**, all 5-star.
  - No Built for Shopify badge shown.
  - 7 languages.
  - Works with Checkout, Customer accounts, Flow, Loop, Recharge and Picqer.

  — [Shopify App Store](https://apps.shopify.com/post-purchase-upsell-abakira)
- **Pricing (every 30 days):**

  | Plan | Price | What it includes |
  |---|---|---|
  | Free | $0 | 100 offers/mo, 1 funnel, 1 level; thank-you offers for PayPal orders only |
  | Pro | $19.99 | Unlimited offers, 3 levels, 7 offers plus downsells, 20 funnels, thank-you offers for all buyers |
  | Scale | $49.99 | A/B/C/D tests, 3PL sync, Recharge/Loop subscription upsells |
  | Scale Plus | $79.99 | Plus-only; in-checkout offers, delivery protection, free-shipping bar |

  Paid plans have a 14-day trial, and paid plans include free migration from another app. — [Shopify App Store](https://apps.shopify.com/post-purchase-upsell-abakira)
- **Positioning lines:**
  - "No commission on your revenue, ever."
  - "Same price at 10 or 10,000 orders."
  - "One order, one parcel."
  - Its blog adds that it will "never show another brand's offer to your buyers, on any plan", a jab at AfterSell's Rokt partner offers and Rebuy's paid-partner free plans.
  - Its default setting is "same order, unless it has fully shipped".

  — [Listing](https://apps.shopify.com/post-purchase-upsell-abakira); [Abakira blog, Nov 2 2026, vendor-authored](https://abakira.com/blog/best-post-purchase-upsell-apps-shopify)
- **Thank-you fallback:** Abakira points out that Shopify does not show the post-purchase page for Apple Pay, Google Pay, PayPal, Klarna, Affirm, Afterpay, gift cards, COD, POS or no-shipping orders, so it falls back to thank-you and order-status offers. — [Abakira product page](https://abakira.com/shopify/post-purchase-upsell)
- **Extra features:**
  - A Claude/ChatGPT assistant skill, published on GitHub, lets merchants pull stats or change offers from chat.
  - Offers on the thank-you and order-status pages for paid orders.

  — [GitHub skill](https://github.com/Abakira-Capital/post-purchase-upsell-abakira-skill); [Listing](https://apps.shopify.com/post-purchase-upsell-abakira)
- **Reviews (merchant locations as listed):**
  - FURBOUND (US), Aug 18 2026: easy setup, downsells.
  - Flow (US), Oct 1 2026: "made more money than the subscription price in the very first month."
  - Go Gember (Netherlands), Oct 4 2026: higher AOV, conversion and revenue per visitor.

  — [Listing](https://apps.shopify.com/post-purchase-upsell-abakira)
- **Comparison table:** Abakira's six-app comparison is vendor-authored. It lists:
  - CartHook: order tier plus 1% of post-purchase revenue.
  - Upsell.com: tier set by the "higher of" orders or upsell revenue.
  - AfterSell: order-volume tiers; free plan pays $0.30–$0.80 per transaction in partner offers.
  - Rebuy: order tiers; free option "pays you" via partner offers.
  - Selleasy: tiers that rise with order volume.

  — [Abakira blog](https://abakira.com/blog/best-post-purchase-upsell-apps-shopify)
- **Community visibility:** Abakira was mentioned in a Shopify Community thread asking for budget-friendly post-purchase apps. — [Shopify Community](https://community.shopify.com/t/which-is-the-best-post-purchase-apps-and-it-should-be-budget-friendly/629052)

### Inferences
- Abakira has already claimed the exact "fair billing + no ads + order integrity" message, at a price ($19.99 Pro) that undercuts AfterSell's $34.99.
- **Traction is weak:** 6 reviews in about 4 months, and it is absent from the StoreCensus top 25. That suggests the message alone does not drive installs without distribution, and that a better-capitalised entrant could out-execute it.
- The "Abakira-Capital" GitHub org name suggests it may be more than one solo developer. This is unverified.

### Gaps
- No install count for Abakira from StoreLeads or StoreCensus.
- No founder identity, Product Hunt launch or X/LinkedIn launch post was found in this pass.

## B3. Other post-purchase / thank-you apps launched in 2025–2026

### Takeaway
Searches did not surface any other clearly dated 2025–2026 launch with meaningful traction. Several small or new listings exist, and the visible momentum is with incumbents expanding (AfterSell) and platforms bundling (Intelligems), not with new independents.

### Cited Findings
- **App Store search:** sorted by newest ("post purchase upsell"), it failed to load for automated fetch, so no newest-first list was obtained. — [App Store search](https://apps.shopify.com/search?q=post+purchase+upsell&sort_by=newest)
- **ReSell (DevIT.Software)** is labelled "new, with a small review base" in a 2026 roundup. It offers AI or manual offers on thank-you and checkout pages, with funnel analytics. No launch date was given. — [search summary of 2026 roundups, e.g. DelightChat](https://www.delightchat.io/best-shopify-apps/for-thank-you-page)
- **Other small or recent names surfaced in 2026 roundups:** AOV.ai, Sellify (free, Built for Shopify), Upsell Master: Post Purchase+ and Vanga AI Upsell Assistant. No launch dates or traction were verified. — [Upsell Master listing](https://apps.shopify.com/upsell-master); [Digismoothie roundup](https://www.digismoothie.com/best-shopify-apps/post-purchase-upsell)
- **Order-edit apps that monetise upsells on the thank-you and order-status pages (data retrieved Sept 4 2026):**

  | App | Rating (reviews) | Pricing |
  |---|---|---|
  | SelfServe: Order Edits+Upsells | 5.0 (33) | Free to 25 orders, then $19.99 for 200 orders |
  | Cleverific | 4.7 (233) | $59/mo |
  | OrderEditing.com | 5.0 (330) | From $99/mo, with 3PL/ERP integrations |

  — [Uxify, Sept 2026](https://uxify.com/blog/post-purchase-upsell-apps-shopify/)
- **Incumbent momentum:**
  - AfterSell is +29.1% YoY (StoreLeads).
  - StoreCensus shows BOGOS at +1,986% over 90 days, although that app is in gifts and bundles, not post-purchase.
  - ReConvert is −34% YoY and OCU −15.9% YoY.

  — [StoreLeads AfterSell](https://storeleads.app/reports/shopify/app/aftersell); [StoreCensus](https://www.storecensus.com/stats/most-popular-shopify-upsell-and-cross-sell-apps)

### Inferences
- New independent post-purchase entrants in 2025–2026 appear small: single- or double-digit reviews. The category's growth is flowing to Rokt-owned AfterSell, Essential and bundled platforms.
- Order-editing apps are an adjacent competitor for the thank-you and order-status surface. They already sell "order integrity" (holding orders and syncing to 3PL) at a premium price.

### Gaps
- The newest-first App Store list was not retrieved because the page failed to load.
- No Product Hunt or community.shopify.dev launch threads were checked in this pass. A manual check is recommended.
- Launch dates for ReSell, Upsell Master and the other names were not verified.

## B4. Is a trust / order-integrity / fair-billing position still open?

### Takeaway
The *message* is no longer unclaimed: Abakira launched with it in July 2026, and order-edit apps sell the integrity angle. The *position* is not yet won, because no one owns it with scale, reviews or Built for Shopify status. A newcomer would need to win it on proof and distribution, not on the claim alone.

### Cited Findings
- **Billing pain points that exist in the market:**
  - CartHook's 1% revenue share.
  - Upsell.com's "higher of orders or upsell revenue" tiers.
  - Order-volume tiers at AfterSell, Rebuy and Selleasy that "charge for orders the app never touched".
  - Free plans funded by third-party partner ads (AfterSell pays $0.30–$0.80 per transaction; Rebuy's free option "pays you").

  Source: [Abakira blog (vendor-authored, Nov 2026)](https://abakira.com/blog/best-post-purchase-upsell-apps-shopify)
- **Order-integrity issue:** thank-you-page offers either edit the order or open a new checkout, and a new checkout creates a second order and shipment. — [Abakira blog](https://abakira.com/blog/best-post-purchase-upsell-apps-shopify)
- **Positioning of the two named entrants:**
  - Intelligems positions on profit measurement and testing.
  - Abakira positions on flat pricing, no commission, no ads and one parcel.

  — [Intelligems](https://www.intelligems.io/resources/blog/introducing-intelligems-post-purchase-upsells); [Abakira listing](https://apps.shopify.com/post-purchase-upsell-abakira)

### Inferences
- **The message is partly taken.** A new app can't claim "first fair-billing post-purchase app".
- **The position is still contestable** because:
  - Abakira has 6 reviews, no Built for Shopify badge and no visible install base.
  - Incumbents structurally can't match without cutting revenue. AfterSell's Rokt ownership makes "no partner ads" a durable wedge.
  - Measurable proof, such as public order-split rates, an audit log of every charge and a refund of fees when an upsell is cancelled or returned, goes beyond what Abakira claims.
- **Ways to differentiate beyond Abakira (ESTIMATE / ideas):**
  - Verifiable billing ledgers.
  - Fee clawback on refunded upsells.
  - Guaranteed same-order editing, with 3PL hold windows.
  - Payment-method coverage reporting (which orders saw no post-purchase page).
  - Switching tools targeted at churning ReConvert and OCU users, about 19k stores in the declining bases.

### Gaps
- No merchant survey quantifies how many merchants pick an app because of billing or trust.
- No public data on second-order or split-shipment rates caused by thank-you-page upsells.
