# Cart v1: cost to build, launch and run (excluding hosting, compute and database)

Research date: 2026-11-25. This note updates `reports/Shopify upsell app costs and economics.md`, which covered the earlier post-purchase version, for the **cart-first v1**. In the cart-first v1, a cart drawer or cart page upsell is billed at **1.5% of net upsell sales above $150 a month, capped at $79**. A mature blended ARPU of about **$20–22** comes from `models/build_v3.py`.

**Scope:** Hosting, compute and Postgres are priced in a separate note and are **excluded** from every table here.

**Conventions:**
- **[S]** marks a sourced figure. **[E]** marks my estimate.
- Exchange rates are assumed, not sourced: £1 = $1.30, as in the earlier report, and €1 ≈ £0.87.
- UK prices exclude VAT unless stated.

---

## 0. What changes from the post-purchase report

| Topic | Post-purchase report | Cart-first v1 |
|---|---|---|
| Shopify gatekeeping | Post-purchase extension needed a manual access request, with a risk of months of delay | Not needed. The cart runs on a theme app extension (app embed or block). No access request, and no Plus store needed |
| Testing burden | A handful of checkout surfaces | **Theme diversity.** Every popular theme has a different cart drawer, so you need test themes and spend more support time on theme compatibility |
| Price and ARPU | Tiered plans, ~$35–39 blended ARPU | 1.5% of net upsells, $79 cap, **~$20–22 ARPU** [E, from the model]. Fixed costs therefore weigh roughly twice as heavily per merchant |
| New fee found | Not in the earlier report | **2% UK Regulatory Operating Fee** on app sales to UK-based merchants [S] (section 3) |
| Price changes since that report | — | Intercom Essential is now listed at $19/seat (annual), Xero Ignite rose to £18 in Sept 2026, and 1Password Teams may be rising to $29.95 |

---

## 1. One-off costs

### Cited findings

- **Shopify Partner account:** free to join (general knowledge; I did not re-fetch shopify.com/partners).
- **App Store registration:** **one-time $19 per Partner account**. It isn't needed for custom single-merchant apps [S] ([shopify.dev revenue share](https://shopify.dev/docs/apps/launch/distribution/revenue-share)).
- **Dev stores:** "a free Shopify store". They allow unlimited test orders through the Test payment gateway, unlimited products and up to 10 custom apps [S] ([shopify.dev dev stores](https://shopify.dev/docs/storefronts/themes/tools/development-stores)).
- **Paid themes on dev stores:**
  - Shopify lets a store **trial up to 19 paid themes at once**. Trial themes can't be published without buying them [S] ([Shopify Help: adding themes](https://help.shopify.com/manual/online-store/themes/adding-themes)).
  - Shopify staff confirmed that using a paid theme on a non-transferable developer preview store is allowed [S] ([community.shopify.dev, Aug 2025](https://community.shopify.dev/t/paid-theme-on-a-development-store/20812)).
  - A community answer says buying a theme requires a store on a paid plan, and that trial themes can't have their code edited (not official).
  - **Implication:** you can test your app embed in Impulse, Prestige and Turbo trial previews at **$0**. Buy a theme only if a bug needs the published storefront or the theme's code.
- **Theme prices** (third-party roundups; the live Theme Store wasn't fetched) [S, approximate]:
  - Impulse ~$500 (older listings show $350–380).
  - Prestige ~$400.
  - Turbo is sold direct by Out of the Sandbox, reported at $320–425.
  - Sources: [Omnisend 2026](https://www.omnisend.com/blog/best-shopify-themes/), [Trafik](https://trafik.plus/blog/best-shopify-themes), [Qikify](https://qikify.com/blogs/all-articles/best-converting-shopify-themes), [Charle](https://www.charle.co.uk/articles/best-shopify-themes/).
- **Companies House** (fees from 1 Feb 2026) [S]:
  - Digital incorporation **£100**.
  - Confirmation statement **£50/yr**.
  - Source: [gov.uk](https://www.gov.uk/government/news/companies-house-fees-are-changing-from-1-february-2026).
  - Identity verification for directors and PSCs through GOV.UK One Login is **free**. It became mandatory on 18 Nov 2025 [S] ([gov.uk](https://www.gov.uk/guidance/verifying-your-identity-for-companies-house)).
- **Registered office and service address** (1st Formations; pages are undated) [S]:
  - Registered office **£39/yr**.
  - Director service address **£26/yr**.
  - The London market range is £29–60/yr [S] ([1st Formations](https://www.1stformations.co.uk/registered-office-service/), [service address](https://www.1stformations.co.uk/service-address-service/), [Wezoo](https://wezoo.com/insights/registered-office-address-london)).
- **Trade marks** [S]:
  - **UKIPO:** £205 for one class, +£60 per extra class, from 1 Apr 2026 ([Brodies](https://brodies.com/insights/ip-technology-and-data/uk-intellectual-property-office-to-increase-fees-from-april-2026/)).
  - **USPTO:** **$350 per class** base fee using ID Manual wording. Add **$200 per class** for free-form descriptions and $100 per class if information is missing. In effect since 18 Jan 2025 ([USPTO summary](https://www.uspto.gov/trademarks/fees-payment-information/summary-2025-trademark-fee-changes)).
  - **EUIPO:** **€850** for one class (e-filing), **€50** for the second class and **€150** for each further class ([Austrian Patent Office](https://www.patentamt.at/en/trademarks/apply-for-trademarks/international-trademark/eu-trademark); [Trama](https://www.tramatm.com/en/trademark-questions-and-answers/cost-of-trademark-registration/what-is-the-price-for-2-or-more-trademark-classes-in-the-eu)).
  - Attorney fees are extra and were not researched [E: £300–1,000 per filing].
- **ICO data protection fee** [S]:
  - Tier 1 (micro organisation) is **£52/yr**, or **£47 by Direct Debit**.
  - Tier 2 is £78. Rates have applied since Feb 2025 (SI 2025/63).
  - Sources: [gov.uk consultation outcome](https://gov.uk/government/consultations/data-protection-fee-regime-proposed-changes/outcome/data-protection-fee-regime-government-response), [legislation.gov.uk](https://www.legislation.gov.uk/uksi/2025/63/made).
- **Domain:** Cloudflare Registrar sells at cost, and .com is ~**$10.46/yr** [S, third-party] ([allaboutcookies 2026](https://allaboutcookies.org/cheap-domain-registration); [Cloudflare](https://www.cloudflare.com/products/registrar/)).
- **Logo** [S, secondary]:
  - 99designs contests cost **$249 / $399 / $799 / $1,050**.
  - Fiverr typically costs ~$70 for a standard gig and ~$160 for premium.
  - Sources: [Review42](https://resources.review42.com/how-much-to-charge-for-logo-design/), [Visualping tracker](https://visualping.io/pages/99designs-pricing-alerts-4895752).
- **Legal document generators** [S, third-party]:
  - Termly has a free tier, with Starter ~$10–14/mo.
  - iubenda runs €4.99–79.99/mo.
  - Sources: [xpay Termly](https://www.xpay.sh/saas-pricing/termly-io/), [iubenda](https://www.iubenda.com/en/blog/best-alternatives-to-termly/).
  - Solicitor fixed fees for terms, a privacy policy and a DPA are **£500–1,500** [E, carried over from the earlier report and not re-verified].
- **Business bank** [S, comparison sites]:
  - Starling's business account has **no monthly fee**. A USD sub-account costs £5/mo.
  - Wise Business has no monthly fee, with a £0 or £50 opening fee.
  - Sources: [anna.money](https://anna.money/blog/guides/starling-vs-tide-vs-revolut-business-account/), [Wise](https://wise.com/gb/blog/wise-vs-starling-business-account-uk).

### One-off table

| Item | Lean | Comfortable | Basis |
|---|---|---|---|
| Shopify Partner account | £0 | £0 | general knowledge |
| App Store registration | $19 (£15) | $19 (£15) | [S] |
| Dev stores (several, for theme testing) | £0 | £0 | [S] |
| Test themes (Impulse, Prestige, Turbo) | £0 (dev-store theme trials) | ~$1,220–1,325 (£940–1,020) to own them. Buying needs a paid-plan store, whose plan cost isn't included | [S] approximate prices |
| UK Ltd incorporation (direct, digital) | £100 | £100 | [S] |
| Director ID verification | £0 | £0 | [S] |
| Registered office + service address (year 1) | £0 (use your accountant's address or your home) to £65 | £65 | [S] |
| Accountant onboarding | £0 | £0–300 | [E] |
| Trade mark | UKIPO class 42 only: £205 (or defer: £0) | UKIPO 9+42 £265 + USPTO 2 classes $700 (~£540) + EUIPO 2 classes €900 (~£780) + attorney £0–1,000 | [S] fees, [E] attorney |
| Domain(s) | ~£8 (.com) | ~£15 (.com + .co.uk) | [S] / [E] |
| Logo / brand | £0–55 (DIY or Fiverr) | £190–305 (99designs Bronze or Silver) | [S] |
| Privacy policy, terms, DPA | £0 (free generator plus your own DPA from a template) | £500–1,500 (solicitor) | [S] generators, [E] solicitor |
| App Store listing assets (screenshots, demo video) | £0–230 | £385–2,150 | [E] |
| Business bank / USD account | £0 | £0–50 (Wise opening fee) | [S] |
| **Total one-off** | **~£330–680 (~$430–890)** | **~£3,850–8,100 (~$5,000–10,500)** | |

The ICO fee, confirmation statement and insurance recur every year, so they appear in the monthly table below.

---

## 2. Monthly fixed costs (SaaS, admin, insurance)

### Cited unit prices

| Tool | 2026 price | Source |
|---|---|---|
| Sentry | Developer free (5k errors, 1 user); **Team $26/mo annual ($29 monthly)**, 50k errors; Business $80/$89 | [sentry.io/pricing](https://sentry.io/pricing/) [S] |
| Better Stack (uptime + status page) | Free: **10 monitors + 1 status page**. Responder $29/mo annual ($34 monthly). Extra status page $12–15. Logs 3 GB free, then $0.10/GB (EU) | [betterstack.com/pricing](https://betterstack.com/pricing) [S] |
| Postmark | Free: 100 emails/mo. Basic **$15/10k emails**, Pro $16.50, Platform $18. Overage $1.20–1.80 per 1k | [postmarkapp.com/pricing](https://postmarkapp.com/pricing) [S] |
| Resend | Free: **3,000/mo, but capped at 100/day**. Pro **$20/50k**, $35/100k. Overage $0.90 per 1k | [resend.com/pricing](https://resend.com/pricing) [S] |
| Crisp (per workspace) | Free (2 seats). **Mini $45 (4 seats)**. Essentials $95 (10 seats, AI chatbot). Plus $295. Extra agent $10 | [crisp.chat/pricing](https://crisp.chat/en/pricing/) [S] |
| Intercom | Essential **$19/seat annual, $29 monthly**. Fin **$0.99 per outcome**, 50-outcome monthly minimum. Early Stage program offers up to 93% off | [intercom.com/pricing](https://www.intercom.com/pricing) [S] |
| PostHog | Free 1M events, 5k replays and 1M flag requests a month, then from $0.00005/event (from the earlier report; the live page didn't render this time) | [posthog.com/pricing](https://posthog.com/pricing) [S, earlier] |
| GitHub | Free $0 (2,000 Actions minutes). **Team $4/user/mo** | [github.com/pricing](https://github.com/pricing) [S] |
| Password manager | Bitwarden Teams **$4/user/mo**. 1Password Teams Starter Pack **$24.95/mo for up to 10 users**, possibly rising to $29.95 | [Echai, 10 Nov 2026](https://echai.ventures/explore/compare/1password-vs-bitwarden); [1Password FAQ](https://support.1password.com/cs/business-pricing-faq/) [S] |
| Google Workspace (UK) | Business Starter **£5.90/user/mo** (1-year commitment) or £7 monthly. Standard £11.80 | [Google Workspace UK](https://workspace.google.com/intl/en_uk/pricing/) [S] |
| Accounting software | Xero (from 1 Sep 2026): **Ignite £18, Grow £39**, Comprehensive £55. FreeAgent £33/mo, or **free with a NatWest, RBS, Ulster or Mettle account** | [AccountingWEB](https://www.accountingweb.co.uk/node/230942); [Accounts-OS](https://accounts-os.com/blog/xero-price-increase-2026) [S] |
| Accountant (Ltd) | **£60–150 + VAT a month** | [Sleek](https://sleek.com/uk/resources/cost-of-contractor-accounting/) [S, earlier report] |
| Insurance | PI from **£7.71/mo**; 10% of software developers paid ≤ **£92.56/yr** (Jan–Jun 2026). Cyber add-on £155.84/yr. SaaS with £500k turnover, £1m PI + cyber: **£750–2,500/yr** | [Simply Business](https://www.simplybusiness.co.uk/business-insurance/software-developers-insurance/); [Get Indemnity](https://getindemnity.co.uk/saas-insurance) [S] |
| Statutory | ICO £47/yr (Direct Debit) + confirmation statement £50/yr + addresses £65/yr = **~£13.50/mo** | [S] section 1 |
| AI coding tools | $20–200/mo | [E, earlier report] |

**Live chat expectation:** Crisp's free plan gives you a chat widget in the admin from day one, which covers what merchants expect. Move to Mini ($45) once you need more than 2 seats or want chat history and integrations. Intercom costs more once Fin outcomes start adding up, but check its Early Stage discount.

### Monthly fixed costs by stage (GBP/mo, excluding hosting, compute and DB)

Stage = **paying** merchants. Revenue is shown at the model's ~$20 ARPU.

**Lean**

| Line | Pre-launch | 10 | 100 | 1,000 |
|---|---|---|---|---|
| Sentry | £0 | £0 | £20 (Team) | £20 |
| Uptime + status page (Better Stack) | £0 | £0 | £0 | £22 (Responder) |
| Transactional email | £0 (Resend free) | £0 | £15 (Resend Pro; the free plan's 100/day cap bites) | £15–27 |
| Support chat (Crisp) | £0 | £0 | £0 | £35 (Mini) |
| Product analytics (PostHog) | £0 | £0 | £0 | £0–40 |
| GitHub / password manager | £0 / £0 (Bitwarden free) | £0 | £0 | £0 |
| Google Workspace | £5.90 | £5.90 | £5.90 | £11.80 (2 users) |
| Domain | £1 | £1 | £1 | £1 |
| Accounting software + bank | £0 (FreeAgent via Mettle) | £0 | £0 | £0 |
| Accountant | £0 | £60 | £80 | £150 |
| Insurance | £0 | £8 (PI only) | £21 (PI + cyber add-on) | £63–210 |
| Statutory (ICO, confirmation statement, addresses) | £13.50 | £13.50 | £13.50 | £13.50 |
| AI coding tools | £15 | £15 | £15 | £15 |
| **Subtotal** | **~£35 ($46)** | **~£103 ($134)** | **~£171 ($223)** | **~£386–545 ($500–710)** |
| Support staff (VA, [E]) | £0 | £0 | £0 (founder) | £615–1,155 ($800–1,500) |
| **Total incl. staff** | **£35** | **£103** | **£171** | **~£1,000–1,700 ($1,300–2,200)** |
| MRR at ~$20 ARPU | — | $200 (£154) | $2,000 (£1,540) | $20,000 (£15,400) |
| Fixed cost as % of MRR | — | 67% | 11% | 6.5–11% |

**Comfortable**

| Line | Pre-launch | 10 | 100 | 1,000 |
|---|---|---|---|---|
| Sentry | £0 | £20 | £20 | £62 (Business) |
| Better Stack Responder | £0 | £22 | £22 | £22 |
| Email (Postmark) | £0 | £12 | £12 | £53 (Pro, ~50k) |
| Crisp | £0 | £35 (Mini) | £73 (Essentials) | £73–227 |
| PostHog | £0 | £0 | £0–40 | £40–115 |
| GitHub Team + 1Password Starter | £24 | £24 | £24 | £24 |
| Google Workspace Standard | £11.80 | £11.80 | £11.80 | £24–35 |
| Domains | £2 | £2 | £2 | £2 |
| Xero + Starling USD sub-account | £23 (Ignite) | £44 (Grow) | £44 | £44 |
| Accountant | £100 | £100 | £120 | £150 |
| Insurance (PI + cyber combined) | £0 | £63 | £63–100 | £150–210 |
| Statutory | £13.50 | £13.50 | £13.50 | £13.50 |
| Termly policies | £11 | £11 | £11 | £11 |
| AI coding tools | £100 | £100 | £100 | £100–154 |
| **Subtotal** | **~£285 ($370)** | **~£458 ($596)** | **~£516–593 ($670–770)** | **~£768–1,123 ($1,000–1,460)** |
| Support staff (1–2 VAs, [E]) | £0 | £0 | £0 | £615–2,300 |
| **Total incl. staff** | **£285** | **£458** | **£516–593** | **~£1,380–3,420 ($1,800–4,450)** |

---

## 3. Shopify's cut, payouts and VAT

### Fees on app revenue [S]

- **Revenue share:** **0% on the first $1,000,000 of lifetime gross app revenue**, counted from 1 Jan 2025. **15% above that.** The threshold never resets, is calculated on gross (refunds aren't deducted) and is summed across all linked developer accounts. Developers with $20M+ in prior-year App Store earnings or $100M+ company revenue pay 15% on everything ([shopify.dev](https://shopify.dev/docs/apps/launch/distribution/revenue-share)). There were **no 2026 changes** to the rates. The Feb 2026 Partner Program Agreement update covered AI training on merchant data, agentic checkout and billing disclosure, not the revenue share ([Taylor Sicard](https://taylorsicard.com/blog/shopify-partner-program-agreement-2026)).
- **Processing fee:** **2.9%** of all app billing, plus applicable sales tax, charged separately from the revenue share ([shopify.dev](https://shopify.dev/docs/apps/launch/distribution/revenue-share)).
- **UK-specific fee:** Shopify charges a **Regulatory Operating Fee of 2% on app sales to merchants with a UK business address**. Other rates are Italy 3%, Spain 3% and Türkiye 5%. The fee mirrors each country's Digital Services Tax, has applied since Jan 2022, and appears in the payout CSV ([Shopify Help: Taxes on Partner sales](https://help.shopify.com/en/partners/getting-started/sales-taxes); [shopify.dev changelog](https://shopify.dev/changelog/new-regulatory-operating-fee-field-in-the-partner-payout-and-app-earnings-csv)). It depends on where the **merchant** is based, not where you are based.
- **FX:** payouts are made in USD. Converting to GBP through Hyperwallet costs **0.5%** ([Shopify Help: getting paid](https://help.shopify.com/partners/getting-started/getting-paid)).
- **Effective take before the $1M threshold [E]:** 2.9% + 0.5% FX + 2% × your share of UK merchants (~0.3–0.5% if 15–25% of merchants are UK) ≈ **3.7–3.9%**. After the $1M threshold it rises to about **18.7–18.9%**. At ~$20 ARPU, reaching $1M lifetime takes about 4,200 merchant-years, so it is irrelevant for the first few years.

### Payout method and timing [S]

Source: [Shopify Help: getting paid](https://help.shopify.com/partners/getting-started/getting-paid).

- **Method:** payouts go through **Hyperwallet**, to a bank transfer, wire or PayPal. You set this up in the Partner Dashboard ([Shopify Partners blog](https://www.shopify.com/partners/blog/payout-methods)).
- **Frequency:** twice a month, for balances over **$25**.
  - Earnings from the 1st to the 10th are paid 5 business days after the 15th.
  - Earnings from the 11th to the 5th-last day of the month are paid 5 business days after month-end.
  - Earnings from the last 5 days roll to the following 15th.
- **Hold:** first-time earnings from each new referral are held for 30 days. This hold applies to referral income, not app usage charges.
- **Cash lag [E]:** usage charges are billed on the merchant's 30-day cycle and then paid out up to ~3 weeks later. Expect **~30–50 days** between an upsell sale and the cash reaching you.

### VAT on App Store revenue (UK founder)

The position is **unresolved**, and you need an accountant before your first payout.

- **What Shopify says:** "As a business, you're responsible for collecting and remitting taxes on your sales." Shopify collects and remits app taxes **only where it has a business presence in the merchant's jurisdiction and the local tax body requires it**. Its help page **does not describe Shopify as a marketplace facilitator or deemed supplier** ([Shopify Help](https://help.shopify.com/en/partners/getting-started/sales-taxes)). The Partner Program Agreement says that where Shopify doesn't collect tax, the "Partner is responsible for determining if Taxes are payable" ([Partner terms](https://www.shopify.com/partners/terms)).
- **Shopify support's informal view (April 2026):** "you're essentially selling your app to Shopify, which is based in Canada… The location of the merchants… doesn't matter" ([community.shopify.dev](https://community.shopify.dev/t/how-should-we-handle-vat-gst-on-shopify-partner-payouts/16592)).
  - If that holds, your supply is a **B2B service to an overseas business**, which is outside the scope of UK VAT.
  - Outside-scope supplies **don't count toward the £90,000 registration threshold** (unchanged for 2026/27 ([Avask](https://avask.com/blog/uk-vat-threshold-2026/))).
  - You could still register voluntarily to reclaim VAT on UK costs such as the accountant and Workspace.
- **The opposing view:** a German tax adviser in the same thread argues that **each merchant is the customer**, because the agreement has no resale or merchant-of-record wording. On that view, sales to UK merchants carry UK VAT and do count toward the threshold.
- **Practical point:** at about 15–25% UK merchants, the UK slice of revenue stays below £90k until roughly 1,500–2,500 paying merchants at $20 ARPU [E]. Get a written opinion before then.

---

## 4. Per-merchant variable costs (per paying merchant per month, at ~$20 ARPU)

| Cost | Per merchant/mo | Basis |
|---|---|---|
| Shopify processing 2.9% | $0.58 | [S] |
| Hyperwallet FX 0.5% | $0.10 (or a few cents less if you take USD into Wise and convert there; not verified) | [S] |
| UK Regulatory Operating Fee 2% | $0.40 per UK merchant; ~$0.06–0.10 blended | [S] rate, [E] mix |
| Revenue share | $0 until $1M lifetime, then $3.00 | [S] |
| Transactional email (10–30 emails: onboarding, weekly results, billing alerts) | <$0.03 (Resend ~$0.0004–0.0009/email) | [S] unit price |
| Support, ongoing (10–30 min/mo) | $1.50–6 at an $8–12/hr VA; otherwise founder time | [E] |
| Support, onboarding (0.5–2 hrs per new merchant, because cart-drawer theme compatibility is the main ticket driver) | $4–24 one-off per install | [E] |
| AI chat resolutions (optional) | $0.20–1 (Fin $0.99/outcome × 0.2–1 per merchant) | [S] unit, [E] volume |
| Affiliate share (referred merchants only) | $4–5 (20–25% recurring) | [S] earlier report |
| **Typical total, non-referred** | **~$2.50–8 (12–40% of ARPU)** | [E] |

**Takeaway:** at a $20 ARPU, **support time, not fees, is the variable cost that matters**. Self-serve theme detection, a supported-themes list and a "test on your theme" preview are the cost controls.

Infra cost per merchant is excluded here; it comes from the hosting note.

---

## 5. Acquisition (ranges only)

| Channel | Price inputs | Est. CAC per paying merchant | Source |
|---|---|---|---|
| Shopify Community, Reddit, FB groups, founder-led onboarding | Time only | ~$0 cash; 5–15 hrs/wk | [Shopify Community](https://community.shopify.com/t/struggling-to-get-installs-for-a-shopify-app-any-advice/583477) |
| App Store listing SEO | Time | ~$0 | earlier report |
| Shopify App Store ads | **$5/day minimum**. Median bid $1.10–1.40 and 26.5% click-to-install in the one public dataset. Expect $2–8 CPC on "upsell"/"cart upsell" | **$40–200+** (CPI ~$5–40) | [Shopify](https://www.shopify.com/partners/blog/app-store-ads); [Arvio](https://arvio.a.xyz/blog/shopify-app-store-ads-benchmarks) |
| Prospecting data | StoreLeads $75 (no export) / **$250** / $450 / $950 a month. BuiltWith from $295. Apollo free–$49/user | — | [ColdIQ](https://coldiq.com/blog/storeleads-pricing); [Landbase](https://www.landbase.com/blog/apollo-pricing) |
| Cold email | Instantly ~$38–358/mo + domains/inboxes $20–50. Reply rates 4–8% | **$15–60** | [MarketBetter](https://marketbetter.ai/blog/instantly-pricing-breakdown-2026/); [Moderninbound](https://moderninbound.com/blog/cold-email-for-shopify-app-developers) |
| Content / SEO | $150–600 per article from a freelancer, or ~$0 plus 3–6 hrs if you write it yourself | $50–300 in year 1 | [E] |
| Affiliates / agencies | 20–30% recurring | $90–225, paid from revenue | [Bold](https://boldcommerce.com/shopify/bold-apps-affiliate-program-shopify); [Digismoothie](https://www.digismoothie.com/cs/blog/partner-program) |
| Newsletters | WebRetailer $90 per 1k opens; B2B $50–150 CPM | $100–500+ | [Dupple](https://dupple.com/learn/best-ecommerce-and-retail-newsletters-to-advertise-in) |

**Monthly marketing budget [E]:**
- **Lean:** **$0–300/mo**, made up of founder community work, App Store ads at $5–10/day on long-tail terms once you have 5+ reviews, and StoreLeads Premium.
- **Comfortable:** **$600–1,500/mo**, made up of StoreLeads Pro + Instantly, ads at $15–30/day, and one newsletter test per quarter.

**Unit-economics caveat:** at ~$20 ARPU and ~$15–17 gross profit, a $40–200 paid CAC pays back in 3–13 months. Paid ads only work on long-tail, high-relevance keywords.

---

## 6. Minimum viable spend vs comfortable (excluding hosting, compute and DB)

| | Lean (minimum viable) | Comfortable |
|---|---|---|
| One-off to launch | **~£330–680 ($430–890)** | **~£3,850–8,100 ($5,000–10,500)** |
| Monthly, pre-launch | ~£35 ($46) | ~£285 ($370) |
| Monthly at 10 paying | ~£103 ($134) | ~£458 ($596) |
| Monthly at 100 paying | ~£171 ($223) | ~£516–593 ($670–770) |
| Monthly at 1,000 paying (incl. support staff) | ~£1,000–1,700 ($1,300–2,200) | ~£1,380–3,420 ($1,800–4,450) |
| Marketing/month | $0–300 | $600–1,500 |
| Per-merchant variable | ~$2.50–8/mo (fees ~$0.75 + support) | same |
| **Year 1** (3 months pre-launch, 9 months live ramping to ~100 paying), excl. marketing | **~£1,400–2,300 (~$1,800–3,000)** | **~£9,000–14,000 (~$11,700–18,200)** |
| Year 1 incl. 9 months of marketing | ~£1,400–4,400 | ~£13,200–24,400 |

**What lean gives up:**
- A US/EU trade mark, which leaves only UK protection or none.
- Owned test themes; lean relies on theme trials instead.
- Solicitor-drafted legal documents.
- Paid on-call alerting.
- An Xero-grade bookkeeping setup.

None of these blocks App Store approval. **What lean must not skip:** a privacy policy and the mandatory GDPR webhooks (required for listing), the ICO fee (a legal duty), PI insurance once merchants are live, and an accountant's VAT opinion.

## Gaps

- I didn't open the live Theme Store listings, so theme prices come from 2026 roundups that conflict ($320–500).
- The Shopify Basic plan cost of a paid store needed to *buy* themes was not checked.
- The Hyperwallet GBP bank-transfer fee beyond the 0.5% FX was not confirmed.
- No authoritative HMRC or Shopify ruling exists on VAT for app revenue.
- The PostHog figures are from the earlier report, because the live page didn't render.
- Trade-mark attorney fees, solicitor fees and listing-asset costs are estimates.
