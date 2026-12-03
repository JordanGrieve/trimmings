// Stores still subscribed to the usage plan Trimmings replaced (LEGACY_PLAN_NAMES) are
// moved off it whenever their subscription is synced. The Admin API is injected so
// this runs in unit tests without Shopify.
import { LEGACY_PLAN_NAMES } from "./pricing.ts";

type Graphql = (
  query: string,
  opts?: { variables?: Record<string, unknown> },
) => Promise<Response>;

/**
 * Cancel every active legacy subscription in `subs`. Returns one message per
 * subscription Shopify didn't cancel (its userErrors, or no answer), so the caller
 * can report it; an empty list means all are cancelled.
 */
export async function cancelLegacySubscriptions(
  graphql: Graphql,
  subs: { id: string; name: string }[],
): Promise<string[]> {
  const failures: string[] = [];
  for (const legacy of subs.filter((s) => LEGACY_PLAN_NAMES.includes(s.name))) {
    const res = await graphql(
      `
        #graphql
        mutation TrimmingsCancelLegacy($id: ID!) {
          appSubscriptionCancel(id: $id) {
            userErrors {
              message
            }
          }
        }
      `,
      { variables: { id: legacy.id } },
    );
    const json = (await res.json()) as {
      data?: {
        appSubscriptionCancel: { userErrors: { message: string }[] } | null;
      };
    };
    const result = json.data?.appSubscriptionCancel;
    if (!result) failures.push(`${legacy.id}: no response from Shopify`);
    else if (result.userErrors.length) {
      failures.push(
        `${legacy.id}: ${result.userErrors.map((e) => e.message).join("; ")}`,
      );
    }
  }
  return failures;
}
