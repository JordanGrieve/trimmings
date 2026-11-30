import * as Sentry from "@sentry/react-router";

/**
 * Log an error and report it to Sentry (a no-op when Sentry is off). `where` names
 * the code path; `shop` (a myshopify domain, never customer data) helps find the
 * merchant. Event contents are scrubbed in app/lib/sentry-scrub.ts.
 */
export function reportError(
  err: unknown,
  where: string,
  context: { shop?: string; tags?: Record<string, string> } = {},
) {
  console.error(`[trimmings] ${where}:`, err);
  Sentry.withScope((scope) => {
    scope.setTag("where", where);
    if (context.shop) scope.setTag("shop", context.shop);
    for (const [k, v] of Object.entries(context.tags ?? {})) scope.setTag(k, v);
    if (err instanceof Error) Sentry.captureException(err);
    else Sentry.captureMessage(`${where}: ${String(err)}`, "error");
  });
}

/** Wait (briefly) for queued events to send, e.g. before process.exit. */
export const flushErrors = (timeoutMs = 2000) => Sentry.flush(timeoutMs);
