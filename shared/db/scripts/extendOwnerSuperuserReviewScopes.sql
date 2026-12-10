-- Forward-only expansion of Superuser Mode permissions for review privacy settings.
-- Only text[] CHECK constraints change: no PostgreSQL enum type or existing values are renamed.
BEGIN;
ALTER TABLE meatbag_sessions DROP CONSTRAINT IF EXISTS meatbag_sessions_stepup_scopes_valid;
ALTER TABLE meatbag_sessions
    ADD CONSTRAINT meatbag_sessions_stepup_scopes_valid
    CHECK (
        stepup_scopes <@ ARRAY[
            'password:change', 'api-key:generate', 'api-key:rotate', 'api-key:revoke',
            'reviews:anonymization', 'reviews:safeguards'
        ]::text[]
        AND (stepup_at IS NOT NULL OR cardinality(stepup_scopes) = 0)
    );

ALTER TABLE meatbag_login_otps DROP CONSTRAINT IF EXISTS meatbag_login_otps_scopes_valid;
ALTER TABLE meatbag_login_otps
    ADD CONSTRAINT meatbag_login_otps_scopes_valid
    CHECK (
        scopes <@ ARRAY[
            'password:change', 'api-key:generate', 'api-key:rotate', 'api-key:revoke',
            'reviews:anonymization', 'reviews:safeguards'
        ]::text[]
        AND (purpose = 'stepup' OR cardinality(scopes) = 0)
    );
COMMIT;
