// Admin API reads a page or job can do without (the store's order total, the theme
// name, best-seller ranking) fall back instead of failing the request. They must
// still not hide a real outage from Sentry, and Shopify's auth responses must still
// reach React Router, so every such catch asks triageBestEffortError what to do.

export type BestEffortOutcome = "rethrow" | "expected" | "report";

const field = (value: unknown, key: string): unknown =>
  typeof value === "object" && value !== null
    ? Reflect.get(value, key)
    : undefined;

/**
 * True if Shopify refused order data because the app has no protected customer data
 * access yet. admin.graphql throws a GraphqlQueryError (@shopify/shopify-api) whose
 * `body.errors.graphQLErrors` holds Shopify's raw errors. Shopify's docs give the
 * message "This app is not approved to access the <Type> object" and the code
 * ACCESS_DENIED; either counts. Every error must be one, so a different error in
 * the same response is still reported.
 */
export function isAccessDenied(err: unknown): boolean {
  const errors = field(field(field(err, "body"), "errors"), "graphQLErrors");
  if (!Array.isArray(errors) || errors.length === 0) return false;
  return errors.every((e) => {
    const code = field(field(e, "extensions"), "code");
    const message = field(e, "message");
    return (
      code === "ACCESS_DENIED" ||
      (typeof message === "string" && /not approved to access/i.test(message))
    );
  });
}

/**
 * What a best-effort catch does with `err`:
 * - "rethrow": Shopify's auth. When a token is refused, shopify-app-react-router
 *   throws a 401 Response (App Bridge retries it with a fresh session token) or a
 *   redirect; React Router must get it.
 * - "expected": no order access yet, when the caller reads orders
 *   (`ordersAccessExpected`). Fall back quietly: it happens on every load until
 *   Shopify approves protected customer data access.
 * - "report": anything else, including Shopify's other HTTP errors (5xx, 429
 *   throttling, 402 frozen shop), which the library also throws as a Response.
 *   Fall back and report it (reportError names a Response by its status).
 */
export function triageBestEffortError(
  err: unknown,
  opts: { ordersAccessExpected?: boolean } = {},
): BestEffortOutcome {
  if (err instanceof Response) {
    const auth = err.status === 401 || (err.status >= 300 && err.status < 400);
    return auth ? "rethrow" : "report";
  }
  if (opts.ordersAccessExpected && isAccessDenied(err)) return "expected";
  return "report";
}

/**
 * The error to report. A Response would reach Sentry as "[object Response]", so it
 * becomes an Error with its status. Its body (Shopify's reply) isn't read.
 */
export function reportable(err: unknown): unknown {
  return err instanceof Response
    ? new Error(`Shopify answered HTTP ${err.status}`)
    : err;
}
