// Production HTTP server (Dockerfile CMD, `npm start`). It replaces react-router-serve,
// whose morgan `tiny` access log printed every full URL: Shopify's admin puts the
// session token (id_token), hmac and session in the query string, so they reached
// Railway's logs (found 2026-12-03). react-router-serve can't change its log format,
// so this is its 7.18.5 server (dist/cli.js) with the log line from
// app/lib/request-log.ts (path only). Its source-map-support is left out: the server
// build has no source maps. Its get-port fallback is too: an unset PORT means 3000, and
// a busy port fails to start rather than moving.
import os from "node:os";
import path from "node:path";
import url from "node:url";
import { formatErrorForLog } from "./app/lib/sentry-scrub.ts";
import { requestLogLine } from "./app/lib/request-log.ts";
import { BASE_SECURITY_HEADERS } from "./app/lib/security-headers.ts";

// Before React is loaded: its CommonJS entry picks the production build from it.
process.env.NODE_ENV = process.env.NODE_ENV ?? "production";

const { default: express } = await import("express");
const { default: compression } = await import("compression");
const { default: morgan } = await import("morgan");
const { createRequestHandler } = await import("@react-router/express");

const buildPath = path.resolve(process.argv[2] ?? "build/server/index.js");
const build = await import(url.pathToFileURL(buildPath).href);
const port = Number(process.env.PORT) || 3000;

const app = express();
app.disable("x-powered-by");
// First, so static files get them too. The framing rule for pages is set where the
// page is rendered (app/entry.server.tsx), next to Shopify's own.
app.use((_req, res, next) => {
  res.set(BASE_SECURITY_HEADERS);
  next();
});
app.use(compression());
// Vite's hashed files never change; everything else in the client build may.
app.use(
  path.posix.join(build.publicPath, "assets"),
  express.static(path.join(build.assetsBuildDirectory, "assets"), {
    immutable: true,
    maxAge: "1y",
  }),
);
app.use(build.publicPath, express.static(build.assetsBuildDirectory));
app.use(express.static("public", { maxAge: "1h" }));
// After the static files, so only app requests are logged, as before.
app.use(
  morgan((tokens, req, res) =>
    requestLogLine({
      method: req.method,
      url: req.originalUrl || req.url,
      status: tokens.status(req, res),
      contentLength: tokens.res(req, res, "content-length"),
      responseTimeMs: tokens["response-time"](req, res),
    }),
  ),
);
app.all("*", createRequestHandler({ build, mode: process.env.NODE_ENV }));

const onListen = () => {
  const address =
    process.env.HOST ||
    Object.values(os.networkInterfaces())
      .flat()
      .find((ip) => String(ip?.family).includes("4") && !ip?.internal)?.address;
  console.log(
    `[trimmings] http://localhost:${port}` +
      (address ? ` (http://${address}:${port})` : ""),
  );
};
const server = process.env.HOST
  ? app.listen(port, process.env.HOST, onListen)
  : app.listen(port, onListen);

// On deploys (SIGTERM) stop taking requests and let in-flight ones finish; the job
// queue stops on the same signals (app/jobs/queue.server.ts), then the process exits.
for (const signal of ["SIGTERM", "SIGINT"]) {
  process.once(signal, () =>
    server.close((err) => {
      // Only fails if the server was not listening, which is harmless on the way out.
      if (err)
        console.error(
          `[trimmings] http server close: ${formatErrorForLog(err)}`,
        );
    }),
  );
}
