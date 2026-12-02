-- The job queue (pg-boss) connects as its own role, trimmings_jobs (JOBS_DATABASE_URL),
-- which can use the pgboss schema and nothing else: no shop tables, no Session tokens.
-- Before this it connected as the owner, which skips row-level security.
--
-- One-time, before deploying, as an admin role (the password must not live in git):
--   create role trimmings_jobs login password '...' nosuperuser nobypassrls;
--   grant connect on database trimmings to trimmings_jobs;
--
-- pg-boss's own tables are created and upgraded by the owner before each deploy
-- (scripts/migrate-jobs.mjs, after `prisma migrate deploy`), which then calls
-- grant_jobs_role() so tables added by a newer pg-boss are covered too. On a fresh
-- database the pgboss schema doesn't exist yet when this runs, so it does nothing here.

-- init only revoked this when app_rw existed. No other role may map domains to shop ids.
REVOKE EXECUTE ON FUNCTION resolve_shop(text) FROM PUBLIC;

-- Runs as the caller (the owner), not SECURITY DEFINER. Returns false if the role or
-- the pgboss schema is missing, so the deploy script can say so.
CREATE FUNCTION grant_jobs_role() RETURNS boolean
  LANGUAGE plpgsql AS
$$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'trimmings_jobs')
     OR NOT EXISTS (SELECT 1 FROM pg_namespace WHERE nspname = 'pgboss') THEN
    RETURN false;
  END IF;
  -- DML only. No CREATE: queues use the shared job table (never `partition: true`,
  -- which makes a table per queue), and REINDEX is turned off in the app.
  GRANT USAGE ON SCHEMA pgboss TO trimmings_jobs;
  GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA pgboss TO trimmings_jobs;
  GRANT USAGE, SELECT, UPDATE ON ALL SEQUENCES IN SCHEMA pgboss TO trimmings_jobs;
  GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA pgboss TO trimmings_jobs;
  -- Anything the owner creates in pgboss later is covered without waiting for a re-grant.
  ALTER DEFAULT PRIVILEGES IN SCHEMA pgboss
    GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO trimmings_jobs;
  ALTER DEFAULT PRIVILEGES IN SCHEMA pgboss
    GRANT USAGE, SELECT, UPDATE ON SEQUENCES TO trimmings_jobs;
  RETURN true;
END
$$;

REVOKE EXECUTE ON FUNCTION grant_jobs_role() FROM PUBLIC;

SELECT grant_jobs_role();
