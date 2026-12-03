// The access log line for each request (server.mjs). Shopify's admin opens app pages
// with id_token (a session JWT), hmac, session, host and shop in the query string, and
// OAuth callbacks carry code and state there, so the line keeps the path only. Railway
// logs sit outside Sentry's scrubbing.
import { scrubText, stripQuery } from "./sentry-scrub.ts";

export interface RequestLogEntry {
  method: string | undefined;
  url: string | undefined;
  status: string | number | undefined;
  contentLength: string | undefined;
  responseTimeMs: string | undefined;
}

/**
 * morgan's `tiny` format (react-router-serve's default) without the query string:
 * `GET /app 200 1234 - 12.345 ms`. Missing values print as `-`, as morgan does.
 */
export function requestLogLine(entry: RequestLogEntry): string {
  const path = entry.url ? scrubText(stripQuery(entry.url)) || "/" : "-";
  return [
    entry.method ?? "-",
    path,
    entry.status ?? "-",
    entry.contentLength ?? "-",
    "-",
    entry.responseTimeMs ?? "-",
    "ms",
  ].join(" ");
}
