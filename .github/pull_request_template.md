<!-- Rules: ENGINEERING.md. Delete sections that don't apply, but say why (e.g. "no UI change"). -->

## What and why

<!-- What changed, and the problem it solves. Link the issue or note if there is one. -->

## How it was tested

<!-- Commands run, and what you did in the running app or on the dev store (trimmings-test).
     Say plainly what you did NOT test and why. -->

- [ ] `cd trimmings && npm run check` passes locally, with `# skipped 0` (the axe tests ran)
- [ ] Used the change for real: <!-- admin page / storefront theme / job / webhook, and what you saw -->
- [ ] Bug fix: a regression test that fails without the fix

## Screenshots (UI changes)

<!-- Admin: desktop + the narrowest width you checked. Storefront: Horizon drawer on a phone width. -->

## Accessibility (UI changes)

- [ ] Keyboard sweep: everything reachable and usable, visible focus, no trap, focus not lost after actions
- [ ] Accessibility tree checked: names, roles, headings, labels
- [ ] axe run on the changed page or card: no new violations
- [ ] 320 px wide and 200% zoom: no loss of content or function
- [ ] Async updates announced (live region), errors in text, not colour alone
- [ ] Screen reader (NVDA / VoiceOver) steps: run, or listed below for a human

## Risks and rollout

<!-- Migrations (old and new code must both work with them), billing or token code,
     shopify.app.toml / extension changes (need `shopify app deploy`), anything to watch in Sentry. -->

## Definition of done

- [ ] Checks green (`npm run check` locally and Trimmings CI)
- [ ] Behaviour seen working, not just tested
- [ ] Accessibility checked (or "no UI change")
- [ ] Tenant data only through `withShop()`; no secrets, tokens or customer data in code, logs or Sentry
- [ ] Docs updated if behaviour changed (README, ENGINEERING.md, comments)
- [ ] Review run (`/code-review`; plus `/security-review` for auth, billing, tokens, webhooks or input handling) and real findings fixed
- [ ] Anything not done is listed here
