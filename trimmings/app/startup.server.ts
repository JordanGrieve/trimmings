import { PrismaClient } from "@prisma/client";
import prisma from "./db.server";
import { sealStoredTokens } from "./lib/encrypted-session-storage";
import { tokenKeyring } from "./shopify.server";
import { reportError } from "./lib/monitoring.server";
import { checkProductionEnv, ROLE_FACTS_SQL, roleProblem, type RoleFacts } from "./lib/startup-checks";

/**
 * Fail fast on settings that would otherwise fail *open* without anyone noticing:
 *  - a missing variable in production (e.g. BILLING_TEST unset = every merchant on a
 *    free test subscription);
 *  - the app or the job queue connecting as a role that bypasses row-level security
 *    (e.g. the owner URL pasted into APP_DATABASE_URL), which would silently turn off
 *    isolation between shops, or a queue role that can reach shop data at all.
 * The rules are in app/lib/startup-checks.ts.
 */
export async function startupChecks() {
  if (process.env.NODE_ENV === "production") checkProductionEnv(process.env);

  // ROLE_FACTS_SQL is a constant with no parameters, so the unsafe variant is safe here.
  const [appRole] = await prisma.$queryRawUnsafe<RoleFacts[]>(ROLE_FACTS_SQL);
  const appProblem = roleProblem("app", appRole);
  if (appProblem) throw new Error(appProblem);

  // Outside production the variable may be unset; the queue then fails when first used.
  const jobsUrl = process.env.JOBS_DATABASE_URL;
  let jobsRoleName = "(not set)";
  if (jobsUrl) {
    const jobsDb = new PrismaClient({ datasourceUrl: jobsUrl });
    try {
      const [jobsRole] = await jobsDb.$queryRawUnsafe<RoleFacts[]>(ROLE_FACTS_SQL);
      const jobsProblem = roleProblem("jobs", jobsRole);
      if (jobsProblem) throw new Error(jobsProblem);
      jobsRoleName = jobsRole.name;
    } finally {
      await jobsDb.$disconnect();
    }
  }
  console.log(`[trimmings] database roles: app as ${appRole.name}, job queue as ${jobsRoleName}`);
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
