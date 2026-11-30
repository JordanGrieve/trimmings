// The only Sentry functions the admin uses. Named re-exports let the bundler drop the
// rest of the SDK (replay, feedback…) from the lazily loaded chunk.
export { init, sentryOnError } from "@sentry/react-router";
