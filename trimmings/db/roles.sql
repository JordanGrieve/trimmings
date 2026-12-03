-- The database and its three roles, as production has them (ENGINEERING.md §8). This
-- file is the only copy of this SQL: production and the local database both use it.
--
-- Run once, as an admin role, with psql. Passwords come in as psql variables so none
-- lives in git:
--   psql "<admin connection>" -v ON_ERROR_STOP=1 -v owner_password=… \
--        -v app_password=… -v jobs_password=… -f db/roles.sql
-- Locally, compose.yaml runs it through db/local-init.sql with placeholder passwords.
--
-- Use SQL, not a host's console: some hosts' console-created roles can bypass RLS.
-- trimmings_owner owns everything and runs only `npm run migrate`; the app runs as
-- app_rw (held back by RLS), the job queue as trimmings_jobs (pgboss schema only).
create role trimmings_owner login password :'owner_password' nosuperuser nobypassrls;
create role app_rw login password :'app_password' nosuperuser nobypassrls;
create role trimmings_jobs login password :'jobs_password' nosuperuser nobypassrls;
create database trimmings owner trimmings_owner template template0 locale 'C.UTF-8';
revoke all on database trimmings from public;
grant connect on database trimmings to app_rw, trimmings_jobs;
