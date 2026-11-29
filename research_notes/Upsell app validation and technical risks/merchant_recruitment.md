# Recruiting 15–20 Shopify merchants (esp. ReConvert/Upsell.com and Zipify OCU users/churners) for validation interviews and founding customers — UK solo founder, late 2026

Research date: 24 Nov 2026. About 19 tool calls. Some vendor pricing pages (Store Leads, Respondent, Store Census, Wappalyzer) could not be read in full, so a few figures come from third-party pages and are labelled that way.

## Q1. Store-intelligence tools (Store Leads, BuiltWith, Store Census, Wappalyzer, Koala Inspector): filters, prices, exports, contact data

### Takeaway
Store Leads is the best fit for this job. It filters by installed app and by app install and uninstall dates, as well as country, estimated sales and category, and its homepage lists plans from $75/mo. CSV export starts at Pro ($250/mo). Full install/uninstall history is Enterprise-only ($950/mo). BuiltWith costs more ($295–$995/mo) and is less Shopify-specific. Koala Inspector is a free store-by-store checker, not a list builder.

### Cited Findings
**Store Leads (storeleads.app)**
- Plans on the homepage, in USD per month: Premium $75 (1 user, 2,000 searches/mo, **no CSV export**, no API, any 2 platforms); Pro $250 (2 users, unlimited searches, CSV export, API/MCP, 2 platforms); Elite $450 (3 users, all stores); Enterprise $950 (10 users). Extra users cost $35/mo. Yearly billing is 15% off. No record cap is stated. — [Store Leads homepage](https://storeleads.app/)
- Data and filters: installed apps (including or excluding a given app), app installation dates, and a change log of installs and uninstalls. **"Full historical data access" is listed as Enterprise-only.** Also country/company location, estimated monthly sales, category/vertical, and social follower counts. — [Store Leads homepage](https://storeleads.app/)
- Contact data: store-level phone numbers and generic (non-personal) emails. Personal contacts need a third-party integration such as Apollo.io or ContactOut. LinkedIn follower counts are shown, but the homepage does not say whether it gives LinkedIn profile URLs. — [Store Leads homepage](https://storeleads.app/)
- A filter for "app uninstalled at" (segmenting stores by the date they removed a given app) was announced in 2020 (**older source**). A help article describes getting notified when a store installs or uninstalls an app. — [Store Leads blog 2020](https://storeleads.app/blog/2020/01/12/domain-search-by-app-uninstalled-at); [Store Leads FAQ](https://storeleads.app/help/faq/how-to-be-notified-when-app-is-uninstalled)
- Store Leads says it detects only a subset of app installs. Coverage of post-purchase apps that run in Shopify's checkout extension and leave no storefront script may be partial (see Inferences). — [Store Leads search summary / advanced search help](https://storeleads.app/help/features/advanced-search)
- Store Leads has per-app report pages for upsell apps, e.g. — [search-filter-upsell-cross-sell report](https://storeleads.app/reports/shopify/app/search-filter-upsell-cross-sell)

**BuiltWith**
- Basic $295/mo (2 technologies, 2 keywords, 1 login); Pro $495/mo (unlimited technologies); Team $995/mo (unlimited logins). Yearly is discounted. The minimum term is 1 month. — [BuiltWith plans](https://builtwith.com/plans)
- Features: lead lists by technology, filters for spend and location, sales revenue estimates for ecommerce sites, technology history, and competitor views of "who is switching". Contact names, emails and job titles are exportable "within GDPR restrictions". Phone or LinkedIn data is not mentioned. Excel/CSV export is unlimited. Single-site lookups are free forever. — [BuiltWith plans](https://builtwith.com/plans)

**Store Census**
- Says it can filter Shopify stores by apps, themes, pixels, category, country, traffic, revenue and Shopify Plus status. It claims 100+ filters, 8.7K+ Shopify apps tracked, and CSV/CRM/API/MCP export. Credits unlock store contact emails and decision-maker contacts. The API page mentions 3 test credits. — [Store Census vs Wappalyzer](https://www.storecensus.com/wappalyzer-alternative); [Store Census API pricing](https://api.storecensus.com/pricing)
- I could not find dollar prices (see Gaps).

**Wappalyzer**
- Third-party 2026 reviews (not confirmed on the vendor page) list Pro $250/mo, Business $450/mo and Enterprise $850+/mo. Pro lead lists are reportedly capped at 2 technologies, and billing uses credits where actions cost different amounts. Contact data is described as weaker than dedicated contact providers. — [Rework comparison](https://resources.rework.com/tools/sales-intelligence/wappalyzer-vs-builtwith); [Prospeo review](https://prospeo.io/s/wappalyzer-pricing-reviews-pros-and-cons); official page: [wappalyzer.com/pricing](https://wappalyzer.com/pricing)

**Koala Inspector (free option)**
- A Chrome extension that detects the apps and theme on any Shopify store you visit. The free tier gives 15 tokens a month. Premium is about $22/mo for 220 tokens and tracking of 50 stores. Token packs start at $3.99. One older review gives $7.99/mo, which conflicts with this. — [Koala Inspector page](https://koala-apps.io/koala-inspector-for-shopify/); [Koala llms.txt](https://koala-apps.io/llms.txt); [Gaurav Tiwari review](https://gauravtiwari.org/koala-inspector-chrome-extension-review)
- Other low-cost options: Apify "Shopify technographics / store intel" actors offer find-stores-by-app scraping on pay-per-use pricing. — [Apify Shopify technographics](https://apify.com/bisketapis/shopify-technographics-leads); [Apify store-intel example](https://apify.com/scrapebench/shopify-store-intel/examples/find-shopify-stores-missing-reviews-app.md)

### Inferences
- Cheapest workable plan: one month of Store Leads Pro ($250, CSV export) filtered by app = ReConvert/Upsell.com or Zipify OCU, country = UK (then IE/EU/US), and an estimated sales band. Use Koala Inspector free to spot-check individual stores. A **"recently uninstalled" list** probably needs the change log or Enterprise history ($950/mo). A cheaper route is to export the current-install list on Pro now, export again 4–8 weeks later, and diff the two to find stores that churned.
- ReConvert's thank-you page and Zipify OCU's post-purchase offers run inside Shopify checkout/thank-page extensions. Storefront crawlers may under-detect them, so expect a list that misses some stores (estimate).
- Store-level generic emails (info@, hello@) are the default contact. For small UK stores the founder often reads these, so they may work acceptably. A personal email for the founder needs Apollo, ContactOut or a manual LinkedIn search.
- UK GDPR/PECR: emailing a corporate inbox (Ltd company) for B2B purposes is generally allowed under PECR with an opt-out. Sole traders count as individuals and need consent. This is legal context from general knowledge, not from a source fetched here, so the founder should check ICO guidance.

### Gaps
- No official dollar prices for Store Census. Wappalyzer prices come only from third parties.
- Not confirmed that Store Leads' "uninstalled at" filter is still in the UI below Enterprise in 2026.
- No data on how accurately any of these tools detects ReConvert or Zipify OCU.

## Q2. Merchant communities and their rules on self-promotion and research posts

### Takeaway
The Shopify Community forum is the clearest documented venue. Promotion is confined to its "Ask and Offer" board, and unsolicited DMs are banned. Research recruitment posts with gift-card incentives have run there before. r/shopify is described as strictly no self-promotion, and I could not find its rule on surveys. eCommerceFuel reportedly does not admit SaaS vendors, so a founder cannot join it to recruit.

### Cited Findings
- **Shopify Community guidelines:** "Promoting products, services, websites, or blogs outside the Ask and Offer board" is prohibited. "App recommendations are allowed only on the Ask and Offer board." Also banned: "contacting members privately without mutual consent", "unsolicited or promotional private messages", and soliciting contact in replies (contact details belong in the profile bio). Generic, templated or AI-generated messages and cross-posting are treated as spam. Surveys and research requests are not addressed explicitly. — [Shopify Community FAQ/guidelines](https://community.shopify.com/faq)
- Examples of research-recruitment posts on the Shopify Community: "Shopify Owners Wanted for User Research Project ($150 GC)"; "Seeking Shopify Store Owners for Paid AI Chatbot Research Study"; and an upselling survey offering "2-min survey on upselling – get 50% off". — [$150 GC post](https://community.shopify.com/t/shopify-owners-wanted-for-user-research-project-150-gc/36384); [paid AI chatbot study](https://community.shopify.com/t/seeking-shopify-store-owners-for-paid-ai-chatbot-research-study/316520); [upselling survey](https://community.shopify.com/t/shopify-merchants-2-min-survey-on-upselling-get-50-off/333746)
- **r/shopify** (secondary sources): bans direct self-promotion, affiliate links and "review my store" posts, and removes unsolicited store URLs. It is described as "promotion-free" with rules "very strictly enforced". Neither source states the survey rule. — [LetsTalkShop guide](https://www.letstalkshop.com/blog/reddit-communities-for-shopify-store-owners-guide); [Hive Index r/shopify](https://thehiveindex.com/communities/r-shopify/)
- IndieHackers keeps a list of subreddits with dedicated self-promotion days or threads. — [IndieHackers list](https://www.indiehackers.com/post/list-of-subreddits-and-their-self-promotion-days-weeks-72c1129428)
- Advice from one guide: avoid sales language and say plainly that you are doing research. — [LetsTalkShop guide](https://www.letstalkshop.com/blog/reddit-communities-for-shopify-store-owners-guide)
- **eCommerceFuel:** sources conflict on the revenue bar, from $250k/yr (MDS, Apr 2026) to "7-figure+" (Unita) to $7M (Daily Mentor, Aug 2025). Price is $149/mo per Unita, or $199–299/mo per Daily Mentor. Unita says it is "not currently accepting service providers or SaaS vendors". — [Unita](https://unita.co/?p=2826); [MDS](https://www.mds.co/blog/ecommerce-fuel-a25cf); [Daily Mentor](https://dailymentor.co/blogs/daily-mentor-vs-ecommercefuel); [Hive Index](https://thehiveindex.com/communities/ecommercefuel/)

### Inferences
- Best order to try communities: (1) a transparent "paid research, no pitch" post on the Shopify Community Ask and Offer board, or a discussion post asking about post-purchase upsell experiences that recruits through the profile bio; (2) r/shopify and r/ecommerce only after messaging the mods for permission; (3) feedback or self-promo threads on r/SaaS and r/startups for founder-adjacent merchants.
- eCommerceFuel is useful only indirectly, for example through a member who makes introductions.

### Gaps
- I did not retrieve verbatim current rules for r/shopify, r/ecommerce, r/dropship, r/smallbusiness, Facebook groups (Shopify Entrepreneurs, UK ecommerce groups), DTC Slack, Ecommerce Growth Hub, Discord servers or LinkedIn groups. Each needs a manual check of its sidebar or pinned post.

## Q3. Paid research-recruiting services: cost per interview

### Takeaway
User Interviews charges $49 per session on pay-as-you-go, plus about $45 for B2B targeting, plus the incentive and a 3% fee on it. With a $75–100 incentive, that comes to roughly $170–200 per completed small-business or ecommerce-manager interview. Respondent's B2B fees are reported at $30–80 per session plus incentive, but the sources conflict.

### Cited Findings
- **User Interviews (official page, Nov 2026):** Pay As You Go $49/session (a $98 figure also appears, unlabelled). Essential (60 sessions/yr) $41. Essential (150 sessions/yr) $36. Custom from 250 sessions. Advanced B2B targeting surcharge: PAYG +$45 (or +$49), down to +$20 on Custom. Incentives are not included, and a 3% processing fee applies when UI distributes them. No free trial was mentioned. — [User Interviews pricing](https://www.userinterviews.com/pricing)
- **Respondent (third-party, conflicting):** a flat $30 per completed session (one 2026 guide), or $40 consumer / $80 B2B pay-as-you-go (another guide), or "PAYG B2B $65/credit" (TrustRadius). Annual plans from $7.5k. Reportedly no fee is charged for no-shows or screen-outs. One worked example costs 12 B2B interviews at ($80 + $100 incentive) = $2,160, or $180 each. — [Usercall](https://www.usercall.co/post/respondent-pricing); [CleverX](https://cleverx.com/blog/respondent-io-pricing-plans-and-costs-explained-2026); [Koji](https://www.koji.so/blog/respondent-pricing-2026); official page: [respondent.io/pricing](https://respondent.io/pricing)

### Inferences
- 15 interviews through User Interviews PAYG with B2B targeting and a $100 incentive come to about 15 × ($49 + $45 + $100 + $3) ≈ **$2,950 (≈ £2,300)**. This is an estimate. Panel participants tend to be generalist "ecommerce managers" rather than owners of stores using ReConvert or Zipify, so screener questions about installed apps are essential. Panels are best kept as a top-up channel.

### Gaps
- Prolific pricing and B2B targeting were not researched. Prolific's panel is mainly consumers.
- No data on how many Shopify app users are in these panels.

## Q4. Agencies and freelancers as intermediaries

### Takeaway
I found no sourced data on agency introduction tactics. See the inferences below.

### Cited Findings
- None retrieved specifically. The Shopify Partners directory (shopify.com/partners/directory) lists agencies by location and service. That is general knowledge, not fetched in this session.

### Inferences
- Approach: find UK partners in the directory (filter by UK and CRO/development). Offer a free or revenue-share partner tier, early access, or a co-authored "post-purchase benchmark" in exchange for 2–3 client introductions. Agencies want something that makes their clients look good. This is an estimate, not sourced.

### Gaps
- No response-rate data for agency outreach. Shopify Partner directory filters for 2026 were not verified.

## Q5. Benchmarks: cold outreach response rates and incentive norms

### Takeaway
Expect a 1–5% reply rate to cold email from a fully cold list, and about 3–8% for well-targeted Shopify lists (vendor-reported). Personalised founder-discovery outreach is anecdotally said to reach 8–15%. A 30-minute B2B interview typically pays about $75–125 in choice-based gift cards.

### Cited Findings
- 2026 average cold email reply rate ~3.43% (down from 8.5% in 2019). 1–5% is "realistic" for cold audiences. Shopify-specific vendor claims are 3–7% (omnichannel owners) and 4–8% (Shopify app campaigns), with one case at 8.4%. Founder-discovery targets of 8–15% replies and 2–5% meetings are anecdotal. If replies fall below 2%, fix the list before the copy. — [Lemlist](https://www.lemlist.com/blog/get-e-commerce-clients-with-cold-outreach); [Origami](https://origami.chat/blog/email-campaign-shopify-omnichannel-owners-2026); [ModernInbound](https://moderninbound.com/blog/cold-email-for-shopify-app-developers); [ProductHunt 8% story](https://www.producthunt.com/stories/the-cold-email-template-that-got-me-an-8-reply-rate) (all vendor or self-reported)
- Incentives: $75–100 for a 30-minute B2B interview, $200–300 for executives. Live User Interviews listings for small-business owners: $125 for 30–60 minutes (construction owners), $50–90 for 60 minutes. Choice-based gift cards (Tremendous, Rybbon, Tango) avoid brand bias. Shopify Community research posts have offered a $150 gift card. — [Koji incentives](https://www.koji.so/docs/incentive-strategies); [CleverX B2B incentives](https://cleverx.com/blog/how-to-incentivize-b2b-research-participants-rates-formats-and-best-practices/); [UI listing $125/30min](https://www.userinterviews.com/projects/DaSZdVkDrA/apply); [UI $50 listing](https://www.userinterviews.com/projects/-CxunGXgwA/apply); [Shopify Community $150 GC](https://community.shopify.com/t/shopify-owners-wanted-for-user-research-project-150-gc/36384)

### Inferences
- Funnel estimate for 15–20 interviews: reaching 15–20 at about a 2–4% booked-call rate from cold email needs roughly 500–1,000 well-targeted contacts. That works on a Store Leads Pro export of UK+EU+US stores using ReConvert or Zipify OCU. Offering £50–75 or a donation, plus free founding-customer access, is a reasonable UK norm (estimate). Outreach to churned users that names the specific pain point should do better than generic outreach (hypothesis).

### Gaps
- No published Shopify-specific reply rates for research interviews (as opposed to sales outreach).

## Q6. Why merchants leave ReConvert/Upsell.com and Zipify OCU

### Takeaway
ReConvert churners mostly complain about billing: being charged on total store order volume, charges continuing after uninstall, and aggressive emails. A few report tracking and rendering bugs. Zipify OCU churners cite cost at scale, percentage-of-sales fees (including on refunded orders), checkout or cart glitches, and hard cancellation.

### Cited Findings
**ReConvert / Upsell.com** (Shopify listing now "Upsell.com (ex ReConvert)", rating about 4.8, with about 2% 1-star reviews)
- Charges continuing after uninstall ("uninstalled this app months ago and it's still charging me ~$4.99 a month"). — [Review](https://apps.shopify.com/reviews/1801062)
- Pricing tied to total store order volume rather than app-attributed sales ("unacceptable to charge merchants based on total order volume when your app has had no direct impact"). Others say they "uninstalled… billing situation… would not be sustainable". — [Review](https://apps.shopify.com/reviews/1876789); [Review](https://apps.shopify.com/reviews/1137753)
- Technical complaints: broke Facebook "purchase" tracking, and the upsell page "failed to render 4 out of 5 times" (disputed by the vendor). Support was described as "constant spam… several e-mails a day". — [Review](https://apps.shopify.com/reviews/1807793); [Review](https://apps.shopify.com/reviews/1836604); [Review](https://apps.shopify.com/reviews/1846439)
- All reviews: [Shopify listing](https://apps.shopify.com/reconvert-upsell-cross-sell/reviews?locale=sv); [AppNavigator](https://appnavigator.io/app/reconvert-upsell-cross-sell/reviews/?page=35)
- (The search tool's summary attributed the quotes to these review pages. I did not open each one, so match quote to URL before citing a specific one.)

**Zipify OCU** (from $35/mo, "additional charges may apply", 30-day trial, rating about 4.5–4.7)
- "Far too expensive for larger stores" (July 2026). A percentage of sales is taken even on cancelled or refunded orders (2023, **older**). Cancelling is hard to find (Oct 2026). Charged after uninstalling during the trial (2023). — [2-star reviews](https://apps.shopify.com/zipify-oneclickupsell/reviews?rating=2); [Review](https://apps.shopify.com/reviews/2391964)
- Conversion rate fell after install and recovered after removal. Add-to-cart buttons took over 10 seconds to load. The main item disappeared from carts (2024). Upsells could not be charged. Failed payments were counted as conversions. Some reviewers call it "glitchy, unreliable" but say they have not found a better alternative. — [AppNavigator 2-star](https://appnavigator.io/app/zipify-oneclickupsell/reviews/?rating=2); [Review](https://apps.shopify.com/reviews/1507611); [Review](https://apps.shopify.com/reviews/1598019)

### Inferences
- Outreach angles: "flat or transparent pricing that never scales with your total orders", "no billing after uninstall", "accurate attribution (no failed payments counted)", "no impact on storefront speed". For Zipify users at scale: "lower cost per upsell revenue".
- The reviewers above are themselves a warm target list. Their store names appear on the review pages, so they can be contacted for interviews (with care and transparency).

### Gaps
- No aggregate churn-reason data from the vendors or third parties. Reddit and forum threads on these apps were not retrieved.

## Q7. UK/EU events, late 2026–2027

### Takeaway
eCommerce Expo London has already happened for 2026 (23–24 Sep, ExCeL; free to visitors in past years) and 2027 dates are not yet set. The Delivery Conference is reported for 9–10 Feb 2027 at the Royal Lancaster, London (aggregator data). IRX appears to have dropped its standalone NEC show, and its 2027 format is unclear.

### Cited Findings
- eCommerce Expo 2026: 23–24 Sep 2026, ExCeL London, "10,000+ retailers, brands, agencies". The 2027 edition is listed without dates. — [ExCeL](https://www.excel.london/whats-on/ecommerce-expo-2026); [Retail Gazette](https://www.retailgazette.co.uk/blog/2026/08/ecommerce-expo-unveils-2026-agenda-with-ai-and-growth-in-focus/); [Showsbee](https://www.showsbee.com/fairs/eCommerce-Expo-UK.html)
- The Delivery Conference 2027: 9–10 Feb 2027, Royal Lancaster London, per aggregators (the organiser is ShipStation/Metapack). The organiser has not confirmed. — [Expomap](https://expomap.ru/en/conference/the-delivery-conference/); [ecommercetech.io](https://ecommercetech.io/events/the-delivery-conference)
- IRX: the 2026 show was announced for 19–20 May 2026 at the NEC Birmingham. Aggregators list 2027 as TBD or as 28–29 Apr 2027 (conflicting), and one says IRX has shifted to the eDelivery EXPO plus IRX Digital. — [IRX site](https://www.internetretailingexpo.com/irx-attend/networking); [Showsbee IRX 2027](https://www.showsbee.com/fairs/88375-Internet-Retailing-Expo-2027.html); [Cantonfair](https://cantonfair.net/event/51727-irx-online-retailing-expo)

### Inferences
- Within the late-2026 to early-2027 recruiting window, the main in-person option is the Delivery Conference (Feb 2027). It targets larger and mid-market merchants and is likely a paid ticket, so it suits the smaller Shopify stores less well. Local Shopify meetups and UK merchant meetups found via Meetup/Eventbrite are likely cheaper (not verified).

### Gaps
- No verified Shopify UK meetup schedule, ticket prices for the Delivery Conference, or eCommerce Expo 2027 dates.
