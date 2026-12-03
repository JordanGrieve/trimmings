import { startTransition, StrictMode } from "react";
import { hydrateRoot } from "react-dom/client";
import { HydratedRouter } from "react-router/dom";
import type { ClientOnErrorFunction } from "react-router";
import { sharedOptions } from "./lib/sentry-scrub";

// Admin errors go to Sentry when the server sets SENTRY_DSN (app/root.tsx puts it in
// a meta tag). The SDK loads after hydration so it never slows the first paint; errors
// in the first moments before it loads are missed. Scrubbing: app/lib/sentry-scrub.ts.
type SentryModule = typeof import("./lib/sentry.client");
let sentry: SentryModule | undefined;

const dsn = document.querySelector<HTMLMetaElement>(
  'meta[name="sentry-dsn"]',
)?.content;
if (dsn) {
  import("./lib/sentry.client")
    .then((S) => {
      S.init({ ...sharedOptions, dsn, environment: import.meta.env.MODE });
      sentry = S;
    })
    .catch(() => undefined); // e.g. blocked by an ad blocker: run without it
}

const onError: ClientOnErrorFunction = (error, info) =>
  sentry?.sentryOnError(error, info);

startTransition(() => {
  hydrateRoot(
    document,
    <StrictMode>
      <HydratedRouter onError={onError} />
    </StrictMode>,
  );
});
