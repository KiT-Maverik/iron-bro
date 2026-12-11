-- Separate, opt-in administrative role for a local disposable database.
-- Do not combine this role with iron_bro_curator. Production use requires
-- the explicit operator override and independently reviewed SQL credentials.
\set ON_ERROR_STOP on
\if :{?DB_CURATOR_ALLOW_NONLOCAL_DATABASE}
\else
\set DB_CURATOR_ALLOW_NONLOCAL_DATABASE 0
\endif
SELECT set_config('iron_bro.curator_allow_nonlocal', :'DB_CURATOR_ALLOW_NONLOCAL_DATABASE', false);
DO $$
BEGIN
    IF current_setting('iron_bro.curator_allow_nonlocal', true) IS DISTINCT FROM '1' THEN
        IF current_database() ~* '(prod|staging|release)' THEN
            RAISE EXCEPTION 'Access admin grants are forbidden on production/staging databases without explicit opt-in';
        END IF;
        IF inet_server_addr() IS NOT NULL
           AND inet_server_addr() NOT IN ('127.0.0.1'::inet, '::1'::inet) THEN
            RAISE EXCEPTION 'Access admin grants require loopback or explicit opt-in';
        END IF;
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'iron_bro_access_admin') THEN
        CREATE ROLE iron_bro_access_admin LOGIN;
    END IF;
END;
$$;

SELECT format('GRANT CONNECT ON DATABASE %I TO iron_bro_access_admin', current_database()) \gexec
GRANT USAGE ON SCHEMA public TO iron_bro_access_admin;

-- Remove any direct permissions from a reused role before applying the minimal set.
REVOKE ALL ON ALL TABLES IN SCHEMA public FROM iron_bro_access_admin;

-- The no-op UPDATE to users.created_at is required for the same MVCC admission
-- protocol as contribution.service.ts; no identity fields are editable.
GRANT SELECT (id, created_at) ON users TO iron_bro_access_admin;
GRANT UPDATE (created_at) ON users TO iron_bro_access_admin;

GRANT SELECT (user_id, expires_at) ON contribution_restrictions TO iron_bro_access_admin;
GRANT INSERT (user_id, expires_at) ON contribution_restrictions TO iron_bro_access_admin;
GRANT UPDATE (expires_at) ON contribution_restrictions TO iron_bro_access_admin;
GRANT DELETE ON contribution_restrictions TO iron_bro_access_admin;

-- Set password interactively afterwards with: \password iron_bro_access_admin
-- Never grant this role membership in iron_bro_curator or vice versa.
