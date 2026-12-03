import * as Sentry from "@sentry/react-router";
import { formatErrorForLog } from "./sentry-scrub";
import { reportable, triageBestEffortError } from "./best-effort";

/**
 * Log an error and report it to Sentry (a no-op when Sentry is off). `where` names
 * the code path; `shop` (a myshopify domain, never customer data) helps find the
 * merchant. The log line and the event are scrubbed in app/lib/sentry-scrub.ts.
 */
export function reportError(
  err: unknown,
  where: string,
  context: { shop?: string; tags?: Record<string, string> } = {},
) {
  console.error(`[trimmings] ${where}: ${formatErrorForLog(err)}`);
  Sentry.withScope((scope) => {
    scope.setTag("where", where);
    if (context.shop) scope.setTag("shop", context.shop);
    for (const [k, v] of Object.entries(context.tags ?? {})) scope.setTag(k, v);
    if (err instanceof Error) Sentry.captureException(err);
    else Sentry.captureMessage(`${where}: ${String(err)}`, "error");
  });
}

/**
 * The catch of a best-effort Admin API read: rethrows Shopify's auth responses, stays
 * quiet about missing order access when that's expected, and reports anything else.
 * When it returns, the caller falls back. See app/lib/best-effort.ts.
 */
export function handleBestEffortError(
  err: unknown,
  where: string,
  shop: string,
  opts: { ordersAccessExpected?: boolean } = {},
) {
  const outcome = triageBestEffortError(err, opts);
  if (outcome === "rethrow") throw err;
  if (outcome === "report") reportError(reportable(err), where, { shop });
}

/** Wait (briefly) for queued events to send, e.g. before process.exit. */
export const flushErrors = (timeoutMs = 2000) => Sentry.flush(timeoutMs);
