---
name: release-trimmings
description: Release Trimmings to staging or production (Railway deploy via the Deploy workflow, and Shopify app versions via `shopify app deploy`) and check it is healthy afterwards. Use when asked to deploy, release, ship, promote staging to main, push the extension, or when a Deploy workflow run fails. Only release to production when the user has asked for it.
---

# Release Trimmings

| Branch | Railway env | URL | Shopify app config |
|---|---|---|---|
| `staging` | `staging` | https://trimmings-web-staging.up.railway.app | `shopify.app.staging.toml` ("Tack Staging", dev store only) |
| `main` | `production` | https://trimmings-web-production.up.railway.app | `shopify.app.toml` ("Tack Cart Upsell Cart Drawer", every merchant) |

Two separate things get released. Work out which changed:

| Changed | Released by |
|---|---|
| `trimmings/app/**`, `prisma/**`, `Dockerfile`, `instrument.server.mjs`, `scripts/**`, `package*.json` | Railway, **automatically** on merge (`.github/workflows/deploy.yml`) |
| `trimmings/extensions/**`, `trimmings/storefront/**`, `shopify.app*.toml` (scopes, webhooks, URLs) | Shopify, **by hand**: `shopify app deploy` |

`storefront/**` needs both: the admin preview (Railway) and the theme extension (Shopify).

## Rules

- Production releases only when the user asked in this conversation.
- Never print Railway variables, tokens or `.env`. Pipe secrets with `--stdin`.
- Never touch AMORIA (byamoria.com) or any store other than `trimmings-test` when testing.

## 1. Staging

1. Merge feature PRs into `staging` (after `npm run check` locally and review).
2. The push runs Trimmings CI, then the Deploy workflow deploys that commit to Railway
   `staging`. Watch: `gh run list --branch staging --limit 4`.
3. If `extensions/`, `storefront/` or the toml changed, release them from the merged
   commit, not your working copy (`shopify app deploy` uploads local files):
   `git fetch origin && git switch --detach origin/staging && git status --short` (must
   be empty), then
   `cd trimmings && npm run build:storefront && npx shopify app deploy --config staging --allow-updates`.
4. Test on staging (step 4 below, plus the change itself on `trimmings-test` with the
   "Tack Staging" app).

## 2. Production (`staging` → `main`)

1. If the release needs a **new Railway variable** or **database role**, set it on
   production first (the app refuses to start without required variables; set
   variables with `--skip-deploys`).
2. Open **one** PR `staging` → `main`. CI runs on it; `check` is required.
3. Review it (`/code-review main` on the staging branch, plus `security-review` for
   risky areas). Merge with a merge commit.
4. The merge runs CI on `main`, then Deploy to production. Watch it:
   `gh run list --branch main --limit 4`.
5. Shopify, if extension/toml changed, from a clean checkout of the merged `main`
   commit (`git fetch origin && git switch --detach origin/main && git status --short`,
   must be empty): `cd trimmings && npm run build:storefront && npx shopify app deploy --config shopify.app.toml --allow-updates`.
6. If `.railway/railway.ts` changed: apply it now (next section).

## 3. Infrastructure config (`.railway/railway.ts`)

**New environment (or one without `trimmings-migrate` yet), before its first Deploy
run:** the Deploy workflow fails at the migrate step if the service is missing. Create
it and give it the owner URL first:

```bash
cd trimmings
railway config apply --environment <env> --yes   # creates trimmings-migrate
# copy the owner URL from the database's owner role (never print it), e.g.:
railway variable set DATABASE_URL_UNPOOLED --stdin --service trimmings-migrate --environment <env> --skip-deploys < <file or pipe holding the URL>
```

`trimmings-web` must not have `DATABASE_URL_UNPOOLED` (it never needs it).

The Deploy workflow ships code, not Railway settings. If a release changes
`.railway/railway.ts` (e.g. a service's start command, health check, replicas), apply it to
each environment **after** that code is live there:

```bash
cd trimmings
railway config plan --environment staging      # read it: only the expected changes
railway config apply --environment staging --yes
```

Applying triggers a redeploy of the current code with the new settings, so applying
before the code that needs it (e.g. a new npm script in a start command) makes that
redeploy fail. Railway keeps the old deployment serving if it does. Variables are
unmanaged: set them with `railway variable set KEY --stdin`, before the deploy that
needs them.

## 3a. Migrations

The Deploy workflow first runs the `trimmings-migrate` service (`npm run migrate` as the
database owner; the only service with `DATABASE_URL_UNPOOLED`) and waits for it to exit
cleanly (`scripts/wait-for-migrate.mjs`), then deploys `trimmings-web`. The old version
keeps serving throughout, and for `overlapSeconds: 20` after. If the migrate run fails,
the web deploy doesn't happen: read the `trimmings-migrate` logs on Railway. So a migration must work with both old and new code: add columns
nullable or with a default; never rename or drop in the same release as the code that
stops using them. A migration that already ran is not rolled back: write a forward fix.

## 4. Check it is healthy

1. `curl -fsS <URL>/healthz` prints `ok` (the Deploy workflow also checks this).
2. Railway logs from the new deployment
   (`railway logs --service trimmings-web --environment <env> --lines 200`) show:
   - `[trimmings] Sentry error reporting on`
   - `[trimmings] database roles: app as app_rw, job queue as trimmings_jobs`
   - `[trimmings] token sealing: 0 re-encrypted, 0 unreadable` (unreadable > 0 is an
     incident: a key was removed from `TOKEN_KEYS` too early)
   - `[trimmings] job queue started`
3. Sentry project `trimmings` (org `jordangrievedevelopment`, EU): no new unresolved
   issues for that environment since the deploy. A nightly `reconcile-orders …
   ACCESS_DENIED` issue is expected until protected customer data is granted.
4. Extension releases: open `trimmings-test`, add an item, open the cart drawer, and
   confirm the card renders (`verify-storefront-card` skill for more).

The Railway CLI's global copy is blocked by Windows App Control on the main dev
machine; if `railway` won't start, `npm i @railway/cli` in a scratch folder and run its
`bin/railway.exe`.

## 5. Roll back

- **Code:** revert the merge on `main` with a PR (`git revert -m 1 <merge sha>`); the
  pipeline deploys the revert. Faster in an emergency: **Rollback** on the previous
  deployment in the Railway dashboard (then still revert on `main`, or the next deploy
  brings the bad code back).
- **Pipeline down:** from a clean checkout of `main`, migrations first, then the web:
  `railway up --ci --service trimmings-migrate --environment production`, wait until
  its deployment shows as stopped with `SUCCESS` in the dashboard (logs end with
  `job queue grants applied`), then
  `railway up --service trimmings-web --environment production --detach`.

## 6. Report

What was released (commit, Deploy run, Railway deployment id, Shopify app version),
the health results from step 4, and anything that didn't pass.
