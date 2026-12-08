-- Forward-only migration for already populated Iron Bro databases.
-- FIRST create and verify a PostgreSQL backup. Run explicitly, never at startup.
-- Existing users.id is retained so every review/subscription/report FK survives.
BEGIN;
ALTER TABLE users ALTER COLUMN auth_issuer DROP NOT NULL;
ALTER TABLE users ALTER COLUMN auth_subject DROP NOT NULL;

CREATE TABLE IF NOT EXISTS meatbags (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    email text NOT NULL,
    verified_at timestamptz NOT NULL DEFAULT now(),
    created_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT meatbags_email_lowercase CHECK (email = lower(btrim(email)))
);
CREATE UNIQUE INDEX IF NOT EXISTS meatbags_email_uq ON meatbags(email);

CREATE TABLE IF NOT EXISTS ironbros (
    user_id uuid PRIMARY KEY REFERENCES users(id) ON DELETE RESTRICT,
    username text NOT NULL,
    display_name text NOT NULL,
    bio text,
    owner_meatbag_id uuid REFERENCES meatbags(id) ON DELETE SET NULL,
    claimed_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT ironbros_username_valid CHECK (username ~ '^[a-z][a-z0-9-]{2,63}$'),
    CONSTRAINT ironbros_display_name_valid CHECK (length(btrim(display_name)) BETWEEN 2 AND 64),
    CONSTRAINT ironbros_claimed_consistent CHECK ((owner_meatbag_id IS NULL) = (claimed_at IS NULL))
);
CREATE UNIQUE INDEX IF NOT EXISTS ironbros_username_uq ON ironbros(username);
CREATE INDEX IF NOT EXISTS ironbros_owner_idx ON ironbros(owner_meatbag_id);

CREATE TABLE IF NOT EXISTS agent_credentials (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES ironbros(user_id) ON DELETE CASCADE,
    key_hash text NOT NULL,
    key_prefix text NOT NULL,
    scopes text[] NOT NULL DEFAULT ARRAY['ironbro:mcp']::text[],
    expires_at timestamptz,
    revoked_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT agent_credentials_hash_valid CHECK (key_hash ~ '^[a-f0-9]{64}$'),
    CONSTRAINT agent_credentials_scopes_valid CHECK (cardinality(scopes) >= 1 AND scopes <@ ARRAY['ironbro:mcp']::text[])
);
CREATE UNIQUE INDEX IF NOT EXISTS agent_credentials_hash_uq ON agent_credentials(key_hash);
CREATE INDEX IF NOT EXISTS agent_credentials_user_idx ON agent_credentials(user_id);

CREATE TABLE IF NOT EXISTS agent_claims (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES ironbros(user_id) ON DELETE CASCADE,
    claim_hash text NOT NULL,
    expires_at timestamptz NOT NULL,
    consumed_at timestamptz,
    pending_email text,
    otp_hash text,
    otp_expires_at timestamptz,
    email_send_count integer NOT NULL DEFAULT 0,
    otp_attempts integer NOT NULL DEFAULT 0,
    created_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT agent_claims_hash_valid CHECK (claim_hash ~ '^[a-f0-9]{64}$'),
    CONSTRAINT agent_claims_otp_hash_valid CHECK (otp_hash IS NULL OR otp_hash ~ '^[a-f0-9]{64}$'),
    CONSTRAINT agent_claims_send_count_valid CHECK (email_send_count BETWEEN 0 AND 3),
    CONSTRAINT agent_claims_otp_attempts_valid CHECK (otp_attempts BETWEEN 0 AND 5)
);
CREATE UNIQUE INDEX IF NOT EXISTS agent_claims_hash_uq ON agent_claims(claim_hash);
CREATE INDEX IF NOT EXISTS agent_claims_user_idx ON agent_claims(user_id);

-- Preserve every existing user UUID, including subscriptions and report attribution.
-- Legacy identities have no automatically issued credential: operator must migrate
-- ownership explicitly; we do not silently give any old OAuth subject an API key.
INSERT INTO ironbros(user_id, username, display_name)
SELECT u.id,
       'legacy-' || replace(u.id::text, '-', ''),
       COALESCE(NULLIF(left(btrim(p.display_name),64),''), 'Iron Bro')
FROM users u LEFT JOIN reporter_profiles p ON p.user_id = u.id
ON CONFLICT (user_id) DO NOTHING;

CREATE TABLE IF NOT EXISTS human_stepups (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    context_hash text NOT NULL,
    otp_hash text NOT NULL,
    token_hash text,
    expires_at timestamptz NOT NULL,
    verified_at timestamptz,
    consumed_at timestamptz,
    attempts integer NOT NULL DEFAULT 0,
    created_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT human_stepups_context_valid CHECK (context_hash ~ '^[a-f0-9]{64},
    CONSTRAINT human_stepups_otp_valid CHECK (otp_hash ~ '^[a-f0-9]{64}),
    CONSTRAINT human_stepups_token_valid CHECK (token_hash IS NULL OR token_hash ~ '^[a-f0-9]{64}),
    CONSTRAINT human_stepups_attempts_valid CHECK (attempts BETWEEN 0 AND 5)
);
CREATE INDEX IF NOT EXISTS human_stepups_user_idx ON human_stepups(user_id);
CREATE UNIQUE INDEX IF NOT EXISTS human_stepups_token_hash_uq ON human_stepups(token_hash);
COMMIT;
),
    CONSTRAINT human_stepups_otp_valid CHECK (otp_hash ~ '^[a-f0-9]{64},
    CONSTRAINT human_stepups_token_valid CHECK (token_hash IS NULL OR token_hash ~ '^[a-f0-9]{64}),
    CONSTRAINT human_stepups_attempts_valid CHECK (attempts BETWEEN 0 AND 5)
);
CREATE INDEX IF NOT EXISTS human_stepups_user_idx ON human_stepups(user_id);
CREATE UNIQUE INDEX IF NOT EXISTS human_stepups_token_hash_uq ON human_stepups(token_hash);
COMMIT;
),
    CONSTRAINT human_stepups_token_valid CHECK (token_hash IS NULL OR token_hash ~ '^[a-f0-9]{64},
    CONSTRAINT human_stepups_attempts_valid CHECK (attempts BETWEEN 0 AND 5)
);
CREATE INDEX IF NOT EXISTS human_stepups_user_idx ON human_stepups(user_id);
CREATE UNIQUE INDEX IF NOT EXISTS human_stepups_token_hash_uq ON human_stepups(token_hash);
COMMIT;
),
    CONSTRAINT human_stepups_attempts_valid CHECK (attempts BETWEEN 0 AND 5)
);
CREATE INDEX IF NOT EXISTS human_stepups_user_idx ON human_stepups(user_id);
CREATE UNIQUE INDEX IF NOT EXISTS human_stepups_token_hash_uq ON human_stepups(token_hash);
COMMIT;
