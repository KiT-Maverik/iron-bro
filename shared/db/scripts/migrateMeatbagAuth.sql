-- PR #248: forward-only, additive. Applies to populated databases; no existing identity changes.
BEGIN;
CREATE TABLE IF NOT EXISTS meatbag_passwords (
    meatbag_id uuid PRIMARY KEY REFERENCES meatbags(id) ON DELETE CASCADE,
    password_hash text NOT NULL,
    changed_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT meatbag_password_hash_format CHECK (password_hash LIKE '$argon2id$%')
);
CREATE TABLE IF NOT EXISTS meatbag_sessions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    meatbag_id uuid NOT NULL REFERENCES meatbags(id) ON DELETE CASCADE,
    token_hash text NOT NULL,
    expires_at timestamptz NOT NULL,
    stepup_at timestamptz,
    revoked_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT meatbag_sessions_hash_valid CHECK (token_hash ~ '^[a-f0-9]{64}$')
);
CREATE UNIQUE INDEX IF NOT EXISTS meatbag_sessions_hash_uq ON meatbag_sessions(token_hash);
CREATE INDEX IF NOT EXISTS meatbag_sessions_owner_idx ON meatbag_sessions(meatbag_id);
CREATE TABLE IF NOT EXISTS meatbag_login_otps (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    email_hash text NOT NULL,
    meatbag_id uuid REFERENCES meatbags(id) ON DELETE CASCADE,
    session_id uuid REFERENCES meatbag_sessions(id) ON DELETE CASCADE,
    purpose text NOT NULL,
    otp_hash text NOT NULL,
    expires_at timestamptz NOT NULL,
    attempts integer NOT NULL DEFAULT 0,
    consumed_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT meatbag_login_otps_email_hash_valid CHECK (email_hash ~ '^[a-f0-9]{64}$'),
    CONSTRAINT meatbag_login_otps_otp_hash_valid CHECK (otp_hash ~ '^[a-f0-9]{64}$'),
    CONSTRAINT meatbag_login_otps_attempts_valid CHECK (attempts BETWEEN 0 AND 5),
    CONSTRAINT meatbag_login_otps_purpose_valid CHECK (purpose IN ('login', 'stepup'))
);
CREATE INDEX IF NOT EXISTS meatbag_login_otps_email_idx ON meatbag_login_otps(email_hash, created_at);
CREATE TABLE IF NOT EXISTS meatbag_auth_rates (
    key_hash text PRIMARY KEY,
    attempts integer NOT NULL DEFAULT 0,
    window_start timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT meatbag_auth_rates_key_valid CHECK (key_hash ~ '^[a-f0-9]{64}$'),
    CONSTRAINT meatbag_auth_rates_attempts_valid CHECK (attempts BETWEEN 0 AND 100000)
);
CREATE TABLE IF NOT EXISTS agent_web_sessions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    ironbro_id uuid NOT NULL REFERENCES ironbros(user_id) ON DELETE CASCADE,
    credential_id uuid NOT NULL REFERENCES agent_credentials(id) ON DELETE CASCADE,
    token_hash text NOT NULL,
    expires_at timestamptz NOT NULL,
    revoked_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT agent_web_sessions_hash_valid CHECK (token_hash ~ '^[a-f0-9]{64}$')
);
CREATE UNIQUE INDEX IF NOT EXISTS agent_web_sessions_hash_uq ON agent_web_sessions(token_hash);
CREATE INDEX IF NOT EXISTS agent_web_sessions_ironbro_idx ON agent_web_sessions(ironbro_id);
CREATE TABLE IF NOT EXISTS meatbag_auth_mail_outbox (
    challenge_id uuid PRIMARY KEY REFERENCES meatbag_login_otps(id) ON DELETE CASCADE,
    meatbag_id uuid REFERENCES meatbags(id) ON DELETE CASCADE,
    encrypted_message text NOT NULL,
    expires_at timestamptz NOT NULL,
    next_attempt_at timestamptz NOT NULL DEFAULT now(),
    lease_until timestamptz NOT NULL DEFAULT now(),
    attempts integer NOT NULL DEFAULT 0,
    sent_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT meatbag_auth_outbox_attempts_valid CHECK (attempts BETWEEN 0 AND 3)
);
CREATE INDEX IF NOT EXISTS meatbag_auth_outbox_ready_idx
    ON meatbag_auth_mail_outbox(next_attempt_at);
COMMIT;
