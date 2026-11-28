import "@shopify/shopify-app-react-router/adapters/node";
import {
  ApiVersion,
  AppDistribution,
  BillingInterval,
  shopifyApp,
} from "@shopify/shopify-app-react-router/server";
import { PrismaSessionStorage } from "@shopify/shopify-app-session-storage-prisma";
import prisma from "./db.server";
import { EncryptedSessionStorage } from "./lib/encrypted-session-storage";
import { parseKeyring } from "./lib/token-crypto";
import { TIERS } from "./lib/pricing";

const shopify = shopifyApp({
  apiKey: process.env.SHOPIFY_API_KEY,
  apiSecretKey: process.env.SHOPIFY_API_SECRET || "",
  apiVersion: ApiVersion.October26,
  scopes: process.env.SCOPES?.split(","),
  appUrl: process.env.SHOPIFY_APP_URL || "",
  authPathPrefix: "/auth",
  // Tokens are encrypted before they reach the database (TOKEN_KEYS, see .env.example).
  sessionStorage: new EncryptedSessionStorage(
    new PrismaSessionStorage(prisma),
    parseKeyring(process.env.TOKEN_KEYS),
  ),
  distribution: AppDistribution.AppStore,
  // Fixed monthly plans, one price per store size (app/lib/pricing.ts). The Free plan
  // has no subscription.
  billing: {
    [TIERS.basic.name]: {
      lineItems: [{ amount: TIERS.basic.priceCents / 100, currencyCode: "USD", interval: BillingInterval.Every30Days }],
    },
    [TIERS.grow.name]: {
      lineItems: [{ amount: TIERS.grow.priceCents / 100, currencyCode: "USD", interval: BillingInterval.Every30Days }],
    },
    [TIERS.advanced.name]: {
      lineItems: [{ amount: TIERS.advanced.priceCents / 100, currencyCode: "USD", interval: BillingInterval.Every30Days }],
    },
  },
  future: {
    expiringOfflineAccessTokens: true,
  },
  ...(process.env.SHOP_CUSTOM_DOMAIN
    ? { customShopDomains: [process.env.SHOP_CUSTOM_DOMAIN] }
    : {}),
});

export default shopify;
export const apiVersion = ApiVersion.October26;
export const addDocumentResponseHeaders = shopify.addDocumentResponseHeaders;
export const authenticate = shopify.authenticate;
export const unauthenticated = shopify.unauthenticated;
export const login = shopify.login;
export const registerWebhooks = shopify.registerWebhooks;
export const sessionStorage = shopify.sessionStorage;
