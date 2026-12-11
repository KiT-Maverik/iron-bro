-- Forward-only, data-preserving addition of OTP-bound Superuser Mode scopes.
-- Run once on existing databases after migrateMeatbagAuth.sql; do not modify historical migrations.
-- Existing step-up sessions get empty scopes, so they must re-verify to gain scoped privileges.
BEGIN;
ALTER TABLE meatbag_sessions
    ADD COLUMN stepup_scopes text[] NOT NULL DEFAULT ARRAY[]::text[];
ALTER TABLE meatbag_login_otps
    ADD COLUMN scopes text[] NOT NULL DEFAULT ARRAY[]::text[];
ALTER TABLE meatbag_sessions
    ADD CONSTRAINT meatbag_sessions_stepup_scopes_valid
    CHECK (stepup_scopes <@ ARRAY['password:change','api-key:generate','api-key:rotate','api-key:revoke']::text[]
           AND (stepup_at IS NOT NULL OR cardinality(stepup_scopes) = 0));
ALTER TABLE meatbag_login_otps
    ADD CONSTRAINT meatbag_login_otps_scopes_valid
    CHECK (scopes <@ ARRAY['password:change','api-key:generate','api-key:rotate','api-key:revoke']::text[]
           AND (purpose = 'stepup' OR cardinality(scopes) = 0));
COMMIT;
