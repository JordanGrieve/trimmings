# Cart page and cart drawer upsell: theme integration (v1)

Researched 2026-11-25. Sources: shopify.dev, Shopify/dawn and Shopify/horizon on GitHub (main branch, Dawn last commit 2026-11-16, Horizon v4.5.0), and competitor help centres.
**[UNVERIFIED]** means I could not confirm it from an official or primary source. Test it before relying on it.

---

## TL;DR

| Surface | Reliable mechanism | Works on "any OS 2.0 theme"? |
|---|---|---|
| **Cart page** (`/cart`) | **App block**, added through a deep link. `target=newAppsSection` puts it in an Apps section below the theme's cart sections. | Yes, for any theme with a JSON cart template. Placement *inside* the footer section depends on the theme. |
| **Cart drawer** | **App embed** with JS that finds the drawer and injects a card. Re-inject after every re-render. Add-to-cart goes through `Shopify.actions.updateCart` so the theme refreshes itself. | No standard insertion point. Shopify staff confirm "Shopify does not enforce a standardised model for this." You need per-theme selectors plus fallbacks. |
| Alternative | Replace the drawer with your own (UpCart, Rebuy Smart Cart, iCart model). | Works everywhere, but it's a much bigger v1 and still has theme conflicts. |

The big new fact for 2026: **Standard storefront events and actions**, announced 2026-06-17, give every Liquid storefront `Shopify.actions.updateCart / getCart / openCart` and `shopify:cart:*` DOM events. This mostly solves *refreshing* the theme's cart after our add-to-cart. It does **not** solve *where to inject* the card in the drawer.

---

## 1. App blocks vs app embeds, and where blocks can go

### Block types
Source: https://shopify.dev/docs/apps/build/online-store/theme-app-extensions/configuration

| | App block (`target: "content"`) | App embed (`target: "head" \| "body" \| "compliance_head"`) |
|---|---|---|
| Placement | Merchant places it in a section that accepts `@app` blocks (JSON templates only) | Injected before `</head>` or `</body>` on every page, or on pages limited with `enabled_on` |
| Default state | Not added until the merchant adds it | **Deactivated by default.** Merchant toggles it under Theme settings > App embeds |
| Vintage themes | No | Yes |
| Dynamic sources / autofill | Yes | No. Only global Liquid scope |
| Not available | `content_for_header`, `content_for_layout`, `content_for_index`, parent `section` properties except `section.id` | same |
| Checkout pages | Never rendered | Never rendered |

### Cart page: which sections accept `@app`

| Theme | Cart template sections | `@app` accepted? | Source |
|---|---|---|---|
| Dawn | `cart-items` (`main-cart-items`), `cart-footer` (`main-cart-footer`) | `main-cart-items`: **no** (no `blocks` in schema). `main-cart-footer`: **yes**, `{"type":"@app"}` rendered via `{% render block %}` | https://github.com/Shopify/dawn/blob/main/sections/main-cart-items.liquid, https://github.com/Shopify/dawn/blob/main/sections/main-cart-footer.liquid, https://github.com/Shopify/dawn/blob/main/templates/cart.json |
| Horizon (v4.x) | `cart-section` (`main-cart`) | **Yes**: `@theme` and `@app` blocks rendered via `content_for 'blocks'` into `.cart-page__more-blocks`, below items and summary | https://github.com/Shopify/horizon/blob/main/sections/main-cart.liquid |
| Any theme | `templates/cart.json` | An app block added at template level is wrapped in the theme's `apps.liquid`, else `_blocks.liquid`, else a platform-generated `apps` wrapper. **So the cart page always works.** | https://shopify.dev/docs/storefronts/themes/architecture/blocks/app-blocks |

App blocks are **not** supported in statically rendered sections (same source).

### Cart drawer: can app blocks go there?

| Theme | Drawer implementation | App blocks possible? | Source |
|---|---|---|---|
| Dawn (and Dawn family: Sense, Craft, Refresh, Spotlight, Ride, Trade…) | `snippets/cart-drawer.liquid`, rendered from `layout/theme.liquid` when `settings.cart_type == 'drawer'`. Re-rendered through section `cart-drawer`. | **No.** The snippet has no block rendering; `block.shopify_attributes` is only theme-editor plumbing. | https://github.com/Shopify/dawn/blob/main/snippets/cart-drawer.liquid, https://github.com/Shopify/dawn/blob/main/layout/theme.liquid |
| Horizon family (Horizon, Savor, Heritage, Atelier, Vessel, Pitch, Ritual, Fabric, Tinker, Dwell) | `snippets/cart-drawer.liquid`, rendered from `layout/theme.liquid`. `sections/cart-drawer-section.liquid` exists only as an SRA target and has a schema with **no blocks**. | **No.** | https://github.com/Shopify/horizon/blob/main/sections/cart-drawer-section.liquid, https://github.com/Shopify/horizon/blob/main/snippets/cart-drawer.liquid. Family list from https://help.upsellplus.com/en/article/ajax-refresh-code-for-popular-shopify-themes-1sbpmip/ |
| Third-party themes | Varies. Some premium themes expose a drawer section with `@app`. **[UNVERIFIED]** I found no list. | Theme-dependent | n/a |

Shopify staff (Liam-Shopify, July 2025): no standard exists. "A theme could use any ID/class name on its cart drawer, and Shopify does not enforce a standardised model for this." Suggested approach: handle the naming patterns of popular themes, and give merchants a support path. https://community.shopify.dev/t/how-to-build-extension-for-cart-slider/18998

### Deep links (verified)
Source: https://shopify.dev/docs/apps/build/online-store/theme-app-extensions/configuration

- Add an app block:
  `https://{shop}.myshopify.com/admin/themes/current/editor?template=cart&addAppBlockId={api_key}/{block_handle}&target=newAppsSection`
  - `target` can be `newAppsSection`, `mainSection`, `sectionGroup:{header|footer|aside}`, or `sectionId:{id}`. Examples: Dawn `sectionId:cart-footer`, Horizon `sectionId:cart-section`.
  - One block per link. `api_key` = `client_id`; the old `uuid` form is deprecated.
  - **[UNVERIFIED]** What `mainSection` does on Dawn's cart: its "main" candidate `main-cart-items` has no `@app`. Prefer `newAppsSection`, or read `cart.json` first and use `sectionId:`.
- Activate an app embed:
  `https://{shop}.myshopify.com/admin/themes/current/editor?context=apps&template={template}&activateAppId={api_key}/{embed_handle}`
- Detect activation: `app.extensions()` from App Home needs no scopes. Alternatively, read theme files (`read_themes`). Built for Shopify 4.2.3 requires showing block/embed status on the app homepage. https://shopify.dev/docs/apps/launch/built-for-shopify/requirements
- Check whether a theme supports app blocks on the cart template: read `templates/cart.json`, find the `main-*` section, check its schema for `@app`. https://shopify.dev/docs/apps/build/online-store/verify-support

---

## 2. App embed: finding the drawer and re-rendering

### 2a. New platform layer: Standard storefront events and actions (2026)
- Changelog 2026-06-17: "work across all themes". `Shopify.actions.updateCart`, `getCart`, and `openCart` are "available on every Liquid storefront". https://shopify.dev/changelog/standard-storefront-events-and-actions
- `updateCart({ lines:[{ merchandiseId, quantity, attributes:[{key,value}], sellingPlanId }], attributes?, note?, discountCodes? }, { event:{ context } })` returns `{ cart, userErrors, warnings }` and resolves rather than throws. `merchandiseId` accepts a GID or a raw variant ID. Line `attributes` = line item properties. https://shopify.dev/docs/api/storefront-events-and-actions/actions/update-cart
- Default behaviour when the theme does not configure actions (https://shopify.dev/docs/api/storefront-events-and-actions/actions/configure):
  - **Horizon-style** (`<cart-icon>.renderCartBubble()` + `<cart-items-component>.updateQuantity()`): refreshes in place.
  - **Dawn-style** (`cart-drawer` / `cart-items` with `getSectionsToRender()`): fetches those sections and swaps the HTML.
  - **Unrecognised theme:** full **page reload** for `updateCart`.
  - `openCart`: calls `open()` on `<cart-drawer-component>` or `<cart-drawer>`, else navigates to `/cart`. Docs note Horizon keeps `open()` on a separate element (`theme-drawer`), so Horizon needs to configure it.
- Events on `document`: `shopify:cart:lines-update` (`action`, `lines`, `promise`, `context`), plus `shopify:cart:note-update`, `shopify:cart:attributes-update`, `shopify:cart:discount-update`, `shopify:cart:error`, `shopify:product:view`, `shopify:product:select`, `shopify:collection:update`, `shopify:search:update`, `shopify:page:view`. Only `updateCart` is guaranteed to emit cart events; other events depend on the theme ("Don't assume an event you depend on fires"). https://shopify.dev/docs/api/storefront-events-and-actions/events/listen
- Standard events fire regardless of tracking consent. Use them for UI only; use web pixels for analytics. https://shopify.dev/docs/apps/build/online-store/standard-events-and-actions.md
- Horizon v4.x already listens: `component-cart-items.js` and `cart-drawer.js` subscribe to `StandardEvents.cartLinesUpdate` (imported from `https://cdn.shopify.com/storefront/standard-events.js`). https://github.com/Shopify/horizon/blob/main/assets/component-cart-items.js, https://github.com/Shopify/horizon/blob/main/snippets/scripts.liquid
- Dawn does not dispatch standard events. Its `product-form.js` only uses pub/sub. https://github.com/Shopify/dawn/blob/main/assets/product-form.js
- **Implication:** use `Shopify.actions.updateCart` for our add-to-cart. On Dawn and Horizon forks the theme UI refreshes itself. On unknown themes it reloads, which is ugly but correct. Listen to `shopify:cart:lines-update` *and* theme events to re-inject.

### 2b. Drawer selectors and refresh hooks by theme

| Theme | Drawer root / insertion target | Refresh / "cart changed" hook | Source |
|---|---|---|---|
| **Dawn** family | `cart-drawer` > `#CartDrawer` > `.drawer__inner` > `cart-drawer-items` (`#CartDrawer-CartItems.drawer__contents`) + `.drawer__footer` > `.cart-drawer__footer`, `.cart__ctas`; empty state `.drawer__inner-empty`; checkout `#CartDrawer-Checkout` | Global pub/sub: `publish(PUB_SUB_EVENTS.cartUpdate, {source:'our-app'})`. `cart-drawer-items` subscribers ignore only their own source and re-fetch `?section_id=cart-drawer`. Product-form add: `cart.renderContents()` replaces `#CartDrawer` innerHTML (**wipes injected nodes**). Opening: `document.querySelector('cart-drawer').open()`. Section IDs: `cart-drawer`, `cart-icon-bubble`. | https://github.com/Shopify/dawn/blob/main/snippets/cart-drawer.liquid, https://github.com/Shopify/dawn/blob/main/assets/cart-drawer.js, https://github.com/Shopify/dawn/blob/main/assets/cart.js, https://github.com/Shopify/dawn/blob/main/assets/constants.js |
| **Horizon** family | `theme-drawer#cart-drawer` > `dialog` > `cart-drawer-component` > `.cart-drawer__inner` > `.cart-drawer__content` > `.cart-drawer__items` + `.cart-drawer__summary`; wrapper `#shopify-section-cart-drawer-section` | `shopify:cart:lines-update` (standard). Re-render is a **morph** (`morphSection`, hydration mode), which may remove or replace foreign nodes. **[UNVERIFIED]** whether morph preserves injected nodes. Open: `document.querySelector('theme-drawer#cart-drawer').open()` **[UNVERIFIED method name; `#themeDrawer?.open()` is used internally]**. Note `theme-drawer` has `data-skip-node-update`. | https://github.com/Shopify/horizon/blob/main/snippets/cart-drawer.liquid, https://github.com/Shopify/horizon/blob/main/assets/cart-drawer.js |
| **Impulse** (Archetype) | `.ajaxcart__product` (Rebuy appends after the last one); form `form.ajaxcart` | Listen: `ajaxProduct:added` (`evt.detail.product`, since v3.5.0). Rebuild: `document.dispatchEvent(new CustomEvent('cart:build'))`, or legacy `$("form.ajaxcart .js-qty__num").first().trigger("change")` | https://help.archetypethemes.co/hc/en-us/articles/45871298573843-Impulse-JavaScript-events-for-developers, https://help.rebuyengine.com/en/articles/6120657-how-to-add-rebuy-to-a-native-cart-flyout-drawer-or-modal, https://help.upsellplus.com/en/article/ajax-refresh-code-for-popular-shopify-themes-1sbpmip/ |
| **Motion / Streamline / Expanse** (Archetype) | Motion: `.drawer__scrollable` | `document.dispatchEvent(new CustomEvent('cart:build'))`; listen `cart:updated` | Rebuy and UpsellPlus links above |
| **Prestige v7+ / Impact / Focal / Warehouse** (Maestrooo) | **[UNVERIFIED]** selectors (Prestige v7 uses `cart-drawer` web component per community reports) | Refresh: `document.documentElement.dispatchEvent(new CustomEvent('cart:refresh',{bubbles:true}))`. Listen: `cart:change` (detail has `cart` and `baseEvent`). Prestige re-renders the whole cart page on visit and can wipe app content. | https://support.maestrooo.com/article/764-javascript-events-exposed-by-the-theme, https://docs.giftship.app/?p=642 |
| **Turbo** (Out of the Sandbox) | **[UNVERIFIED]** | Rebuy: may need property-hiding edits in `header.liquid` / `app.js`. No refresh snippet found. | Rebuy link above |
| **Debut** (vintage, not OS 2.0) | Cart page by default. Ajax cart helpers when enabled. | `closeAjaxCart(); ajaxCartUpdate();` **[UNVERIFIED, third-party]** | UpsellPlus link above |
| Others (Brooklyn `ajaxCart.load()`, Flex `Shopify.theme.jsAjaxCart.updateView()`, Broadcast `cart.getCart()`, Venture `fetchCart()`, Debutify `theme.ajaxCart.update()`, Baseline, Shella, Ella…) | n/a | Third-party list | UpsellPlus link above |

### 2c. Suggested v1 drawer algorithm (synthesis, not a Shopify doc)
1. The app embed loads one small deferred JS file plus CSS, and enables the drawer only if `settings.cart_type`-like signals or a drawer element exist.
2. **Detection:** check a selector registry in order (Horizon → Dawn → Archetype → Maestrooo → generic heuristics: `[id*="cart" i][class*="drawer" i]`, `dialog` / `aside` containing `form[action$="/cart"]`, or an element containing a `[name="checkout"]` button). Insert *before* the drawer footer or checkout CTA.
3. **Survive re-renders:** use a `MutationObserver` on the drawer root and re-inject when our node is missing. Also re-inject on `shopify:cart:lines-update`, Dawn `subscribe(PUB_SUB_EVENTS.cartUpdate)`, `cart:change`, `ajaxProduct:added`, `cart:updated`, and after `fetch`/XHR to `/cart/(add|change|update|clear)` (wrap `window.fetch` as a last resort; that is what the standard events were created to replace).
4. **Add to cart:** `Shopify.actions.updateCart({lines:[{merchandiseId, quantity:1, attributes:[{key:'_upsell_offer', value:offerId}]}]}, {event:{context:'dialog'}})`. If the theme is recognised, it refreshes in place; otherwise fire the theme's known refresh event from the registry. Only accept a reload when nothing else is available.
5. **Merchant override:** a per-shop custom selector and insert position setting (as iCart, UpCart and Selleasy do), plus custom CSS.
6. **Theme editor:** detect `Shopify.designMode` and render a placeholder.

### 2d. How competitors do it

| App | Approach | Notes / source |
|---|---|---|
| **UpCart** (AfterSell) | **Replaces the drawer.** App embed "Upcart Bridge"; tells merchants to set the theme cart type to Page. Intercepts add-to-cart calls. "Enhanced AJAX API Compatibility" turns interception off. `upcartRegisterAddToCart` manual API. Custom cart-icon selectors ("Add additional selector" / "Use custom selector"). Stable `.upcart-public-*` CSS classes for merchant CSS. | Third-party themes get "limited scope of support". Trade "not supported". Shrine, Impulse, Impact, and Prestige "may cause issues". https://aftersell.mintlify.app/upcart/theme_compatibility_with_upcart, https://aftersell.mintlify.app/upcart/troubleshooting_upcart_not_opening_or_redirecting, https://aftersell.mintlify.app/upcart/upcart_css_selector_library_v2 |
| **Rebuy** | Two modes. (a) Smart Cart = own drawer; it does **not** auto-hide the theme drawer, so merchants add CSS and close callbacks. (b) Native drawer: merchant or dev pastes a `<div data-rebuy-id>` container into the theme drawer and calls `Rebuy.init()` after a 500–750 ms delay. Per-theme recipes exist. "Rebuy doesn't offer support for the native cart." | https://help.rebuyengine.com/en/articles/6120657-how-to-add-rebuy-to-a-native-cart-flyout-drawer-or-modal, https://help.rebuyengine.com/en/articles/6120662-how-to-debug-the-smart-cart-hide-an-existing-cart-drawer |
| **iCart** | Own drawer. Developer settings for cart-icon, count, and add-to-cart trigger selectors (`.cart-icon`, `#cart-link`, `form[action='/cart/add']`), "hold add-to-cart event until iCart loads". A community report says it can disable its drawer and inject widgets into the theme drawer **[UNVERIFIED]**. | https://www.identixweb.com/helpdesk/icart/settings-icart/advanced-settings, https://community.shopify.com/t/replace-native-theme-cart-drawer-with-app-based-cart-drawer/419955 |
| **Kaching** (Bundles; also a separate "Kaching CartDrawer" app) | Bundles uses an add-to-cart button selector setting ("Add to cart button not found. Please add a selector…"). CartDrawer is a replace-drawer app **[UNVERIFIED mechanism]**. | https://community.shopify.com/t/custom-code-support/581649, https://apps.shopify.com/reviews/2149933 |
| **UpsellPlus / Selleasy** | Inject into the theme drawer, with per-theme refresh snippets and CSS-selector positioning docs | https://help.upsellplus.com/en/article/ajax-refresh-code-for-popular-shopify-themes-1sbpmip/, https://selleasy.helpkit.so/customization/4puy3QxGycjQSw6wJX8Xgt/how-to-position-widgets-in-cart-drawer-using-css-selectors/4tYbkyZuZV7QzERcPbP6WV |

Pattern: nobody gets "every theme, every time" from injection alone. They combine a selector registry, merchant-editable selectors, support-led fixes, and, for the replace-drawer apps, owning the entire drawer.

---

## 3. Making the card look native

| Question | Answer | Source |
|---|---|---|
| Can an app block `{% render 'card-product' %}` (a theme snippet)? | **No.** `render` resolves to the extension's own `snippets/`. Attempts produce "out of scope" errors. Not stated explicitly in Shopify docs; the docs only describe extension snippets. **[Docs-silent; community-confirmed]** | https://shopify.dev/docs/apps/build/online-store/theme-app-extensions/configuration, https://community.shopify.dev/t/how-to-access-theme-snippets-from-an-app-block/25019 |
| Workaround to get the *theme's* card markup | Fetch a theme section that renders the theme's own card, e.g. `/recommendations/products?product_id=X&section_id=<theme's product-recommendations section>&intent=complementary`. The section ID differs per theme (Dawn: `product-recommendations` section type; Horizon: `section-rendering-product-card.liquid` exists). **[UNVERIFIED as a cross-theme strategy]** | https://shopify.dev/docs/api/ajax/reference/product-recommendations, https://github.com/Shopify/horizon/tree/main/sections |
| Can app blocks read theme `settings`? | **[UNVERIFIED]** Community says it's possible but theme-specific (e.g. `settings.color_schemes`). The `color_scheme` setting type is **not supported** in app blocks (staff confirmed). | https://community.shopify.dev/t/color-scheme-support-in-theme-app-extension/26118 |
| CSS variables | Yes, by inheritance, since the block or injected node sits inside the theme's DOM. Staff suggested this, noting names vary by theme. Dawn: `--font-body-family`, `--font-heading-family`, `--color-foreground` / `--color-button` as **RGB triplets** (use `rgb(var(--color-foreground))`), `--buttons-radius`. Horizon: `--font-body--family`, `--font-heading--family`, `--color-foreground` (full colour) + `--color-foreground-rgb`, `--style-border-radius-buttons-primary`. | https://github.com/Shopify/dawn/blob/main/layout/theme.liquid, https://github.com/Shopify/horizon/blob/main/snippets/theme-styles-variables.liquid, https://github.com/Shopify/horizon/blob/main/snippets/color-schemes.liquid |

Recommendation: ship our own minimal card that uses `font: inherit; color: inherit` and a CSS-variable fallback chain (Horizon → Dawn → hard default), plus block settings for colour and radius overrides. You can also clone the computed style of the drawer's checkout button at runtime with `getComputedStyle`, a cheap way to match buttons on unknown themes (synthesis).

---

## 4. Add to cart and attribution

| Fact | Status | Source |
|---|---|---|
| `/cart/add.js` `{items:[{id, quantity, properties:{...}, selling_plan}]}` | Verified | https://shopify.dev/docs/api/ajax/reference/cart |
| `_`-prefixed property = private, "visually hidden at checkout, but … visible on the Order details page in the Shopify admin" | Verified | same |
| The **theme** must hide `_` properties in cart and drawer. Dawn does (`property_first_char != '_'`). Some themes don't (Rebuy has a help article on hiding its `_source` / `_attribution`). | Verified (Dawn); other themes vary | https://github.com/Shopify/dawn/blob/main/snippets/cart-drawer.liquid, https://help.rebuyengine.com/en/articles/4565221-hide-rebuy-attribution-tracking-properties |
| Differing properties **split into separate line items** | Verified | https://shopify.dev/docs/api/ajax/reference/cart |
| `__` (double underscore) cart **attributes** are hidden from Liquid and Ajax as well | Verified | same |
| `/cart/add` etc. accept `sections` (max 5) for bundled section rendering | Verified | same |
| Order: Admin GraphQL `LineItem.customAttributes`; REST and webhook `line_items[].properties: [{name,value}]`; order-level `note_attributes` / `Order.customAttributes` | Field existence verified | https://shopify.dev/docs/api/admin-graphql/latest/objects/LineItem, https://shopify.dev/docs/api/admin-rest/latest/resources/order |
| `_`-prefixed properties are present (not stripped) in `orders/create` and `customAttributes` | **[UNVERIFIED in docs]**. Rebuy's attribution model depends on it ("final attribution… comes from line item properties"). | https://help.rebuyengine.com/en/articles/10730667-reporting-analytics-faqs, https://developers.rebuyengine.com/reference/widget-attributes/ |
| `orders/create` webhooks and Order queries need **protected customer data Level 1**. Public apps need review; dev stores just need the data selected in Dev Dashboard. | Verified | https://shopify.dev/docs/apps/launch/protected-customer-data |
| Standard action `updateCart` line `attributes` = properties. The result `cart` does not include attributes. | Verified | https://shopify.dev/docs/api/storefront-events-and-actions/actions/update-cart |

Gotchas:
- **Split lines.** If the buyer already has variant X without our property, our add creates a second X line. That's acceptable, but quantity changes on the theme line won't carry attribution. Consider tagging only the incremental quantity.
- **Express checkout / dynamic checkout buttons in the drawer** check out the current cart, so properties should survive. **[UNVERIFIED]** Product-page Buy-it-now bypasses the cart, but that's irrelevant for a cart upsell.
- **Merchant order edits** add lines without properties, and properties can't be edited later. **[UNVERIFIED]**
- **Alternatives:** cart attribute `_upsell_seen=1` (order-level, coarse), and `tagsAdd` on the order after the webhook (needs `write_orders`, **[UNVERIFIED scope]**). Use properties as primary and a tag as a merchant-visible convenience.
- **Shopify's order "attribution"** (`Order.attribution`, 2026-07+) is for sales channels and unrelated. https://shopify.dev/docs/apps/build/sales-channels/order-attribution

---

## 5. Access, permissions, recommendations API

- **No special access request** is needed for a theme app extension cart upsell. Nothing in the TAE docs mentions gating, unlike the post-purchase checkout extension, which needs approval. **[Absence-of-evidence]** https://shopify.dev/docs/apps/build/online-store/theme-app-extensions/configuration
- **`[network_access]`** is a checkout UI extension capability (`[extensions.capabilities] network_access = true`). It does not apply to theme app extensions; storefront JS can `fetch` freely. Shopify's mechanism for calling our backend from the storefront is the **app proxy** (`/apps/{subpath}`; `Cookie` and `Set-Cookie` stripped; prefix and subpath merchant-customisable). https://shopify.dev/docs/api/checkout-ui-extensions/latest/configuration, https://shopify.dev/docs/apps/build/online-store/app-proxies
- **"Dec 2026 rules":** the only Dec 1 2026 deadline I found is a Built for Shopify requirement for returns/exchanges and subscription apps (Customer Account API). It's **not applicable**. **[UNVERIFIED that nothing else applies]** https://shopify.dev/changelog/built-for-shopify-requirements-for-returns-and-exchanges-and-subscription-apps
- **Product Recommendations API works with no backend.** `GET {routes.root}recommendations/products.json?product_id=&limit=1..10&intent=related|complementary`, called from storefront JS with locale-aware URLs. An HTML variant takes `section_id`. https://shopify.dev/docs/api/ajax/reference/product-recommendations
  - `related` is auto-generated. `complementary` must be **set manually per product in Search & Discovery** (up to 10), so it's empty for most new merchants. https://help.shopify.com/en/manual/online-store/search-and-discovery/product-recommendations
  - It takes a single `product_id`, so for a cart you pick an anchor line (e.g. the last added or highest priced) and dedupe against cart lines.
  - Rate limits and caching are not documented. **[UNVERIFIED]**

---

## 6. Theme app extension limits and performance

| Limit | Value | Type |
|---|---|---|
| All files | 10 MB | Enforced |
| Blocks | 30 | Enforced |
| Liquid across all files | 100 KB | Enforced |
| Locale files | 100, each 15 KB | Enforced |
| CSS referenced by schema (compressed) | 100 KB | Suggested |
| JS referenced by schema (compressed) | **10 KB** | Suggested |

Source: https://shopify.dev/docs/apps/build/online-store/theme-app-extensions/configuration

- **Metafields:** `app.metafields.{ns}.{key}` (app-data metafields on AppInstallation; `available_if` must be boolean). Reserved prefixes `$app:` e.g. `product.metafields["$app:custom"].key`, `shop.metaobjects["$app:custom"]["handle"]`. **[UNVERIFIED]** `shop.metafields["$app:..."]` in TAE: docs show the `product` and metaobject forms only. Same source.
- **Assets** are served from Shopify's CDN. Use the schema `javascript` / `stylesheet` keys; embeds can be limited to specific templates with `enabled_on`. Same source.
- **Built for Shopify:** must not reduce the storefront Lighthouse performance score by more than **10 points** (2.2.1); must use theme app extensions; must not edit theme files via the Asset API (3.2.2; audited). https://shopify.dev/docs/apps/launch/built-for-shopify/requirements
- **How the Lighthouse score is measured:** before/after install, weighted Home 17%, Product 40%, Collection 43% (PageSpeed Insights mobile in their steps). The **cart page isn't measured, but a drawer embed loads on all three measured pages**, so keep the embed JS under ~10 KB, `defer` it, and lazy-load card data on drawer open or first cart event. https://shopify.dev/docs/apps/build/performance/storefront

---

## Unverified points (consolidated)
1. Behaviour of the `target=mainSection` deep link on Dawn's cart template, where the main section has no `@app`.
2. Third-party themes exposing a cart drawer *section* with `@app` blocks. No list found.
3. Horizon: whether `morphSection` (hydration mode) preserves or removes injected foreign nodes, and the exact public open method on `theme-drawer`.
4. Prestige, Turbo, and Impact drawer DOM selectors. Debut refresh functions (third-party source only).
5. Whether app blocks can read the theme's global `settings` object (community says theme-specific only).
6. App blocks can't render theme snippets: community-confirmed, not stated in Shopify docs.
7. The Section Rendering API trick to get the theme's own product card markup cross-theme.
8. `_`-prefixed properties appearing intact in `orders/create` webhooks and `LineItem.customAttributes` (strongly implied by Rebuy's model; test on a dev store).
9. Express or dynamic checkout from the drawer preserving properties; order edits dropping them.
10. `tagsAdd` scope (`write_orders`).
11. No other Dec 2026 rule affects cart upsell apps.
12. Rate limits and caching of `/recommendations/products.json`.
13. `shop.metafields["$app:…"]` availability in TAE Liquid.
14. iCart's "use theme drawer" mode and Kaching CartDrawer's mechanism.
