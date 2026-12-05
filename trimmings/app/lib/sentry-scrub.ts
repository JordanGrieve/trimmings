// What Trimmings sends to Sentry and writes to error logs, shared by the server
// (instrument.server.mjs, monitoring.server.ts) and the admin's browser code
// (entry.client.tsx).
//
// We promise merchants we keep no customer data, and Shopify requests carry secrets:
// webhook bodies hold customer details, query strings hold session tokens and HMACs,
// headers hold access tokens. So events keep only the error itself, the route and
// the shop domain (tagged by us). Everything else is dropped before it leaves.
import type { Breadcrumb, ErrorEvent, Options } from "@sentry/core";

const FILTERED = "[Filtered]";

// Shopify access/refresh tokens (shpat_, shpua_, shprt_…), JWTs such as the admin's
// id_token, and our encrypted token format.
const SECRET_PATTERNS = [
  /\bshp[a-z]{2}_[A-Za-z0-9]{16,}/g,
  /\beyJ[\w-]{10,}\.[\w-]{10,}\.[\w-]{10,}/g,
  /\benc:\d+:[\w+/=]+:[\w+/=]+:[\w+/=]+/g,
];

export function scrubText(text: string): string;
export function scrubText(text: string | undefined): string | undefined;
export function scrubText(text: string | undefined) {
  if (!text) return text;
  return SECRET_PATTERNS.reduce((s, re) => s.replace(re, FILTERED), text);
}

/**
 * An error as one log entry: its scrubbed stack (which starts with the message), and
 * nothing else. Printing the error object itself would also print its own properties:
 * Shopify's GraphqlQueryError carries the response body and headers, Prisma errors
 * the query. Logs go to Railway, outside Sentry's scrubbing.
 */
export function formatErrorForLog(err: unknown): string {
  if (err instanceof Error) {
    return scrubText(
      typeof err.stack === "string" ? err.stack : `${err.name}: ${err.message}`,
    );
  }
  return scrubText(String(err));
}

/**
 * A plain Error carrying only the scrubbed message and stack, for code that stores
 * errors: pg-boss keeps a failed job's error in its `output`, and Shopify's errors
 * carry the response body and headers as their own properties.
 */
export function scrubbedError(err: unknown): Error {
  const out = new Error(
    scrubText(err instanceof Error ? err.message : String(err)),
  );
  if (err instanceof Error) out.name = err.name;
  out.stack = formatErrorForLog(err);
  return out;
}

/** Drops the query string and fragment: Shopify puts id_token, hmac and session there. */
export function stripQuery(url: string): string;
export function stripQuery(url: string | undefined): string | undefined;
export function stripQuery(url: string | undefined) {
  return url?.replace(/[?#].*$/, "");
}

export function scrubEvent<E extends ErrorEvent>(event: E): E {
  if (event.request) {
    event.request = {
      method: event.request.method,
      url: stripQuery(event.request.url),
    };
  }
  // The SDK names transactions by route or by path without the query (checked in
  // @sentry/core and @sentry/react-router, 2026-12-03); this keeps it so if that changes.
  event.transaction = scrubText(stripQuery(event.transaction));
  delete event.user;
  delete event.extra;
  event.message = scrubText(event.message);
  for (const ex of event.exception?.values ?? []) {
    ex.value = scrubText(ex.value);
    for (const frame of ex.stacktrace?.frames ?? []) delete frame.vars;
  }
  event.breadcrumbs = event.breadcrumbs
    ?.map(scrubBreadcrumb)
    .filter((b): b is Breadcrumb => b !== null);
  return event;
}

export function scrubBreadcrumb(crumb: Breadcrumb): Breadcrumb | null {
  const out: Breadcrumb = { ...crumb, message: scrubText(crumb.message) };
  if (crumb.data) {
    // Keep only what helps debugging: method, status and the URL without its query.
    const { method, status_code, url } = crumb.data as Record<string, unknown>;
    out.data = {
      ...(method ? { method } : {}),
      ...(status_code ? { status_code } : {}),
      ...(typeof url === "string" ? { url: stripQuery(url) } : {}),
    };
  }
  return out;
}

/** Init options both runtimes share. */
export const sharedOptions = {
  // Errors only: no tracesSampleRate, so no tracing; no replay or profiling integrations.
  dataCollection: {
    userInfo: false,
    cookies: false,
    httpHeaders: false,
    httpBodies: [],
    urlQueryParams: false,
    graphQL: { document: false, variables: false },
    databaseQueryData: false,
    queues: false,
    stackFrameVariables: false,
  },
  beforeSend: (event: ErrorEvent) => scrubEvent(event),
  beforeBreadcrumb: (crumb: Breadcrumb) => scrubBreadcrumb(crumb),
} satisfies Partial<Options>;
