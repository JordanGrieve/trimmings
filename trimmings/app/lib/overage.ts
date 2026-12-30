// Free plan pay-as-you-go: charge 2% of an order's card sales once the store has had
// FREE_ORDER_LIMIT orders with a card item this month. Dependencies are injected so
// this runs in unit tests without Shopify or Postgres.
//
// One charge per order, keyed by order, so retries can never double-charge:
//   1. record the charge as pending (or reuse the pending one, same key),
//   2. send it to Shopify (outside any transaction; Shopify dedupes on the key),
//   3. mark it sent. A lost response leaves it pending and the job retries.
// Refunds after a charge don't refund it (the Billing API can't); the terms say so.
import type { Tx } from "../db.server";
import {
  FREE_ORDER_LIMIT,
  PAYG,
  paygTierForName,
  monthBounds,
  overageFeeCents,
  toUsdCents,
} from "./pricing.ts";
import { localDateKey } from "./stats.ts";

export interface OverageDeps {
  run: <T>(fn: (tx: Tx) => Promise<T>) => Promise<T>;
  graphql: (
    query: string,
    opts?: { variables?: Record<string, unknown> },
  ) => Promise<Response>;
  usdPerUnit: (currency: string) => Promise<number>;
  /** The current time; tests set it. */
  now?: () => Date;
}

/**
 * A first charge is only sent for an order this recent. The nightly reconcile picks
 * orders by when they last changed, so an old order that is fulfilled or refunded
 * today comes round again; without this a store would be billed weeks later for an
 * order nobody charged at the time. Seven days leaves room for a few failed nights.
 */
const MAX_CHARGE_AGE_DAYS = 7;

export type OverageResult =
  | "not-payg"
  | "not-billable"
  | "within-free"
  | "before-payg"
  | "too-old"
  | "zero"
  | "capped"
  | "sent"
  | "failed"
  | "already";

const key = (shopId: bigint, orderId: bigint) => `trm:${shopId}:o:${orderId}`;

const digitsOf = (currency: string) =>
  new Intl.NumberFormat("en", { style: "currency", currency }).resolvedOptions()
    .maximumFractionDigits ?? 2;

/**
 * The pay-as-you-go subscription a charge would go on:
 * - `since`: when the merchant asked for it. Orders placed before that were never
 *   agreed to and are not charged, whenever we come to look at them (the nightly
 *   reconcile looks back 48 hours).
 * - `leftCents`: what's left to charge this 30-day billing period, under the smaller
 *   of Shopify's spending limit (which the merchant can raise after approving) and
 *   our own promise, the store's unlimited price (PAYG cap for its tier). Shopify's
 *   balanceUsed is what's been charged this period; it resets with the period.
 * Throws if Shopify won't say, so the job retries rather than charging blind.
 */
async function usageSubscription(
  graphql: OverageDeps["graphql"],
  lineItemId: string,
): Promise<{ since: Date; leftCents: bigint }> {
  const res = await graphql(`
    #graphql
    query TrimmingsCapLeft {
      currentAppInstallation {
        activeSubscriptions {
          name
          createdAt
          lineItems {
            id
            plan {
              pricingDetails {
                ... on AppUsagePricing {
                  balanceUsed {
                    amount
                  }
                  cappedAmount {
                    amount
                  }
                }
              }
            }
          }
        }
      }
    }
  `);
  const json = (await res.json()) as {
    data?: {
      currentAppInstallation: {
        activeSubscriptions: {
          name: string;
          createdAt?: string;
          lineItems: {
            id: string;
            plan: {
              pricingDetails: {
                balanceUsed?: { amount: string };
                cappedAmount?: { amount: string };
              };
            };
          }[];
        }[];
      };
    };
  };
  const sub = json.data?.currentAppInstallation.activeSubscriptions.find((s) =>
    s.lineItems.some((l) => l.id === lineItemId),
  );
  const d = sub?.lineItems.find((l) => l.id === lineItemId)?.plan
    .pricingDetails;
  const since = new Date(sub?.createdAt ?? NaN);
  if (!sub || !d?.cappedAmount || !d.balanceUsed || isNaN(since.getTime())) {
    throw new Error(
      `pay-as-you-go: can't read the subscription for ${lineItemId}`,
    );
  }
  const cents = (a: string) => BigInt(Math.round(Number(a) * 100));
  // Unknown name (shouldn't happen): the lowest cap, so we never overcharge.
  const tier = paygTierForName(sub.name) ?? "basic";
  const ours = BigInt(PAYG[tier].capCents);
  const shopify = cents(d.cappedAmount.amount);
  const left = (shopify < ours ? shopify : ours) - cents(d.balanceUsed.amount);
  return { since, leftCents: left > 0n ? left : 0n };
}

export async function chargeOverage(
  deps: OverageDeps,
  shopId: bigint,
  orderId: bigint,
  timeZone: string,
): Promise<OverageResult> {
  const { run, graphql } = deps;

  const ctx = await run(async (tx) => {
    const shop = await tx.shop.findUnique({
      where: { shopId },
      select: { plan: true, subscriptionLineItemId: true },
    });
    const order = await tx.upsellOrder.findUnique({
      where: { shopId_orderId: { shopId, orderId } },
    });
    const existing = await tx.usageCharge.findUnique({
      where: { idempotencyKey: key(shopId, orderId) },
    });
    return { shop, order, existing };
  });
  if (!ctx.shop || ctx.shop.plan !== "free" || !ctx.shop.subscriptionLineItemId)
    return "not-payg";
  const lineId = ctx.shop.subscriptionLineItemId;
  if (ctx.existing && ctx.existing.status !== "pending") return "already";
  const order = ctx.order;
  if (!order || !order.paidAt || order.cancelledAt) return "not-billable";

  // Is this past the month's free orders? Count paid card orders placed earlier in
  // the same calendar month (shop's time zone).
  const month = monthBounds(localDateKey(order.createdAt, timeZone)).start;
  const earlier = await run((tx) =>
    tx.upsellOrder.findMany({
      where: {
        shopId,
        paidAt: { not: null },
        cancelledAt: null,
        createdAt: {
          gte: new Date(order.createdAt.getTime() - 32 * 86_400_000),
          lte: order.createdAt,
        },
        NOT: { orderId },
      },
      select: { createdAt: true, orderId: true },
    }),
  );
  const rank = earlier.filter(
    (o) =>
      localDateKey(o.createdAt, timeZone) >= month &&
      (o.createdAt < order.createdAt || o.orderId < orderId),
  ).length;
  if (rank < FREE_ORDER_LIMIT) return "within-free";

  let feeCents: bigint;
  if (ctx.existing) {
    feeCents = ctx.existing.feeCents; // resend exactly what we decided before
  } else {
    const ageMs =
      (deps.now?.() ?? new Date()).getTime() - order.createdAt.getTime();
    if (ageMs > MAX_CHARGE_AGE_DAYS * 86_400_000) return "too-old";
    const usage = await usageSubscription(graphql, lineId);
    if (order.createdAt < usage.since) return "before-payg";
    const net = order.grossMinor - order.refundedMinor;
    const usd = toUsdCents(
      net,
      digitsOf(order.currency),
      await deps.usdPerUnit(order.currency),
    );
    feeCents = overageFeeCents(usd);
    if (feeCents <= 0n) return "zero";
    if (usage.leftCents < feeCents) feeCents = usage.leftCents;
    const status = feeCents > 0n ? "pending" : "capped";
    await run((tx) =>
      tx.usageCharge.create({
        data: {
          idempotencyKey: key(shopId, orderId),
          shopId,
          cycleStart: new Date(`${month}T00:00:00Z`),
          feeCents,
          status,
          error: status === "capped" ? "monthly cap reached" : null,
        },
      }),
    );
    if (status === "capped") return "capped";
  }

  const res = await graphql(
    `
      #graphql
      mutation TrimmingsOverage(
        $line: ID!
        $price: MoneyInput!
        $desc: String!
        $key: String!
      ) {
        appUsageRecordCreate(
          subscriptionLineItemId: $line
          price: $price
          description: $desc
          idempotencyKey: $key
        ) {
          appUsageRecord {
            id
          }
          userErrors {
            message
          }
        }
      }
    `,
    {
      variables: {
        line: lineId,
        price: {
          amount: (Number(feeCents) / 100).toFixed(2),
          currencyCode: "USD",
        },
        desc: `Bespoke: 2% of card sales on order ${order.orderName}`,
        key: key(shopId, orderId),
      },
    },
  );
  const json = (await res.json()) as {
    data?: {
      appUsageRecordCreate: {
        appUsageRecord: { id: string } | null;
        userErrors: { message: string }[];
      } | null;
    };
  };
  const result = json.data?.appUsageRecordCreate;
  // No answer: leave it pending so the job retries with the same key.
  if (!result)
    throw new Error(
      `overage charge for order ${orderId}: no response from Shopify`,
    );

  if (result.userErrors.length || !result.appUsageRecord) {
    await run((tx) =>
      tx.usageCharge.update({
        where: { idempotencyKey: key(shopId, orderId) },
        data: {
          status: "failed",
          error: result.userErrors
            .map((e) => e.message)
            .join("; ")
            .slice(0, 500),
        },
      }),
    );
    return "failed";
  }
  await run((tx) =>
    tx.usageCharge.update({
      where: { idempotencyKey: key(shopId, orderId) },
      data: { status: "sent", sentAt: new Date() },
    }),
  );
  return "sent";
}
