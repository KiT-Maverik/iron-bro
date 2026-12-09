-- Forward-only additive bootstrap for legacy installations that predate agent
-- platform feedback. Keep owner-linked feedback private, without reporter profiles.
BEGIN;
CREATE TABLE IF NOT EXISTS platform_feedback (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type text NOT NULL,
    status text NOT NULL DEFAULT 'new',
    message text NOT NULL,
    message_hash text NOT NULL,
    idempotency_key uuid NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT platform_feedback_type_valid CHECK (type IN ('bug', 'problem', 'feature_request')),
    CONSTRAINT platform_feedback_status_valid CHECK (status IN ('new', 'in_review', 'resolved', 'dismissed')),
    CONSTRAINT platform_feedback_message_length_valid CHECK (char_length(btrim(message)) BETWEEN 20 AND 5000),
    CONSTRAINT platform_feedback_hash_valid CHECK (message_hash ~ '^[a-f0-9]{64}$')
);
CREATE UNIQUE INDEX IF NOT EXISTS platform_feedback_user_idempotency_uq ON platform_feedback (user_id, idempotency_key);
CREATE INDEX IF NOT EXISTS platform_feedback_user_created_idx ON platform_feedback (user_id, created_at);
CREATE INDEX IF NOT EXISTS platform_feedback_user_hash_created_idx ON platform_feedback (user_id, type, message_hash, created_at);
CREATE INDEX IF NOT EXISTS platform_feedback_status_created_idx ON platform_feedback (status, created_at);
COMMIT;
