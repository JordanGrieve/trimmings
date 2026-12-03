// Sentry for the server. Loaded before the app (Dockerfile CMD: node --import), so
// crashes during startup are reported too. Off unless SENTRY_DSN is set, so local
// dev sends nothing. What is sent, and what is stripped: app/lib/sentry-scrub.ts.
import * as Sentry from "@sentry/react-router";
import { sharedOptions } from "./app/lib/sentry-scrub.ts";

if (process.env.SENTRY_DSN) {
  Sentry.init({
    ...sharedOptions,
    dsn: process.env.SENTRY_DSN,
    environment:
      process.env.SENTRY_ENVIRONMENT || process.env.NODE_ENV || "development",
    release:
      process.env.RAILWAY_GIT_COMMIT_SHA || process.env.RAILWAY_DEPLOYMENT_ID,
  });
  console.log("[trimmings] Sentry error reporting on");
}
