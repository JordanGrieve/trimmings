# Fact verification: contested Shopify upsell-app claims (checked 24 Nov 2026)

Verdict key: **Confirmed** / **Refuted** / **Still unclear**. Live App Store pages were fetched on 2026-11-24.

## 1. Was ReConvert / Upsell.com delisted around 22 Oct 2026 during the Oct 2026 fake-checkout attack (400+ delistings)?

### Takeaway
**Confirmed in part.** Upsell.com (ex ReConvert) was delisted on about 22 Oct 2026, but it has since been relisted and is live now. The "400+ delistings" figure is accurate as a quote from the Candy Rack/Digismoothie blog. That blog also says, quoting Shopify, that most of those delistings were not for security reasons. Being delisted does not mean an app was compromised.

### Cited Findings
- Digismoothie (the Candy Rack developer) blog "The Shopify checkout hack and what you should do as a merchant" by Tomas Janu, published 22 Oct 2026 and updated 3 Nov 2026. It says "over 400 apps have been delisted in the last week" and gives a table of 24 named apps plus 379 smaller apps (under 100 reviews) delisted 15–22 Oct. The table lists **ReConvert (Upsell.com): delisted Oct 22, relisted: Yes** — [Digismoothie blog](https://www.digismoothie.com/blog/shopify-checkout-hack)
- The same blog quotes Shopify's Atlee Clark: "most of the apps have not been delisted due to the security reasons." It also says some delistings may have been deliberate — [Digismoothie blog](https://www.digismoothie.com/blog/shopify-checkout-hack)
- Timeline in the blog: an engineer spotted a fake checkout on about 10 Oct. Agency clients reported it on 13 Oct, and the malicious script was traced to the **Selleasy** app embed — [Digismoothie blog](https://www.digismoothie.com/blog/shopify-checkout-hack)
- The live listing on 24 Nov 2026 is up. It is titled "Upsell ‑ Post Purchase Upsell" by "Upsell.com ex ReConvert", rated 4.8 from 3,154 reviews, carries the Built for Shopify badge, and shows reviews dated Nov 2026. Pricing: Free up to 50 orders or $50 upsell revenue, then $9.99, $19.99 and $39.99/mo for 51–100, 101–200 and 201–500 orders — [App Store listing](https://apps.shopify.com/reconvert-upsell-cross-sell)
- Secondary reports give different delisting counts: 563 between 14 and 27 Oct from one tracker, 126 (89 dated 15 Oct) from another, and "400+" from Digismoothie. A security post by cside dated 17 Oct describes shoppers being redirected to a fake checkout on a .top domain. Swym reportedly disabled Wishlist Plus on 18 Oct. Shopify published "Securing your app, together" on 20 Oct. These details came from search-result summaries (e.g. [ecommerceparadise](https://ecommerceparadise.com/shopify-app-security-guidance/), [community.shopify.dev](https://community.shopify.dev/tag/app-store/49)) and I did not verify them against primary sources.

### Inferences
- ReConvert's delisting was probably short. Nothing I found links ReConvert to the malicious script, which was traced to Selleasy and also named in Hulk Product Options reports.
- The "400+" number lumps together security delistings and unrelated delistings, so it should not be presented as "400 compromised apps."

### Gaps
- I found no primary Shopify statement giving official delisting counts, and no reason for ReConvert's delisting.
- I did not open Shopify's "Securing your app, together" post. Search snippets say unmigrated apps will be delisted on 1 Jan 2027, but I could not identify which migration that refers to.

## 2. Were Selleasy and Rebuy off the App Store in Oct 2026?

### Takeaway
**Confirmed for both in October.** Selleasy was relisted and is live now. Rebuy is still unavailable as of 24 Nov 2026.

### Cited Findings
- Selleasy's correct handle is `upsell-cross-sell-kit-1`, not `upsell-cross-sell-pro`. Developer: Logbase.
- Digismoothie's table: Selleasy delisted Oct 21, relisted Yes. Rebuy delisted Oct 18, relisted No. Aftersell delisted Oct 21, relisted Yes — [Digismoothie blog](https://www.digismoothie.com/blog/shopify-checkout-hack)
- Selleasy's live listing on 24 Nov 2026 is up with an Install button. It is rated 4.9 from 2,815 reviews, with the latest review dated 23 Nov 2026. Pricing: Free, Starter $9/mo, Pro $29/mo, Max $59/mo, with a 30-day trial — [App Store listing](https://apps.shopify.com/upsell-cross-sell-kit-1)
- Rebuy's live page on 24 Nov 2026 says: "This app is not currently available on the Shopify App Store. If you have support questions, contact Rebuy directly." — [App Store listing](https://apps.shopify.com/rebuy)

### Inferences
- Selleasy was the app the attack was traced to, yet it was relisted and is gaining reviews again. Rebuy has stayed off for more than 5 weeks. That may be a deliberate move or a compliance issue rather than a compromise. Nothing I found explains it.

### Gaps
- I found no reason for Rebuy's delisting and no statement from Rebuy.

## 3. Does Essential Upsell & Cross Sell charge above $2,500/mo attributed revenue (hidden tier or usage charge)?

### Takeaway
**Still unclear, but a usage charge is likely.** The listing's top plan is Growth at $39.99/mo for up to $2,500 additional revenue. The listing also says "usage-based charges" are billed every 30 days and links to a separate "See all pricing options" page. That points to charges above the cap, but I did not confirm the rate.

### Cited Findings
- The live listing handle is `essential-post-purchase-upsell`. The handle `essential-upsell-cross-sell` returns 404. Developer: Essential Bundles & Upsells. Rated 5.0 from 2,524 reviews, launched 10 Jun 2024 — [App Store listing](https://apps.shopify.com/essential-post-purchase-upsell)
- Plans: Free up to $100 additional revenue. Starter $9.99 up to $500. Essential $19.99 up to $1,000, which adds cart offers. Growth $39.99 up to $2,500. The listing mentions "usage-based charges" billed every 30 days, with a "See all pricing options" link — [App Store listing](https://apps.shopify.com/essential-post-purchase-upsell)
- Help docs say the tier is set by **Added Revenue**. For cross-sell, FBT, add-on, pop-up and post-purchase offers, Added Revenue equals the full value of the accepted offer — [Essential docs: metrics](https://essentials-docs.helpscoutdocs.com/article/211-explanation-of-metrics-on-essential-upsell-cross-sell-app)

### Inferences
- With "usage-based charges" plus a separate pricing page, Essential very likely bills more tiers or usage above $2,500 through the Managed Pricing / Billing usage mechanism. Treat "$39.99 max" as unconfirmed.

### Gaps
- I did not fetch the "See all pricing options" page or reviews that mention over-cap charges. The help domain is essentials-docs.helpscoutdocs.com, not help.essential-apps.com. Next step: fetch `https://apps.shopify.com/essential-post-purchase-upsell/pricing` and search reviews for "charged".

## 4. Can a new public app in 2026 still use the Billing API (appSubscriptionCreate with usage / cappedAmount) instead of Managed App Pricing?

### Takeaway
**Confirmed, with conditions.** Shopify App Pricing (Managed) is the default for new public apps. Manual Pricing through the Billing API "remains available for apps that have specific requirements not covered by Shopify App Pricing yet," and the docs give no deprecation date.

### Cited Findings
- shopify.dev says Shopify App Pricing is "the default when you submit a new public app." The Billing API (Manual Pricing) covers one-time purchases and pricing models that Managed pricing does not support, and "remains supported." Existing integrations do not need to migrate. All App Store apps "are required to use a Shopify provided billing solution", and both options count as Shopify billing — [shopify.dev billing](https://shopify.dev/docs/apps/launch/billing)

### Inferences
- A usage or percentage-of-revenue model with `cappedAmount` is a fair case of "a requirement not covered by Shopify App Pricing." A new app could probably justify the Billing API on that basis, but App Review may still push for Managed pricing. The doc does not say whether choosing Manual needs approval.

### Gaps
- I did not review the developer changelog for 2026 changes to Managed pricing's support for usage charges.

## 5. Do Shop Pay express ("Buy with Shop Pay" accelerated button) orders show post-purchase extension pages?

### Takeaway
**Still unclear, and Shopify's docs are ambiguous.** Shopify's limitations table does not name accelerated or express Shop Pay. It does say post-purchase is skipped for wallet and installment services and that the Render target "can't read data" under Shop Pay. Several app vendors' docs say the accelerated Shop Pay button skips the offer, while standard-checkout Shop Pay can still show it. Vendors disagree.

### Cited Findings
- shopify.dev post-purchase limitations: "When buyers check out using Shop Pay, the `Render` extension target can't read data … because the targets are running in different domains." Post-purchase is not shown when "the customer chooses to check out with an installment service or a wallet service" or when "the initial purchase was made with a gift card or any payment method other than a credit card." Orders must come through the Online Store channel. Live stores must request access to post-purchase extensions, which are still labelled beta — [shopify.dev post-purchase](https://shopify.dev/docs/apps/build/checkout/product-offers/post-purchase)
- Vendor docs saying accelerated or express checkouts skip the offer: [AfterSell: why isn't my 1-click offer displaying](https://aftersell.mintlify.app/aftersell/why_isnt_my_1_click_offer_displaying.md); [AfterSell payment methods](https://intercom.help/aftersell/en/articles/8593588-payment-methods); [Devit ReSell: why accelerated checkout might hide your upsell](https://help.devit.software/en/article/why-accelerated-checkout-might-hide-your-upsell-offer-1v00zf7/)
- Vendor docs saying Shop Pay orders can show offers: some say Shop Pay in standard checkout works but express does not. One lists Shop Pay with PayPal, Apple Pay, Google Pay, Amazon Pay and BNPL as blocking. A 1.5-second display window is also cited — [Essential troubleshooting](https://essentials-docs.helpscoutdocs.com/article/87-why-your-post-purchase-offers-aren-t-showing-troubleshooting-guide); [UseAmp](https://help.useamp.com/article/1035-why-is-my-1-click-post-purchase-upsell-offer-not-showing); [Shopify community thread "doesn't show on half your orders"](https://community.shopify.com/t/your-post-purchase-offer-doesnt-show-on-half-your-orders-and-nothing-tells-you-which-half/654652). These claims are summarised from search snippets. I did not read each page in full.

### Inferences
- Shop Pay is technically a wallet, and the accelerated button skips the normal checkout. The most defensible statement is: "accelerated Shop Pay orders usually do not show post-purchase pages, and Shop Pay inside standard checkout sometimes does." A business model built on post-purchase reach should expect a large share of orders to miss the page.

### Gaps
- I did not check Zipify OCU's, ReConvert's or Kaching's docs individually. Shopify has no explicit statement on the accelerated button.

## 6. Shopify Product Network: does it use thank-you / post-purchase placements, and is it US/Canada only?

### Takeaway
**Placement confirmed; geography still unclear.** Shopify says Product Network shows other merchants' products on post-purchase surfaces: the Thank-you and Order status pages. I found no primary source that confirms US/Canada-only, or any 2026 expansion.

### Cited Findings
- Per the Shopify blog in search snippets, merchants can choose surfaces including the Thank-you and Order status pages, and the wider assortment "only shows up on post-purchase placements" — [Shopify blog](https://www.shopify.com/blog/shopify-product-network); [Product Network page](https://www.shopify.com/product-network)
- AdExchanger describes the placements as "fully native product displays" rather than ads — [AdExchanger](https://www.adexchanger.com/commerce/shopify-launches-a-product-network-that-will-natively-integrate-items-from-across-merchants/). Retail Brew covered the launch on 15 Dec 2025 — [Retail Brew](https://www.retailbrew.com/stories/2025/12/15/shopify-rolls-out-advertising-network-for-merchants)
- A separate product, Shop Campaigns, lets host merchants show advertisers' ads on Thank-you and Order status pages — [Shop Campaigns Merchant Terms](https://www.shopify.com/legal/shop-campaigns-merchant-terms). Shop Campaigns has expanded to Germany — [ecommercegermany](https://ecommercegermany.com/blog/shop-campaigns-germany/)
- There is an App Store listing for Product Network with about 50–63 reviews — [App Store](https://apps.shopify.com/product-network)

### Inferences
- Shopify's own network competes directly with third-party upsell apps for thank-you page space.

### Gaps
- I did not verify country availability. Next step: fetch the Product Network App Store listing or help centre page for "available in" or eligibility.

## 7. Built for Shopify requirements (late 2026)

### Takeaway
**Confirmed in part.** The requirements are at least 50 net installs from active shops on paid plans, at least 5 reviews, and a "minimum recent App Store rating" whose value the page does not publish. Performance thresholds also apply.

### Cited Findings
- Section 1.2: at least 50 net installs from active shops on paid plans, at least 5 reviews, and a minimum recent rating with no figure stated. Section 1.1.2: no outstanding Partner Program infractions. Admin LCP ≤2.5s, CLS ≤0.1 and INP ≤200ms at p75, each with at least 100 calls over 28 days. The app may reduce storefront Lighthouse score by no more than 10 points — [shopify.dev BFS requirements](https://shopify.dev/docs/apps/launch/built-for-shopify/requirements)

### Inferences
- "Paid" means the *merchant's Shopify plan* is paid, not that the merchant pays for the app.

### Gaps
- The rating threshold is unpublished. I did not check the BFS changelog for late-2026 changes.

## 8. Shopify's ban on Partners bidding on "Shopify" keywords: exact clause

### Takeaway
**Confirmed.** Partner Program Agreement (last updated 27 Feb 2026), Part A §5.3, clause 2, bans buying PPC keywords that use Shopify trademarks and requires "Shopify" as a phrase-match negative keyword.

### Cited Findings
- §5.3(1): Partners will not "use the Shopify Trademarks or variations or misspellings thereof in Partner's business name, logo, branding, advertising" without express written permission before each use. §5.3(2): Partners will not "purchase or register search engine or other pay-per-click keywords (such as Google Ads), trademarks, email addresses" that use or are confusingly similar to Shopify Trademarks, and "Partners also must add the term 'Shopify' (no quotes) as a phrase-match negative keyword". Part B §4.1 has a parallel ban for referral and affiliate activity — [Partner Program Agreement](https://www.shopify.com/partners/terms)
- The branding help page also bans long-tail terms (e.g. "Shopify dropshipping app") and misspellings. Only top-tier partners can ask their Partner Manager for an exemption — [Shopify branding](https://help.shopify.com/en/partners/partner-program/shopify-branding)
- Forum reports say enforcement is inconsistent — [community.shopify.dev thread](https://community.shopify.dev/t/app-ads-restrictions-is-the-shopify-keyword-not-allowed/26998)

### Inferences
- Phrase-match negative "Shopify" blocks queries such as "shopify upsell app." Paid search must target non-branded terms such as "post purchase upsell app."

### Gaps
- None material.

## 9. UK PECR: cold B2B email to Shopify store owners (sole traders vs limited companies)

### Takeaway
**Confirmed.** You can cold-email limited companies and LLPs, which are "corporate subscribers," without consent, but each email must identify the sender and include an opt-out. Sole traders and ordinary partnerships are "individual subscribers": email marketing to them needs consent or the soft opt-in. UK GDPR still applies to named individuals' data.

### Cited Findings
- The PECR email marketing rule "does not apply to corporate subscribers," and you can send B2B marketing emails to any corporate body. You must say who you are, give an opt-out, and keep a do-not-email list — [ICO B2B marketing](https://ico.org.uk/for-organisations/direct-marketing-and-privacy-and-electronic-communications/business-to-business-marketing/)
- "Sole traders and other types of partnerships are classed as 'individual subscribers'" and are treated like consumers. They need specific consent or the soft opt-in, which requires a previous similar sale and no opt-out — [ICO B2B marketing](https://ico.org.uk/for-organisations/direct-marketing-and-privacy-and-electronic-communications/business-to-business-marketing/); [ICO electronic mail marketing](https://ico.org.uk/for-organisations/direct-marketing-and-privacy-and-electronic-communications/guide-to-pecr/electronic-and-telephone-marketing/electronic-mail-marketing/)
- "The UK GDPR still applies to B2B marketing if you are processing personal data", e.g. jane@company.co.uk — [ICO B2B marketing](https://ico.org.uk/for-organisations/direct-marketing-and-privacy-and-electronic-communications/business-to-business-marketing/)

### Inferences
- Many small Shopify stores are run by sole traders, and you often cannot tell which from the storefront. Check Companies House before emailing. Otherwise cold outreach to UK sole traders is non-compliant.

### Gaps
- I did not check whether the Data (Use and Access) Act 2025 changed PECR B2B rules or fines (it raised PECR fines toward UK GDPR levels). Verify if this matters.

## 10. UK VAT on Shopify app revenue paid out by Shopify: who is the customer?

### Takeaway
**Still unclear.** Shopify staff decline to say, and developers' own accounts conflict (Shopify International Ltd, Ireland, vs Shopify Inc, Canada; Shopify as customer vs merchant as customer). I found no HMRC guidance specific to this.

### Cited Findings
- Developer thread from Jun 2025 to May 2026. The original poster says payouts come from Shopify International Ltd (Ireland). Their tax adviser says merchants are the customers, which would mean VAT by merchant location or OSS. Shopify's help page implies a B2B supply to Shopify under reverse charge. Shopify staff (KyleG) repeatedly declined to confirm either view and pointed to "Taxes on Partner sales" and "Shopify billing and tax responsibilities." An April 2026 Shopify support chat said the partner is "selling your app to Shopify," which is "based in Canada." Staff did not confirm this. Another developer noted that the Partner Agreement has no merchant-of-record or resale language, unlike Apple and Google. The thread is unresolved — [community.shopify.dev](https://community.shopify.dev/t/how-should-we-handle-vat-gst-on-shopify-partner-payouts/16592)
- Merchant-side guides say Shopify bills UK merchants from Ireland under reverse charge, but they do not cover developers — [A2X](https://a2xaccounting.com/ecommerce-accounting-hub/vat-shopify-fees); [Shopify changelog: reverse charge expanded to UK](https://changelog.shopify.com/posts/reverse-charge-expanded-to-the-united-kingdom)
- Another thread on taxes under Managed App Pricing payouts: [community.shopify.dev](https://community.shopify.dev/t/tax-payouts-by-shopify-for-our-shopify-app-using-your-built-in-simple-shopify-app-pricing/36845) (not read in full)

### Inferences
- The common practice among UK developers appears to be treating Shopify (a non-UK entity) as the B2B customer. That makes the supply outside the scope of UK VAT under the general B2B place-of-supply rule, with reverse charge in the customer's country. This is an inference, not confirmed guidance. If HMRC instead treated merchants as the customers, UK merchants would be charged 20% VAT and EU consumers would fall under the non-union OSS rules. The risk is material, so get advice from an accountant.

### Gaps
- I found no HMRC guidance and no accountant write-up for UK developers. I did not read Shopify's "Taxes on Partner sales" help page, which is the next document to check.
