import prisma from "./db.server";
import { sealStoredTokens } from "./lib/encrypted-session-storage";
import { tokenKeyring } from "./shopify.server";
import { reportError } from "./lib/monitoring.server";

/**
 * Fail fast on settings that would otherwise fail *open* without anyone noticing:
 *  - a missing variable in production (e.g. BILLING_TEST unset = every merchant on a
 *    free test subscription);
 *  - the app connecting as a role that bypasses row-level security (e.g. the owner
 *    URL pasted into APP_DATABASE_URL), which would silently turn off isolation
 *    between shops.
 */
const REQUIRED_IN_PRODUCTION = [
  "SHOPIFY_API_KEY",
  "SHOPIFY_API_SECRET",
  "SHOPIFY_APP_URL",
  "SCOPES",
  "APP_DATABASE_URL",
  "DATABASE_URL_UNPOOLED",
  "TOKEN_KEYS",
  "BILLING_TEST",
];

export async function startupChecks() {
  if (process.env.NODE_ENV === "production") {
    const missing = REQUIRED_IN_PRODUCTION.filter((k) => !process.env[k]);
    if (missing.length) throw new Error(`missing environment variables: ${missing.join(", ")}`);
    if (!["true", "false"].includes(process.env.BILLING_TEST!)) {
      throw new Error('BILLING_TEST must be exactly "true" (test charges) or "false" (real charges)');
    }
  }

  const [role] = await prisma.$queryRaw<{ name: string; bypass: boolean; superuser: boolean; owns: bigint }[]>`
    select r.rolname as name, r.rolbypassrls as bypass, r.rolsuper as superuser,
           (select count(*) from pg_tables
             where schemaname = 'public' and tablename = 'shops' and tableowner = current_user) as owns
    from pg_roles r where r.rolname = current_user`;
  if (!role || role.bypass || role.superuser || role.owns > 0n) {
    throw new Error(
      `APP_DATABASE_URL connects as "${role?.name}", which bypasses row-level security. ` +
        "Use the restricted app_rw role (see README).",
    );
  }
}

/**
 * Encrypt any Shopify token still stored in plaintext, and move tokens off retired
 * keys (see sealStoredTokens). Runs in the background and never blocks startup.
 */
export function sealTokensAtStartup() {
  sealStoredTokens(prisma.session, tokenKeyring)
    .then(({ sealed, failed }) => {
      const line = `[trimmings] token sealing: ${sealed} re-encrypted, ${failed} unreadable`;
      if (failed) reportError(line, "token sealing");
      else console.log(line);
    })
    .catch((err) => reportError(err, "token sealing"));
}
