-- Forward-only, transactional upgrade. Apply AFTER prior Iron Bro 2.0 migrations.
-- psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f shared/db/scripts/migrateReviewLifecycleIntents.sql
-- This table contains no withheld findings, notes, technology values or identities.
BEGIN;
CREATE TABLE review_lifecycle_intents (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    review_session_id uuid REFERENCES review_sessions(id) ON DELETE CASCADE,
    signal_delivery_id uuid REFERENCES signal_deliveries(id) ON DELETE CASCADE,
    kind text NOT NULL,
    idempotency_key uuid NOT NULL,
    payload_fingerprint text NOT NULL,
    scope_fingerprint text NOT NULL,
    state text NOT NULL,
    affected_count integer NOT NULL,
    scope_paths jsonb NOT NULL DEFAULT '[]'::jsonb,
    created_at timestamptz NOT NULL DEFAULT now(),
    accepted_at timestamptz,
    CONSTRAINT review_lifecycle_intents_kind_valid CHECK (kind IN ('ordinary-withheld','early-close')),
    CONSTRAINT review_lifecycle_intents_state_valid CHECK (state IN ('warned','accepted')),
    CONSTRAINT review_lifecycle_intents_payload_hash_valid CHECK (payload_fingerprint ~ '^[a-f0-9]{64}$'),
    CONSTRAINT review_lifecycle_intents_scope_hash_valid CHECK (scope_fingerprint ~ '^[a-f0-9]{64}$'),
    CONSTRAINT review_lifecycle_intents_affected_count_valid CHECK (affected_count > 0),
    CONSTRAINT review_lifecycle_intents_scope_paths_array CHECK (jsonb_typeof(scope_paths) = 'array'),
    CONSTRAINT review_lifecycle_intents_target_valid CHECK (
        (kind = 'ordinary-withheld' AND signal_delivery_id IS NOT NULL) OR
        (kind = 'early-close' AND review_session_id IS NOT NULL AND signal_delivery_id IS NULL)
    ),
    CONSTRAINT review_lifecycle_intents_accepted_at_valid CHECK (
        (state = 'accepted') = (accepted_at IS NOT NULL)
    )
);
CREATE UNIQUE INDEX review_lifecycle_intents_user_key_uq
  ON review_lifecycle_intents(user_id, idempotency_key);
CREATE INDEX review_lifecycle_intents_report_scope_idx
  ON review_lifecycle_intents(user_id, signal_delivery_id, scope_fingerprint, state);
CREATE INDEX review_lifecycle_intents_close_scope_idx
  ON review_lifecycle_intents(user_id, review_session_id, scope_fingerprint, state);
COMMIT;
