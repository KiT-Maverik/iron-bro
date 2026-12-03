-- Forward-only upgrade. Back up database first; coordinate code deploy and migration.
-- Existing delivery UUIDs, report state and issuance counters are NOT changed.
BEGIN;
LOCK TABLE review_sessions IN ACCESS EXCLUSIVE MODE;
LOCK TABLE review_checks IN ACCESS EXCLUSIVE MODE;
ALTER TABLE review_sessions RENAME TO signal_deliveries;
ALTER TABLE review_checks RENAME COLUMN review_session_id TO signal_delivery_id;
CREATE TABLE review_profiles (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 name TEXT NOT NULL,
 description TEXT,
 config JSONB NOT NULL DEFAULT '{}'::jsonb,
 revision INTEGER NOT NULL DEFAULT 1,
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
 updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
 CONSTRAINT review_profiles_name_valid CHECK (length(btrim(name)) BETWEEN 1 AND 120),
 CONSTRAINT review_profiles_description_valid CHECK (description IS NULL OR length(btrim(description)) BETWEEN 1 AND 500),
 CONSTRAINT review_profiles_revision_positive CHECK (revision > 0),
 CONSTRAINT review_profiles_config_object CHECK (jsonb_typeof(config) = 'object')
);
CREATE UNIQUE INDEX review_profiles_owner_name_uq ON review_profiles(user_id, name);
CREATE INDEX review_profiles_owner_updated_idx ON review_profiles(user_id, updated_at);
CREATE TABLE review_sessions (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
 review_profile_id UUID REFERENCES review_profiles(id) ON DELETE SET NULL,
 profile_snapshot JSONB,
 name TEXT, description TEXT,
 created_tier TEXT NOT NULL DEFAULT 'free',
 status TEXT NOT NULL DEFAULT 'open',
 visibility TEXT NOT NULL DEFAULT 'private',
 share_token_hash TEXT,
 results_snapshot JSONB,
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
 updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
 completed_at TIMESTAMPTZ,
 CONSTRAINT logical_reviews_created_tier_valid CHECK (created_tier IN ('free','premium')),
 CONSTRAINT logical_reviews_status_valid CHECK (status IN ('open','completed','cancelled')),
 CONSTRAINT logical_reviews_visibility_valid CHECK (visibility IN ('private','unlisted')),
 CONSTRAINT logical_reviews_share_token_format CHECK (share_token_hash IS NULL OR share_token_hash ~ '^[a-f0-9]{64}$'),
 CONSTRAINT logical_reviews_name_valid CHECK (name IS NULL OR length(btrim(name)) BETWEEN 1 AND 120),
 CONSTRAINT logical_reviews_completed_at_consistent CHECK ((status = 'completed') = (completed_at IS NOT NULL))
);
CREATE INDEX logical_reviews_user_created_idx ON review_sessions(user_id,created_at);
CREATE INDEX logical_reviews_profile_id_idx ON review_sessions(review_profile_id);
CREATE UNIQUE INDEX logical_reviews_share_token_hash_uq ON review_sessions(share_token_hash);
ALTER TABLE signal_deliveries ADD COLUMN review_session_id UUID REFERENCES review_sessions(id) ON DELETE SET NULL;
ALTER TABLE signal_deliveries ADD COLUMN review_profile_id UUID REFERENCES review_profiles(id) ON DELETE SET NULL;
ALTER TABLE signal_deliveries ADD COLUMN selection_snapshot JSONB;
CREATE INDEX signal_deliveries_review_session_idx ON signal_deliveries(review_session_id);
CREATE INDEX signal_deliveries_review_profile_idx ON signal_deliveries(review_profile_id);
CREATE TABLE private_signal_sets (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 name TEXT NOT NULL, description TEXT,
 revision INTEGER NOT NULL DEFAULT 1,
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
 updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
 CONSTRAINT private_sets_name_valid CHECK (length(btrim(name)) BETWEEN 1 AND 120),
 CONSTRAINT private_sets_description_valid CHECK (description IS NULL OR length(btrim(description)) BETWEEN 1 AND 500),
 CONSTRAINT private_sets_revision_positive CHECK (revision > 0)
);
CREATE UNIQUE INDEX private_sets_owner_name_uq ON private_signal_sets(user_id,name);
CREATE INDEX private_sets_owner_updated_idx ON private_signal_sets(user_id,updated_at);
CREATE TABLE private_signal_set_members (
 set_id UUID NOT NULL REFERENCES private_signal_sets(id) ON DELETE CASCADE,
 signal_id TEXT NOT NULL REFERENCES signals(id) ON DELETE RESTRICT,
 PRIMARY KEY (set_id, signal_id)
);
CREATE INDEX private_set_members_signal_idx ON private_signal_set_members(signal_id);
CREATE TABLE review_ci_tokens (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 review_session_id UUID NOT NULL REFERENCES review_sessions(id) ON DELETE CASCADE,
 token_hash TEXT NOT NULL,
 expires_at TIMESTAMPTZ NOT NULL,
 revoked_at TIMESTAMPTZ,
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
 CONSTRAINT review_ci_tokens_hash_valid CHECK (token_hash ~ '^[a-f0-9]{64} have review_session_id NULL by design.
-- Free pending unique index remains attached to signal_deliveries.
-- Rollback requires maintenance backup: new review_sessions and review_profiles
-- cannot be safely merged back into per-delivery rows.
)
);
CREATE UNIQUE INDEX review_ci_tokens_hash_uq ON review_ci_tokens(token_hash);
CREATE INDEX review_ci_tokens_user_review_idx ON review_ci_tokens(user_id,review_session_id);
CREATE TABLE review_web_login_codes (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 code_hash TEXT NOT NULL,
 expires_at TIMESTAMPTZ NOT NULL,
 consumed_at TIMESTAMPTZ,
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
 CONSTRAINT review_web_login_code_hash_valid CHECK (code_hash ~ '^[a-f0-9]{64} have review_session_id NULL by design.
-- Free pending unique index remains attached to signal_deliveries.
-- Rollback requires maintenance backup: new review_sessions and review_profiles
-- cannot be safely merged back into per-delivery rows.
)
);
CREATE UNIQUE INDEX review_web_login_code_hash_uq ON review_web_login_codes(code_hash);
CREATE INDEX review_web_login_code_user_idx ON review_web_login_codes(user_id);
CREATE TABLE review_web_sessions (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
 token_hash TEXT NOT NULL,
 expires_at TIMESTAMPTZ NOT NULL,
 revoked_at TIMESTAMPTZ,
 created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
 CONSTRAINT review_web_session_token_hash_valid CHECK (token_hash ~ '^[a-f0-9]{64} have review_session_id NULL by design.
-- Free pending unique index remains attached to signal_deliveries.
-- Rollback requires maintenance backup: new review_sessions and review_profiles
-- cannot be safely merged back into per-delivery rows.
)
);
CREATE UNIQUE INDEX review_web_session_token_hash_uq ON review_web_sessions(token_hash);
CREATE INDEX review_web_session_user_idx ON review_web_sessions(user_id);
COMMIT;
-- Existing legacy deliveries have review_session_id NULL by design.
-- Free pending unique index remains attached to signal_deliveries.
-- Rollback requires maintenance backup: new review_sessions and review_profiles
-- cannot be safely merged back into per-delivery rows.
