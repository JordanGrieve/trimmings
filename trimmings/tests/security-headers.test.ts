import { test } from "node:test";
import assert from "node:assert/strict";
import {
  BASE_SECURITY_HEADERS,
  framingPolicy,
} from "../app/lib/security-headers.ts";

test("every response gets nosniff, HSTS and a referrer policy", () => {
  assert.deepEqual(BASE_SECURITY_HEADERS, {
    "X-Content-Type-Options": "nosniff",
    "Strict-Transport-Security": "max-age=31536000",
    "Referrer-Policy": "strict-origin-when-cross-origin",
  });
});

test("public pages can't be framed by any site", () => {
  for (const path of ["/", "/privacy", "/nope", "/application", "/authx"]) {
    assert.equal(framingPolicy(path, null), "frame-ancestors 'none';", path);
  }
});

test("pages the Shopify admin frames keep the library's rule, or none", () => {
  const shopify =
    "frame-ancestors https://trimmings-test.myshopify.com https://admin.shopify.com;";
  // Opened with ?shop=: the library already allowed that store's admin.
  assert.equal(framingPolicy("/app", shopify), null);
  assert.equal(framingPolicy("/", shopify), null);
  // An admin page without ?shop= (a reload inside the frame) must still load there.
  for (const path of [
    "/app",
    "/app/setup",
    "/APP/setup",
    "/auth/login",
    "/auth",
  ]) {
    assert.equal(framingPolicy(path, null), null, path);
  }
});
