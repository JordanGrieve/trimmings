// Sending usage charges. Kept free of server imports (the shop-scoped transaction
// runner and Shopify GraphQL are passed in) so the retry / double-charge behaviour
// is unit-tested directly (tests/usage-charge.test.ts).
import type { Prisma } from "@prisma/client";
import { chargeDue, cycleFor, feeForSales } from "./pricing.ts";

type Tx = Prisma.TransactionClient;

export interface UsageDeps {
  /** Runs `fn` in a short database transaction scoped to the shop (withShop). */
  run: <T>(fn: (tx: Tx) => Promise<T>) => Promise<T>;
  /** Admin GraphQL as the shop (admin.graphql). */
  graphql: (
    query: string,
    opts?: { variables?: Record<string, unknown> },
  ) => Promise<{ json(): Promise<unknown> }>;
}

export type UsageResult = "no-subscription" | "nothing-due" | "sent" | "failed";

const usd = (cents: bigint) => `$${(Number(cents) / 100).toFixed(2)}`;

/** What's left under the subscription's cap, from Shopify (null if unknown). */
async function remainingUnderCapCents(
  graphql: UsageDeps["graphql"],
  lineItemId: string,
): Promise<bigint | null> {
  const res = await graphql(
    `#graphql
    query TrimmingsCapLeft {
      currentAppInstallation {
        activeSubscriptions {
          lineItems {
            id
            plan { pricingDetails { ... on AppUsagePricing { balanceUsed { amount } cappedAmount { amount } } } }
          }
        }
      }
    }`,
  );
  const json = (await res.json()) as {
    data?: {
      currentAppInstallation: {
        activeSubscriptions: {
          lineItems: {
            id: string;
            plan: { pricingDetails: { balanceUsed?: { amount: string }; cappedAmount?: { amount: string } } };
          }[];
        }[];
      };
    };
  };
  const line = json.data?.currentAppInstallation.activeSubscriptions
    .flatMap((s) => s.lineItems)
    .find((l) => l.id === lineItemId);
  const p = line?.plan.pricingDetails;
  if (!p?.cappedAmount || !p.balanceUsed) return null;
  const cents = (a: string) => BigInt(Math.round(Number(a) * 100));
  const left = cents(p.cappedAmount.amount) - cents(p.balanceUsed.amount);
  return left > 0n ? left : 0n;
}

type ChargePlan =
  | { kind: "no-subscription" | "nothing-due" | "failed-before" }
  | { kind: "send"; line: string; key: string; fee: bigint; net: bigint };

/**
 * Send whatever fee is due. Three steps, so a lost response can never charge twice:
 *
 *  1. (short transaction, cycle row locked) If an earlier charge is still `pending`
 *     (we don't know whether Shopify took it), resend THAT one with its original
 *     key and amount. Otherwise work out what's due, never more than what's left
 *     under Shopify's cap, and record it as `pending`.
 *  2. (no transaction) Call Shopify with the idempotency key.
 *  3. (short transaction) Mark it `sent` and add it to the cycle's fees sent, once.
 *
 * A network error leaves the charge `pending` for the next run. A rejection by
 * Shopify (userErrors) marks it `failed`; it isn't retried with the same key.
 */
export async function sendUsageCharge(
  { run, graphql }: UsageDeps,
  shopId: bigint,
  now = new Date(),
): Promise<UsageResult> {
  // Network before any transaction: what's left under the cap.
  const lineId = await run(async (tx) => {
    const s = await tx.shop.findUnique({ where: { shopId }, select: { subscriptionLineItemId: true } });
    return s?.subscriptionLineItemId ?? null;
  });
  if (!lineId) return "no-subscription";
  const capLeft = await remainingUnderCapCents(graphql, lineId);

  // 1. Decide what to send.
  const plan = await run(async (tx): Promise<ChargePlan> => {
    const shop = await tx.shop.findUniqueOrThrow({ where: { shopId } });
    if (!shop.subscriptionLineItemId) return { kind: "no-subscription" };
    const line = shop.subscriptionLineItemId;

    const { start } = cycleFor(now, shop.periodEnd ?? shop.installedAt);
    const rows = await tx.$queryRaw<{ net: bigint; sent: bigint }[]>`
      select net_sales_usd_cents as net, fees_sent_cents as sent
      from billing_cycles where shop_id = ${shopId} and cycle_start = ${start}
      for update`;

    const pending = await tx.usageCharge.findFirst({
      where: { shopId, status: "pending" },
      orderBy: { createdAt: "asc" },
    });
    if (pending) {
      return { kind: "send", line, key: pending.idempotencyKey, fee: pending.feeCents, net: rows[0]?.net ?? 0n };
    }

    if (!rows.length) return { kind: "nothing-due" };
    const { net, sent } = rows[0];
    let due = chargeDue(net, sent);
    if (capLeft !== null && due > capLeft) due = capLeft;
    if (due <= 0n) return { kind: "nothing-due" };

    const key = `trm:${shopId}:${start.getTime()}:${sent + due}`;
    const existing = await tx.usageCharge.findUnique({ where: { idempotencyKey: key } });
    if (existing?.status === "failed") return { kind: "failed-before" };
    if (existing?.status === "sent") return { kind: "nothing-due" }; // already counted
    await tx.usageCharge.upsert({
      where: { idempotencyKey: key },
      create: { idempotencyKey: key, shopId, cycleStart: start, feeCents: due },
      update: {},
    });
    return { kind: "send", line, key, fee: due, net };
  });
  if (plan.kind === "failed-before") return "failed";
  if (plan.kind !== "send") return plan.kind;

  // 2. Charge (no transaction open). A thrown network error leaves it pending.
  const res = await graphql(
    `#graphql
    mutation TrimmingsUsage($line: ID!, $price: MoneyInput!, $desc: String!, $key: String!) {
      appUsageRecordCreate(
        subscriptionLineItemId: $line, price: $price, description: $desc, idempotencyKey: $key
      ) {
        appUsageRecord { id }
        userErrors { field message }
      }
    }`,
    {
      variables: {
        line: plan.line,
        price: { amount: (Number(plan.fee) / 100).toFixed(2), currencyCode: "USD" },
        desc:
          `Trimmings: 1.5% of upsell sales above $150 this cycle ` +
          `(${usd(plan.net)} in upsell sales so far, ${usd(feeForSales(plan.net))} total fee).`,
        key: plan.key,
      },
    },
  );
  const json = (await res.json()) as {
    data?: { appUsageRecordCreate: { userErrors: { message: string }[] } | null };
  };
  const result = json.data?.appUsageRecordCreate;
  if (!result) throw new Error(`Usage charge ${plan.key}: no response from Shopify; left pending`);

  // 3. Record the outcome.
  if (result.userErrors.length) {
    const msg = result.userErrors.map((e) => e.message).join("; ");
    await run((tx) =>
      tx.usageCharge.updateMany({
        where: { idempotencyKey: plan.key, status: "pending" },
        data: { status: "failed", error: msg },
      }),
    );
    console.error(`[trimmings] usage charge rejected for shop ${shopId} (${plan.key}): ${msg}`);
    return "failed";
  }
  await run(async (tx) => {
    const marked = await tx.usageCharge.updateMany({
      where: { idempotencyKey: plan.key, status: "pending" },
      data: { status: "sent", sentAt: new Date(), error: null },
    });
    if (marked.count !== 1) return; // another worker already recorded it
    const charge = await tx.usageCharge.findUniqueOrThrow({ where: { idempotencyKey: plan.key } });
    await tx.billingCycle.update({
      where: { shopId_cycleStart: { shopId, cycleStart: charge.cycleStart } },
      data: { feesSentCents: { increment: charge.feeCents } },
    });
  });
  return "sent";
}
