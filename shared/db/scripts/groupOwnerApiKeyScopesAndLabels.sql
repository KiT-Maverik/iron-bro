-- Forward-only migration for named API keys and one grouped superuser permission.
-- Existing key secrets and revocation state are untouched. Legacy key permissions
-- are discarded rather than widened into api-key:manage; re-verification required.
BEGIN;

ALTER TABLE agent_credentials ADD COLUMN label text NOT NULL DEFAULT 'API key';
WITH numbered AS (
    SELECT id, row_number() OVER (PARTITION BY user_id ORDER BY created_at, id) AS ordinal
    FROM agent_credentials
)
UPDATE agent_credentials AS credential
SET label = 'API key ' || numbered.ordinal
FROM numbered WHERE numbered.id = credential.id;
ALTER TABLE agent_credentials
    ADD CONSTRAINT agent_credentials_label_valid
    CHECK (char_length(label) BETWEEN 1 AND 80 AND label = btrim(label) AND label !~ '[[:cntrl:]]');

ALTER TABLE meatbag_sessions ALTER COLUMN stepup_scopes DROP DEFAULT;
ALTER TABLE meatbag_login_otps ALTER COLUMN scopes DROP DEFAULT;
ALTER TYPE owner_superuser_scope RENAME TO owner_superuser_scope_legacy;
CREATE TYPE owner_superuser_scope AS ENUM (
    'password:change',
    'email:change',
    'api-key:manage',
    'reviews:anonymization',
    'reviews:delete',
    'reviews:safeguards'
);
ALTER TABLE meatbag_sessions
    ALTER COLUMN stepup_scopes TYPE owner_superuser_scope[] USING
        array_remove(array_remove(array_remove(stepup_scopes::text[], 'api-key:generate'), 'api-key:rotate'), 'api-key:revoke')::owner_superuser_scope[],
    ALTER COLUMN stepup_scopes SET DEFAULT ARRAY[]::owner_superuser_scope[];
ALTER TABLE meatbag_login_otps
    ALTER COLUMN scopes TYPE owner_superuser_scope[] USING
        array_remove(array_remove(array_remove(scopes::text[], 'api-key:generate'), 'api-key:rotate'), 'api-key:revoke')::owner_superuser_scope[],
    ALTER COLUMN scopes SET DEFAULT ARRAY[]::owner_superuser_scope[];
DROP TYPE owner_superuser_scope_legacy;
COMMIT;
