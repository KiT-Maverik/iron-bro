-- Convert the scoped Superuser allowlist to a native PostgreSQL enum.
-- Run AFTER migrateOwnerSuperuserScopes.sql on existing databases.
-- Preserves valid per-session scopes and OTP scopes, including the new review permissions.
-- Unknown text values abort the migration; never coerce unknown privileges into valid ones.
BEGIN;

DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'owner_superuser_scope') THEN
        CREATE TYPE owner_superuser_scope AS ENUM (
            'password:change',
            'api-key:generate',
            'api-key:rotate',
            'api-key:revoke',
            'reviews:anonymization',
            'reviews:delete',
            'reviews:safeguards'
        );
    END IF;
END $$;

-- An existing earlier version of this migration may have expanded text[] CHECKs.
-- Drop both versions before converting their underlying columns.
ALTER TABLE meatbag_sessions
    DROP CONSTRAINT IF EXISTS meatbag_sessions_stepup_scopes_valid;
ALTER TABLE meatbag_login_otps
    DROP CONSTRAINT IF EXISTS meatbag_login_otps_scopes_valid;

ALTER TABLE meatbag_sessions
    ALTER COLUMN stepup_scopes DROP DEFAULT,
    ALTER COLUMN stepup_scopes TYPE owner_superuser_scope[]
        USING stepup_scopes::owner_superuser_scope[],
    ALTER COLUMN stepup_scopes SET DEFAULT ARRAY[]::owner_superuser_scope[];

ALTER TABLE meatbag_login_otps
    ALTER COLUMN scopes DROP DEFAULT,
    ALTER COLUMN scopes TYPE owner_superuser_scope[]
        USING scopes::owner_superuser_scope[],
    ALTER COLUMN scopes SET DEFAULT ARRAY[]::owner_superuser_scope[];

-- The enum enforces membership. Preserve the independent purpose/step-up invariants.
ALTER TABLE meatbag_sessions
    ADD CONSTRAINT meatbag_sessions_stepup_scopes_valid
    CHECK (stepup_at IS NOT NULL OR cardinality(stepup_scopes) = 0);
ALTER TABLE meatbag_login_otps
    ADD CONSTRAINT meatbag_login_otps_scopes_valid
    CHECK (purpose = 'stepup' OR cardinality(scopes) = 0);

COMMIT;
