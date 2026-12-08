// Response headers our own server adds (server.mjs for every response, entry.server.tsx
// for pages). Found missing by the security review of 2026-12-08: the public pages
// could be framed by any site, and nothing told browsers to keep to HTTPS.

/**
 * For every response, static files included.
 * - nosniff: a browser must not guess a different content type.
 * - HSTS: both Railway hosts are HTTPS only. Browsers ignore it over plain HTTP, so
 *   local development is unaffected.
 * - Referrer-Policy: never send a full URL to another site. The admin's URLs carry
 *   Shopify's id_token, hmac and session.
 */
export const BASE_SECURITY_HEADERS: Record<string, string> = {
  "X-Content-Type-Options": "nosniff",
  "Strict-Transport-Security": "max-age=31536000",
  "Referrer-Policy": "strict-origin-when-cross-origin",
};

/**
 * The framing rule for a page Shopify's library left without one, or null to leave
 * it alone. The library allows the store's admin to frame a page opened with a valid
 * `?shop=`. Pages outside the admin (`/`, `/privacy`, error pages) are never framed,
 * so no site may frame them. `/app` and `/auth` pages are left as the library sent
 * them: they load inside the Shopify admin's frame.
 */
export function framingPolicy(
  pathname: string,
  existingPolicy: string | null,
): string | null {
  if (existingPolicy) return null;
  // Case-insensitive, as the router's own matching is.
  const inAdmin = /^\/(app|auth)(\/|$)/i.test(pathname);
  return inAdmin ? null : "frame-ancestors 'none';";
}
