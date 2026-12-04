// Installs or upgrades pg-boss's tables (the `pgboss` schema) as the database OWNER,
// then lets the job queue's restricted role, trimmings_jobs, use them. The app's own
// queue connection can't create tables, so it never migrates (queue.server.ts).
//
// Runs after `prisma migrate deploy` (which creates grant_jobs_role()): before each
// deploy on Railway (.railway/railway.ts), and locally in `npm run setup` / `npm run dev`.
// Usage: node --env-file-if-exists=.env scripts/migrate-jobs.mjs
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../app/generated/prisma/client.ts";

const owner = process.env.DATABASE_URL_UNPOOLED;
if (!owner)
  throw new Error("DATABASE_URL_UNPOOLED (the owner role) is not set");

// pg-boss's own CLI: creates the schema or runs pending migrations, and builds new indexes
// inline (there is no long-running worker here to build them later). The URL goes in the
// environment, not the arguments, so it never shows in a process list. Throws on failure,
// which stops the deploy before the new version takes traffic.
const cli = fileURLToPath(
  new URL("../node_modules/pg-boss/dist/cli.js", import.meta.url),
);
const pgboss = (command) =>
  execFileSync(process.execPath, [cli, command, "--schema", "pgboss"], {
    stdio: "inherit",
    env: { ...process.env, PGBOSS_DATABASE_URL: owner },
  });
pgboss("migrate");

// The app's queue role can't REINDEX (it doesn't own the tables), so bloated job indexes
// are rebuilt here instead, CONCURRENTLY so the old version keeps working. Best effort:
// a failed rebuild must not block a deploy; pg-boss prints why, in the deploy log.
try {
  pgboss("reindex");
} catch {
  console.warn(
    "[trimmings] pg-boss reindex failed (see above); deploy continues",
  );
}

// Again on every deploy, so tables added by a newer pg-boss are covered.
const db = new PrismaClient({
  adapter: new PrismaPg({
    connectionString: owner,
    connectionTimeoutMillis: 5_000,
  }),
});
try {
  const [{ granted }] = await db.$queryRaw`select grant_jobs_role() as granted`;
  // GRANT on tables the owner doesn't own only warns, so check the result: a jobs role
  // that can't use pgboss.job must stop the deploy, not leave a silent, broken queue.
  if (granted) {
    // One privilege per call: a comma-separated list is true if ANY one is held.
    const [{ ok }] = await db.$queryRaw`
      select bool_and(has_table_privilege('trimmings_jobs', 'pgboss.job', p)) as ok
        from unnest(array['SELECT', 'INSERT', 'UPDATE', 'DELETE']) as p`;
    if (!ok) {
      throw new Error(
        "trimmings_jobs still can't use pgboss.job after the grant: are pgboss's tables owned by this (owner) role?",
      );
    }
  }
  console.log(
    granted
      ? "[trimmings] job queue grants applied to trimmings_jobs"
      : "[trimmings] role trimmings_jobs not found: no job queue grants (see README → Database roles)",
  );
} finally {
  await db.$disconnect();
}
