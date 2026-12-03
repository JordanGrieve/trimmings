/**
 * The startup checks that fail fast on settings which would otherwise fail *open*
 * without anyone noticing. Pure, so tests/startup-checks.test.ts and
 * tests/rls.test.ts can run them; app/startup.server.ts does the I/O.
 */

// DATABASE_URL_UNPOOLED (the owner) is not here: the running app never uses it. Only
// the deploy-time migrations do (prisma migrate deploy, scripts/migrate-jobs.mjs).
export const REQUIRED_IN_PRODUCTION = [
  "SHOPIFY_API_KEY",
  "SHOPIFY_API_SECRET",
  "SHOPIFY_APP_URL",
  "SCOPES",
  "APP_DATABASE_URL",
  "JOBS_DATABASE_URL",
  "TOKEN_KEYS",
  "BILLING_TEST",
] as const;

/** Throws if a production setting is missing or would fail open. */
export function checkProductionEnv(
  env: Record<string, string | undefined>,
): void {
  const missing = REQUIRED_IN_PRODUCTION.filter((k) => !env[k]);
  if (missing.length)
    throw new Error(`missing environment variables: ${missing.join(", ")}`);
  // Unset or misspelt would put every merchant on a free test subscription.
  if (env.BILLING_TEST !== "true" && env.BILLING_TEST !== "false") {
    throw new Error(
      'BILLING_TEST must be exactly "true" (test charges) or "false" (real charges)',
    );
  }
}

/** What the database says about the role a connection runs as. */
export interface RoleFacts {
  name: string;
  superuser: boolean;
  bypass_rls: boolean;
  /** Owns (or can become the owner of) a table in `public`; owners skip RLS. */
  owns_app_tables: boolean;
  /** Has any privilege on a table in `public` (shop tables, Session tokens…). The
   *  comma-separated list in the SQL is deliberate: true if ANY one is held. */
  reaches_app_tables: boolean;
  /** Has every one of SELECT, INSERT, UPDATE, DELETE on pg-boss's job table (false if
   *  it doesn't exist yet). */
  uses_job_tables: boolean;
}

/**
 * Run as the connection being checked. One row, for current_user. MEMBER also counts a
 * role that could SET ROLE to the owner, which would get round RLS just the same.
 */
export const ROLE_FACTS_SQL = `
  select r.rolname as name,
         r.rolsuper as superuser,
         r.rolbypassrls as bypass_rls,
         exists (select 1 from pg_tables t
                  where t.schemaname = 'public'
                    and pg_has_role(current_user, t.tableowner, 'MEMBER')) as owns_app_tables,
         exists (select 1 from pg_tables t
                  where t.schemaname = 'public'
                    and has_table_privilege(
                          format('%I.%I', t.schemaname, t.tablename),
                          'SELECT, INSERT, UPDATE, DELETE, TRUNCATE')) as reaches_app_tables,
         -- In this order: naming a table in a schema the role can't use raises an error.
         -- One privilege per call: a comma-separated list is true if ANY one is held.
         case when not exists (select 1 from pg_namespace where nspname = 'pgboss') then false
              when not has_schema_privilege('pgboss', 'USAGE') then false
              when to_regclass('pgboss.job') is null then false
              else has_table_privilege('pgboss.job', 'SELECT')
               and has_table_privilege('pgboss.job', 'INSERT')
               and has_table_privilege('pgboss.job', 'UPDATE')
               and has_table_privilege('pgboss.job', 'DELETE')
         end as uses_job_tables
  from pg_roles r
  where r.rolname = current_user`;

/**
 * Why this role must not be used for `use`, or null if it is fine.
 *  - app (APP_DATABASE_URL): must be held back by row-level security.
 *  - jobs (JOBS_DATABASE_URL, pg-boss): the same, and must not reach the app's tables at
 *    all. Its jobs carry only ids; shop data is read through the app role in withShop().
 */
export function roleProblem(
  use: "app" | "jobs",
  role: RoleFacts | undefined,
): string | null {
  const variable = use === "app" ? "APP_DATABASE_URL" : "JOBS_DATABASE_URL";
  const fix =
    use === "app"
      ? "Use the restricted app_rw role"
      : "Use the restricted trimmings_jobs role";
  if (!role)
    return `${variable}: the database did not describe the connection's role. ${fix} (see README).`;
  if (role.superuser || role.bypass_rls || role.owns_app_tables) {
    return `${variable} connects as "${role.name}", which bypasses row-level security. ${fix} (see README).`;
  }
  if (use === "jobs" && role.reaches_app_tables) {
    return `${variable} connects as "${role.name}", which can reach the app's tables. ${fix} (see README).`;
  }
  // A queue that can't use its own tables never starts, but /healthz would still pass:
  // refuse here so the deploy fails instead of silently running with no jobs.
  if (use === "jobs" && !role.uses_job_tables) {
    return `${variable} connects as "${role.name}", which can't use pg-boss's tables. Run 'npm run migrate' as the owner (it creates them and grants access).`;
  }
  return null;
}
