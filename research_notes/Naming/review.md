# Independent review: naming research (Trimmings / Cherrytop / Garnish)

Reviewed 2026-11-25. Scope: re-check the top 3 from scratch, test the researchers' reasoning, and screen up to 5 extra names. Desk screen only, not legal advice.

## How I checked (and what I could not)

| Check | Method | Control |
|---|---|---|
| App Store handles | `apps.shopify.com/<handle>` HTTP status | made-up handle returns 404 |
| App Store search | `apps.shopify.com/search?q=` fetched as the `search_page` Turbo frame; read the ~24 card names | n/a (semantic search, see below) |
| Web / brand | web searches: `"<name>" shopify app`, `"<name>" app software startup` | n/a |
| .com / .app | Verisign RDAP / Google Registry RDAP (404 = not registered) | made-up domain returns 404 |
| .co / .io | WHOIS port 43 (`whois.registry.co`, `whois.nic.io`) | made-up domain returns "not found" |
| USPTO | tmsearch.uspto.gov JSON backend, live marks, wordmark phrase match, flagged classes 9/35/42 | n/a |
| UKIPO / EUIPO | **Not done.** TMview's API rejected automated requests ("Request Rejected"). The researchers' TMview results are unverified by me | n/a |

**Note on rdap.org:** for `.co` and `.io`, `rdap.org/domain/<name>` returns HTTP **404 with "No RDAP service is available"**. That is not "available". A script checking only the status code would wrongly mark every .co/.io as free. The researchers avoided this by using WHOIS. Keep doing that.

## Confirmed

**Trimmings**
- App Store: `/trimmings` and `/trimmings-upsell` 404. Searches for `trimmings` and `trimming` return no app with the word; the results are DTF/gang-sheet/print apps (Trimly - DTF is the nearest). Web search finds no Shopify app, SaaS or startup called Trimmings. The nearest are Trimsize (custom size pricing, launched Nov 2026), StockTrim, TRIMS retail software, and M&J Trimming's shopping app. None is in upsell.
- Domains: trimmings.com **taken**. Not registered: **trimmings.app, trimmings.co, trimmings.io, gettrimmings.com, usetrimmings.com, trytrimmings.com, trimmingsapp.com, trimmingshq.com**. Every option is open, so this is the best domain position of any finalist.
- USPTO: 5 live marks contain TRIMMINGS. Classes 14, 26, 31 and home decor. **None in 9/35/42.** This matches the researchers.

**Cherrytop**
- App Store: `/cherrytop` and `/cherry-top` 404. Search `cherrytop` returns only Cheers Drop and Cheri Wishlist. `cherry top` and `cherry on top` return generic "scroll to top"/pop-up apps. Web: Cherry List (waitlist) and Cherrypatch (theme tool) only.
- Domains: cherrytop.com, **.co and .io taken** (WHOIS). Not registered: **cherrytop.app, getcherrytop.com, usecherrytop.com, trycherrytop.com, cherrytopapp.com, cherrytophq.com**.
- USPTO: CHERRYTOP / CHERRY TOP: 0 live marks. CHERRY ON TOP: 14 live, of which 2 are in class 35: Cherry On Top Bookshop (35/41) and Cherry On Top Pet Shoppe (35). Both are retail, not software. This matches the researchers.

**Garnish**
- App Store: `/garnish` and `/garnish-upsell` 404. Search returns Burnish, Vanish and unrelated apps. No Garnish app.
- Domains: garnish.com, garnish.app, **garnish.co, garnish.io**, getgarnish.com, trygarnish.com, garnishapp.com and garnishhq.com are **all taken**. Only **usegarnish.com** is free. This confirms the researchers, and .co/.io are now confirmed taken too.
- USPTO: 20 live GARNISH marks, **none in 9/35/42**. This matches.

## Errors found

No "clear" claim turned out to be taken. The factual checks hold up. The errors are about completeness and framing:

1. **Garnish "Wider brand" is understated.** The trademark file lists only Garnish Music Production. A web search also finds **Garnish Health** (health cost-sharing, on Product Hunt), **Garnish** (San Francisco on-demand design startup), **Garnish Global** (hospitality training app) and a **Garnish iOS food/drink app** (Jan 2026). None is in Shopify, but the name is crowded for a software brand and SEO for "garnish app" is contested. Combined with no exact domains, Garnish's "AMBER" rating is generous.
2. **Listing-name advice is weak on keywords (see Missed risks #1).** "Trimmings: In-Cart Upsell" was called fine without comparing it to what ranks.
3. **UK/EU trademark coverage is thinner than the summary suggests.** The verdict table says "No conflicting marks found in US/UK/EU". But UKIPO was never queried directly, and TMview's fuzzy search was read only to the top 60 results. I could not reproduce the TMview results (API blocks automated requests). Treat UK/EU as **unverified**.
4. Minor: name_candidates.md says rdap.org was rate-limited. For .co/.io it is actually unusable (no RDAP service), as noted above.

## Missed risks

1. **App Store search keyword.** In searches for `cart upsell`, `in-cart upsell` and `cart drawer upsell`, the top results almost all use the exact phrase **"Cart Drawer Cart Upsell"** or **"Cart Drawer Upsell"** (Kaching, Essent, Upcart, AOV.ai, Rapid, Snap, Amp, Yuko...). "In-Cart Upsell" does contain "cart" and "upsell". But it omits "drawer", the most common merchant phrase, and it is close to the existing **"ICU• In Cart Upsell Cross Sell"** listing. Recommended: **"Trimmings: Cart Drawer Upsell"** (29 characters). Because the app *adds to* the existing drawer rather than replacing it, say "works inside your existing cart drawer" in the subtitle/tagline so merchants don't think it's a drawer replacement. Check Shopify's current listing-name rules before submitting, as Shopify has tightened keyword-stuffing rules before.
2. **"Trim" means cut or reduce.** For an AOV-growth app, the root word suggests the opposite (trimming costs, trimming the cart). The researchers noted this for EU second-language speakers only. It also applies to skim-reading native speakers. The tagline must carry "with all the trimmings" (for example "Everything that goes with it").
3. **"Trimmings" is a merchant product category.** Haberdashery/fashion trims stores are Shopify merchants (for example, The Trimming Company appears in App Store reviews). Brand searches for "trimmings" on Google and in the App Store will be crowded by haberdashery, and the App Store's semantic search currently maps "trimmings" to print/DTF apps. Expect to rank for "Trimmings app" / "Trimmings upsell", not bare "trimmings".
4. **Spelling and length.** 9 letters (at the brief's limit), double "m", and a plural. People will type "trimings", "trimming" or "trimmins". Buy trimming-singular variants only if cheap. At minimum, make sure the App Store listing and site rank for "trimming upsell".
5. **US recognition.** "All the trimmings" is a strong UK idiom. In the US it is mostly a Thanksgiving word. That's still understood, but it is a warm British brand rather than a neutral one. Fine for a UK founder; just be aware.
6. **Cherrytop palette and meaning.** As already noted: a red cherry clashes with green/lime, and "cherry-picking" is a mild negative. One extra point: "Cherry" is a crowded Shopify word (Cherry List, Cherrypatch, Cherry Ecommerce Ltd), so expect some "is this the Cherry app?" confusion.
7. **Garnish negative meaning** (wage garnishment) is worse than "AMBER" implies for a brand built on **trust** and money. For a revenue app it puts "court takes your money" next to "every sale linked to an order".
8. **Semantic search handled? Partly.** Researchers did backstop App Store search with web searches and handle checks (good, and it caught Cartful and Goes Well With). Remaining gap: low-install apps with the word deep in their name can still be missed. Do a final manual App Store scroll and a Google `site:apps.shopify.com "<name>"` just before launch.

## Extra candidates (screened)

Tagalong was already checked by the researchers (taken: TagAlong add-on shipping app). The extras below were not in their lists.

| Name | Idea | App Store (handle / search) | Web | USPTO 9/35/42 | Domains | Verdict |
|---|---|---|---|---|---|---|
| **Moreish** (7) | UK: "so good you want more" (literally the upsell) | 404 / none | no app/SaaS found | none (1 live mark, other class) | .com, .app, .co, .io, get-, -app.com taken; **usemoreish.com free** | Best meaning in UK, but little-known word in the US. Weak domains. **Alternate** |
| **Pairsley** (8) | pair + parsley (green garnish), fits palette | 404 / "Pairly: AI Complete the Look" nearby | no hits; search engines "correct" it to Paisley | none | .com, .app taken; **.co, .io, getpairsley.com, usepairsley.com, pairsleyapp.com free** | Clever, but misread as "Paisley" and close to **Pairly** (a cross-sell app). Drop |
| **Sprigly** (7) | sprig = small green extra | 404 / none | not searched deeply | none in 9/35/42 (1 live mark) | only usesprigly.com free | Close to Sprig (UX SaaS). Drop |
| **Zestly** (6) | lime zest = green, a little extra | 404 / Zesty Options, Zesty Expiry nearby | n/a | n/a | only usezestly.com free | Zesty apps already on Shopify. Drop |
| **Limewedge** (9) | lime on the rim = the finishing extra; on-palette | 404 / none | n/a | n/a | .com/.app taken; getlimewedge.com, uselimewedge.com, limewedgeapp.com free | Long, reads as a drink, says nothing about selling. Weak |

Also screened and dropped quickly (every domain I tried was taken): Parsley, Zest, Kicker, Sprinkle.

**Net:** none of the extras beats Trimmings. Moreish is the only one strong enough to rank, and only as a UK-leaning alternate.

## Final ranked recommendation

| Rank | Brand | Exact App Store listing name | Domain to buy now | Also buy (defensive) |
|---|---|---|---|---|
| **1** | **Trimmings** | **Trimmings: Cart Drawer Upsell** (29) | **trimmings.app** (primary site) | gettrimmings.com (redirect / email); optionally trimmings.co |
| 2 | Cherrytop | Cherrytop: Cart Drawer Upsell (29) | cherrytop.app | getcherrytop.com |
| 3 | Moreish (UK-leaning) | Moreish: Cart Drawer Upsell (27) | usemoreish.com | none available |
| alt | Garnish | Garnish: Cart Drawer Upsell (27) | usegarnish.com | none available; not recommended for a trust brand |

**Why Trimmings stays #1:** it is the only finalist with a clean US register in classes 9/35/42, no Shopify/SaaS namesake, *and* every domain option open (.app/.co/.io/get-/use-). Its risks are about meaning and SEO (trim = reduce; haberdashery noise), and a clear tagline handles them. Garnish drops from #3 because of its domains, the crowded brand and the wage-garnishment meaning.

## Founder checklist

- [ ] **Instagram:** open `https://www.instagram.com/trimmings/` and `/trimmingsapp/` (plus the same for cherrytop/cherrytopapp) by hand. Automated checks can't tell real accounts from missing ones.
- [ ] **X:** open `https://x.com/trimmings` and `https://x.com/trimmingsapp` by hand.
- [ ] Claim `@trimmingsapp` on TikTok, YouTube, Instagram and X, and `linkedin.com/company/trimmingsapp`, the same day you buy the domain.
- [ ] **Buy domains:** trimmings.app + gettrimmings.com at a registrar. First check they are not premium-priced (RDAP shows "not registered" only, not price). Optionally trimmings.co. Do it before telling anyone the name.
- [ ] **UKIPO manual search:** https://trademarks.ipo.gov.uk/ipo-tmtext with "Trimmings", "Trimming" (Exact, then Similar), classes 9, 35, 42. Not verified in this review.
- [ ] **EUIPO / TMview manual search:** https://www.tmdn.org/tmview/#/tmview, same terms and classes.
- [ ] **Attorney clearance** (UK + US, optionally EU): a full search covering sound-alikes and common-law use, and filing advice for class 9/42 (software) and 35. Budget for a UK filing first (cheapest), then a US filing within 6 months to claim priority.
- [ ] **Companies House:** check "Trimmings Ltd" / "Trimmings App Ltd" name availability.
- [ ] **Last-minute App Store check:** search the App Store and Google `site:apps.shopify.com trimmings` again on the day you submit the listing.
- [ ] **Tagline test:** show "Trimmings: Cart Drawer Upsell" plus your tagline to 3-5 merchants (at least one US, one EU) and ask "what does this app do?". If anyone says "cuts costs" or "removes items", strengthen the tagline.
- [ ] Confirm current Shopify App Store listing-name rules (length and keyword use) before submission.
