# Feasibility of a Live, Inline-Editable Preview of Post-Purchase and Thank-You Offers in a Shopify Embedded Admin App (Nov 2026)

Research scope: shopify.dev (via the Shopify docs MCP search tool), Shopify changelog, and competitor help docs (Zipify OCU, AfterSell, Rebuy, Intelligems). I used about 17 tool calls. I did not inspect the GitHub source of `@shopify/post-purchase-ui-extensions`, and I did not get the Upsell.com, Kaching or Abakira editor docs. Those are listed as gaps.

## 1. `checkoutBranding` Admin GraphQL: can a public app read branding on all plans? Scopes, fields, and inheritance

### Takeaway
No. Reading `checkoutBranding` needs the `read_checkout_branding_settings` scope, and the docs say it is only available when the shop is on **Shopify Plus or a development store**. On Basic, Shopify and Advanced plans an app cannot read branding at all, so a preview cannot pick up the merchant's real look automatically. Post-purchase pages (and thank-you pages) do inherit checkout branding at runtime. Competitors get around the plan limit with a manual "preview styling" form for non-Plus shops.

### Cited Findings
- Scopes `read_checkout_branding_settings` / `write_checkout_branding_settings` map to the `CheckoutBranding` object. — [Shopify API access scopes](https://shopify.dev/docs/api/usage/access-scopes)
- Docs wording: "CheckoutBranding object: Requires access to checkout branding settings and the shop must be on a Plus plan or a Development store plan." The same restriction appears on `CheckoutBrandingDesignSystem`, `CheckoutBrandingTypography` and `CheckoutBrandingFontGroup` in versions 2026-01 through 2027-01 and unstable. The docs do not distinguish read from write for this gate. — [CheckoutBranding 2026-10](https://shopify.dev/docs/api/admin-graphql/2026-10/objects/CheckoutBranding); [CheckoutBrandingDesignSystem 2026-10](https://shopify.dev/docs/api/admin-graphql/2026-10/objects/CheckoutBrandingDesignSystem)
- In the 2026-07 docs the `checkoutBranding` query (argument `checkoutProfileId: ID!`) is marked **Deprecated**. — [CheckoutBranding 2026-07](https://shopify.dev/docs/api/admin-graphql/2026-07/objects/CheckoutBranding)
- The likely replacement is `CheckoutAndAccountsConfiguration`, with scopes `read_checkout_and_accounts_configurations` or `read_checkout_settings`. Per the docs, `read_checkout_settings` needs Shopify approval. Using it also requires that "User must have manage_checkout_settings permission and shop must have access to the checkout and accounts editor as well as the contextualized checkouts and customer accounts feature." — [CheckoutAndAccountsConfigurationBrandingComponents 2026-10](https://shopify.dev/docs/api/admin-graphql/2026-10/objects/CheckoutAndAccountsConfigurationBrandingComponents); [Access scopes](https://shopify.dev/docs/api/usage/access-scopes)
- Changelog of 13 May 2026: there is now a unified branding system across checkout and customer accounts, configured in the "checkout and accounts editor". Advanced overrides go through the `checkoutAndAccountsConfigurationUpdate` mutation. "Shopify Plus merchants can access more advanced surface-specific overrides." The entry does not say whether non-Plus apps can read the core branding (logo, colors, typography). — [Shopify changelog: unified branding](https://shopify.dev/changelog/posts/draft-unified-branding-customization-across-checkout-and-customer-accounts)
- Field structure: `CheckoutBranding` has `designSystem` and `customizations`. `designSystem` contains `colors` (global colors and color schemes), `cornerRadius` (corner radius variables) and `typography`. `typography` contains `primary` (font group "used for most components such as text, buttons and form controls"), `secondary` (font group "used for heading components by default") and `size` (base px plus scale ratio). A font group has `base`, `bold`, `loadingStrategy` and `name`. — [CheckoutBrandingDesignSystem](https://shopify.dev/docs/api/admin-graphql/2026-10/objects/CheckoutBrandingDesignSystem); [CheckoutBrandingTypography](https://shopify.dev/docs/api/admin-graphql/2026-04/objects/CheckoutBrandingTypography); [CheckoutBrandingFontGroup](https://shopify.dev/docs/api/admin-graphql/2026-10/objects/CheckoutBrandingFontGroup)
- Fonts are set with `CheckoutBrandingFontGroupInput`, which takes either `shopifyFontGroup` (Shopify font library) or `customFontGroup` (an uploaded custom font). Both accept a `loadingStrategy`. — [CheckoutBrandingFontGroupInput](https://shopify.dev/docs/api/admin-graphql/2026-01/input-objects/CheckoutBrandingFontGroupInput)
- AfterSell says: "Shopify only lets apps read and write checkout branding on Plus plans, so Aftersell cannot show or change your branding" on non-Plus shops. On Plus, AfterSell edits branding inside its own app and writes it back to Shopify. — [AfterSell post-purchase branding settings](https://aftersell.mintlify.app/aftersell/post_purchase_branding_settings)
- Zipify says: "On Shopify Basic, Shopify, and Advanced plans, apps aren't allowed to automatically access this branding data." On Plus, branding syncs automatically through the API. — [Zipify: Post-Purchase Builder Preview Styling](https://help.zipify.com/en/articles/13455125-post-purchase-builder-preview-styling-ocu)
- Post-purchase inheritance: AfterSell says the post-purchase page "does not have its own separate styling" and uses checkout branding. These elements are affected: the logo (drawn by Shopify at a fixed size and position, so the checkout logo alignment and width settings do not apply), main content background, order summary background, heading and body typography, accent colors, button colors, and form fields. — [AfterSell](https://aftersell.mintlify.app/aftersell/post_purchase_branding_settings)
- Rebuy says the page background, fonts and primary button color come from checkout branding, and "The Pay button color cannot be changed through the Rebuy editor… Its appearance is inherited directly from your store's Shopify checkout branding settings." — [Rebuy color styling guide](https://intercom.help/rebuy/en/articles/14189013-post-purchase-offer-color-styling-guide)
- Zipify says: "Your live post-purchase offers automatically inherit styling from Shopify's Checkout Editor." — [Zipify](https://help.zipify.com/en/articles/13455125-post-purchase-builder-preview-styling-ocu)
- The thank-you page footer target notes that the footer can be "suppressed through checkout branding settings". This shows thank-you pages are controlled by checkout branding. — [Thank-you footer target](https://shopify.dev/docs/api/checkout-ui-extensions/2026-10/targets/thank-you/footer)

### Inferences
- Plan for a two-tier preview. On Plus and development stores, read branding through the API (`checkoutBranding` or the newer `checkoutAndAccountsConfiguration`) and map tokens to CSS variables. On non-Plus shops, use Shopify-default styling plus an optional manual "match my checkout" form (logo, two backgrounds, accent/button/error colors, transparent or white fields), as Zipify does. Development stores pass the gate, so testing on a dev store will make the preview look more accurate than it will on real non-Plus merchants' stores.
- The `checkoutBranding` query is deprecated and there is a new unified configuration API. Build an adapter layer so the preview can read from either source.

### Gaps
- The docs do not say whether read access is restricted separately from write access. Both Shopify and the competitors describe the Plus/dev gate for the object as a whole. I could not confirm whether the new `CheckoutAndAccountsConfiguration` read API works on non-Plus shops. Its stated requirements (editor access plus the "contextualized checkouts" feature) suggest it may be limited too. This needs a test on a non-Plus store.
- I did not get the full list of `colors` fields (for example `global.accent`, `schemes.scheme1.base.background`, `primaryButton`), the `cornerRadius` enum values, or `customizations` fields such as `primaryButton`, `header.logo` and `control`. Pull these from the schema with `graphql_schema` introspection before building the mapper.
- I found no official Shopify statement on exactly which branding fields the post-purchase page honors. The field mapping above comes from AfterSell and Rebuy.

## 2. Post-purchase UI extension components: what can be set, and the button-label conflict

### Takeaway
The post-purchase surface uses a small, fixed set of components that Shopify renders natively. There is no CSS. Styling is limited to props such as size, emphasized, subdued, appearance and alignment. Technically the `Button` children are free text, so an app can render any label. Shopify's UX guidelines, however, say the accept button must read "Pay now · {total}" (or "Add now · Free") and that apps should not let merchants change it, only translate it. The decline button must read "Decline upsell offer". So Abakira describes Shopify's policy correctly, and Intelligems describes what the API allows (its default label is "Accept offer"). The page header and footer around the extension are fixed by Shopify.

### Cited Findings
- Components used in official examples, from `@shopify/post-purchase-ui-extensions(-react)`: `BlockStack`, `Button`, `BuyerConsent`, `CalloutBanner`, `Heading`, `Image`, `Layout`, `Select`, `Separator`, `Text`, `TextBlock`, `TextContainer`, `Tiles`. — [Create a post-purchase subscription](https://shopify.dev/docs/apps/build/checkout/product-offers/create-a-post-purchase-subscription); [Build a post-purchase offer](https://shopify.dev/docs/apps/build/checkout/product-offers/build-a-post-purchase-offer)
- Props used in examples: `CalloutBanner{title}`; `Text{size:"medium"|"large", emphasized, role:"deletion", appearance:"critical"}`; `TextBlock{subdued, size, emphasized}`; `TextContainer{alignment:"leading"|"trailing", spacing:"loose"}`; `BlockStack{spacing:"xtight"|"tight"|"loose"}`; `Button{onPress, submit, subdued, loading, disabled}`; `Image{description, source}`; `Layout{media:[{viewportSize:"small"|"medium"|"large", sizes:[…], maxInlineSize}]}`. The documented responsive layout is `small: sizes [1,0,1], maxInlineSize 0.9`; `medium: [532,0,1], maxInlineSize 420`; `large: [560,38,340]`. — [Build a post-purchase offer](https://shopify.dev/docs/apps/build/checkout/product-offers/build-a-post-purchase-offer)
- "The UI components are rendered natively by Shopify, so you can depend on them to be performant, accessible, and functional." — [UX for post-purchase product offers](https://shopify.dev/docs/apps/build/checkout/product-offers/ux-for-post-purchase-product-offers)
- Button text policy, quoted: "Accept button… Use the following text for the accept button: [Pay now • Product total price]. If the product you are offering is free, then use… [Add now • Free] or [Add now • $0]. **Note: Don't give merchants the option to change the button text. However, you can translate the button text to any language that you want to support.**" and "The decline button must contain the text [Decline upsell offer]." — [UX for post-purchase product offers](https://shopify.dev/docs/apps/build/checkout/product-offers/ux-for-post-purchase-product-offers)
- The same guide lists required components: callout banner, product title and price, product image, price breakdown, and call-to-action buttons. It also says to show at most 3 consecutive upsell offers. To make clear that accepting charges immediately, it recommends a summary modal or help text under the accept button. — [UX guide](https://shopify.dev/docs/apps/build/checkout/product-offers/ux-for-post-purchase-product-offers)
- Header and footer: "The styling of the header and footer is consistent across every post-purchase page… Note: You can't adjust the header and footer components." The header confirms payment and includes a "View order confirmation" button. The footer holds the policy links. — [UX guide](https://shopify.dev/docs/apps/build/checkout/product-offers/ux-for-post-purchase-product-offers)
- Shopify's own tutorial code is inconsistent. The React example uses "Pay now · {total}" and "Decline this offer", while the vanilla example uses "Accept Offer" and "Decline Offer". This shows the API accepts any string. — [Build a post-purchase offer](https://shopify.dev/docs/apps/build/checkout/product-offers/build-a-post-purchase-offer)
- Intelligems documents a customizable primary CTA label that defaults to "Accept offer", with examples such as "Yes, add it". The feature is in beta. — [Intelligems post-purchase setup docs](https://docs.intelligems.io/post-purchase-upsells/how-to-set-up-a-post-purchase-upsell-personalization-or-test)
- Rebuy: "Custom CSS cannot be added, and custom colors such as hex codes or RGB values are not supported… post-purchase offers run inside a sandboxed environment that does not allow arbitrary style changes." Description text is limited to 5 predefined color options. — [Rebuy](https://intercom.help/rebuy/en/articles/14189013-post-purchase-offer-color-styling-guide)
- Post-purchase extensions are still labeled **beta**, and a live store needs an access request. Development stores have no restriction. — [About product offers](https://shopify.dev/docs/apps/build/checkout/product-offers)

### Inferences
- The conflict comes down to policy versus capability. The safest approach for app review is to make the headline, callout banner title and body, description lines, and price and discount copy freely editable. Keep the accept and decline labels fixed and translated, rendered by the app as "Pay now · {total}" and "Decline upsell offer". If you allow any change, limit it to a small set of approved variants. Intelligems' editable CTA is a review risk, not a precedent to copy.
- Since only a handful of prop enums affect styling, a replica renderer can be very close to exact. The main variables are the branding tokens (fonts, colors, radius) and the fixed header and footer chrome.

### Gaps
- I did not fetch the full prop reference for each component (for example `Heading level`, `Image aspectRatio/fit`, `Banner status`, `TextField`, `Radio`, `Checkbox`, `ProductThumbnail`, `View`, `InlineStack`, `Spinner`, `Bookend`, `FormLayout`). Check these against the `@shopify/post-purchase-ui-extensions` type definitions on npm or GitHub (`Shopify/ui-extensions`, which has a post-purchase package).
- I did not find Abakira's own statement about button labels. The Shopify UX guide is the primary source for "fixed labels".

## 3. Thank-you and order-status checkout UI extensions (Polaris web components, 2025-10+)

### Takeaway
Thank-you page offers are built as checkout UI extensions using Polaris web components (`<s-banner>`, `<s-text>`, `<s-link>`, and so on, with Preact). The available targets are block (`purchase.thank-you.block.render`, placed by the merchant), header, footer and cart-line. The merchant adds and positions the block in the checkout and accounts editor, which can also edit extension settings defined in TOML. Thank-you targets are read-only: they can read order data but cannot write. Styling comes from checkout branding, not from the app.

### Cited Findings
- Block target `purchase.thank-you.block.render`: "Merchants control the placement using the checkout and accounts editor." It provides read access to order data (`shopify.orderConfirmation`, including `isFirstOrder`), cart lines, cost and buyer identity. "Write access isn't available on Thank you page targets because the order is complete." — [Thank-you Block target 2026-10](https://shopify.dev/docs/api/checkout-ui-extensions/2026-10/targets/thank-you/block)
- Placement references for the block are `ORDER_STATUS1`–`3` and `ORDER_SUMMARY1`–`3`. `ORDER_SUMMARY4` is not supported on the thank-you page. Developers can preview a placement with `?placement-reference=NAME`, and `default_placement` in the TOML recommends where the merchant should put it. — [Thank-you Block target 2026-04](https://shopify.dev/docs/api/checkout-ui-extensions/2026-04/targets/thank-you/block)
- Static targets: `purchase.thank-you.header.render-after` and the footer target "support the full checkout component set". The footer may not show in embedded checkout or mobile SDK contexts. — [Thank-you header](https://shopify.dev/docs/api/checkout-ui-extensions/2026-10/targets/thank-you/header); [Thank-you footer](https://shopify.dev/docs/api/checkout-ui-extensions/2026-10/targets/thank-you/footer)
- Example code uses Preact with `<s-banner heading=…>`, `<s-text>` and `<s-link href>`. — [Thank-you block 2027-01-rc](https://shopify.dev/docs/api/checkout-ui-extensions/2027-01-rc/targets/thank-you/block)
- Merchant settings are defined in `[extensions.settings]` in TOML (for example a `single_line_text_field` with `min`/`max` validations) and read via `shopify.settings`. "Settings values are undefined until the merchant configures them in the checkout and accounts editor, including during editor preview for newly installed extensions." — [Settings API 2026-07](https://shopify.dev/docs/api/checkout-ui-extensions/2026-07/target-apis/platform-apis/settings-api)
- Merchants add blocks through Settings > Checkout > Customize > "Add app block", then edit "App block settings". — [Add a banner to checkout](https://shopify.dev/docs/apps/build/checkout/fields-banners/add-banner?extension=polaris)
- "Merchants can add up to three extensions to the same block target location." — [Checkout UI extensions 2027-01-rc](https://shopify.dev/docs/api/checkout-ui-extensions/2027-01-rc)

### Inferences
- For thank-you offers there are two ways to manage content. (a) Merchants edit TOML settings in Shopify's editor, which gives a real preview but only plain form fields and no inline editing. (b) The app stores offer content in its own backend or metafields and edits it in an app-side replica preview. Most upsell apps use (b) and keep editor settings minimal, for example an offer or funnel ID.

### Gaps
- I did not list every Polaris checkout component or its style props (for example `s-button` variants, `s-image` aspect ratio, `s-stack` gap tokens). Check the 2025-10+ component reference.
- I did not check whether thank-you extensions need Plus. Since 2025 they have been generally available to all plans, but I did not confirm this in this session.

## 4. Is there an official way to render a real preview inside the admin? How do competitors do it?

### Takeaway
No. There is no official API to embed a live render of a post-purchase or thank-you extension inside an app's admin iframe. The only real-render paths are developer-only (`shopify app dev` preview links, `?placement-reference`), Shopify's checkout and accounts editor (thank-you and checkout only, not post-purchase), or placing a real test order. The competitors I could check (Zipify and AfterSell) use replica renderers in their own admin and warn that the preview may differ from the live page.

### Cited Findings
- Developer preview: run `shopify app dev`, press `p` to open the Dev Console, then click the extension's preview link. — [Localize a checkout UI extension](https://shopify.dev/docs/apps/build/checkout/localized-checkout-ui-extensions/localize?extension=polaris)
- `?placement-reference=` works "during development" on the thank-you URL that Shopify CLI prints. — [Thank-you block](https://shopify.dev/docs/api/checkout-ui-extensions/2026-04/targets/thank-you/block)
- Shopify's checkout editor supports drag-and-drop preview of block placements. The docs describe the steps as Settings > Checkout > Customize, then the dropdown to pick a page, then Add app block. — [Test checkout UI extensions](https://shopify.dev/docs/apps/build/checkout/test-checkout-ui-extensions)
- AfterSell: "The Shopify checkout editor has no post-purchase preview." On Plus, AfterSell's editor "shows your real branding". On non-Plus, "the preview falls back to default Shopify settings and may not match your live page", so a test order is needed. — [AfterSell](https://aftersell.mintlify.app/aftersell/post_purchase_branding_settings)
- Zipify's "Builder Preview Styling" affects "only the in-app builder preview and preview URLs", "exists to bridge this visual gap", and is matched by hand on non-Plus shops. A November 2026 changelog entry added an on/off toggle and removed the Beta label. — [Zipify help](https://help.zipify.com/en/articles/13455125-post-purchase-builder-preview-styling-ocu); [Zipify OCU changelog](https://help.zipify.com/en/articles/16648628-changelog-ocu)
- Zipify's editor supports separate desktop and mobile images, and its guidance is to use the preview to check desktop, mobile and follow-up pages "without a new order". Zipify Pages added Desktop/Tablet/Mobile builder modes in April 2026. — [Zipify editor help](https://help.zipify.com/en/articles/4534774-working-with-the-post-purchase-offer-page-editor-ocu); [Zipify April 2026](https://zipify.com/blog-april-newsletter-2026/)
- Rebuy: "Changes made in the Shopify Checkout Editor may not immediately reflect in the widget preview within your Rebuy dashboard." — [Rebuy](https://intercom.help/rebuy/en/articles/14189013-post-purchase-offer-color-styling-guide)
- The Shopify docs I found contain no deep-link format for the checkout editor with a specific app block preselected. The only documented editor deep-link scheme I found is for the POS editor, where `currentEditor=…` is honored and unknown parameters are stripped. — [POS deep linking](https://shopify.dev/docs/apps/build/pos/deep-linking)

### Inferences
- The recommended setup is a replica renderer inside the embedded app, with a device toggle (mobile around 375px, tablet around 768px, desktop at 1000px or more) that maps onto the documented `Layout media` breakpoints (small, medium, large). Add a secondary "Send test order / open real checkout" action that tells merchants to verify with a real order.
- An iframe of the real post-purchase page is not workable: the page only exists after a real checkout, it needs a signed `referenceId` and token, and it would be blocked by framing protections. This is inferred; I did not test it.
- For thank-you offers, a "Customize in checkout editor" button linking to `/admin/settings/checkout/editor` (no block preselection) is the most Shopify offers.

### Gaps
- I did not reach the Upsell.com four-panel editor, the Kaching editor, or Abakira's preview docs.
- I did not confirm whether the checkout and accounts editor accepts undocumented query parameters such as `page=thank-you` for deep links.

## 5. Implementation approach for a faithful replica

### Takeaway
Build a React library that mirrors the post-purchase component API (the same names and prop enums) and renders to DOM with CSS variables taken from branding tokens. Have the extension and the admin preview share one "offer schema to component tree" function, so both render from the same configuration. Fidelity depends mainly on fonts, the color-scheme mapping, Shopify's fixed header and footer chrome, and prices calculated server-side.

### Cited Findings
- The post-purchase extension builds its tree from data preloaded in `ShouldRender` (`storage.update(offer)`) and uses `calculateChangeset` for live shipping, tax and total figures. Those figures cannot be computed exactly in the admin. — [Build a post-purchase offer](https://shopify.dev/docs/apps/build/checkout/product-offers/build-a-post-purchase-offer)
- Typography follows a primary/secondary split: primary for body, buttons and controls, secondary for headings. Font size uses a base size and a ratio. Fonts come either from the Shopify font library (`shopifyFontGroup`) or from custom uploads (`customFontGroup`). — [CheckoutBrandingTypography](https://shopify.dev/docs/api/admin-graphql/2026-04/objects/CheckoutBrandingTypography); [FontGroupInput](https://shopify.dev/docs/api/admin-graphql/2026-01/input-objects/CheckoutBrandingFontGroupInput)
- The logo on the post-purchase page is drawn at a fixed size and position, so the checkout logo width and alignment settings do not apply. — [AfterSell](https://aftersell.mintlify.app/aftersell/post_purchase_branding_settings)
- Rebuy recommends a test order because the dashboard preview can lag behind or differ from the live page. — [Rebuy](https://intercom.help/rebuy/en/articles/14189013-post-purchase-offer-color-styling-guide)

### Inferences
- Known fidelity pitfalls:
  1. Non-Plus shops have no branding data.
  2. Custom font files referenced in `customFontGroup` may need loading via a CDN URL, and CORS could block this.
  3. Shopify font library names have to be mapped to web font sources, for example Google Fonts equivalents.
  4. Color schemes (scheme1 and scheme2, with the button and control sub-roles) have to be mapped to each component.
  5. The fixed header ("View order confirmation") and footer chrome must be drawn by the app.
  6. Shipping, tax and total values in the preview are placeholders.
  7. Shopify can change the native component rendering at any time, so check the replica periodically against screenshots from a real test order.
- To avoid drift between preview and extension, keep the offer JSON schema in a shared package. The extension maps it to `@shopify/post-purchase-ui-extensions-react` components, and the admin maps it to replica components that have the same props.

### Gaps
- I found no open-source replica of the post-purchase components. I did not search GitHub, so this is unverified.
- I did not get an authoritative list of fonts in Shopify's checkout font library.

## 6. Constraints on inline text editing: character limits, localization, markets

### Takeaway
Shopify sets no documented character limits for post-purchase text props. Limits come from the app's own UX choices, or from TOML `min`/`max` validations on thank-you extension settings. Extension localization relies on static locale files bundled with the extension (`locales/*.json`). These cannot change at runtime, so merchant-written copy has to be translated by the app and stored per locale in the app's backend or metafields, then chosen using the buyer's locale. Fixed button labels are translated in the locale files.

### Cited Findings
- Locale files (`en.default.json`, `fr.json`, `en-CA.json`) are matched in this order: customer locale, non-regional customer locale, shop locale, non-regional shop locale, extension default. — [About checkout UI extension localization](https://shopify.dev/docs/apps/build/checkout/localized-checkout-ui-extensions)
- "Translation files are static and loaded at extension startup. You can't update translations dynamically at runtime." — [Localization API 2026-07](https://shopify.dev/docs/api/checkout-ui-extensions/2026-07/target-apis/platform-apis/localization-api)
- Thank-you extension settings can enforce `min` and `max` validations, for example a `single_line_text_field` with min 5 and max 20. — [Settings API](https://shopify.dev/docs/api/checkout-ui-extensions/2026-07/target-apis/platform-apis/settings-api)
- The post-purchase guidelines permit translating the fixed accept-button text. — [UX guide](https://shopify.dev/docs/apps/build/checkout/product-offers/ux-for-post-purchase-product-offers)
- AfterSell has a help article on "Translating post-purchase funnels", which suggests translations are managed in the app. I did not fetch it. — [AfterSell translating funnels](https://intercom.help/aftersell/en/articles/13187894-translating-post-purchase-funnels)

### Inferences
- The inline editor needs a locale switcher, with per-locale copy stored by the app and the shop's published locales fetched through the Admin API. Translate & Adapt only covers Shopify-owned resources and metafields, not text stored in an app's database. If the copy is stored in translatable metafields, it might work with Translate & Adapt, but I did not verify this.
- Choose soft character limits that keep mobile layouts intact, for example a headline of about 60–80 characters and a callout title of about 100. These are product decisions, not Shopify limits.

### Gaps
- I did not verify which Shopify-imposed limits apply to metafield and settings types for long copy, or whether Translate & Adapt can translate app-owned metafields used by post-purchase extensions.
- I did not research market-specific (Markets) variants of offers beyond locale and currency. `calculateChangeset` returns presentment currency, so prices in the preview should be shown in the shop's base currency and labeled as such.
