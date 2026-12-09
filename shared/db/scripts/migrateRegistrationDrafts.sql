-- Explicit, forward-only registration V2 migration. Compatible with populated V1 DBs.
-- Existing users, ironbros, credentials, agent_claims and registration_flows remain untouched.
-- Always back up production PostgreSQL. Never use db:push on a populated database.
BEGIN;
CREATE TABLE IF NOT EXISTS registration_drafts (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    access_hash text NOT NULL,
    source text NOT NULL,
    username text NOT NULL,
    display_name text NOT NULL,
    bio text,
    email_ciphertext text,
    email_lookup_hash text,
    otp_hash text,
    otp_expires_at timestamptz,
    otp_attempts integer NOT NULL DEFAULT 0,
    email_send_count integer NOT NULL DEFAULT 0,
    email_last_attempt_at timestamptz,
    email_started_at timestamptz,
    email_verified_at timestamptz,
    x_started_at timestamptz,
    x_verified_at timestamptz,
    x_post_id text,
    x_author_id text,
    x_attempts integer NOT NULL DEFAULT 0,
    x_reserved_post_id text,
    x_reserved_until timestamptz,
    activated_user_id uuid,
    activated_meatbag_id uuid,
    completed_at timestamptz,
    activation_envelope text,
    delivery_expires_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now(),
    expires_at timestamptz NOT NULL,
    CONSTRAINT registration_drafts_source_valid CHECK (source IN ('web', 'mcp')),
    CONSTRAINT registration_drafts_username_valid CHECK (username ~ '^[a-z][a-z0-9-]{2,63}$'),
    CONSTRAINT registration_drafts_display_valid CHECK (length(btrim(display_name)) BETWEEN 2 AND 64),
    CONSTRAINT registration_drafts_access_hash_valid CHECK (access_hash ~ '^[a-f0-9]{64}$'),
    CONSTRAINT registration_drafts_email_attempts_valid CHECK (otp_attempts BETWEEN 0 AND 5 AND email_send_count BETWEEN 0 AND 7),
    CONSTRAINT registration_drafts_x_attempts_valid CHECK (x_attempts BETWEEN 0 AND 5),
    CONSTRAINT registration_drafts_x_requires_email CHECK (x_verified_at IS NULL OR email_verified_at IS NOT NULL),
    CONSTRAINT registration_drafts_completed_requires_x CHECK (completed_at IS NULL OR x_verified_at IS NOT NULL),
    CONSTRAINT registration_drafts_delivery_valid CHECK (activation_envelope IS NULL OR (completed_at IS NOT NULL AND delivery_expires_at IS NOT NULL)),
    CONSTRAINT registration_drafts_ttl_valid CHECK (expires_at = created_at + interval '1 hour')
);
CREATE UNIQUE INDEX IF NOT EXISTS registration_drafts_access_hash_uq ON registration_drafts(access_hash);
CREATE INDEX IF NOT EXISTS registration_drafts_expiry_idx ON registration_drafts(expires_at);
CREATE INDEX IF NOT EXISTS registration_drafts_delivery_expiry_idx ON registration_drafts(delivery_expires_at);

CREATE TABLE IF NOT EXISTS registration_used_x_posts (
    post_id text PRIMARY KEY,
    verified_at timestamptz NOT NULL DEFAULT now()
);
-- Preserve V1 post identifiers so a V1 public post cannot validate a V2 draft.
INSERT INTO registration_used_x_posts(post_id)
SELECT DISTINCT x_post_id FROM registration_flows WHERE x_post_id IS NOT NULL
ON CONFLICT (post_id) DO NOTHING;

CREATE TABLE IF NOT EXISTS registration_funnel_daily (
    day date NOT NULL,
    source text NOT NULL,
    started integer NOT NULL DEFAULT 0,
    email_verified integer NOT NULL DEFAULT 0,
    x_verified integer NOT NULL DEFAULT 0,
    completed integer NOT NULL DEFAULT 0,
    x_lookups integer NOT NULL DEFAULT 0,
    expired integer NOT NULL DEFAULT 0,
    CONSTRAINT registration_funnel_daily_pk PRIMARY KEY (day, source),
    CONSTRAINT registration_funnel_daily_source_valid CHECK (source IN ('web', 'mcp')),
    CONSTRAINT registration_funnel_daily_nonnegative CHECK (started >= 0 AND email_verified >= 0 AND x_verified >= 0 AND completed >= 0 AND expired >= 0 AND x_lookups >= 0)
);
CREATE TABLE IF NOT EXISTS registration_actions (
    key_hash text PRIMARY KEY,
    operation text NOT NULL,
    payload_hash text NOT NULL,
    draft_id uuid,
    state text NOT NULL,
    result_ciphertext text,
    result_error_code text,
    result_error_status integer,
    created_at timestamptz NOT NULL DEFAULT now(),
    expires_at timestamptz NOT NULL,
    CONSTRAINT registration_actions_key_hash_valid CHECK (key_hash ~ '^[a-f0-9]{64}$'),
    CONSTRAINT registration_actions_payload_hash_valid CHECK (payload_hash ~ '^[a-f0-9]{64}$'),
    CONSTRAINT registration_actions_state_valid CHECK (state IN ('pending','completed'))
);
CREATE INDEX IF NOT EXISTS registration_actions_draft_idx ON registration_actions(draft_id);
CREATE INDEX IF NOT EXISTS registration_actions_expiry_idx ON registration_actions(expires_at);
COMMIT;
