# Engineering standard

How we change this repo, and what the code must look like. Every agent and person
reads this before any change, review, PR or merge. If a request conflicts with it,
say so before going ahead. Where code breaks a rule here, it is either listed in §12
(known gaps: don't copy it) or this file is out of date: fix the file in your PR.

## 1. Project at a glance

**Trimmings** is a Shopify app that adds product suggestions to a store's own cart
drawer and cart page, and counts the upsell sales. Merchants know it as **Bespoke**
(listed as "Bespoke Cart Upsell" since 2026-12-30, "Tack" before that); the code,
repo and infrastructure keep the name Trimmings. Only `trimmings/` is code; the rest of the
repo is research and business material.

| Path | What |
|---|---|
| `trimmings/app/routes/` | React Router 7 flat routes. `app.*` = admin pages (embedded in Shopify admin), `webhooks.*` = Shopify webhooks, `auth.*`, `healthz`, `_index` (public page), `privacy` (the privacy policy the App Store listing links to) |
| `trimmings/app/lib/` | Framework-free logic (pricing, overage, money, stats, config validation, crypto, Sentry scrubbing). Unit-tested directly |
| `trimmings/app/models/*.server.ts` | Admin API + database access, per shop |
| `trimmings/app/jobs/queue.server.ts` | pg-boss queues: order sync, reconcile, best-seller refresh, daily retention sweep |
| `trimmings/app/components/` | Admin React components (`CardPreview`, `SalesChart`) |
| `trimmings/storefront/` | **Source** of the storefront card (`trimmings.js`, `trimmings.css`), and `trimmings-match.js`, loaded only for the "Matches the cart" source |
| `trimmings/extensions/trimmings-cart/` | Theme app extension: Liquid blocks + **generated** `assets/` (never edit by hand) |
| `trimmings/prisma/` | Schema and SQL migrations (row-level security lives in the SQL) |
| `trimmings/db/`, `trimmings/compose.yaml` | Database roles SQL (production and local) and the local dev Postgres (Docker) |
| `trimmings/tests/` | `node:test` tests |
| `trimmings/.railway/railway.ts` | Railway infrastructure as code |
| `docs/`, `reports/`, `research_notes/`, `models/` | Design, research, financial models. Not shipped |

**Stack:** Node 22 (≥22.18, which runs the `.ts` tests natively; `engines` and
`trimmings/.nvmrc` say so), TypeScript strict, React 18, React Router 7.18 (Shopify app template), Polaris web components
(`<s-page>`, `<s-section>`, …) + App Bridge, Prisma 7 on Postgres with row-level
security (RLS) (the app connects through `@prisma/adapter-pg`; the CLI reads
`trimmings/prisma.config.ts`; `npx prisma generate` writes the client to the gitignored
`app/generated/prisma`; Shopify sessions use our `app/lib/db-session-storage.ts`), pg-boss, Sentry (`@sentry/react-router`), esbuild for the storefront
card. Production is served by `trimmings/server.mjs` (Express, as `react-router-serve`
but with a path-only access log). Package manager: **npm** (`package-lock.json`).

**Commands** (all from `trimmings/`):

| Do | Command |
|---|---|
| Install | `npm ci` |
| Everything | `npm run check` (format → typecheck → lint → tests incl. axe → build, ~25 s). CI also runs `prisma validate` and fails if `extensions/trimmings-cart/assets` differs from a fresh build. Without Chrome the axe tests **skip** locally: check the output says `# skipped 0` |
| Types / lint | `npm run typecheck` / `npm run lint` |
| All tests | `npm test` |
| One test file | `node --test tests/pricing.test.ts` |
| One test by name | `node --test --test-name-pattern="sealing moves tokens" tests/token-crypto.test.ts` (`npm test -- --test-name-pattern` does **not** filter) |
| Storefront axe check | `npm run test:a11y` (needs Chrome; set `CHROME=/path` if not found) |
| Coverage (ad hoc) | `node --test --experimental-test-coverage "tests/**/*.test.ts"` |
| Formatting | `npm run format:check` (part of `npm run check`). Fix with `npx prettier --write .` |
| Local dev | `npm run dev` (Shopify CLI, `shopify.app.dev.toml`, dev store `trimmings-test`; needs the local Postgres: `docker compose up -d --wait` (`compose.yaml`, `127.0.0.1:15432`) and its URLs from `.env.example` in `.env`, see `trimmings/README.md`) |
| Build | `npm run build` (runs `build:storefront`, then `react-router build`) |
| Migrate | `npm run migrate` (as the owner: `prisma migrate deploy`, then pg-boss's schema and the `trimmings_jobs` grants; on Railway it is the `trimmings-migrate` service, which the Deploy workflow runs before each web deploy; locally in `npm run dev`) |

**Branches and environments**

- **Flow:** `feat/*` / `fix/*` / `chore/*` → PR into **`staging`** → when staging is
  tested and we're happy, **one** PR `staging` → **`main`**. `main` is the default
  branch and is protected: PR only, the `check` CI job must pass, no force-push.
- Feature PRs into `staging` don't run CI (run `npm run check` locally first); CI runs
  once per push to `staging`, on the `staging` → `main` PR, and on `main`.
- **Environments:**

  | Branch | Railway environment | URL | Shopify app (config) | Store |
  |---|---|---|---|---|
  | `staging` | `staging` (own Postgres) | https://trimmings-web-staging.up.railway.app | "Bespoke Staging" (`shopify.app.staging.toml`) | `trimmings-test` |
  | `main` | `production` | https://trimmings-web-production.up.railway.app | "Bespoke Cart Upsell" (`shopify.app.toml`) | merchants |

- **Railway deploys automatically** (`.github/workflows/deploy.yml`): after Trimmings
  CI passes on a push to `staging` or `main`, that exact commit is deployed to its
  environment. The `trimmings-migrate` service runs the migrations first and must exit
  cleanly (`scripts/wait-for-migrate.mjs`), then `trimmings-web` is deployed, and the
  job fails unless `/healthz` answers. A new environment needs `trimmings-migrate`
  created and given the owner URL before its first deploy (`release-trimmings` skill §3).
  Each Railway token is scoped to one Railway environment and stored as a secret of
  the matching GitHub environment (`staging`, `production`). Only a push to `staging`
  or `main` of this repo, after CI passed, can use them: never a pull request or fork.
  A newer push supersedes an older one (it is never deployed over it).
- **Railway settings** in `.railway/railway.ts` are applied by hand with
  `railway config apply --environment <env>` after the code that needs them is live
  there (`release-trimmings` skill).
- **Shopify releases stay manual** (`release-trimmings` skill):
  `shopify app deploy --config staging` for staging, `--config shopify.app.toml` for
  production, which releases the theme extension, scopes and webhooks to **every
  installed store**.
- Never `railway up` by hand from a laptop except to recover from a broken pipeline:
  it uploads the local folder, so a dirty tree or a branch ships unreviewed code.

## 2. Workflow for every change

**Before**

1. Read this file, then the code you will touch **and its callers** (`grep` the
   export name). For Shopify API work, use the Shopify AI Toolkit / dev MCP
   (`trimmings/AGENTS.md`); never guess GraphQL fields.
2. Look for an existing helper first: `app/lib/money.ts` (minor units, formatting),
   `app/lib/upsell-config.ts` (config validation), `app/db.server.ts` (`withShop`,
   `resolveShopId`), `app/lib/monitoring.server.ts` (`reportError`),
   `app/lib/pricing.ts` (`limitAction`, plan limits).
3. Anything non-trivial (more than one file, money, tokens, migrations, webhooks,
   storefront placement): write a short plan first: files, approach, how you'll test
   it, what could break.

**During**

- Small, focused commits that follow the patterns already in the file. No unrelated
  reformatting or drive-by refactors; list them as follow-ups instead.
- Don't add a dependency when a few lines will do. If you must, say why in the PR.

**Self-check loop** (after each step, not just at the end)

Re-read your own diff as a hostile reviewer and fix what you find, then look again:

- What breaks? Who calls this? What runs in parallel (two webhooks for one order,
  a job retry, the old and new app version overlapping for 20 s on deploy)?
- Edge cases: empty (no products, no orders, new install), loading, error (Admin API
  `ACCESS_DENIED`, `userErrors`, network failure), long text (product titles, other
  languages), slow network, phone widths (320 px), uninstalled shop, Free plan limit
  reached, test vs real billing.
- Which shop's data is this? Did it go through `withShop()`?
- What did I assume without checking? Check it in the code, the docs or the running app.

**Verify**

1. `cd trimmings && npm run check`: must pass, with `# skipped 0`.
2. Use the change for real: the admin page in the dev store, the storefront card on
   the dev store (`verify-storefront-card` skill), or the job/webhook with its log
   output. Tests passing is not the same as working.
3. UI changes: the keyboard and accessibility-tree checks in §6.
4. Every bug fix gets a regression test that fails without the fix.

**Done means:** checks green; behaviour seen working; accessibility checked; docs
(README, this file, comments) updated if behaviour changed. Anything not done is
written in the PR.

## 3. Pull requests and merging

- **Branch:** `feat/<thing>`, `fix/<thing>`, `chore/<thing>` (kebab-case), cut from
  `staging`, PR back into `staging`. Never commit to `staging` or `main` directly.
  Branches are deleted automatically on merge.
- **Commits:** match `git log`: plain-English, sentence case, imperative, no
  conventional-commit prefix (an area label like `Card:` or `README:` is fine),
  saying what changed and why it matters, e.g. *"Fail order sync jobs loudly on Admin
  API errors"*, *"Fewer drawer suggestions on short screens so checkout stays
  visible"*. Body for the why when it isn't obvious.
- **PR description:** fill in `.github/pull_request_template.md`: what and why, how
  it was tested (commands + what you did in the app), screenshots for UI,
  accessibility checks done, risks and rollout, definition of done (§11).
- **Before opening:** run `npm run check`, then the `code-review` skill on the
  branch (`/code-review staging`). Also run `security-review` when the change touches
  auth, sessions, tokens, billing, webhooks, the storefront script or any input
  parsing. Fix the real findings; say which you rejected and why.
- **Before merging:**
  - Trimmings CI is green on the PR's last commit.
  - Every review comment is resolved or answered. If the branch changed since the
    review, run `/code-review staging` again; for large or risky PRs (billing, tokens,
    migrations) also `pr-review-toolkit:review-pr`.
  - The PR says what wasn't tested.
  - The **user** decides to merge. Agents never merge unless asked in this conversation.
  - Merge with a merge commit (the repo's style so far). Delete the branch afterwards.
- **After merging:** a merge into `staging` or `main` deploys Railway automatically
  once CI passes (watch the Deploy workflow). Shopify app releases are a separate,
  explicit step (`release-trimmings` skill). After a release: `/healthz` returns
  `ok`; the Railway log shows `Sentry error reporting on`, `database roles: app as
  app_rw, job queue as trimmings_jobs`, `token sealing: 0 re-encrypted, 0
  unreadable` and `job queue started`; no new issues in Sentry project `trimmings`.

## 4. Code standards

**Layout and naming**

- `app/lib/*.ts`: pure logic. No Prisma client, no `admin`, no `process.env`
  reads; pass I/O in as parameters (see `OverageDeps` in `app/lib/overage.ts`).
  Relative imports between lib files keep the `.ts` suffix (`./pricing.ts`) so
  `node --test` can load them.
- `*.server.ts` for anything that must never reach the browser (DB, Admin API,
  secrets, `node:crypto` users).
- Files: kebab-case in `lib/` and `models/`, PascalCase for components. Routes follow
  React Router flat naming (`app.setup.tsx` → `/app/setup`).
- Named exports. Default exports only for route components and the `prisma` /
  `shopify` singletons. Routes use `export const loader/action = async (…) => …`.
- Admin GraphQL operations are named `Trimmings<Something>` and tagged `#graphql`.

**Data and tenancy**

- Every tenant query runs inside `withShop(shopId, tx => …)` (`app/db.server.ts`),
  which sets `app.current_shop` for RLS. Never use the global `prisma` client for
  tenant tables.
- `shopId` comes only from a verified session (`authenticate.admin`), a verified
  webhook (`authenticate.webhook`) or a job we enqueued. Never from a URL, form field
  or storefront.
- Keep transactions short (5 s timeout): do Admin API calls before opening one.
- New tenant table = in the same migration: `shop_id` column, `ENABLE ROW LEVEL
  SECURITY`, a `tenant_isolation` policy, and grants to `app_rw` (copy the pattern in
  `prisma/migrations/20261126000000_billing/migration.sql`). Extend
  `tests/rls.test.ts` to cover it.
- Migrations are hand-reviewed SQL, forward-only, and must work with the previous
  app version too (it keeps serving during deploy overlap). Never edit a migration
  that has been released.
- Money is integer minor units (`BigInt` in the DB, `bigint`/integer cents in code).
  Parse Shopify decimal strings with `app/lib/money.ts`, never `parseFloat`. Floats
  only for display and FX.

**Errors**

- Report unexpected failures with `reportError(err, "<where>", { shop })`, not bare
  `console.error`. It logs and sends to Sentry with the shop tag.
- Always rethrow Shopify's auth/redirect `Response`s:
  `if (e instanceof Response) throw e;`.
- `admin.graphql` **throws** on top-level GraphQL errors (e.g. `ACCESS_DENIED`).
  Optional data goes in try/catch with a fallback, and the catch calls
  `handleBestEffortError(e, "<where>", shop)` (`app/lib/monitoring.server.ts`). It
  rethrows Shopify's auth `Response` (401 or redirect), stays quiet only for an
  expected error (no order access yet, with `ordersAccessExpected`), and reports
  the rest, other HTTP errors included. Mutations must check `userErrors`.
- Jobs: let errors throw so pg-boss retries (`eachJob` in `queue.server.ts` reports
  and rethrows). Charges and order writes must be idempotent: keyed by order, with
  Shopify `idempotencyKey`.
- Merchant-facing messages use `UserFacingError` (`app/models/shop.server.ts`).
  Never show raw errors.
- Admin forms must survive a dropped connection or a server error without losing
  the merchant's edits: see §13.
- Never swallow an error silently (`.catch(() => {})`, bare `catch {}`) without a
  comment saying why it is safe. Best-effort fallbacks still `reportError` anything
  unexpected.

**Types**

- `strict` TypeScript. No `any` in `app/` (tests only, with an eslint-disable). No
  `@ts-ignore`.
- Narrow types with checks rather than `!` or `as`. When casting an Admin API response, type only
  the fields you selected.

**Comments and dead code**

- Comments say *why*: constraints, incidents, Shopify quirks, dates (see
  `app/models/orders.server.ts`, `app/lib/overage.ts`). Don't narrate what the code
  does. Fix or delete a comment the moment it stops being true.
- No commented-out code, unused exports or leftover debug routes in new work.
  (`shopify.app.toml`'s commented webhooks are a documented, temporary exception.)

**Storefront script** (`storefront/trimmings.js`)

- ES2017, no dependencies, no build-time imports. Keep it small: Shopify suggests
  under 10 KB minified (theme check warns above 10,000 bytes), and it is at 10.0 KB
  (9,983 bytes), so nothing more fits without taking something out.
- Shop text goes in with `textContent` / `createTextNode`. **Never `innerHTML`.**
- It talks only to Shopify (`Shopify.actions`, `/cart/*.js`,
  `/recommendations/products.json`), never our server.
- On Dawn-style themes (`cart-drawer` with `renderContents`) it adds through
  `/cart/add.js` with the theme's own sections, not `Shopify.actions.updateCart`, whose
  default left the subtotal and cart count at the old cart there (`dawnCart()`,
  2026-12-30).
- Every theme selector in `REGISTRY` / `CART_PAGE` must be verified on a real store
  of that theme, with a comment saying when. Unverified entries stay marked
  `UNVERIFIED` (today Horizon and Dawn are verified). Setup tells the merchant their
  theme works from the same markers in the theme's code, and Setup and Home say when the
  theme's own settings turn its cart drawer off (`app/lib/theme-support.ts`,
  `app.theme-check.tsx`).
- After changing it, run `npm run build:storefront` and commit the regenerated
  `extensions/trimmings-cart/assets/*`. CI fails if they differ.

**Secrets:** none in code, tests, fixtures, commits, logs or PR text. See §8.

## 5. Semantic HTML

- **Admin pages:** one `<s-page heading="…">` per route (it is the page's h1).
  Sections use `<s-section heading="…">` (h2). Hand-written headings below that go
  in order (h3 next), with a comment naming the level, as in
  `app/routes/app._index.tsx`. Never skip a level.
- **Public pages** we own: one `<main>`, one h1, `lang="en"` (set in `app/root.tsx`).
  `routes/_index` and `privacy` do this in plain HTML. `auth.login` does it with
  `<s-page>`: outside the admin, polaris.js renders it as the `<main>` and its
  `heading` as the h1.
- **Storefront card:** a `<section>` labelled by its own heading (`aria-labelledby`).
  The heading is h3 in drawers (under the theme's h2 title) and h2 on the cart page.
  Products are a `<ul>` of `<li>`.
- Actions are `<button type="button">` (or `<s-button onClick>`). Navigation is
  `<a href>` / `<s-link>` / `<s-button href>`. **Never** put click handlers on a `div`,
  `span` or `s-box`.
- Lists are `<ul>/<ol>`. Tabular data is a real table: `<s-table>` with
  `<s-table-header>` in the admin (the `SalesChart` table view), `<table>` with
  `<th scope>` in plain HTML.
- Every input has a visible label: `<label htmlFor>` or Polaris `label=`. Hints use
  `aria-describedby` or Polaris `details`. Related radios/checkboxes are grouped
  (`<s-choice-list label>` or `<fieldset><legend>`).
- `jsx-a11y` lint can't see Polaris web components, Liquid or DOM built in
  `trimmings.js`, so review those by hand.

## 6. Accessibility: WCAG 2.2 AA minimum

**Keyboard**

- Everything works with Tab, Shift+Tab, Enter, Space, Escape and arrow keys, in visual
  order. No keyboard traps; focus always visible.
- Use the existing focus rings: a 2px `currentColor` outline with 2px offset in the
  card (`storefront/trimmings.css`), and a `#005bd3` outline in the admin. Never
  remove an outline without an equally visible replacement that also survives
  `forced-colors` (box-shadow does not). One exception: a wrapper or heading with
  `tabIndex={-1}` that only receives focus from code (to move a screen reader to a
  banner or step) may hide its outline; it is never a Tab stop.
- Don't lose focus when content changes: busy buttons use `aria-disabled`, not
  `disabled`. After a re-render, focus returns to the same control of the same item,
  or, if that has gone, the item in its place, then the container (`restoreFocus` in
  `trimmings.js`). See also the step-heading focus in `app.setup.tsx`.
- Dialogs (none in the admin yet; use Polaris `<s-modal>` / App Bridge if needed)
  trap focus and restore it on close. The cart drawer is the theme's: never break its
  Escape or focus trap.
- A skip link is needed on any page we own with repeated navigation before `<main>`.
  Today's public pages have none, so none is needed.

**Screen readers**

- Every control has an accessible name that **starts with its visible text**, with
  extra context visually hidden after it ("Add" + hidden " Canvas tote";
  `vh()` in `trimmings.js`).
- Images: product thumbnails next to their linked title are decorative (`alt=""`).
  Meaningful images get real alt text. The preview iframe is `aria-hidden` + `inert`
  with a text equivalent.
- Async results are announced:
  - Storefront: a polite `aria-live` region placed **inside** the drawer's
    `aria-modal` dialog (`liveRegion()` in `trimmings.js`). Each message replaces the
    region's content with a new node in one step, once the page has stopped changing
    (`sayWhenStill()`). NVDA on Horizon ignored a `role="status"` paragraph that was
    emptied and refilled a moment later, and it drops speech whenever focus moves.
    On Add the region first gets a silent change: in Dawn's drawer NVDA dropped the
    first update a region got after the drawer opened. The same goes for a region the
    add has just rebuilt with the drawer (`wake()`).
    Afterwards the region is emptied, or NVDA re-reads the old message when the
    shopper comes back into the drawer.
  - Storefront failures are also shown in words under the product (`showAddError()`), so
    they don't rely on a screen reader.
  - Admin: a hidden `aria-live` paragraph.
  - Form errors: an error summary that takes focus, with a "Go to step" button for
    errors on other steps (`app.setup.tsx`), and Polaris `error=` on the field.
- ARIA only when native HTML can't do it, and never `aria-hidden` on anything
  focusable. Don't make an element both take focus and be a live region.

**Visual**

- Contrast is at least 4.5:1 for text, and at least 3:1 for large text, focus rings,
  borders and chart marks. Write the ratio in a comment when you pick a colour
  (`SalesChart.tsx`, `_index/styles.module.css`).
- The storefront card inherits the theme's colours: test it on light and dark themes.
- Never use colour alone: status badges carry text, and errors are shown in words as
  well as announced.
- Works at 320 px wide and 200% zoom with no lost content and no sideways scroll
  (the carousel style scrolls by design).
- Targets are at least 24×24 px. We use 44×44 for primary storefront and public-page
  controls.
- Respect `prefers-reduced-motion` (`trimmings.css` already does) and keep
  `forced-colors` rules working.

**Testing accessibility**

- **Automated (floor, not proof):** `npm run test:a11y` runs axe-core (WCAG 2.2 AA +
  best practice) on the real card in headless Chrome. It also checks 320 px reflow
  and that an add is announced inside the dialog, after the theme has finished
  redrawing the drawer and moving focus (screen readers drop speech on a focus
  change). It runs in `npm run check` and CI.
  For admin pages, inject `node_modules/axe-core/axe.min.js` into the running page
  with `agent-browser` and run `axe.run()`.
- **Agents, for every UI change:** a full keyboard sweep of the changed screen;
  inspect the accessibility tree (names, roles, states, headings); check 320 px and
  200% zoom; check reduced motion.
- **Agents on Windows, for storefront card changes:** `node scripts/sr-nvda-card.mjs`
  runs a real NVDA through the card (H, Tab, arrows, Enter, a failed add, D, Escape)
  in local Horizon- and Dawn-style drawers and checks what NVDA says; add `store` to
  run it on the Horizon preview theme on `trimmings-test`, and `store-dawn` for the
  store's live Dawn-based theme (its app embed decides which app's card loads). Setup is a scratch install
  described in the script's header (no repo dependencies). It needs a Windows desktop,
  so it is not in `npm run check` or CI. Put its output in the PR; it covers the NVDA
  storefront steps below.
- **Agents on Windows, for admin changes:** `node scripts/sr-nvda-admin.mjs [staging]`
  runs the "NVDA, admin" steps below in the real Shopify admin on `trimmings-test`.
  It opens its own Chrome profile, and a person must sign in to Shopify there once
  (captcha and 2FA). Delete the profile afterwards. Not yet run end to end
  (2026-12-05); until it has been, the admin steps stay with humans.
- **Humans, before each release** (agents list these in the PR when they can't run
  them):
  - **NVDA + Chrome/Firefox (Windows), storefront** (`sr-nvda-card.mjs` checks the
    same steps and phrases):
    1. Open the Horizon drawer on `trimmings-test`.
    2. Press `H` to reach "You may also like" (read in capitals: the CSS
       uppercases it).
    3. Press `Tab` to the first Add button. NVDA says "Add <product>, button".
    4. Press `Enter`. NVDA says "<product> added to your cart." and focus stays in
       the drawer.
    5. Tab to the option picker. It reads "<Option> for <product>, combo box, <value>".
       Change it with the arrows and check the price updates.
  - **NVDA, admin:**
    1. Open Setup.
    2. Press `H` through the step headings. Levels go in order.
    3. Submit with a required field empty. Focus moves to the error summary and its
       "Go to step" button works.
    4. On Home, Tab to the chart. Arrow keys move between bars and each bar's label
       is read. The table toggle works.
  - **VoiceOver + Safari (macOS):**
    1. Open the Rotor with VO+U. Headings and landmarks list the card region.
    2. Press VO+Space on Add. You hear the announcement and the drawer stays open.
  - **VoiceOver (iOS Safari):**
    1. Swipe to the card and double-tap Add. You hear the announcement.
    2. At 320–430 px nothing is cut off and checkout is still reachable.

## 7. Testing

- **What must be tested:**
  - Anything in `app/lib/` (money, pricing, overage, stats, config validation,
    crypto, scrubbing): unit tests in `tests/<area>.test.ts`
    (money and config validation share `tests/lib.test.ts`).
  - RLS for every tenant table (`tests/rls.test.ts`, which runs the real migrations
    in PGlite with non-superuser roles).
  - Billing and charge paths: idempotency and caps (`tests/overage.test.ts`).
  - Storefront card accessibility (`tests/storefront-a11y.test.ts`).
  - Every bug fix: a regression test.
- **How tests are written:** `node:test` + `node:assert/strict`, importing
  `../app/lib/*.ts` directly. No network and no real database; inject fakes like
  `OverageDeps`. Tests must pass offline with no secrets or env vars (the axe test
  needs only a local Chrome).
- **Not covered by automated tests yet:** routes, `app/models/*`, jobs, webhooks,
  and the card's behaviour on real themes. These need the real app: run `npm run dev`
  against `trimmings-test` and exercise them, and say in the PR what you did. (That
  needs the local Postgres from `compose.yaml`, see `trimmings/README.md`. If you
  can't run it, say so in the PR.) When you change one of them, move its logic into `app/lib` and
  test it there.
- **UI in a browser:**
  - Admin: the dev store's admin with the `run` or `agent-browser` skill.
  - Storefront: the `verify-storefront-card` skill (Horizon preview theme
    `203783143798` + the live Dawn-based theme, desktop and 320–430 px).
- **Enough means:** the new logic's branches are covered (including empty and
  error), the bug's regression test fails without the fix, and you have seen the
  behaviour in the app.

## 8. Security and privacy

- **Secrets** live only in env: `trimmings/.env` locally (gitignored) and Railway
  variables in production (unmanaged; never written to `.railway/railway.ts`). Never
  print, log, commit or paste `.env`, `TOKEN_KEYS`, database URLs, Shopify tokens or
  `DEV_STORE_PASSWORD`. `.env.example` holds placeholders only.
- **Tokens:** Shopify access and refresh tokens are AES-256-GCM encrypted at rest
  (`app/lib/token-crypto.ts`), bound to shop and field. Rotate by adding a key and
  deploying; never remove the old key until the log shows `0 unreadable`.
- **Customer data:** we promise merchants we keep none. Don't store customer names,
  emails, addresses or IPs, and don't request new scopes or protected data without the
  user's decision. We do keep card sales by order ID (Shopify counts order data as
  protected customer data, Level 1), so:
  - Compliance webhooks (`webhooks.compliance.tsx`, decisions in
    `app/lib/compliance.ts`):
    - `customers/redact` deletes the named orders' card sales and inbox rows.
    - `customers/data_request`: when we hold card sales for the named orders, their
      IDs go on the request (`gdpr_requests.order_ids`), a Sentry issue opens (one per
      request), and the request stays open until answered (below).
    - `shop/redact` deletes the shop in one transaction, and only while it is still
      uninstalled. If our record says installed, it asks Shopify: a refused token
      means the app is gone (delete); an accepted one means a reinstall (keep, and a
      Sentry issue); no answer means 500, so Shopify retries.
  - **Answering a data request** (Shopify's deadline: 30 days). In Railway, open
    `trimmings-db` → Data, which queries the database in the browser, never from a
    laptop:
    1. Find the open ones:
       `select webhook_id, shop_id, order_ids from gdpr_requests where completed_at is null and topic = 'CUSTOMERS_DATA_REQUEST'`.
    2. Get the store's address and the card sales:
       `select domain from shops where shop_id = …`, then
       `select order_name, currency, gross_minor, refunded_minor, lines from upsell_orders where shop_id = … and order_id = any('{…}')`.
    3. Email them to the store owner (Shopify admin → the store's contact email).
    4. Close it:
       `update gdpr_requests set completed_at = now(), order_ids = '{}' where webhook_id = '…'`.
       Then resolve the Sentry issue.
  - **An undecided or refused `shop/redact`** (Sentry: "shop redact undecided" or
    "refused") leaves its `gdpr_requests` row open
    (`… where completed_at is null and topic = 'SHOP_REDACT'`). Check in the Dev
    Dashboard whether the store still has the app. If not, mark it uninstalled
    (`update shops set status = 'uninstalled', uninstalled_at = now() - interval '28 days' where shop_id = …`)
    and the next retention run deletes it. Then close the row as above.
  - Retention (the daily `retention` job, rules in `app/lib/retention.ts`):
    - every shop's webhook inbox rows go after 30 days;
    - every trace of a shop uninstalled over 28 days ago whose `shop/redact` never
      came is deleted, so a late or retried run still lands within Shopify's 30 days;
    - one shop failing is reported and the rest go on;
    - pg-boss deletes finished jobs after 7 days and unstarted ones after 14.
  - Failed jobs throw only the scrubbed error (`scrubbedError`), since pg-boss stores
    it.
- **Privacy policy:** `app/routes/privacy/route.tsx` (`/privacy`) says exactly what we
  store, why, who processes it (Railway, Sentry) and when it is deleted. A PR that
  changes any of those (a new column or table, scope, log field, processor or region)
  updates that page and its date too.
- **Logs and Sentry:** never log request bodies, headers, tokens or customer
  fields. Sentry events pass through `app/lib/sentry-scrub.ts`. Log errors with
  `reportError` (it prints only the scrubbed stack, `formatErrorForLog`), never
  `console.error(err)`. If you add a new data source, extend the scrubber and its test.
  The access log (`server.mjs`) prints method, path, status and time, never the query
  string, where Shopify puts `id_token`, `hmac` and `session` (`app/lib/request-log.ts`).
- **Input at the boundaries:**
  - Admin form input is parsed with allow-lists (`validateConfig` in
    `app/lib/upsell-config.ts`, `intent` checks).
  - Webhooks are authenticated by `authenticate.webhook` (HMAC). Read only the
    fields you need.
  - Treat metafield JSON and storefront data as untrusted.
- **Output:**
  - React escapes text by default; `dangerouslySetInnerHTML` is only for static CSS
    constants (and the dev-only error script in `root.tsx`), never data.
  - JSON in inline `<script>` must escape `<` (`safeJson` in `CardPreview.tsx`).
  - The storefront uses `textContent` only.
- **Response headers** (`app/lib/security-headers.ts`): every response gets
  `nosniff`, HSTS and a referrer policy (`server.mjs`). Pages outside the admin send
  `frame-ancestors 'none'` (`entry.server.tsx`); `/app` and `/auth` pages keep the
  framing rule Shopify's library sets for the store's admin. Never add a second
  `Content-Security-Policy` to those: browsers apply both, and the embedded app
  would stop loading.
- **Container:** runs as `node`, not root, with its files owned by root
  (`Dockerfile`). The app writes nothing to disk.
- **Auth:**
  - Every `app.*` loader and action calls `authenticate.admin(request)`.
  - Every `webhooks.*` route calls `authenticate.webhook(request)`.
  - Public routes (`healthz`, `_index`, `privacy`) return no shop data.
- **Database roles:** three, all NOSUPERUSER NOBYPASSRLS (SQL in
  `trimmings/db/roles.sql`, the only copy; `compose.yaml` runs it for the local database):
  - `trimmings_owner` (`DATABASE_URL_UNPOOLED`) owns everything and runs only the
    deploy-time migrations (`npm run migrate`: Prisma, then `scripts/migrate-jobs.mjs`
    for pg-boss's schema, grants and index rebuilds). On Railway only the
    `trimmings-migrate` service has its URL; the web service never does.
  - `app_rw` (`APP_DATABASE_URL`): the app, held back by RLS.
  - `trimmings_jobs` (`JOBS_DATABASE_URL`): the pg-boss queue. DML on the `pgboss`
    schema only, no access to any app table. pg-boss starts with `migrate: false`, so a
    pg-boss upgrade needs a deploy (which migrates first). Never give a queue
    `partition: true` (needs CREATE).
  - `startup.server.ts` refuses an app or queue role that bypasses RLS or owns the
    tables, and a queue role that can reach app tables; never weaken those checks.
    `tests/rls.test.ts` runs real pg-boss as `trimmings_jobs`.
  - Production Postgres has no public port. If you open a temporary TCP proxy, delete
    it right after. Never point local scripts or `npm run dev` at production.
- **Stores:** test only on `trimmings-test`. Never install or test on AMORIA
  (byamoria.com), the user's live store. Never approve paid plans or trials on any
  store.
- **Dependencies:** run `npm audit --omit=dev` when adding or upgrading, and
  `npm outdated` + `npm audit` at least monthly. Fix high-severity issues in
  production dependencies promptly, in their own PR. Keep all `react-router` /
  `@react-router/*` packages on the same exact version.
  - **Release age:** never adopt a brand-new release. We stay about six weeks behind,
    so only stable releases reach merchants:
    - Take the newest version published **6 weeks to 3 months** ago
      (`npm view <pkg> time --json`). If none is newer than ours, leave the package
      alone.
    - That includes the transitive packages a change pulls in:
      `npm install --before=<date 6 weeks ago>` resolves them inside the rule.
    - Check the whole tree, not just `package.json`: `node scripts/dependency-age.mjs`
      (from `trimmings/`) lists every locked package under 6 weeks old, and the
      direct dependencies with an eligible newer version.
    - Exceptions, each named in the PR and in §12:
      - A high or critical advisory in a production dependency whose only fixes
        are newer than that: take the oldest fixed version.
      - Never go back below a version that fixes a known advisory, or below a
        version whose database schema is already installed (pg-boss).
  - **Dependabot** (`.github/dependabot.yml`) opens monthly version-update PRs into
    `staging` with a 45-day cooldown, minor and patch grouped, react-router and
    prisma packages each moving together. It skips majors of react-router (8 needs
    React 19, which Shopify's React Router package doesn't support yet) and
    `@types/node` (it follows the Node 22 runtime, by hand). Dependabot alerts and security updates
    are off in the repo settings; if turned on, security PRs go to `main` with no
    cooldown, so retarget them to `staging` unless the fix is urgent.

## 9. Performance

- **Storefront card:**
  - Keep it small: Shopify suggests under 10 KB JS. It is already 10.0 KB JS + 3.2 KB CSS
    minified (`extensions/trimmings-cart/assets/`), so any addition must pay for itself
    or remove something.
  - No network calls to us, no dependencies, no layout thrash on open.
  - Images are lazy, 120×120, with width and height set.
  - Shoppers must never wait on our server: data comes from Liquid metafields.
- **Admin:**
  - Sentry's browser SDK is lazy-loaded after hydration (`app/lib/sentry.client.ts`,
    about 33 KB gzip). Don't import `@sentry/react-router` in client code anywhere else.
  - Request only the GraphQL fields you render, with `first:` limits (see
    `PRODUCT_FIELDS` in `app.preview-products.tsx`).
- **Database:**
  - Short transactions. Indexed by `shop_id` first.
  - Network calls never happen inside `withShop`: fetch first, then write (see
    `chargeOverage` in `overage.ts`).
- **Jobs:**
  - Fan-out jobs spread shops over 30 minutes (`fanOut` in `queue.server.ts`).
  - Retries back off. Nothing polls Shopify more often than the cron schedules in
    `queue.server.ts`.

## 10. Skills and agents

Skills available in this environment (Claude Code). Project skills live in
`.claude/skills/`. Others may not exist in other agent hosts; if one is missing, do
the step by hand.

| Doing | Use |
|---|---|
| Admin or card UI/UX design | `frontend-design:frontend-design` |
| Accessibility audit of a page or the card | `accessibility-review` or `accessibility`, then `verify-storefront-card` for the storefront |
| See a storefront card change working on the dev store | `verify-storefront-card` (project) |
| Drive a browser (admin, storefront, axe injection) | `agent-browser` |
| Run the app and see a change | `run` |
| Review a branch before opening or merging a PR | `code-review` (`/code-review staging`); `pr-review-toolkit:review-pr` for a deeper multi-agent pass |
| Auth, tokens, billing, webhooks, input parsing | `security-review`; `secure-code-review` / `owasp-security` for a deeper look |
| Tidy a finished feature | `simplify` |
| Module or interface design | `codebase-design` |
| GitHub Actions changes | `github-actions-generator`; `agentic-actions-auditor` if a workflow runs an AI agent |
| Shopify API, Polaris, Liquid, CLI | Shopify AI Toolkit / `shopify-dev-mcp` (`trimmings/.mcp.json`) |
| Release: staging → main, Shopify app deploys, a failed Deploy run | `release-trimmings` (project); merging into `main` deploys production, so only when the user asks |
| New or changed skill | `anthropic-skills:skill-creator` |

**Parallel subagents (2–4)** for wide audits (one each for tooling,
UI/accessibility, security), changes across independent areas (card + admin page +
migration), and independent reviews that shouldn't see your reasoning. Brief each like
a new colleague: the goal and exact paths, what's ruled out, read-only or not, "never
open `.env`", and the answer shape (findings with `file:line`). Merge the results
yourself and spot-check claims before acting. Don't spawn one for a two-command lookup.

## 11. Definition of done

The same list is in `.github/pull_request_template.md`.

- [ ] Checks green (`npm run check` locally and Trimmings CI)
- [ ] Behaviour seen working, not just tested
- [ ] Accessibility checked (or "no UI change")
- [ ] Tenant data only through `withShop()`; no secrets, tokens or customer data in
      code, logs or Sentry
- [ ] Docs updated if behaviour changed (README, ENGINEERING.md, comments)
- [ ] Review run (`/code-review`; plus `/security-review` for auth, billing, tokens,
      webhooks or input handling) and real findings fixed
- [ ] Anything not done is listed in the PR

## 12. Known gaps: don't copy these

Existing code that breaks this standard. Don't use it as a pattern. Fix it in its
own PR, then delete the line here.

- Data protection (security audit, 2026-12-05):
  - Local development (`shopify.app.dev.toml`) uses the production app's client ID,
    so `npm run dev` runs with the production API secret, which is also the webhook
    HMAC key. Fix: a separate "Bespoke Dev" app in the Dev Dashboard (like
    Staging), then point the dev config at it.
  - Encryption at rest of the Railway database volume and its backups is not
    confirmed in writing (Railway's docs don't say). Only Shopify tokens are
    encrypted by our code.
  - Unverified (re-review, 2026-12-05): `authenticate.webhook` refreshes an expired
    offline token before our handler runs, and answers 500 if the refresh fails. If
    Shopify refuses refreshes once the app is uninstalled, `app/uninstalled` and
    `shop/redact` would fail whenever the stored token is over an hour old, and the
    shop would only be cleaned up by hand (§8). Test: uninstall from
    `trimmings-test` with a token over an hour old and read the webhook's status in
    the Railway log. If it is a 500, verify the HMAC ourselves in those two routes.
  - When the order webhooks are turned on: an `orders/paid` or `orders/cancelled`
    for an order already redacted by `customers/redact` re-syncs it, which re-creates
    its card-sale row. Check what Shopify still sends for a redacted order's customer
    and skip it before enabling them.
- Tooling:
  - `package.json` `overrides` that patch advisories in Prisma 7.10's CLI. Drop each
    once nothing asks for a vulnerable version:
    - `effect` 3.22.4: `@prisma/config` 7.10.1 still pins 3.20.0 (GHSA-7589-6fvf-x4pw,
      high, fixed in 3.22.1).
    - `cross-spawn` 7.1.1: `@prisma/dev` → `foreground-child` brought the critical
      GHSA-ghv9-86vm-4v8m (Windows only) into the production tree, so the oldest fix
      (7.1.0, 2026-11-28) was taken under the §8 exception on 2026-12-03. 7.1.0 then
      turned out to have its own high Windows-only command injection
      (GHSA-w3gc-668g-rf8f, published 2026-12-04), so the oldest fix for that, 7.1.1
      (2026-11-28), was taken the same way on 2026-12-05. It covers ESLint's copy too.
  - `minimatch` moderate advisories (GHSA-g3hv-75wg-m249, GHSA-c859-jr93-m5j4; fixed
    only in 11.x):
    - In the production tree through `@react-router/fs-routes` 7.18.5, which pins
      `minimatch` ^9. It only matches our own route file names at build time, never
      request input. Wait for a React Router release that moves to 11.x.
    - Dev-only under ESLint 10.13, waiting on the release-age rule (§8): ESLint 10.16
      (2026-11-27) moves to `^11`, so take it from 2027-01-08.
  - `glob` moderate advisories (GHSA-3g3m-2fjr-6pw4, GHSA-qxr8-q827-836c,
    GHSA-c6wh-w8c3-cv3g; fixed in 14.0.6): `@sentry/react-router` 11.9.0 brings
    `glob` 13.0.6 for its Vite build plugins, which we don't use (`vite.config.ts`).
    Take the first Sentry release whose plugins use `glob` ≥ 14.0.6 once it is 6
    weeks old.
  - Packages younger than 6 weeks, kept on purpose (§8 exceptions), as of 2026-12-05:
    - `react-router` and `@react-router/*` 7.18.5 (2026-10-27): fixed an
      unauthenticated denial of service. Inside the rule from 2026-12-08.
    - `pg-boss` 12.39.0 (2026-11-21) and the versions it requires
      (`rrule-temporal` 2.3.0, `cron-parser` 5.10.6, `serialize-error` 13.1.0): its
      schema version 47 is already installed in staging and production, and an older
      pg-boss refuses a newer schema. Inside the rule from 2027-01-02.
    - `cross-spawn` 7.1.1 (above).
    - `ws` 8.23.0 (2026-11-12), dev-only through the GraphQL codegen tools: fixes the
      high GHSA-37g9-w4hg-h9qr and was already installed. Inside the rule from
      2026-12-24.
  - `eslint-plugin-react`, `eslint-plugin-jsx-a11y` and `eslint-plugin-import` don't
    support ESLint 10 yet: `eslint.config.js` wraps them in `fixupConfigRules`
    (`@eslint/compat`), and `package.json` `overrides` let them accept ESLint 10. Drop
    both once each plugin declares ESLint 10 support.

## 13. Resilience: what survives a failure

The storefront card never calls our server: settings and products come from
app-owned metafields in Liquid (`snippets/trimmings-data.liquid`), and
the card's scripts only talk to Shopify. If Railway or Postgres is down, shoppers
see no difference; only the daily product-list refresh stops, so the list goes stale.

| Failure | What happens |
|---|---|
| Merchant offline or network drops on Setup | Edits are copied to `localStorage` while the form is dirty (`app/lib/setup-draft.ts`). Save offline is refused in the browser (`clientAction`), the form and draft stay, the banner says so, and it retries once on the `online` event |
| Setup's product preview can't load (Shopify error, dropped connection, our server down) | The preview shows sample products and a warning; the form and draft stay. Shopify errors are caught in the loader; a request that fails before reaching it is caught by the preview route's `clientLoader`. Offline, it waits for the `online` event |
| The theme check can't load (Setup, Home) | Setup's last step shows no theme message, or the last answer; the form and draft stay. Home waits at most 5 s, then goes by the app embed alone. A plain `fetch`, since a fetcher's first load of a route can replace or reload the page (`app/lib/use-theme-check.ts`) |
| Shopify's recommendations slow or failing ("Matches the cart") | The card shows best sellers after at most 1 s; a late answer redraws it, a failed one is tried again on the next cart change |
| Our server 5xx, down or mid-deploy | `clientAction` turns it into a "not saved yet" banner with Try again instead of the error page; the draft stays |
| Shopify write OK, our DB write fails | The metafield (what the store uses) is saved; the audit row and `config_version` bump are not, and the merchant sees "not saved". Try again re-saves the same settings (not a conflict) and writes the audit row |
| Two tabs or staff save at once | The page sends a fingerprint of the settings it loaded. The action answers 409 if someone saved different settings since, and the merchant chooses: save theirs over, or load the latest. The write itself is compare-and-set (`compareDigest`) so a save in the same second is caught too. `setEnabled` uses the same compare-and-set |
| Session token expires while editing | App Bridge adds a fresh token to every request and retries 401s that carry `X-Shopify-Retry-Invalid-Session-Request`. If that still fails, the banner asks for a reload and the draft is offered back |
| Tab closed or reloaded | A browser leave warning while dirty; the draft is offered back on the next visit (7 days) |
| Database unreachable | `/healthz` returns 503, which only gates deploys (Railway doesn't re-check a running service). Admin pages fail (sessions are in Postgres). Jobs stop and pg-boss reports errors; the nightly reconcile covers the last 48 hours of orders once it's back. Webhooks answer 500 and Shopify retries them |

Rules for new admin forms:

- Keep unsaved edits in browser storage while the form is dirty (Setup pauses this
  while its "restore unsaved changes" offer is open, so it can't overwrite the draft
  it is offering), through
  `app/lib/setup-draft.ts` (or the same pattern): only form fields, never tokens or
  customer data. Storage may be blocked in the admin iframe: feature-detect and never
  promise "kept on this device" unless the write worked.
- Wrap the save in a `clientAction` so network errors and 5xx become a result, not
  the error boundary, and skip revalidation (`shouldRevalidate`) when a save failed.
- Send what the edit was based on and refuse to overwrite newer settings. Metafield
  writes that rewrite a whole JSON value use `compareDigest`.
- Clear the draft only after a confirmed save.
