import { test } from "node:test";
import assert from "node:assert/strict";
import { GraphqlQueryError } from "@shopify/shopify-api";
import {
  isAccessDenied,
  reportable,
  triageBestEffortError,
} from "../app/lib/best-effort.ts";

// Built the way @shopify/shopify-api's throwFailedRequest builds it: an HTTP 200
// whose body carries GraphQL errors (which admin.graphql throws on).
function graphqlError(
  errors: { message: string; extensions?: { code: string } }[],
) {
  return new GraphqlQueryError({
    message: errors[0]?.message ?? "GraphQL operation failed",
    response: {},
    body: {
      errors: {
        networkStatusCode: 200,
        message:
          "GraphQL Client: An error occurred while fetching from the API. Review 'graphQLErrors' for details.",
        graphQLErrors: errors,
      },
    },
  });
}

const noOrderAccess = () =>
  graphqlError([
    {
      message:
        "This app is not approved to access the Order object. See https://shopify.dev/docs/apps/launch/protected-customer-data for more details.",
      extensions: { code: "ACCESS_DENIED" },
    },
  ]);

test("no order access is recognised by its code or by Shopify's message", () => {
  assert.equal(isAccessDenied(noOrderAccess()), true);
  assert.equal(
    isAccessDenied(
      graphqlError([
        {
          message: "Access denied for orders field.",
          extensions: { code: "ACCESS_DENIED" },
        },
      ]),
    ),
    true,
  );
  assert.equal(
    isAccessDenied(
      graphqlError([
        { message: "This app is not approved to access the Order object." },
      ]),
    ),
    true,
  );
});

test("other GraphQL errors, mixed errors and plain errors are not access denied", () => {
  assert.equal(
    isAccessDenied(
      graphqlError([
        {
          message: "Internal error",
          extensions: { code: "INTERNAL_SERVER_ERROR" },
        },
      ]),
    ),
    false,
  );
  assert.equal(
    isAccessDenied(
      graphqlError([
        { message: "Access denied", extensions: { code: "ACCESS_DENIED" } },
        { message: "Field 'nope' doesn't exist on type 'QueryRoot'" },
      ]),
    ),
    false,
  );
  assert.equal(isAccessDenied(graphqlError([])), false);
  assert.equal(isAccessDenied(new Error("ACCESS_DENIED")), false);
  assert.equal(isAccessDenied(new TypeError("fetch failed")), false);
  assert.equal(isAccessDenied(null), false);
  assert.equal(isAccessDenied("ACCESS_DENIED"), false);
});

test("Shopify's auth Responses are rethrown, never swallowed", () => {
  // What shopify-app-react-router throws from admin.graphql when the token is
  // refused: a 401 App Bridge retries with a fresh session token, or a redirect.
  const retry = new Response(null, {
    status: 401,
    headers: { "X-Shopify-Retry-Invalid-Session-Request": "1" },
  });
  const redirect = new Response(null, {
    status: 302,
    headers: { Location: "/auth/login" },
  });
  assert.equal(triageBestEffortError(retry), "rethrow");
  assert.equal(
    triageBestEffortError(redirect, { ordersAccessExpected: true }),
    "rethrow",
  );
});

test("Shopify's other HTTP errors fall back and are reported by status", () => {
  // The library forwards these as a Response too (handleClientError). A best-effort
  // read survives them, as it always did, but no longer hides them.
  for (const status of [402, 423, 429, 500, 503]) {
    const res = new Response("{}", { status });
    assert.equal(
      triageBestEffortError(res, { ordersAccessExpected: true }),
      "report",
    );
    const err = reportable(res);
    assert.ok(err instanceof Error);
    assert.equal(err.message, `Shopify answered HTTP ${status}`);
  }
  const other = new Error("boom");
  assert.equal(reportable(other), other);
});

test("no order access falls back quietly only where order access is expected to be missing", () => {
  assert.equal(
    triageBestEffortError(noOrderAccess(), { ordersAccessExpected: true }),
    "expected",
  );
  // The theme query isn't an orders query: a refusal there is a real problem.
  assert.equal(triageBestEffortError(noOrderAccess()), "report");
});

test("every other failure is reported", () => {
  const outage = graphqlError([
    {
      message: "Internal error",
      extensions: { code: "INTERNAL_SERVER_ERROR" },
    },
  ]);
  assert.equal(
    triageBestEffortError(outage, { ordersAccessExpected: true }),
    "report",
  );
  assert.equal(
    triageBestEffortError(new TypeError("fetch failed"), {
      ordersAccessExpected: true,
    }),
    "report",
  );
  assert.equal(triageBestEffortError(new Error("boom")), "report");
  assert.equal(triageBestEffortError(undefined), "report");
});
