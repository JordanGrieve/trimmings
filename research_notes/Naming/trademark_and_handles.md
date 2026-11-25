# Trademark, brand and handle vetting: 8 shortlisted names

Researched 2026-11-25. Follows on from `name_candidates.md` and `app_store_taken_names.md`.

> **This is not legal advice.** It is a desk screen to rule names out early. Before filing or launching, get a clearance search from a trademark attorney (UK, US and EU). That search should cover phonetic and conceptual similarity, unregistered (common-law) use, and company registers. None of those were fully covered here.

## Verdict

| Name | Trademark (9/35/42) | Shopify App Store | Wider brand | Handles | Meaning / reading | **Score** |
|---|---|---|---|---|---|---|
| **Trimmings** | No conflicting marks found in US/UK/EU | Clear | Clear | Mixed: `@trimmingsapp` looks free | Good. Mild "offcuts/scraps" reading | **GREEN** |
| **Cherrytop** | No exact mark. Phrase marks for "cherry on top" in 9/35/42 (EU, UK, US) | Clear | Clear | Mixed: `@cherrytopapp` looks free | Good. Red cherry doesn't match the green palette | **AMBER (light)** |
| **Garnish** | No conflicting marks found | Clear | Garnish Music Production (London). Every domain tried is taken | `@garnish` TikTok taken; `@garnishapp` taken (private account) | "Garnish wages" (a court-ordered pay deduction) is a negative money meaning, mostly in the US | **AMBER** |
| **Andalso** | **Identical US application, class 9** (pending) | Clear | LinkedIn `/company/andalso` redirects to another company. No exact domains | Mostly taken | Fine as a phrase, but the one-word spelling is easy to misread | **AMBER** |
| **Lagniappe** | No UK/EU marks. US: several class-35 uses, and "LANYAP AI" (35/42) | Clear | Clear | Mostly taken; `@lagniappeapp` looks free | Hard to spell and say outside Louisiana; most UK/EU merchants won't know it | **AMBER (leaning red)** |
| **Addsy** | **ADSY** registered in the EU (35/42, a marketing-tech firm) and the US (42). Sounds the same. Plus **addly** registered in the EU/UK (9/35/42) | **"Addy" cart app** and **"Addly" bundle app** already listed | Adsify (Shopify ad app) | Exact handles mostly taken | Sounds like "ads" or "Etsy" | **RED** |
| **Nextup** | **NEXTUP** registered in the US (9/42) for sales/CRM software, plus an international registration (WO 1428515, 9/42). More NEXT UP marks in UK 35 and EU 9 | Clear | thenextup.com (sales-floor software), LeagueApps "NXT UP". Next plc is a major UK retailer | Taken | Generic. Doesn't suggest "extra" | **RED** |
| **Truecart** | One letter from **TRUECAR**, which TrueCar, Inc. has registered in US/UK/EU in 9/35/42 | Exact search clear, but… | **"TrueCart Labs" is a Shopify app developer** (ShopBrain, AI product recommendations, launched Jul 2026) | Exact handles taken | Suggests "cart replacement" | **RED** |

### Recommended top 3

1. **Trimmings (GREEN).** No conflicting marks found in classes 9, 35 or 42 at USPTO, UKIPO or EUIPO. The nearest marks are TRIMMINGS (US, jewellery, class 14) and TRIMMING SHOP (UK/WO, haberdashery retail in class 35). Neither is in software. No app, developer or SaaS brand uses the name. `trimmings.app`, `usetrimmings.com` and `gettrimmings.com` are all unregistered. The meaning fits ("with all the trimmings": the extras that complete the main purchase), and it reads well in a listing: **"Trimmings: In-Cart Upsell"**. Downside: the exact `@trimmings` handles are taken on TikTok and LinkedIn, so you'd use `@trimmingsapp`.
2. **Cherrytop (light AMBER).** "Cherrytop" as one word has no marks in any of the three registers. The risk is closeness in meaning to registered "cherry on top" phrase marks:
   - `&cherry on top` (EU 019214971, classes 9/35/42)
   - `Cherry-on-Top` (UK 3779283, includes classes 9 and 35)
   - US CHERRY ON TOP marks for retail services in class 35 (a bookshop and an online pet shop)

   A lawyer could likely get past these with goods descriptions limited to Shopify upsell software, but that needs checking. `cherrytop.app` is unregistered and `@cherrytopapp` looks free.
3. **Garnish (AMBER).** It is the cleanest of the three in the trademark registers, but it has two practical problems:
   - **Meaning:** "garnish" in the US (and in UK legal language) means a court order that takes money from pay. That is an awkward meaning for a revenue app.
   - **Domains and handles:** every domain tried is taken (garnish.com, .app, getgarnish.com, garnishapp.com, trygarnish.com, garnishhq.com). Only `usegarnish.com` is free. `@garnish` and `@garnishapp` are taken on TikTok.

   Choose it only if you're happy with `usegarnish.com`.

**Alternate:** Andalso, if you prefer it to Garnish. The identical US filing (serial no. 50048052, an individual applicant, for dating/social-networking software) is in different goods, but it is the same word in class 9 and could block or complicate a US filing. Watch its status. Its domains are poor (only get-/try- .com variants are free).

**Drop:** Addsy, Nextup and Truecart. Each has a live conflict in software or marketing classes, or a Shopify developer or app with a confusingly similar name.

---

## How the checks were done (and their limits)

| Register | How it was queried | Limits |
|---|---|---|
| **USPTO** | The JSON backend behind tmsearch.uspto.gov (`/prod-stage-v1-0-0/tmsearch`), searching the wordmark field. Live marks only (`alive=true`). Also searched spaced and alternate spellings (e.g. "cherry on top", "next up", "adsy", "lanyap") | Exact or contained words, not a full sound-alike search |
| **UKIPO** | **Not queried directly.** I used TMview, which includes UKIPO (GB) data, filtered to GB, EM (EU) and WO (international registrations), status Filed or Registered | TMview's "basic search" is fuzzy and only the top 60 results per query were read. Check by hand on the UKIPO site |
| **EUIPO** | TMview (`tmdn.org/tmview/api/search/results`), same filter as above | As above. eSearch plus (EUIPO's own search) was not queried |

**Manual check URLs for the founder:**
- UKIPO: https://trademarks.ipo.gov.uk/ipo-tmtext (search by text, choose "Exact" and then "Similar", and filter by classes 9, 35, 42)
- USPTO: https://tmsearch.uspto.gov/search/search-information (use "Live" status, and try `CM:NAME` or a plain wordmark search)
- EUIPO eSearch plus: https://euipo.europa.eu/eSearch/ (search the trade mark name, then filter by Nice class 9, 35, 42)
- TMview (UK, EU and national registers in one place): https://www.tmdn.org/tmview/#/tmview
- WIPO Global Brand Database (to see which countries an international registration covers): https://branddb.wipo.int

**Shopify:**
- Searched `apps.shopify.com/search?q=` for each name and for spaced forms ("cherry on top", "and also", "next up", "true cart").
- Checked the guessable handles: `/NAME`, `/cherry-top`, `/and-also`, `/next-up` and `/true-cart` all return 404.
- Checked developer pages at `/partners/NAME`, `/partners/NAME-labs` and `/partners/NAME-apps`. Only `/partners/truecart-labs` exists.
- Checked Theme Store `/themes/NAME`: all 404.
- Ran a web search for "NAME shopify app".

**Handles:** each was checked with a public request:
- **TikTok:** the profile page's statusCode (0 = account exists, 10222 = private account exists, 10221 = not found).
- **YouTube:** `youtube.com/@NAME` (200 = taken, 404 = looks free).
- **LinkedIn:** `/company/NAME` (200 or a redirect = taken, 404 = looks free).

Each check was tested against @shopify (exists) and a made-up handle (doesn't exist) first. **Instagram and X could not be verified automatically**: Instagram returns the same response for real and fake accounts, and X rate-limited every request (429). Check these by hand: `https://www.instagram.com/NAME/` and `https://x.com/NAME`.

**Domains** were spot-checked with Verisign / Google Registry RDAP (404 = not registered, but premium pricing is still possible).

---

## Per-name detail

### 1. Trimmings: GREEN
- **USPTO (live):**
  - TRIMMINGS, reg. 1576301, F.A.F. Inc., class 14 (jewellery).
  - TASTY TRIMMINGS (pet food, class 31); DANTEX TRIMMINGS and MOMOTARA TRIMMINGS (sewing trims, class 26).
  - The "trimming" (singular) marks in classes 9 and 35 are all unrelated phrases: M&J TRIMMING (haberdashery retail, class 35), XTENDED TRIMMING (electronics, class 9), TOP TRIMMING / ONLY TRIMMING / PACIFIC TRIMMING (trim wholesale, class 35).
  - **None is software or marketing services.**
- **UKIPO / EUIPO (TMview):** no "Trimmings" mark. The nearest are TRIMMING SHOP (UK 3200001 and WO 1553982, a Birmingham haberdashery, classes 6–35 including 9 and 35) and "Xtended trimming" / "trimming free" (electronics, class 9). Unrelated goods.
- **Shopify:** no app, handle or developer. Search returns Trimly DTF (print), Trimsize (size pricing) and AppTrim (app-spend audit). None is an upsell app.
- **Wider brand:** no SaaS, e-commerce or agency brand found. A retailer called "The Trimming Company" shows up in an app review. trimmings.com is registered by someone else.
- **Handles:**

  | | @trimmings | @trimmingsapp |
  |---|---|---|
  | TikTok | taken | free |
  | YouTube | free | free |
  | LinkedIn company | taken (redirects to a showcase page) | free |
  | Instagram, X | not verifiable | not verifiable |

- **Domains:** `trimmings.app`, `usetrimmings.com`, `gettrimmings.com` and `trimmingsapp.com` are unregistered (the last two per the earlier report).
- **Language:**
  - UK: "all the trimmings" means a Christmas or Sunday roast with everything on it. Warm and familiar.
  - US: known from Thanksgiving "trimmings". Pronounced the same as in the UK.
  - Mild negative: "hedge/hair trimmings" means offcuts.
  - EU merchants who speak English as a second language will mostly read it as "trim", meaning cut or reduce, unless the tagline makes the meaning clear.
  - No known rude or awkward meaning in French, German, Spanish, Italian or Dutch.
  - **"Trimmings: In-Cart Upsell"** (25 characters) reads naturally.

### 2. Cherrytop: AMBER (light)
- **USPTO:** no CHERRYTOP or CHERRY TOP marks. Live CHERRY ON TOP marks in our classes:
  - Serial no. 50004384, Cherry On Top Bookshop, classes 35/41 (book retail). Published for opposition.
  - Reg. 6881442, CHERRY ON TOP PET SHOPPE, class 35 (online pet retail).
  - Others are in unrelated classes: 3, 25, 28, 31, 37 and 41.
- **UKIPO / EUIPO:**
  - `&cherry on top`, EU 019214971, zappra UG, **classes 9/35/42**, registered 2025. This is the closest conflict. I couldn't find out what zappra sells.
  - `Cherry-on-Top`, UK 3779283, MHIM Limited, many classes **including 9 and 35**.
  - `CHERRY ON TOP DATING`, UK 4428854, classes 9/42.
  - Also CherryPop (UK, classes 28/41/42, gaming).
  - Plenty of CHERRY marks: Cherry Europe GmbH (keyboards, class 9), Cherry (UK) Ltd (35/42), Cherry Spelglädje (gaming). These are word-root similarity only.
- **Shopify:** no app or handle. The nearest are Cherry List (waitlist, Cherry Systems), Cherrypatch (theme tool), Cheri Wishlist, and the Shopify developer "Cherry Ecommerce Ltd" (Israel).
- **Wider brand:** none in SaaS. "Cherry on Top" is a common name for consumer shops (froyo, bakeries).
- **Handles:**

  | | @cherrytop | @cherrytopapp |
  |---|---|---|
  | TikTok | taken | free |
  | YouTube | taken | free |
  | LinkedIn company | free | free |
  | Instagram, X | not verifiable | not verifiable |

- **Domains:** `cherrytop.app` is unregistered (rechecked today). getcherrytop.com and cherrytopapp.com were unregistered per the earlier report.
- **Language:**
  - "Cherry on top" is understood in the UK and US. Said "CHERRY-top", easy to say.
  - US slang: "cherry" can mean virginity, though "cherry on top" is rarely read that way.
  - "Cherry-picking" is a neutral to slightly negative association.
  - EU: the idiom exists in Dutch (*kers op de taart*) and French (*la cerise sur le gâteau*), so it travels reasonably well.
  - **"Cherrytop: In-Cart Upsell"** reads well. Brand fit: a red cherry clashes with the green/lime palette.

### 3. Garnish: AMBER
- **USPTO:** 24 live GARNISH-containing marks. **None is in class 9, 35 or 42.** They are drinks garnish products (class 29), barware (class 21), clothing (class 25), a salon (class 44), and GARNISH for wine (The Wine Group, class 33).
- **UKIPO / EUIPO:**
  - "Garnish", UK 4381332, classes 2/12/37 (vehicle paint/repair).
  - "The Garnish Gripper", UK 4097979, class 9 (kitchen tool).
  - "Garn-ish", UK 4281451, classes 29/30/**35** (SlickFoods, food).
  - "GARNISH MUSIC PRODUCTION", EU and UK, class 41.
  - Similar-looking marks, all different words: GARNIS (WO 1792846, classes 35/9; a Lithuanian battery maker), VARNISH SOFTWARE (classes 9/42), GARFISH (ByteDance, classes 9/42).
  - No conflict found in our classes.
- **Shopify:** no app or handle. Search returns Burnish (AEO) and Vanish (hide sold-out variants).
- **Wider brand:** Garnish Music Production, a music school in London, LA and NYC. No SaaS or e-commerce brand.
- **Handles:**

  | | @garnish | @garnishapp |
  |---|---|---|
  | TikTok | taken | taken (private account) |
  | YouTube | free | free |
  | LinkedIn company | free | free |
  | Instagram, X | not verifiable | not verifiable |

- **Domains:** garnish.com, garnish.app, getgarnish.com, garnishapp.com, trygarnish.com and garnishhq.com are all registered. **Only `usegarnish.com` is free.**
- **Language:**
  - US: "to garnish wages" means a court order that deducts money from someone's pay. People will make that link for a tool that takes a cut of a sale, and it's the first meaning in finance and payroll contexts.
  - UK: understood mainly as food decoration. The legal meaning exists but is less common.
  - "A garnish" also suggests "decorative and optional", which is not ideal for a revenue tool.
  - French: *garnir* means to fill or stock (fine). Pronunciation is easy everywhere.
  - **"Garnish: In-Cart Upsell"** reads fine.

### 4. Andalso: AMBER
- **USPTO:** **ANDALSO, serial no. 50048052, Andrea Hughes, class 9, "downloadable software for dating and matchmaking; social networking".** New application, not yet examined. This is the same word in the same class, but for unrelated software. It could be cited against a US filing for "downloadable software" in class 9, though probably not against a class 42/35 filing limited to e-commerce. If it registers, it gains priority from its filing date. (Results for "and also" were noise from the description field.)
- **UKIPO / EUIPO:** no ANDALSO mark. The nearest is "Andalö" (drinks, class 33). The many ALSO marks (ALSO Holding AG, IT distribution, classes 9/35/42) differ in their leading part.
- **Shopify:** no app or handle. "Also Bought CBB" is a well-known app with a nearby "also" name.
- **Wider brand:** no product or startup found. But `linkedin.com/company/andalso` redirects to `/company/stungmktg`, which suggests a marketing company once used "andalso" as its LinkedIn address.
- **Handles:**

  | | @andalso | @andalsoapp |
  |---|---|---|
  | TikTok | taken (private account) | taken |
  | YouTube | taken | free |
  | LinkedIn company | taken (redirect) | free |
  | Instagram, X | not verifiable | not verifiable |

- **Domains:** .com, .app, .co and .io are all taken. Only get-/try- .com variants are free.
- **Language:**
  - Clear in English when written "AndAlso" or said aloud. Written "Andalso", it can be misread as "An-dal-so" or as something like "Andalusia" (Spanish *Andalucía*).
  - Non-English EU merchants won't recognise the phrase.
  - **"Andalso: In-Cart Upsell"** works, and the phrase itself is the pitch.

### 5. Lagniappe: AMBER (leaning red on usability)
- **USPTO:** 14 live marks. In our classes:
  - LAGNIAPPE CONSULTING, reg. 8291533, class 35 (business consulting)
  - BEYOND LAGNIAPPE, reg. 7293822, classes 25/35 (clothing retail)
  - AL COPELAND… LAGNIAPPE CLUB, class 35 (restaurant loyalty)
  - **LANYAP AI**, serial no. 99803031, Answering Bureau Inc., **classes 35/42 (SaaS)**. Published for opposition. Phonetically identical to how most people say "lagniappe".
  - Others: bags, cigars, wine, plants, a university (class 41).
  - This is a crowded field, which keeps each owner's protection narrow, but the class 35 consulting mark and the class 42 LANYAP AI mark need an attorney's view.
- **UKIPO / EUIPO:** zero results.
- **Shopify:** zero matches.
- **Wider brand:** no SaaS brand. The word is used a lot by Louisiana businesses.
- **Handles:**

  | | @lagniappe | @lagniappeapp |
  |---|---|---|
  | TikTok | taken | free |
  | YouTube | taken | free |
  | LinkedIn company | taken | free |
  | Instagram, X | not verifiable | not verifiable |

- **Domains:** lagniappe.app and getlagniappe.com are taken. `lagniappeapp.com` is free.
- **Language:**
  - Said "LAN-yap". Most UK and EU merchants won't know it, and many US merchants outside the Gulf South won't either.
  - Hard to spell from hearing it, which hurts word-of-mouth and App Store search.
  - 9 letters.
  - It is the best fit in meaning ("a little something extra with a purchase").
  - **"Lagniappe: In-Cart Upsell"** is fine in writing, but the name is hard to remember.

### 6. Addsy: RED
- **USPTO:** no ADDSY. **ADSY**, reg. 8218431, class 42 (hosting blogs with inserted online ads; programming), an individual owner in Ukraine. The pronunciation is identical.
- **UKIPO / EUIPO:**
  - **ADSY**, EU 019071822, Panda marketing technologies MB, **classes 35/42**. Registered 2024. This is marketing technology, close to our services.
  - **addly**, EU 016643504 and UK 916643504, Sown GmbH, **classes 9/35/38/42/45**.
  - Addly, EU and UK, classes 35/37 (Suzhou AmPro).
  - ADDY.IO, UK, classes 9/38/42.
  - ADDS, UK 3283622, classes 9/35.
- **Shopify:** no exact match, but the `?q=addsy` search shows **"Addy — Free shipping bar cart"** (`/addy-cart-drawer`, a cart-drawer app) and **"Addly Bundle—Frequently Bought"** (`/addly`) as the first two results. Adsify (an ad app, launched Jul 2026) also turns up in web search. A merchant could easily confuse these with Addsy.
- **Handles:** TikTok `@addsy` taken, `@addsyapp` free. YouTube `@addsy` taken, `@addsyapp` free. LinkedIn: both free.
- **Language:** "AD-zee". It sounds like "ads" (advertising) and has an Etsy feel. The spelling is easily mistyped ("Adsy", "Addsie").

### 7. Nextup: RED
- **USPTO:**
  - **NEXTUP**, reg. 5196772, The Next Solutions Inc., **classes 9/42: software for managing a sales team and customer relationships**. Renewal filings accepted.
  - A new NEXTUP application (serial no. 99818951) from the same owner, class 9 (sales/customer-engagement app), at the extension-of-time-to-oppose stage.
  - NEXTUP, LeagueApps (class 35). NEXTUP BRANDS (class 35, branding).
  - NEXT UP / NEXT UP PERFORMANCE (class 9 apps), NXTUP (class 9), AT&T NEXT UP (classes 35/36).
- **UKIPO / EUIPO:**
  - **nextup**, WO 1428515, The Next Solutions, classes 9/42 (an international registration; check which countries it covers on WIPO Brand DB).
  - NEXT UP, UK 4381346 and UK 4241023 (class 35).
  - NEXT UP, EU 018777629 (classes 9/38/41).
  - Separately, "NEXT" is a major UK fashion retailer (Next plc) with registered marks in class 35.
- **Shopify:** no app. Search returns Next-Cart, NextFeed and others.
- **Wider brand:** thenextup.com, sales-floor and customer-handoff software since 2007, with an iOS app. Also a NextUp walk-in waitlist SaaS.
- **Handles:** all four checked are taken (TikTok and YouTube for both `@nextup` and `@nextupapp`). LinkedIn `/company/nextup` redirects to another company.
- **Language:** generic. Reads as "what's next" or "queue", not "add one more".

### 8. Truecart: RED
- **USPTO:** no TRUECART or TRUE CART. But **TRUECAR** is registered five times by TrueCar, Inc. in **classes 9/35/36/42** (e.g. regs. 3759175, 7309565, 6071138). That is an online car-buying marketplace and a well-known brand. TRUECART differs by one letter and sounds very close. Expect objections or opposition, especially in classes 35/42.
- **UKIPO / EUIPO:**
  - TRUECAR: UK 913667621 and 908268179, EU 013667621 and 008268179 (classes 35/42/45), WO 1199505 (classes 9/35/42).
  - **Truekart**, UK 4259970, classes 12/25/37/41/**42**.
  - trueChart (classes 9/42).
- **Shopify:** no "Truecart" app or handle. But **`apps.shopify.com/partners/truecart-labs` exists.** "TrueCart Labs" (support address truecartlabs@gmail.com, site truecartlabs.com, Hingham MA) publishes **ShopBrain: AI Agent & Chatbot**, an AI shopping assistant that recommends products. That is close to upsell. It is also a direct name clash with a Shopify developer.
- **Wider brand:** TrueCommerce (EDI/ERP) is close.
- **Handles:** all four checked are taken (TikTok and YouTube for both `@truecart` and `@truecartapp`). LinkedIn: both free.
- **Language:** clear meaning ("honest cart"), but it suggests a cart replacement, which this app is not. It sounds like "TrueCar".

---

## Next steps for the founder
1. Check Instagram and X by hand for `@trimmingsapp`, `@cherrytopapp` and `@usegarnish` (or `@garnishhq`).
2. Repeat the Trimmings and Cherrytop searches by hand on UKIPO (https://trademarks.ipo.gov.uk/ipo-tmtext) and EUIPO eSearch plus. TMview's fuzzy search may have missed a sound-alike.
3. Look up what zappra UG (`&cherry on top`, EU 019214971) actually sells before committing to Cherrytop.
4. Register the free domains you want (e.g. `trimmings.app`, `usetrimmings.com`) and the handles before announcing anything publicly.
5. Book a trademark attorney's clearance search on the final choice. Consider filing a UK application (and an EU and/or US one) in classes 9, 35 and 42. Shopify app goods are normally described as "software as a service (SaaS) for e-commerce merchants, namely…".
