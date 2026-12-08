import { PassThrough } from "stream";
import { renderToPipeableStream } from "react-dom/server";
import { ServerRouter } from "react-router";
import { createReadableStreamFromReadable } from "@react-router/node";
import { type EntryContext, type HandleErrorFunction } from "react-router";
import * as Sentry from "@sentry/react-router";
import { isbot } from "isbot";
import { addDocumentResponseHeaders } from "./shopify.server";
import { getBoss } from "./jobs/queue.server";
import { sealTokensAtStartup, startupChecks } from "./startup.server";
import { flushErrors, reportError } from "./lib/monitoring.server";
import { formatErrorForLog } from "./lib/sentry-scrub";
import { framingPolicy } from "./lib/security-headers";

export const streamTimeout = 5000;

// Refuse to run in production with settings that fail open (see startup.server.ts).
// The exit makes Railway's health check fail, so the bad deploy never takes traffic.
startupChecks()
  .then(() => {
    sealTokensAtStartup();
    // Start the background job workers with the server. Set JOBS=off to run a web-only
    // process (e.g. extra instances at peak) that still queues jobs but doesn't work them.
    if (process.env.JOBS !== "off") {
      getBoss().catch((err) => reportError(err, "job queue failed to start"));
    }
  })
  .catch(async (err) => {
    reportError(err, "startup check failed");
    await flushErrors();
    if (process.env.NODE_ENV === "production") process.exit(1);
  });

// Errors thrown by loaders, actions and rendering go to Sentry (and the log). Shopify's
// auth redirects are Responses, not errors, so they never get here.
// Sentry's own logging would console.error the whole error object (Admin API response
// bodies, Prisma query details), so we log a scrubbed line instead. Aborted requests
// (the merchant navigated away) aren't errors.
const sentryHandleError = Sentry.createSentryHandleError({ logErrors: false });
export const handleError: HandleErrorFunction = (error, args) => {
  if (!args.request.signal.aborted)
    console.error(`[trimmings] request failed: ${formatErrorForLog(error)}`);
  return sentryHandleError(error, args);
};

export default async function handleRequest(
  request: Request,
  responseStatusCode: number,
  responseHeaders: Headers,
  reactRouterContext: EntryContext,
) {
  addDocumentResponseHeaders(request, responseHeaders);
  const framing = framingPolicy(
    new URL(request.url).pathname,
    responseHeaders.get("Content-Security-Policy"),
  );
  if (framing) responseHeaders.set("Content-Security-Policy", framing);
  const userAgent = request.headers.get("user-agent");
  const callbackName = isbot(userAgent ?? "") ? "onAllReady" : "onShellReady";

  return new Promise((resolve, reject) => {
    const { pipe, abort } = renderToPipeableStream(
      <ServerRouter context={reactRouterContext} url={request.url} />,
      {
        [callbackName]: () => {
          const body = new PassThrough();
          const stream = createReadableStreamFromReadable(body);

          responseHeaders.set("Content-Type", "text/html");
          resolve(
            new Response(stream, {
              headers: responseHeaders,
              status: responseStatusCode,
            }),
          );
          pipe(body);
        },
        onShellError(error) {
          reject(error);
        },
        onError(error) {
          responseStatusCode = 500;
          reportError(error, "render");
        },
      },
    );

    // Automatically timeout the React renderer after 6 seconds, which ensures
    // React has enough time to flush down the rejected boundary contents
    setTimeout(abort, streamTimeout + 1000);
  });
}
