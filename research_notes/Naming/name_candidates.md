# Brand name candidates: in-cart upsell app

Researched 2026-11-25. This list is separate from the fixed list another agent is checking (Nudge, Cartwise, Addly, Plusone, Pairwell, Tuck, ...). None of those names are repeated here.

**Brief:** The app adds a small upsell block to a store's existing cart drawer and cart page. It matches the theme, sets up in 3 steps and links every upsell sale to its real Shopify order. Brand colours: deep green and lime on cream. Each name should be 9 letters or fewer, easy to say for UK and US merchants, and suggest "one more / goes well with / honest".

## How the checks were done

- **Shopify App Store:** I fetched `apps.shopify.com/search?q=NAME` (the result frame, about 24 cards) and looked for the name inside any app name or URL handle. I also checked whether `apps.shopify.com/NAME` exists (404 means no such handle).
  - **Weakness:** the store's search is fuzzy and works on meaning, not exact words. It missed two real apps, **Cartful: Upsell Cart Drawer** and **Goes Well With**, which only turned up in web searches. To cover this gap, every shortlisted name also got a web search, which picks up apps.shopify.com pages.
- **Web / brand:** one web search per name (or per group of names) for SaaS, ecommerce or app brands. Where a name is marked "(known)", the conflict is a well-known brand that I did not search for again.
- **Domains:**
  - `.com` checked with Verisign RDAP. `.app` checked with Google Registry RDAP.
  - `.co` and `.io` checked with WHOIS port 43 (`whois.registry.co`, `whois.nic.io`). I tested the parsing against a made-up domain first.
  - I spot-checked `trimmings.com` and `cherrytop.com` with the Shopify `generate-domain-names` tool. Both came back unavailable, matching the RDAP result.
  - rdap.org was rate-limited (429), so I didn't use it.
  - "avail?" only means the domain is **not registered** at the registry. Premium or reserved pricing is still possible, so confirm with a registrar before relying on it.

Status key: **clear** = no app or brand clash found · **similar** = close name, or same word in an unrelated sector · **taken** = same name in the Shopify App Store or as an ecommerce SaaS brand.

## All 40 candidates

| # | Name | Type | Evokes | App Store | Web / brand | Status |
|---|------|------|--------|-----------|-------------|--------|
| 1 | Andalso | compound | "...and also this" | none | none found | **clear** |
| 2 | Plusly | coinage | plus one | none; *PlusApps* (an upsell developer) nearby | Plusly Calculator (Apple Watch) | clear (minor) |
| 3 | Addsy | coinage | add one | none; *Adsify* (ad tool) sounds close | none | **clear** |
| 4 | Goeswell | compound | goes well with | **"Goes Well With"** app exists (picked product suggestions) | — | **taken** |
| 5 | Sprig | word | small extra, green | none | Sprig UX-research SaaS (known) | taken |
| 6 | Pinch | word | a pinch more | "Super Pinch & Zoom" | many Pinch brands | similar |
| 7 | Handpick | word | curated picks | "Handpicked" app | — | similar |
| 8 | Nibble | word | small extra | **Nibble – AI Negotiation** (Shopify) | — | **taken** |
| 9 | Twofold | word | double up | "Twinfold: Customer Merge" | agencies use the name | similar |
| 10 | Pairup | compound | pairing | **PairUp – Mix & Match** | — | **taken** |
| 11 | Cartmate | compound | cart companion | handle `/cartmate` exists ("Cartmate – Mobile App Builder", no longer available) | — | taken |
| 12 | Tackon | compound | tack on extra | **TackOn: Cart Fees & Surcharges** | — | **taken** |
| 13 | Alongside | word | goes alongside | none | common word, generic | clear (weak) |
| 14 | Trimmings | word | "with all the trimmings" | none | none (Trimsize and Trimly are different) | **clear** |
| 15 | Sidedish | compound | a side with the main | none | Sitedish (restaurant point-of-sale software) | similar |
| 16 | Cartful | compound | full cart | **Cartful: Upsell Cart Drawer** (May 2026, direct competitor) | Cartful quiz SaaS | **taken** |
| 17 | Andthen | compound | and then... | none | AndThen (a16z-backed startup), iOS apps | similar |
| 18 | Fillip | word | a boost | none | Fillip fleet fuel-card SaaS; spelling is ambiguous | similar |
| 19 | Ampersand | word | "&" = goes with | none in search | ampersandlane (Shopify developer), many brands | similar |
| 20 | Amper | coinage | "&" | "MyEra Hamper" (contains the letters only) | Amper Music etc. (known) | similar |
| 21 | Tidbit | word | small extra | none | none specific | clear |
| 22 | Crumb | word | small extra | "Crumbly Breadcrumbs" | — | similar |
| 23 | Truecart | compound | honest cart | none (TrueTrack, TrueMargin nearby) | TrueCommerce (ERP) is close | clear |
| 24 | Clink | word | glasses clinking = pairing | none | several small brands | clear (weak) |
| 25 | Duet | word | pair | **Duet: Product Bundles** | — | **taken** |
| 26 | Sundry | word | extras | none | Sundry clothing brand (known) | similar |
| 27 | Handful | word | a handful more | none | Handful activewear (has its own app) | similar |
| 28 | Cherrytop | compound | cherry on top | none | none found | **clear** |
| 29 | Dollop | word | a dollop more | none | none found | **clear** |
| 30 | Smidge | word | a smidge more | none | none found | **clear** |
| 31 | Withit | compound | "with it" | none | none | clear (weak meaning) |
| 32 | Brimful | word | basket full | none | Brimful water-tracker iOS app | similar (minor) |
| 33 | Relish | word | goes with | **Relish AI Chatbot** (Shopify) | — | **taken** |
| 34 | Seconds | word | going back for seconds | none | — | clear, rejected: "seconds" also means flawed stock |
| 35 | Afters | word | UK for dessert | **Aftersell** post-purchase upsell (same category) | — | similar (high risk) |
| 36 | Morsel | word | small extra | none | Morsel food apps (minor) | clear (minor) |
| 37 | Wingman | word | sidekick | **Wingman** app | — | **taken** |
| 38 | Addfully | coinage | add-ful | none | none | clear (awkward) |
| 39 | Clearcart | compound | transparent cart | **ClearCart-Pro** | — | **taken** |
| 40 | Plusmore | compound | plus more | none | none | clear (generic-ish) |

## Domain checks (12 names)

| Name | .com | .app | .co | .io | .com variants not registered |
|------|------|------|-----|-----|-------------------------------|
| Trimmings | taken | **avail?** | **avail?** | **avail?** | gettrimmings, trimmingsapp, trytrimmings, trimmingshq |
| Cherrytop | taken | **avail?** | taken | taken | getcherrytop, cherrytopapp, trycherrytop, cherrytophq |
| Addsy | taken | **avail?** | taken | **avail?** | getaddsy, addsyapp, tryaddsy, addsyhq |
| Truecart | taken | **avail?** | taken | taken | gettruecart, truecartapp, trytruecart, truecarthq |
| Andalso | taken | taken | taken | taken | getandalso, tryandalso, andalsohq |
| Plusly | taken | taken | taken | taken | pluslyapp, tryplusly, pluslyhq |
| Brimful | taken | taken | taken | taken | brimfulapp, brimfulhq |
| Dollop | taken | taken | taken | taken | dollophq |
| Smidge | taken | taken | taken | taken | smidgehq |
| Tidbit | taken | taken | taken | taken | tidbithq |
| Twofold | taken | taken | taken | taken | none of the 4 tried |
| Alongside | taken | taken | taken | taken | none of the 4 tried |

Every exact `.com` is registered, which is normal for real English words. A brand-plus-prefix `.com` (get-, try-) or `.app` is the realistic choice.

## Top 8 ranking

| Rank | Brand | Listing name (≤30) | Meaning / fit | App Store | Domains | Risks |
|---|---|---|---|---|---|---|
| 1 | **Trimmings** | Trimmings: In-Cart Upsell (25) | "With all the trimmings": the extras that go with the main purchase. Warm and British, and also used in the US (Thanksgiving). Fits green/cream. | clear | .app, .co, .io and gettrimmings.com all not registered | 9 letters (at the limit); could be read as sewing or haircut trimmings; trimmings.com is someone else's |
| 2 | **Cherrytop** | Cherrytop: In-Cart Upsell (25) | "Cherry on top": a small treat added at the end | clear | .app + getcherrytop.com / cherrytopapp.com | Cherry red doesn't match the green/lime palette (a lime-coloured "cherry" might work as a twist); US froyo chain "Cherry on Top" exists |
| 3 | **Addsy** | Addsy: Cart Upsell & Add-ons (28) | "add" + friendly -sy ending; says what it does | clear | .app, .io + getaddsy.com | Sounds like Adsify (ad tool) and has an Etsy feel; people may spell it "Adsy" |
| 4 | **Andalso** | Andalso: Cart Drawer Upsell (27) | "...and also this?" is the upsell in one phrase | clear | only getandalso.com / tryandalso.com | No exact TLD available; may be read as two words ("And Also") |
| 5 | **Smidge** | Smidge: In-Cart Upsell (22) | "A smidge more": small and unpushy, fits a small block | clear | smidgehq.com only | Weak domains; suggests "small" (some may read that as small revenue) |
| 6 | **Dollop** | Dollop: Cart Upsell Block (25) | "A dollop more": playful, British, memorable | clear | dollophq.com only | Weak domains; food or "messy" feel |
| 7 | **Truecart** | Truecart: Tracked Upsells (25) | Carries the honesty/transparency angle (sales tied to real orders) | clear (TrueTrack, TrueMargin nearby) | .app + gettruecart.com / truecartapp.com | "-cart" names are crowded; could suggest a cart *replacement*, which this app is not; TrueCommerce sounds similar |
| 8 | **Plusly** | Plusly: Cart Drawer Upsell (26) | "Plus one" made into a brand | clear | pluslyapp.com / tryplusly.com | PlusApps (an upsell developer) on Shopify; the other agent's list has Plusone; Plusly Calculator app |

### Notes
- **Direct competitors found** (avoid these names and their near forms): Cartful (cart drawer upsell), Goes Well With, Duet (bundles), PairUp (mix & match), TackOn (cart fees), Aftersell, ClearCart-Pro.
- **Before committing:** do a UK IPO and USPTO trademark search on the top 2–3 names, check the domain price at a registrar, and check social handles. None of these were in scope here.
