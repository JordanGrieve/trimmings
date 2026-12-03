-- Local development only: compose.yaml runs this once, when its volume is empty. It
-- creates the production-shaped database and roles from db/roles.sql. These passwords
-- are placeholders for a database that listens only on this machine; never use them
-- anywhere else.
\set owner_password 'local-only-owner'
\set app_password 'local-only-app'
\set jobs_password 'local-only-jobs'
\i /trimmings/roles.sql
