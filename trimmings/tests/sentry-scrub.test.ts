/* eslint-disable @typescript-eslint/no-explicit-any -- test events */
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  formatErrorForLog,
  scrubBreadcrumb,
  scrubEvent,
  scrubText,
  stripQuery,
  scrubbedError,
} from "../app/lib/sentry-scrub.ts";

const JWT =
  "eyJhbGciOiJIUzI1NiJ9.eyJkZXN0IjoiYS5teXNob3BpZnkuY29tIn0.c2lnbmF0dXJlc2lnbmF0dXJl";

test("scrubText removes Shopify tokens, JWTs and our ciphertext", () => {
  const s = scrubText(
    `token shpat_0123456789abcdef0123 refresh shprt_abcdefABCDEF0123456789 jwt ${JWT} enc:1:aXY=:dGFn:Y3Q=`,
  );
  assert.equal(
    s,
    "token [Filtered] refresh [Filtered] jwt [Filtered] [Filtered]",
  );
  assert.equal(
    scrubText("plan change failed: ACCESS_DENIED"),
    "plan change failed: ACCESS_DENIED",
  );
});

test("formatErrorForLog keeps the scrubbed message and stack, never attached bodies", () => {
  // Regression: reportError printed whole error objects to Railway logs. Shopify's
  // GraphqlQueryError carries the response body and Prisma errors their query args.
  const err = Object.assign(
    new Error("Admin API failed for shpat_0123456789abcdef0123"),
    {
      body: { errors: "response body marker" },
      response: {
        headers: { "x-shopify-access-token": "shpat_header0123456789abcdef" },
      },
    },
  );
  const line = formatErrorForLog(err);
  assert.match(line, /^Error: Admin API failed for \[Filtered\]\n\s+at /);
  assert.doesNotMatch(
    line,
    /shpat_|response body marker|x-shopify-access-token/,
  );

  const noStack = new Error("Prisma failed: enc:1:abc:def:ghi");
  noStack.stack = undefined;
  assert.equal(formatErrorForLog(noStack), "Error: Prisma failed: [Filtered]");

  assert.equal(
    formatErrorForLog("token sealing: shpat_0123456789abcdef0123"),
    "token sealing: [Filtered]",
  );
  assert.equal(
    formatErrorForLog({ body: "response body marker" }),
    "[object Object]",
  );
});

test("stripQuery drops id_token, hmac and fragments", () => {
  assert.equal(
    stripQuery(
      `https://app.example/app?id_token=${JWT}&hmac=abc&shop=a.myshopify.com`,
    ),
    "https://app.example/app",
  );
  assert.equal(stripQuery("/app/plans#x"), "/app/plans");
});

test("scrubEvent keeps the error and route, drops request data, user, extras and locals", () => {
  const event: any = {
    message: `failed with shpat_0123456789abcdef0123`,
    transaction: `GET /app/${JWT}?id_token=${JWT}&hmac=abc`,
    request: {
      method: "POST",
      url: `https://app.example/webhooks/orders?hmac=abc`,
      data: { customer: { email: "shopper@example.com" } },
      headers: { "X-Shopify-Access-Token": "shpat_x", cookie: "c" },
      cookies: { c: "1" },
      query_string: "hmac=abc",
    },
    user: { ip_address: "1.2.3.4" },
    extra: { body: "{}" },
    exception: {
      values: [
        {
          type: "Error",
          value: `bad token ${JWT}`,
          stacktrace: {
            frames: [{ function: "f", vars: { token: "shpat_x" } }],
          },
        },
      ],
    },
    breadcrumbs: [
      {
        category: "http",
        data: {
          url: "https://a.myshopify.com/admin?x=1",
          method: "POST",
          status_code: 200,
          body: "secret",
        },
      },
    ],
  };
  const out: any = scrubEvent(event);
  assert.deepEqual(out.request, {
    method: "POST",
    url: "https://app.example/webhooks/orders",
  });
  assert.equal(out.transaction, "GET /app/[Filtered]");
  assert.equal(out.user, undefined);
  assert.equal(out.extra, undefined);
  assert.equal(out.message, "failed with [Filtered]");
  assert.equal(out.exception.values[0].value, "bad token [Filtered]");
  assert.equal(out.exception.values[0].stacktrace.frames[0].vars, undefined);
  assert.deepEqual(out.breadcrumbs[0].data, {
    method: "POST",
    status_code: 200,
    url: "https://a.myshopify.com/admin",
  });
  assert.ok(!JSON.stringify(out).includes("shopper@example.com"));
});

test("scrubBreadcrumb scrubs console messages", () => {
  assert.equal(
    scrubBreadcrumb({ category: "console", message: `saw ${JWT}` })!.message,
    "saw [Filtered]",
  );
});

test("scrubbedError hands pg-boss only the scrubbed message and stack", () => {
  // Regression: failed jobs stored the whole error in pgboss.job.output for up to
  // two weeks, and Shopify's errors carry the response body and headers.
  const err = Object.assign(
    new Error("Admin API failed for shpat_0123456789abcdef0123"),
    {
      body: { errors: "response body marker" },
      response: {
        headers: { "x-shopify-access-token": "shpat_x0123456789abcdef" },
      },
    },
  );
  const out = scrubbedError(err);
  assert.equal(out.message, "Admin API failed for [Filtered]");
  assert.deepEqual(Object.keys(out), ["name"]); // no body, response or headers
  assert.doesNotMatch(
    JSON.stringify({ message: out.message, stack: out.stack }),
    /shpat_|response body marker|x-shopify-access-token/,
  );
  assert.match(
    out.stack ?? "",
    /^Error: Admin API failed for \[Filtered\]\n\s+at /,
  );
  assert.equal(scrubbedError("plain text").message, "plain text");
});
