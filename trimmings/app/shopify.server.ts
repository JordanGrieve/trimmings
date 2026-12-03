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
import { PAYG, TIERS } from "./lib/pricing";

/** Token encryption keys (TOKEN_KEYS). Shared with the startup re-sealing pass. */
export const tokenKeyring = parseKeyring(process.env.TOKEN_KEYS);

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
    tokenKeyring,
  ),
  distribution: AppDistribution.AppStore,
  // Fixed monthly plans, one price per store size (app/lib/pricing.ts). The Free plan
  // has no subscription.
  billing: {
    [TIERS.basic.name]: {
      lineItems: [
        {
          amount: TIERS.basic.priceCents / 100,
          currencyCode: "USD",
          interval: BillingInterval.Every30Days,
        },
      ],
    },
    [TIERS.grow.name]: {
      lineItems: [
        {
          amount: TIERS.grow.priceCents / 100,
          currencyCode: "USD",
          interval: BillingInterval.Every30Days,
        },
      ],
    },
    [TIERS.advanced.name]: {
      lineItems: [
        {
          amount: TIERS.advanced.priceCents / 100,
          currencyCode: "USD",
          interval: BillingInterval.Every30Days,
        },
      ],
    },
    // Free plan's pay-as-you-go: 2% of card sales past the monthly limit, capped
    // at the store's unlimited price.
    [PAYG.basic.name]: {
      lineItems: [
        {
          amount: PAYG.basic.capCents / 100,
          currencyCode: "USD",
          interval: BillingInterval.Usage,
          terms: PAYG.basic.terms,
        },
      ],
    },
    [PAYG.grow.name]: {
      lineItems: [
        {
          amount: PAYG.grow.capCents / 100,
          currencyCode: "USD",
          interval: BillingInterval.Usage,
          terms: PAYG.grow.terms,
        },
      ],
    },
    [PAYG.advanced.name]: {
      lineItems: [
        {
          amount: PAYG.advanced.capCents / 100,
          currencyCode: "USD",
          interval: BillingInterval.Usage,
          terms: PAYG.advanced.terms,
        },
      ],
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
