# Accessibility requirements: admin app, post-purchase page, thank-you blocks

Scope: the three UIs in `docs/ux-design.md` and the mockup `docs/architecture-and-frontend.html`. Nothing is built yet, so this is a requirements and design-change list, not an audit of running code. The baseline is **WCAG 2.2 Level AA**. That is what Shopify says it tests against, and it is a superset of the WCAG 2.1 AA that EN 301 549 V3.2.1 (the EAA's current harmonised standard) uses.

Legend:
- **MUST** = needed for WCAG 2.2 AA conformance, or a Shopify review rule.
- **SHOULD** = strong best practice, AAA, or Shopify guidance that isn't a hard rule.
- *(Inference)* = my reading, not stated by the cited source.

Research date: 24–25 Nov 2026. Legal points are a summary for planning, not legal advice.

---

## 1. Legal applicability summary

### 1.1 European Accessibility Act (Directive (EU) 2019/882)
- **In force for services from 28 June 2025.** Art. 2(2): the Directive "applies to the following services provided to consumers after 28 June 2025", including (f) "e-commerce services". — [EUR-Lex, Directive 2019/882](https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:32019L0882)
- **Definitions** (Art. 3):
  - E-commerce services are "services provided at a distance, through websites and mobile device-based services by electronic means…" at the consumer's request.
  - A service provider is "any natural or legal person who provides a service on the Union market or makes offers to provide such a service".
  - Source: [EUR-Lex](https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:32019L0882)
- **What a checkout must meet** (Annex I):
  - Section III(c): websites must be "perceivable, operable, understandable and robust".
  - Section IV(g)(ii)–(iii): e-commerce must ensure "the accessibility of the functionality for identification, security and payment", and payment services must be perceivable, operable, understandable and robust.
  - A post-purchase page that charges the card is payment functionality. — [EUR-Lex](https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:32019L0882)
- **Technical standard.** Meeting EN 301 549 V3.2.1 (which includes WCAG 2.1 AA) gives a presumption of conformity. One source says V4.1.1 (WCAG 2.2-based) was published in Sept 2026. Another says it isn't cited in the Official Journal yet. — [disabilityworld.org EAA guide](https://www.disabilityworld.org/articles/european-accessibility-act-guide/)
  - *(Inference)* Building to WCAG 2.2 AA covers both versions.
- **Microenterprise exemption** (Art. 4(5)):
  - Microenterprises that provide services are exempt from the service accessibility requirements.
  - A microenterprise "employs fewer than 10 persons and … has an annual turnover not exceeding EUR 2 million" (Art. 3(23), which also allows the balance-sheet route under Rec. 2003/361/EC). — [EUR-Lex](https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:32019L0882)
  - The Irish regulator confirms: "the requirements and obligations of the EAA do not apply to microenterprises providing services". — [CCPC microenterprise guidelines](https://www.ccpc.ie/business/enforcement/accessibility/european-accessibility-act-guidelines-for-microenterprises/)
  - Commentators warn that a growing business shouldn't rely on the exemption. — [Taylor Wessing](https://www.taylorwessing.com/en/interface/2025/accessibility/key-eu-accessibility-act-exemptions-and-the-challenges-they-pose)
- **Other provisions:**
  - Art. 14 allows a documented "disproportionate burden" assessment, renewed every 5 years.
  - Art. 32 allows a transition to 28 June 2030, but only for services that use products already lawfully in use. *(Inference)* A new app launched in 2026/27 can't rely on it.
  - Source: [EUR-Lex](https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:32019L0882)
- **Does it apply to Shopify stores selling to EU consumers?**
  - Vendor and law-firm guides say yes, including non-EU merchants who sell into the EU. The scope covers the cart and checkout. — [Consentmo](https://www.consentmo.com/blog-posts/european-accessibility-act-shopify-merchants-guide), [fudge.ai](https://www.fudge.ai/blog/european-accessibility-act-shopify/), [GT Law](https://www.gtlaw.com/en/insights/2025/7/european-accessibility-act-compliance-what-businesses-in-the-eu-market-need-to-know)
  - Shopify says it works to comply with the EAA "for our e-commerce services" and tests "for WCAG 2.2 Level AA compliance" (statement updated 7 July 2025). — [Shopify accessibility statement](https://www.shopify.com/accessibility)
  - Shopify's Checkout conformance report (March 2026, WCAG 2.0/2.1/2.2 A/AA) says: "Merchants are responsible for assessing and ensuring that their online store is compliant" with the ADA and EAA. — [Shopify Checkout ACR](https://www.shopify.com/accessibility/vpat-checkout)
- **Does it apply to our app's buyer-facing components?**
  - The Directive puts duties on the *service provider*, which here is the merchant. A component supplier like us is not named as an economic operator for services.
  - *(Inference)* Our extension becomes part of the merchant's e-commerce payment flow. If it isn't accessible, a non-exempt EU-selling merchant is non-compliant because of us. In practice the duty reaches us through merchant contracts, procurement questions, App Store review, and reputation. Treat buyer-facing UIs as **in scope**.
  - The merchant admin is B2B, and the EAA covers services "provided to consumers". *(Inference)* The admin is out of EAA scope. Accessibility there is driven by Shopify review rules (BFS 4.1.1 contrast), the UK Equality Act (employees and merchants as service users), and good practice.
- **Accessibility statement.** E-commerce providers must publish information on how the service meets the requirements (Annex V). — [disabilityworld.org](https://www.disabilityworld.org/articles/european-accessibility-act-guide/), [Trusted Shops](https://business.trustedshops.com/blog/european-accessibility-act)
  - *(Inference)* Merchants will ask us for a conformance statement or ACR for our extensions. Plan to publish one, as Shopify does for Checkout.

### 1.2 UK: Equality Act 2010
- s.20/s.29 require service providers to make reasonable adjustments, and this covers websites. The duty is **anticipatory**: providers must think ahead, not wait for a complaint. — [EHRC Services Code, ch. 7](https://www.equalityhumanrights.com/code-practice-services-public-functions-and-associations-chapter-7-disabled-people-reasonable), [Pinsent Masons Out-Law](https://www.pinsentmasons.com/out-law/guides/disabled-access-to-websites-under-uk-law)
- There is no technical standard in the Act and no microenterprise exemption. Reasonableness depends on factors like practicability and the provider's size. The UK has no EAA equivalent for private-sector e-commerce. The 2018 accessibility regulations cover only public bodies. — [Taylor Wessing, UK approach](https://www.taylorwessing.com/en/interface/2025/accessibility/the-uks-regulatory-approach-to-accessibility), [Scope for Business](https://business.scope.org.uk/uk-law-and-digital-accessibility-what-it-means-for-your-organisation/)
- *(Inference)* WCAG 2.2 AA is the practical yardstick a UK court or the EHRC would look to. UK merchants (our launch market, given the GBP mockups) carry the duty. As with the EAA, it reaches us through them.

### 1.3 US: ADA Title III lawsuits
- **2025:** UsableNet counted 5,114 digital accessibility lawsuits, with e-commerce at 69% in its mid-year data. Seyfarth counted 3,117 federal website suits, up 27% on 2024. About 45% targeted companies that had been sued before. — [UsableNet 2025 mid-year](https://blog.usablenet.com/2025-midyear-accessibility-lawsuit-report-key-legal-trends), [UsableNet 2025 year-end](https://info.usablenet.com/2025-year-end-digital-accessibility-lawsuit-report-plain-text), [Newswire summary](https://www.newswire.com/news/digital-accessibility-lawsuits-surge-in-2025-22618502)
- **2026:** Secondary reports put e-commerce at about 78–79% of cases and project around 6,000 suits for the year. The most common lawsuit grounds are the barriers that block completing a purchase, and risk is spreading to checkout flows and forms. These are vendor figures. I couldn't check UsableNet's 2026 PDF directly. — [AudioEye 2026 e-commerce litigation report](https://www.audioeye.com/guides/2026-web-accessibility-ecommerce-litigation-report/), [Equidox 2026 mid-year](https://equidox.co/blog/2026-midyear-accessibility-lawsuits-the-doj-delayed-enforcement-so-plaintiffs-took-action/), [Stacker/KRDO, Oct 2026](https://krdo.com/news/2026/10/15/website-accessibility-lawsuits-are-rising-and-smaller-businesses-are-frequent-targets/), [UsableNet 2026 trends](https://blog.usablenet.com/ada-web-lawsuit-trends-2026)
- **"Widgets":** the lawsuit reports use this word for accessibility *overlays*. UsableNet found that suits were filed against overlay users every month of 2025. — [UsableNet](https://blog.usablenet.com/2025-midyear-accessibility-lawsuit-report-key-legal-trends)
  - *(Inference)* Two lessons. Don't sell or rely on an overlay. Third-party checkout add-ons and pop-ups are part of what plaintiffs test, because they sit in the purchase path. Our post-purchase page and thank-you blocks are exactly that.
- Courts disagree on whether a website alone is a "place of public accommodation". The Eleventh Circuit's *Winn-Dixie* is the main counter-example. E-commerce defendants still get sued and settle. — [UsableNet](https://blog.usablenet.com/2025-midyear-accessibility-lawsuit-report-key-legal-trends)

### 1.4 Bottom line
| UI | EAA | UK Equality Act | US ADA risk | Shopify rules |
|---|---|---|---|---|
| Post-purchase page | **In scope** via merchant (payment step), unless the merchant is a microenterprise | In scope via merchant | High (checkout path) | Native components; App Store 5.8.x |
| Thank-you / order status blocks | **In scope** via merchant | In scope via merchant | High | App Store 5.6.x (incl. no countdown timers) |
| Embedded admin | Out of scope *(inference: B2B)* | Applies (merchants and staff as service users) | Low | BFS 4.1.1 WCAG 2.1 AA contrast, 4.1.2 mobile, 4.2.4 errors, Polaris |

Target **WCAG 2.2 AA for all three UIs**. Publish an accessibility conformance report (ACR) for the buyer-facing extensions.

---

## 2. What Shopify handles vs what we must do

### 2.1 Post-purchase page (post-purchase extension, beta API)
- **Shopify handles:**
  - Components "are rendered natively by Shopify, so you can depend on them to be performant, accessible, and functional." — [UX for post-purchase product offers](https://shopify.dev/docs/apps/build/checkout/product-offers/ux-for-post-purchase-product-offers)
  - The header and footer (we can't change them), colours and fonts through checkout branding, focus styles, control sizes, and native semantics for `Button`, `Checkbox`, `Select`, `TextField`, `Radio`.
- **Components we can use:** `Banner`, `BlockStack`, `Bookend`, `Button`, `ButtonGroup`, `BuyerConsent`, `CalloutBanner`, `Checkbox`, `Form`, `FormLayout`, `Heading`, `HeadingGroup`, `HiddenForAccessibility`, `Image`, `InlineStack`, `Layout`, `Link`, `Radio`, `Select`, `Separator`, `Spinner`, `Text`, `TextBlock`, `TextContainer`, `TextField`, `Tiles`, `View`, `VisuallyHidden`. We can't render raw HTML or ARIA. — [Post-purchase components](https://shopify.dev/docs/api/checkout-extensions/post-purchase/components)
- **Gaps we must work around:**
  - `Button` has **no `accessibilityLabel`** prop. Its only a11y prop is `loadingLabel` (used when the buyer prefers reduced motion). So the visible button text must be the accessible name. — [Button](https://shopify.dev/docs/api/checkout-extensions/post-purchase/components/button)
  - `Text` has `role` values `deletion`, `address`, `abbreviation`, `datetime` and `directional-override`. There is **no status or live-region role**. — [Text](https://shopify.dev/docs/api/checkout-extensions/post-purchase/components/text)
  - The post-purchase `Banner` doc says **nothing about live-region behaviour**. — [Post-purchase Banner](https://shopify.dev/docs/api/checkout-extensions/post-purchase/components/banner)
  - The checkout UI extension Banner (a different API) *is* documented as a live region. — [Checkout UI Banner 2025-07](https://shopify.dev/docs/api/checkout-ui-extensions/2025-07/components/feedback/banner)
  - *(Inference)* We can't add our own `aria-live` for the running total. See R-PP-7.
- **`Checkbox`** supports a visible label (children), `accessibilityLabel` (which hides the children from assistive tech) and `error`. — [Checkbox](https://shopify.dev/docs/api/checkout-extensions/post-purchase/components/checkbox)
- **Still ours:**
  - Text content and its reading order.
  - Heading structure.
  - Alt text.
  - Price semantics (sale vs compare-at).
  - Labels on every control.
  - Making the buyer aware of total changes.
  - Timer behaviour.
  - Error and empty states.
  - Not using colour alone.
  - Language of our copy.
  - Making sure no flow traps or times out the buyer.
- **Shopify's own checkout isn't fully conformant.** Its March 2026 ACR lists *Partially Supports* for 1.3.1, 1.3.2, 2.4.3, 2.5.2, 3.2.2, 3.3.1, 4.1.2 (A) and 1.4.3, 1.4.4, 1.4.11, 2.4.7, 2.5.8, 4.1.3 (AA). It doesn't cover post-purchase or thank-you pages. — [Shopify Checkout ACR](https://www.shopify.com/accessibility/vpat-checkout)
  - *(Inference)* "Shopify renders it" is not proof of conformance. We must test our extension with screen readers ourselves.

### 2.2 Thank-you / order status blocks (checkout UI extensions, web components)
- **Shopify handles:**
  - From API 2025-10, extensions use Polaris web components, described as "native UI elements with built-in accessibility". Extensions can't access the DOM or render arbitrary HTML. — [Checkout UI extensions: web components](https://shopify.dev/docs/api/checkout-ui-extensions/latest/components), [Using Polaris components](https://shopify.dev/docs/api/checkout-ui-extensions/latest/using-polaris-components)
  - Banner is a live region. A `critical` tone is assertive. Other tones are polite. — [Banner](https://shopify.dev/docs/api/checkout-ui-extensions/2025-07/components/feedback/banner)
- **Our job:**
  - Supply `label` and `error` on fields, use correct heading levels, and keep contrast sufficient. — [Using web components (customer accounts)](https://shopify.dev/docs/api/customer-account-ui-extensions/latest/using-web-components)
  - Write accessible names for repeated "Add" buttons, alt text, and the price semantics.
  - Make sure the "quick checkout" handoff is predictable.

### 2.3 Embedded admin (React Router + Polaris web components + App Bridge)
- **Shopify handles:**
  - Polaris targets WCAG 2.1 A/AA. — [Polaris accessibility](https://polaris.shopify.com/foundations/accessibility)
  - App Bridge provides the nav (`s-app-nav`), the Contextual Save Bar, and `s-modal` with focus management.
  - Standard Polaris form fields, buttons, badges and tables come with roles, focus styles and contrast.
- **Our job:** everything custom.
  - The funnel tree.
  - The sentence-style trigger builder.
  - The inline-editable preview replica.
  - Charts.
  - Colour-coded status.
  - A/B result semantics.
  - Any non-Polaris styling.
- **Shopify's app accessibility guidance (best practice, not a numbered rule):**
  - Everything works by keyboard. Focus is visible. Nothing depends on hover.
  - Skip link, `lang`, headings in order, one h1.
  - Tables have a `caption` and `th scope`.
  - Labels on every field. Errors are announced and focus moves to them.
  - `aria-live` for dynamic updates.
  - Price and availability changes from variant selection are announced.
  - Sale and regular prices are distinguishable to screen readers.
  - `prefers-reduced-motion` is respected.
  - Primary touch targets are **≥ 44×44 px**.
  - Source: [Accessibility best practices for Shopify apps](https://shopify.dev/docs/apps/build/accessibility)
- **Built for Shopify rules:**
  - 4.1.1: text must meet WCAG 2.1 AA contrast. Buttons and backgrounds should match the admin.
  - 4.1.2: mobile-friendly, with no page-wide horizontal scroll.
  - 4.2.4: errors are red, inline, and not auto-dismissing. A field highlighted red must have an error message.
  - 4.3.3: red only for errors or destructive actions, and no unnecessary animations.
  - Source: [BFS requirements](https://shopify.dev/docs/apps/launch/built-for-shopify/requirements)
  - BFS has **no keyboard or focus rule**, so those come from WCAG alone.

---

## 3. Per-UI requirements checklist

### 3.1 Buyer post-purchase page (single product and "pick any" 2–6 products)

| ID | Level | Requirement | WCAG 2.2 SC | Who |
|---|---|---|---|---|
| R-PP-1 | MUST | Use only Shopify post-purchase components. No custom-drawn controls (e.g. the mock's `.cb` fake checkbox becomes a real `Checkbox`). | 4.1.2 Name, Role, Value | Us (Shopify renders) |
| R-PP-2 | MUST | Heading structure via `HeadingGroup`/`Heading`: one page-level offer heading ("Complete your brew kit"), each product title a sub-heading in pick-any. | 1.3.1, 2.4.6 | Us |
| R-PP-3 | MUST | Product images: `Image` with alt text taken from the Shopify product media alt. Fall back to the product title + variant. Hero images that repeat the adjacent title may use empty alt. | 1.1.1 | Us |
| R-PP-4 | MUST | Compare-at price: mark the old price with `Text role="deletion"` **and** add `VisuallyHidden` text, e.g. "Was £24.00, now £19.20". Strikethrough alone is visual-only. Shopify's guidance requires sale and regular prices to be distinguishable to screen readers. | 1.3.1, 1.4.1 | Us |
| R-PP-5 | MUST | Every `Checkbox` (pick any) has a label containing the product name and price ("Add Pour-over dripper, £19.20"). Every variant `Select` has a unique label ("Colour for Pour-over dripper"), not just "Colour". | 1.3.1, 2.4.6, 3.3.2, 4.1.2 | Us |
| R-PP-6 | MUST | The accept button's visible text includes the total ("Pay now · £22.40"), since `Button` has no `accessibilityLabel`. The text is Shopify-mandated and translated, never merchant-edited (5.8.x). | 2.4.6, 2.5.3 Label in Name | Us |
| R-PP-7 | MUST (best effort) | **Running total changes.** While `calculateChangeset` runs, set `loading` + `loadingLabel` ("Updating total") on Pay now. When it resolves, update the total line and the button text. Keep the total line directly above the button in reading order. Test with VoiceOver iOS and TalkBack whether `Banner` or another component is announced. *(Inference)* There is no documented live-region capability in the post-purchase API, so full 4.1.3 conformance may depend on Shopify. Record this as a platform limitation in our ACR and raise it with Shopify. | 4.1.3 Status Messages, 3.2.2 On Input | Us + Shopify |
| R-PP-8 | MUST | Changing a checkbox or variant must not move focus, submit, or navigate. It only recalculates. | 3.2.2 | Us |
| R-PP-9 | MUST | Zero items ticked in pick-any: show text "Select at least one item" next to the list, and disable or relabel Pay now. Errors from `applyChangeset` (out of stock, payment failure) use `Banner status="critical"` with a plain-language fix. | 3.3.1, 3.3.3, 4.1.3 | Us |
| R-PP-10 | MUST | **Timer.** See §4.1. Default to static end-date text. No ticking countdown unless it can be hidden. No time limit under 20 h. | 2.2.1, 2.2.2 | Us |
| R-PP-11 | MUST | No information by colour alone. Example: the progress bar (`.bar`, green on pale green at 1.12:1 track contrast) must carry text ("Step 1 of 2") or be hidden with `HiddenForAccessibility` as decorative. | 1.4.1, 1.4.11 | Us |
| R-PP-12 | MUST | Reading order equals visual order: confirmation line → heading → reason → product(s) → price → selector → total → Pay now → Decline → end-date text. | 1.3.2, 2.4.3 | Us |
| R-PP-13 | MUST | Our copy declares its language. If the merchant's copy language doesn't match the checkout locale, fall back to the default translation rather than mixing languages. *(Inference)* We can't set `lang` on parts. | 3.1.1, 3.1.2 | Us |
| R-PP-14 | MUST | The decline path is as easy as accept: same component size, adjacent, plain text, no confirm-shaming. | 2.4.6, 3.2.4 (consistency) | Us (also Shopify UX rule) |
| R-PP-15 | SHOULD | Keep descriptions short. Split long ones into a summary + details. Avoid jargon. | 3.1.5 (AAA) | Us |
| R-PP-16 | SHOULD | Test at 200% text zoom and 320 px width on iOS/Android. | 1.4.4, 1.4.10 | Us (layout by Shopify) |
| R-PP-17 | Shopify | Focus visible, focus not obscured, target size, control contrast, native keyboard operation. | 2.4.7, 2.4.11, 2.5.8, 1.4.11, 2.1.1 | Shopify (verify; their ACR lists partial support for 2.4.7 and 2.5.8 in checkout) |

### 3.2 Thank-you / order status blocks

| ID | Level | Requirement | WCAG 2.2 SC | Who |
|---|---|---|---|---|
| R-TY-1 | MUST | Use Polaris checkout web components (`s-heading`, `s-button`, `s-image`, `s-banner`…). No countdown timers (App Store 5.6.6). | 4.1.2; Shopify rule | Us |
| R-TY-2 | MUST | Block heading (e.g. "Complete your brew kit") at the correct level under Shopify's page heading. Each product row is a list item. | 1.3.1, 2.4.6 | Us |
| R-TY-3 | MUST | Repeated "Add" buttons get unique accessible names ("Add Pour-over dripper, £19.20") via `accessibilityLabel`, keeping the visible word "Add" at the start. | 2.4.6, 2.4.9 (AAA), 2.5.3 | Us |
| R-TY-4 | MUST | Explain before activation that "Add" opens a separate quick checkout as a new order. If it opens a new window or tab, say so in the label. | 3.2.2, 3.2.5 (AAA), 3.3.2 | Us |
| R-TY-5 | MUST | Sale and compare-at prices as in R-PP-4. Alt text as in R-PP-3. | 1.1.1, 1.3.1 | Us |
| R-TY-6 | MUST | Success and failure feedback after adding uses `s-banner` (a live region) with a text tone, not colour only. | 4.1.3, 1.4.1 | Us + Shopify |
| R-TY-7 | MUST | Don't show internal targeting text to buyers ("Shown because: paid with Apple Pay…" in the mock). It's confusing and is merchant-debug data. Keep it to the admin preview. | 3.1.5 / clarity *(inference)* | Us |
| R-TY-8 | SHOULD | Max 6 blocks. Each has a heading so screen-reader users can jump between them. | 2.4.1, 2.4.6 | Us |
| R-TY-9 | SHOULD | Same relative order of any help or contact link across blocks and pages. | 3.2.6 Consistent Help | Us |

### 3.3 Embedded admin app

**General**
| ID | Level | Requirement | WCAG 2.2 SC |
|---|---|---|---|
| R-AD-1 | MUST | Polaris web components for every standard control (`s-page`, `s-section`, `s-button`, `s-text-field`, `s-select`, `s-choice-list`, `s-badge`, `s-banner`, `s-table`, `s-modal`). Use the Contextual Save Bar for Save. Don't draw controls from `<span>`s (the mock's `.btn`, `.chip`, `.in`, `.tabs span` are all spans). | 4.1.2, 2.1.1 |
| R-AD-2 | MUST | One h1 per page (App Bridge title). Sections use h2/h3 in order. Landmarks: nav is App Bridge; main region; skip link if we add our own repeated blocks. | 1.3.1, 2.4.1, 2.4.6 |
| R-AD-3 | MUST | Text contrast ≥ 4.5:1 (≥ 3:1 for large text). UI boundaries, focus rings and chart marks ≥ 3:1. Minimum text size 12 px. The mock uses 9.5–10.5 px. | 1.4.3, 1.4.11; BFS 4.1.1 |
| R-AD-4 | MUST | Visible focus on every interactive element. Ring ≥ 2 px with ≥ 3:1 contrast (Polaris default). Focus must not be hidden behind the Contextual Save Bar or the sticky editor header (use `scroll-margin`). | 2.4.7, 2.4.11; SHOULD 2.4.13 (AAA) |
| R-AD-5 | MUST | Targets ≥ 24×24 CSS px, or spaced so a 24 px circle doesn't overlap a neighbour. Aim for 44×44 on primary actions (Shopify guidance). The mock's chips (~20 px tall) and small preview tabs (~21 px) fail. | 2.5.8 |
| R-AD-6 | MUST | Reflow to 320 px. The 3-column editor (tree / pane / preview) stacks, with the preview behind a "Preview" toggle on narrow screens. No page-wide horizontal scroll (BFS 4.1.2). | 1.4.10, 1.4.4 |
| R-AD-7 | MUST | Errors inline next to the field, red + icon + text, linked via `error` prop. Never auto-dismissed. Focus moves to the first error on save. | 3.3.1, 3.3.3, 4.1.3; BFS 4.2.4 |
| R-AD-8 | MUST | Async results (save done, test order placed, detection ticked, CSV exported) announced via a toast or banner live region. | 4.1.3 |
| R-AD-9 | MUST | Respect `prefers-reduced-motion` for chart animations and preview transitions. No auto-moving content. | 2.2.2, 2.3.3 (AAA) |
| R-AD-10 | SHOULD | Help link in the same place on every page. | 3.2.6 |

**Home: checklist and "Is it working?" status**
| ID | Level | Requirement | SC |
|---|---|---|---|
| R-AD-11 | MUST | Status dots (`.st i.g/.y`) carry a text state + icon: Polaris `s-badge tone="success"` "Working" / `tone="warning"` "Needs attention". Colour is a redundant cue only. | 1.4.1, 1.3.1 |
| R-AD-12 | MUST | Checklist items are a list. Each state is in text ("Done · Detected", "To do"), not only ✓ or strikethrough. Struck-through muted text must still meet 4.5:1. The "fix" and "Review funnel →" links get descriptive names ("Fix manual payment capture"). | 1.3.1, 1.4.1, 1.4.3, 2.4.4 |
| R-AD-13 | MUST | KPI deltas (▲ 12% / ▼ 3%) get text: "up 12% vs previous 30 days". Don't make "down" red unless it's an error (BFS 4.3.3). Use neutral or subdued tone. | 1.4.1, 1.3.1 |

**Funnel editor: tree**
| ID | Level | Requirement | SC |
|---|---|---|---|
| R-AD-14 | MUST | Keyboard path through the tree. See §4.3 for the recommended pattern. Each node is reachable and selectable with Tab/Enter or arrow keys. The selected node is exposed (`aria-current="true"` or `aria-selected`). | 2.1.1, 2.4.3, 4.1.2 |
| R-AD-15 | MUST | Each node's accessible name states its position and branch: "Offer 2, after Offer 1 accepted: Gift wrap £2, 42 shown, 31% accepted". "Accepted" and "Declined" stay as **text** labels, not colour-only lanes. | 1.3.1, 1.4.1 |
| R-AD-16 | MUST | No dragging needed. Add, move and delete steps with buttons ("Add step after accept", "Move up", "Delete"). If drag-to-reorder is added later, keep the buttons. | 2.5.7 Dragging Movements |
| R-AD-17 | MUST | "A/B running" badge: text badge, ≥ 12 px, not just primary-coloured 9.5 px text. | 1.4.3, 1.4.1 |
| R-AD-18 | MUST | After selecting a node, focus stays on the node and the right pane updates. Announce "Editing Offer 2" via a live region, or move focus to the pane heading only on explicit "Edit". | 3.2.1, 4.1.3 |

**Funnel editor: tabs, sentence triggers, offer settings**
| ID | Level | Requirement | SC |
|---|---|---|---|
| R-AD-19 | MUST | Triggers / Offer / Design / A/B test use Polaris tabs if available. Otherwise use the WAI-ARIA tabs pattern (`tablist`/`tab`/`tabpanel`, arrow keys, `aria-selected`). The selected state can't rely on a coloured underline alone. Add weight change + `aria-selected`. | 4.1.2, 1.4.1, 2.1.1 |
| R-AD-20 | MUST | Sentence-style trigger rows: each inline field has its own label ("Order condition: product", "Subtotal at least, GBP"). Wrap the sentence in a `fieldset` with a `legend` ("Rule 1"). The sentence must read correctly in linear screen-reader order. | 1.3.1, 3.3.2, 4.1.2 |
| R-AD-21 | MUST | Chip groups (Product source, Price type) become radio groups (`s-choice-list`) or a segmented control with `aria-pressed`. The selected chip gets a checkmark or text, not border colour only. | 4.1.2, 1.4.1 |
| R-AD-22 | MUST | Running A/B arms are read-only: disabled fields with explanation text, linked via `aria-describedby` ("Running arms can't be edited. Duplicate this arm to change it."). | 3.3.2, 4.1.2 |

**Funnel editor: inline-editable live preview**
| ID | Level | Requirement | SC |
|---|---|---|---|
| R-AD-23 | MUST | **Non-inline fallback.** Every inline-editable slot (headline, banner, body lines, discount wording) also appears as a labelled `s-text-field` in the Design tab, bound to the same value. Inline editing is an enhancement. The form is the accessible path. See §4.4. | 2.1.1, 3.3.2, 4.1.2, 2.5.7 |
| R-AD-24 | MUST | If we keep `contenteditable`: each editable region has `role="textbox"`, an accessible name ("Headline, editable, 60 characters max"), `aria-multiline` as needed, and is in Tab order. Enter commits (single line). Esc cancels and restores. There's a visible focus and "editing" outline. Paste is sanitised to plain text. | 4.1.2, 2.1.1, 2.1.2, 2.4.7 |
| R-AD-25 | MUST | The fake buyer buttons in the preview (Pay now / Decline) aren't operable. Render them non-focusable (`inert` or `aria-hidden` with no tabindex) and expose the preview as a labelled region "Buyer page preview (approximate)", so keyboard users don't Tab through dead controls. | 2.4.3, 4.1.2 |
| R-AD-26 | MUST | The lock indicator is an icon with text ("Locked by Shopify"), not the 🔒 emoji alone. Locked text isn't focusable as editable. A tooltip or description explains why. | 1.1.1, 1.3.1 |
| R-AD-27 | MUST | Character-limit counter and "wraps badly on mobile" warning are announced politely (`aria-live="polite"`) and tied to the field via `aria-describedby`. | 4.1.3, 3.3.1 |
| R-AD-28 | MUST | Mobile/Desktop switch and language switcher are labelled button groups with `aria-pressed`, or a select. | 4.1.2 |
| R-AD-29 | SHOULD | The preview replica reproduces the buyer page's real semantics (headings, alt), so merchants can check alt text. Show product alt text next to the image in the preview. | 1.1.1 (merchant awareness) |

**A/B results and analytics**
| ID | Level | Requirement | SC |
|---|---|---|---|
| R-AD-30 | MUST | Results table: `s-table` or `<table>` with `caption` ("Offer 1 test, day 12 of about 18"), `th scope="col"`, row headers for arm names. | 1.3.1 |
| R-AD-31 | MUST | Significance is stated in **text**, not green: a "Result" column reads "Not enough data", "Leading (not significant)", "Winner (95% probability to beat A)" or "No difference". "71% (early)" must not be green before significance. *(Inference)* Green implies "winner". | 1.4.1, 1.3.1 |
| R-AD-32 | MUST | "Make B the default" uses a real `disabled` state with visible reason text ("Available when each arm has 300 orders and 7 days"). Not `opacity:.5` on a span. | 4.1.2, 3.3.2 |
| R-AD-33 | MUST | Every chart has (a) a text summary of the key takeaway, (b) a "View as table" toggle or an adjacent data table, and (c) direct labels (category name + value as text), so colour isn't needed to match bars to legends. | 1.1.1, 1.4.1, 1.3.1 |
| R-AD-34 | MUST | Chart marks (bars, lines, funnel nodes) have ≥ 3:1 contrast against the background and the track. Gridlines and decorative fills are exempt. Tiny bars (e.g. 3%) keep a minimum visible width and always show the value text. | 1.4.11 |
| R-AD-35 | MUST | Interactive charts (the clickable funnel filter) are keyboard-operable buttons with names ("Filter by Offer 2, 42 shown"). Tooltips appear on focus as well as hover, are dismissible with Esc, and stay while hovered. | 2.1.1, 1.4.13 |
| R-AD-36 | MUST | Billing ledger: table semantics as R-AD-30. Negative amounts shown with a minus sign **and** a text status ("Refund reversed"), not colour. | 1.3.1, 1.4.1 |
| R-AD-37 | SHOULD | CSV export link names what it exports ("Export billing ledger CSV, last 30 days"). | 2.4.4 |

---

## 4. Design changes to the current mockup

### 4.1 Timers (post-purchase page)
Current state:
- The mock shows "Offer ends 8 Dec, 23:59" (static), and the editor has "Timer: until end date (real)".
- The schema allows `countdown in ('none','until_ends_at','session_expiry')` (`docs/architecture.md`).

WCAG background:
- **2.2.1 Timing Adjustable** applies to any time limit "set by the content". You must be able to turn it off, adjust it (×10), or extend it (warning + ≥ 20 s). The exceptions are real-time events (an auction), "essential" limits, and limits **longer than 20 hours**. — [Understanding 2.2.1](https://www.w3.org/WAI/WCAG22/Understanding/timing-adjustable.html)
- **2.2.2 Pause, Stop, Hide**: "any auto-updating information that (1) starts automatically and (2) is presented in parallel with other content" needs a way to pause, stop, hide, or control its update frequency. There's no 5-second exception for auto-updating content. — [Understanding 2.2.2](https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html)
  - *(Inference)* A ticking hh:mm:ss countdown counts as auto-updating content.

Changes:
1. **Default display = static date text**, e.g. "Offer ends Mon 8 Dec at 23:59 GMT". Use `Text role={{type:'datetime', machineReadable:'2026-12-08T23:59:00Z'}}`. This satisfies 2.2.2 (nothing updates) and avoids screen readers re-reading a ticking value.
2. **Drop `session_expiry`**, or enforce ≥ 20 h.
   - A merchant-chosen short session timer (e.g. 10 minutes) is a content-set time limit. It isn't "essential": the offer works without it. It isn't real-time like an auction.
   - So it would need turn-off, adjust or extend controls. We can't build those well with post-purchase components, and they would undermine the point of the timer.
   - It also conflicts with our own no-fake-urgency stance (DMCC/CMA, App Store).
   - `until_ends_at` with an end time more than 20 h away falls under the 20-hour exception. If the end time is under 20 h away when the page renders, show the date text but **don't enforce expiry while the buyer is on the page**: honour the offer if they accept after the end. *(Inference: this keeps it within 2.2.1 without an extend dialog.)*
3. If a live countdown is ever offered:
   - Update at most once a minute ("Ends in 3 h 12 min").
   - Wrap the ticking part in `HiddenForAccessibility`, with a static `VisuallyHidden` end time for screen readers.
   - Provide a "Hide timer" plain `Button`.
   - Never auto-redirect on expiry.
4. Thank-you blocks: **no timers at all** (App Store 5.6.6). Admin preview: show the timer as static text too.

### 4.2 Colour-only status (admin Home and elsewhere)
- Replace the `.st i.g/.y` dots with Polaris badges that carry words: "Working", "Needs attention", "Off". Keep the icon. Example: "⚠ Needs attention: Manual payment capture is on. Fix manual capture."
- KPI arrows: add text and use neutral tone for decreases (BFS 4.3.3 reserves red for errors and destructive actions).
- Funnel tree "Declined" label is currently `color: var(--destructive)` (red). Change it to neutral text plus an icon. Declining is not an error, and red would break BFS 4.3.3. Keep "Accepted" and "Declined" as words.
- Billing ledger "Charged" is green while "Refund reversed" is plain. The status text already carries the meaning, so make the colour optional and consistent.
- Selected chips and tabs (border and underline colour only): add a checkmark or bold weight plus `aria-selected` or `aria-checked`.

### 4.3 Keyboard path through the funnel tree
Recommended v1 pattern: a **nested ordered list of buttons** rather than an ARIA `tree`. It's simpler and robust with screen readers. Use the full `tree` pattern only if we add expand/collapse.

```
<nav aria-label="Funnel steps">
  <ol>
    <li><button aria-current="true">Offer 1 — Dripper 20% off vs Brew kit (A/B running)</button>
      <ol>
        <li><span>If accepted:</span> <button>Offer 2 — Gift wrap £2</button></li>
        <li><span>If declined:</span> <button>Downsell — Filters ×100, 30% off</button></li>
      </ol>
    </li>
    <li><button>Thank-you fallback — if the post-purchase page didn't show</button></li>
  </ol>
  <button>Add step…</button>
</nav>
```
- Tab moves through nodes in tree order: parent, then accept branch, then decline branch, then fallback, then "Add step". Enter selects a node and loads it in the pane. Focus stays on the node.
- Provide a "Skip to step settings" link (or a heading jump) so keyboard users needn't Tab back through the tree.
- Per-node action menu ("…" button): Add accept branch / Add decline branch / Duplicate / Delete. The menu follows the Shopify dropdown rules: `aria-expanded`, Esc closes and returns focus. — [Shopify app a11y best practices](https://shopify.dev/docs/apps/build/accessibility)
- If we upgrade to `role="tree"` later, follow the [WAI-ARIA APG Tree View pattern](https://www.w3.org/WAI/ARIA/apg/patterns/treeview/): arrow keys, Home/End, one tab stop, `aria-level`, `aria-expanded`, `aria-selected`.
- Analytics funnel tree (numbers on nodes): use the same structure, with numbers in each button's text. It doubles as the chart's text alternative.

### 4.4 Preview editing with a non-inline fallback
- The Design tab lists every editable slot as a labelled text field: "Headline (max 60)", "Banner", "Body line 1…", "Discount wording". Each has a character counter and a per-language switcher. **This is the primary, fully accessible editing path.**
- Clicking text in the preview focuses the matching Design-tab field (or edits in place for pointer users). Both write the same value, and the Contextual Save Bar appears.
- Inline-editable preview regions follow R-AD-24. Non-editable preview content is inert, and locked items show "Locked by Shopify" text instead of only 🔒.
- Update the note under the preview to: "Click or press Enter on highlighted text to edit, or use the fields in the Design tab." Don't rely on "Click headline".

### 4.5 A/B results: significance not by colour
- Add a "Result" text column and a summary sentence above the table, e.g. "No winner yet. B leads A (71% probability), but each arm needs 300 orders and 7 days. About 6 more days."
- Remove the green `ok` class from "71% (early)". Use colour (if at all) only for a declared winner, together with a "Winner" badge.
- Add a `caption`. Add text for the holdout arm ("Holdout: no offer shown").
- "Make B the default" becomes a real disabled button with a reason.
- Don't express probability as a coloured bar without the number.

### 4.6 Charts ("Why orders couldn't see post-purchase")
- Each bar row already has a text label and a percentage. Keep both. Bars use one colour (not 5 categorical colours), since the labels identify them. That removes colour-matching and contrast risk.
- Ensure bar vs track contrast ≥ 3:1 (the current track uses `--secondary`, so check it).
- Add a heading, a one-line takeaway ("Apple/Google Pay is the biggest reason: 21% of orders"), and a "View as table" option.
- Mark up the row group as a list or table, not divs.

### 4.7 Buyer mock specifics
- **Pick-any `.cb` boxes:** these become Shopify `Checkbox`. In our admin replica, the box border `#bbb` on white is **1.92:1**, below the 3:1 for 1.4.11. Use ≥ `#767676` or Shopify's actual token.
- **Compare-at grey `#888` on white is 3.54:1:** fails 4.5:1 for 11–13 px text. On the real page Shopify's `subdued` style decides. In our replica and thank-you blocks, use subdued tokens and add the "Was … now …" hidden text.
- **"✓ Order confirmed" green `#1a7f4b` on white is 5.02:1:** passes. Keep the ✓ decorative (hidden) and the words visible.
- **Running total:** place it immediately above Pay now and repeat it in the button text (R-PP-6/7). Disable Pay now with `loadingLabel` while recalculating.
- **Variant select in pick-any** (the mock shows "Stone ▾" inline in muted text): a real labelled `Select` under each ticked product. Disabled (or hidden) when the product is unticked, with the label still unique.
- **Thank-you "Add" buttons:** unique `accessibilityLabel`. Size ≥ 24 px (the mock is ~7 px padding at 12 px, so check). Remove the "Shown because…" line from the buyer view.

### 4.8 Admin mock specifics
- Replace the span-based `.btn`, `.chip`, `.in` and `.tabs span` with Polaris components.
- Raise the 9.5–11 px text (`.abt`, `.node small`, `.tag`, `.lbl`) to ≥ 12 px.
- Remove the emoji 🔒 from button text in the preview. Use a Polaris lock icon with text.
- Note: the HTML mockup isn't production code, but its SVG diagram has `role="img"` with a minimal label. If the doc ships to merchants or reviewers, give the architecture diagram a longer description.

---

## 5. Testing and acceptance
- **Automated:**
  - Run axe-core / Lighthouse in CI on admin pages (Playwright + `@axe-core/playwright`).
  - Run axe on the admin preview replica as well.
  - Automated tools find only part of the issues. A score of 100 is not conformance.
- **Manual, per release:**
  - **Keyboard only:** admin editor (tree → pane → preview → save), post-purchase (tick, select variant, Pay now / Decline), thank-you Add.
  - **Screen readers:** VoiceOver iOS Safari and TalkBack Chrome (buyer pages are mostly mobile), NVDA + Chrome on desktop for the admin. Specifically check the running-total announcement (R-PP-7).
  - 200% zoom / 320 px reflow. Windows High Contrast / forced colours for admin charts and status badges. `prefers-reduced-motion`.
- **Deliverables:**
  - An ACR/VPAT (WCAG 2.2 A/AA) for the post-purchase and thank-you extensions, listing platform-dependent items (focus, target size, live regions) as "Supported via Shopify components" or "Partially supported: platform limitation".
  - Accessibility notes in merchant docs: write alt text on products, keep copy short, don't set short timers.

---

## 6. Open questions / gaps
1. **Live regions in post-purchase:** Does the post-purchase `Banner` (or any component) announce updates? It isn't documented. A spike is needed: build a pick-any prototype and test with VoiceOver and TalkBack.
2. **Does Shopify impose its own time limit on the post-purchase page** (changeset token or session expiry)? If so, that is outside our control (2.2.1 excludes limits not set by the content author). Confirm the duration.
3. **Is there a Polaris web component for tabs and for charts in the 2026 admin?** I didn't verify the component list. Check before building custom ARIA tabs or charts.
4. **EN 301 549 V4.1.1 citation status** in the Official Journal. One source says it was published Sept 2026, another says it isn't cited yet.
5. Which national EAA enforcement rules (e.g. Germany's BFSG) treat third-party component suppliers. I found no source naming app vendors directly. A paywalled Bird & Bird guide on platforms wasn't readable.
6. The UsableNet 2026 mid-year primary PDF wasn't read. The 2026 figures here come from secondary summaries.

## Sources
- EU Directive 2019/882 (EAA), full text: https://eur-lex.europa.eu/legal-content/EN/TXT/HTML/?uri=CELEX:32019L0882
- CCPC (Ireland) EAA microenterprise guidelines: https://www.ccpc.ie/business/enforcement/accessibility/european-accessibility-act-guidelines-for-microenterprises/
- Taylor Wessing, EAA exemptions: https://www.taylorwessing.com/en/interface/2025/accessibility/key-eu-accessibility-act-exemptions-and-the-challenges-they-pose
- Taylor Wessing, UK approach: https://www.taylorwessing.com/en/interface/2025/accessibility/the-uks-regulatory-approach-to-accessibility
- Disability World EAA guide: https://www.disabilityworld.org/articles/european-accessibility-act-guide/
- GT Law, EAA compliance: https://www.gtlaw.com/en/insights/2025/7/european-accessibility-act-compliance-what-businesses-in-the-eu-market-need-to-know
- Consentmo, EAA for Shopify merchants: https://www.consentmo.com/blog-posts/european-accessibility-act-shopify-merchants-guide
- fudge.ai, EAA for Shopify stores (2026): https://www.fudge.ai/blog/european-accessibility-act-shopify/
- Trusted Shops, EAA: https://business.trustedshops.com/blog/european-accessibility-act
- EHRC Services Code ch. 7: https://www.equalityhumanrights.com/code-practice-services-public-functions-and-associations-chapter-7-disabled-people-reasonable
- Pinsent Masons, disabled access to websites under UK law: https://www.pinsentmasons.com/out-law/guides/disabled-access-to-websites-under-uk-law
- Scope for Business, UK law and digital accessibility: https://business.scope.org.uk/uk-law-and-digital-accessibility-what-it-means-for-your-organisation/
- UsableNet 2025 mid-year: https://blog.usablenet.com/2025-midyear-accessibility-lawsuit-report-key-legal-trends
- UsableNet 2025 year-end: https://info.usablenet.com/2025-year-end-digital-accessibility-lawsuit-report-plain-text
- UsableNet ADA trends 2026: https://blog.usablenet.com/ada-web-lawsuit-trends-2026
- Newswire, lawsuits surge 2025: https://www.newswire.com/news/digital-accessibility-lawsuits-surge-in-2025-22618502
- AudioEye 2026 e-commerce litigation report: https://www.audioeye.com/guides/2026-web-accessibility-ecommerce-litigation-report/
- Equidox 2026 mid-year: https://equidox.co/blog/2026-midyear-accessibility-lawsuits-the-doj-delayed-enforcement-so-plaintiffs-took-action/
- KRDO/Stacker, Oct 2026: https://krdo.com/news/2026/10/15/website-accessibility-lawsuits-are-rising-and-smaller-businesses-are-frequent-targets/
- Shopify accessibility statement: https://www.shopify.com/accessibility
- Shopify Checkout ACR (WCAG edition): https://www.shopify.com/accessibility/vpat-checkout
- Shopify, UX for post-purchase product offers: https://shopify.dev/docs/apps/build/checkout/product-offers/ux-for-post-purchase-product-offers
- Post-purchase components: https://shopify.dev/docs/api/checkout-extensions/post-purchase/components (Button, Text, Banner, Checkbox pages linked from there)
- Checkout UI extensions web components: https://shopify.dev/docs/api/checkout-ui-extensions/latest/components
- Checkout UI Banner (live region): https://shopify.dev/docs/api/checkout-ui-extensions/2025-07/components/feedback/banner
- Using web components (customer accounts): https://shopify.dev/docs/api/customer-account-ui-extensions/latest/using-web-components
- Shopify app accessibility best practices: https://shopify.dev/docs/apps/build/accessibility
- Polaris accessibility: https://polaris.shopify.com/foundations/accessibility
- Built for Shopify requirements: https://shopify.dev/docs/apps/launch/built-for-shopify/requirements
- W3C Understanding 2.2.1 Timing Adjustable: https://www.w3.org/WAI/WCAG22/Understanding/timing-adjustable.html
- W3C Understanding 2.2.2 Pause, Stop, Hide: https://www.w3.org/WAI/WCAG22/Understanding/pause-stop-hide.html
- WCAG 2.2 Quick Reference (2.4.11, 2.4.13, 2.5.7, 2.5.8, 1.4.11, 4.1.3): https://www.w3.org/WAI/WCAG22/quickref/
- WAI-ARIA APG Tree View: https://www.w3.org/WAI/ARIA/apg/patterns/treeview/
- Internal: `docs/ux-design.md`, `docs/architecture-and-frontend.html`, `docs/app-review-checklist.md`, `research_notes/Preview and app review/app_review_checklist.md`. Contrast ratios in §4.7 were computed with the WCAG relative-luminance formula.
