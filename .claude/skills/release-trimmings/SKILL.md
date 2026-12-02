---
name: release-trimmings
description: Deploy Trimmings to production (Railway app and/or Shopify app version) and check it is healthy afterwards. Use when asked to deploy, release, ship to production, push the extension, or run `railway up` / `shopify app deploy` for this repo. Only run when the user has asked for a deploy.
---

# Release Trimmings to production

Production is not deployed from GitHub. Railway's `trimmings-web` service has no
connected repo: whatever is in the local `trimmings/` folder when you run
`railway up` is what goes live. So every release starts from a clean, up-to-date
`master`.

There are two separate things to release. Work out which one changed:

| Changed | Release with |
|---|---|
| `trimmings/app/**`, `prisma/**`, `Dockerfile`, `instrument.server.mjs`, `package*.json` | Railway (`railway up`) |
| `trimmings/extensions/**`, `trimmings/storefront/**` (rebuilt into the extension), `shopify.app.toml` (scopes, webhooks, URLs) | Shopify (`shopify app deploy`) |

`storefront/**` changes need **both**: the admin preview (Railway) and the theme
extension (Shopify) both use it.

## Rules

- Only deploy when the user asked for it in this conversation. Never as a side
  effect of another task.
- Never deploy a branch, a dirty tree, or a commit that is not on `origin/master`.
- Never print Railway variables or `.env`. Never `railway variables` without `--json`
  piped through a filter that drops values.
- Never touch AMORIA (byamoria.com): it is the user's live store.

## 1. Preflight

```bash
cd trimmings
git checkout master && git pull --ff-only
git status --porcelain        # must print nothing
gh run list --branch master --limit 1   # latest "Trimmings CI" must be success
npm ci && npm run check       # must pass locally too
```

If the change adds a Prisma migration, read it again now. Railway runs
`npx prisma migrate deploy` as the database owner **before** the new version takes
traffic, and the old version keeps serving for `overlapSeconds: 20`
(`.railway/railway.ts`). So a migration must work with both the old and new code:
add columns as nullable or with a default, never rename or drop in the same release
as the code that stops using them.

## 2. Railway (app, admin, jobs, migrations)

The Railway CLI's global copy is blocked by Windows App Control on the main dev
machine. Use a fresh copy if `railway` fails to start:
`npm i @railway/cli` in a scratch folder and run its `bin/railway.exe` directly.

```bash
railway up --service trimmings-web --detach --message "<merge commit subject>"
railway deployment list --service trimmings-web --json   # repeat until the newest is SUCCESS
```

If it ends `FAILED` or `CRASHED`: `railway logs --service trimmings-web --build`
(build) or `railway logs --service trimmings-web --deployment` (start-up). Railway
keeps the previous deployment serving when the health check fails.

## 3. Shopify (theme extension, scopes, webhooks)

```bash
npm run build:storefront      # regenerates extensions/trimmings-cart/assets/*
npx shopify app deploy --config shopify.app.toml --allow-updates
```

This creates and releases a new app version to **every** installed store. Use
`shopify.app.toml` (production), never `shopify.app.dev.toml` here.

## 4. Check it is healthy

1. `curl -fsS https://trimmings-web-production.up.railway.app/healthz` prints `ok`.
2. `railway logs --service trimmings-web --lines 200` shows, from the new deployment:
   - `[trimmings] Sentry error reporting on`
   - `[trimmings] token sealing: 0 re-encrypted, 0 unreadable` (any unreadable token
     is an incident: a key was removed from `TOKEN_KEYS` too early)
   - `[trimmings] job queue started`
3. Sentry project `trimmings` (org `jordangrievedevelopment`, EU region): no new
   unresolved issues since the deploy time. A nightly `reconcile-orders … ACCESS_DENIED`
   issue is expected until Shopify grants protected customer data.
4. For an extension release: open the dev store `trimmings-test` storefront, add an
   item, open the cart drawer, and confirm the card renders (use the
   `verify-storefront-card` skill for anything beyond a smoke check).

## 5. Roll back

There is no rollback command in the CLI. Either use **Rollback** on the previous
deployment in the Railway dashboard, or check out the previous merge commit on
`master` and run step 2 again. A migration that already ran is **not** rolled back:
write a new forward migration instead.

## 6. Report

Tell the user: what was released (commit, Railway deployment id, Shopify app
version), the health check results from step 4, and anything that didn't pass.
