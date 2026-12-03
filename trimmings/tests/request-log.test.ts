import { test } from "node:test";
import assert from "node:assert/strict";
import { requestLogLine } from "../app/lib/request-log.ts";

const JWT =
  "eyJhbGciOiJIUzI1NiJ9.eyJkZXN0IjoiYS5teXNob3BpZnkuY29tIn0.c2lnbmF0dXJlc2lnbmF0dXJl";

test("requestLogLine keeps method, path, status, size and time, never the query", () => {
  // Regression: react-router-serve's morgan `tiny` log printed the whole URL, so every
  // admin page load wrote the merchant's session token (id_token) and hmac to Railway.
  const url =
    `/app?embedded=1&hmac=4f1c2a9be0d3c7a8e5b6f9d0a1b2c3d4e5f60718293a4b5c6d7e8f9a0b1c2d3e` +
    `&host=YWRtaW4uc2hvcGlmeS5jb20vc3RvcmUvdHJpbW1pbmdzLXRlc3Q&id_token=${JWT}` +
    `&locale=en&session=8a9b0c1d2e3f40516273849506a7b8c9d0e1f2a3b4c5d6e7f8091a2b3c4d5e6f` +
    `&shop=trimmings-test.myshopify.com&timestamp=1764763200`;
  const line = requestLogLine({
    method: "GET",
    url,
    status: "200",
    contentLength: "5120",
    responseTimeMs: "42.137",
  });
  assert.equal(line, "GET /app 200 5120 - 42.137 ms");
  assert.doesNotMatch(line, /id_token|hmac|session|eyJ|shop=|host=/);
});

test("requestLogLine drops OAuth code and state, fragments and absolute-form targets", () => {
  const entry = {
    method: "GET",
    status: 302,
    contentLength: undefined,
    responseTimeMs: "3.1",
  };
  assert.equal(
    requestLogLine({
      ...entry,
      url: "/auth/callback?code=0123456789abcdef&state=987654321&shop=a.myshopify.com",
    }),
    "GET /auth/callback 302 - - 3.1 ms",
  );
  assert.equal(
    requestLogLine({ ...entry, url: "/?token=abc" }),
    "GET / 302 - - 3.1 ms",
  );
  assert.equal(
    requestLogLine({ ...entry, url: "?token=abc" }),
    "GET / 302 - - 3.1 ms",
  );
  assert.equal(
    requestLogLine({ ...entry, url: "/app#id_token=x" }),
    "GET /app 302 - - 3.1 ms",
  );
  assert.equal(
    requestLogLine({
      ...entry,
      url: "http://trimmings.example/app?id_token=x",
    }),
    "GET http://trimmings.example/app 302 - - 3.1 ms",
  );
});

test("requestLogLine filters a token in the path and prints - for missing values", () => {
  assert.equal(
    requestLogLine({
      method: "POST",
      url: `/x/${JWT}`,
      status: 404,
      contentLength: "9",
      responseTimeMs: "1.0",
    }),
    "POST /x/[Filtered] 404 9 - 1.0 ms",
  );
  assert.equal(
    requestLogLine({
      method: undefined,
      url: undefined,
      status: undefined,
      contentLength: undefined,
      responseTimeMs: undefined,
    }),
    "- - - - - - ms",
  );
});
