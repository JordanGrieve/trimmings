import type { Config } from "@react-router/dev/config";

// React Router 7.18.5 refuses a form action unless its Origin equals the request's origin,
// scheme included. Railway ends HTTPS at its proxy and our server (server.mjs) doesn't trust
// X-Forwarded-Proto, so the app sees http:// while the admin posts from https://, and every
// Setup save answered 400 (found on staging, 2026-12-03). Our own hosts are allowed by
// name; every other origin is still refused. A new app URL (custom domain) goes here too:
// tests/action-origins.test.ts fails if a shopify.app*.toml URL is missing.
const devHost = process.env.SHOPIFY_APP_URL
  ? new URL(process.env.SHOPIFY_APP_URL).host
  : null;

export const APP_HOSTS = [
  "trimmings-web-production.up.railway.app",
  "trimmings-web-staging.up.railway.app",
];

export default {
  allowedActionOrigins: devHost ? [...APP_HOSTS, devHost] : APP_HOSTS,
} satisfies Config;
