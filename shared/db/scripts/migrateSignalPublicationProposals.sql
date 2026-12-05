-- Additive migration for existing databases; preserves all current catalog data.
-- Execute using psql -v ON_ERROR_STOP=1 with an explicitly configured DATABASE_URL.
BEGIN;
CREATE TABLE IF NOT EXISTS signal_publication_proposals (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    reporter_profile_user_id uuid REFERENCES reporter_profiles(user_id) ON DELETE SET NULL,
    signal_id uuid REFERENCES signals(id) ON DELETE RESTRICT,
    signal_proposal_id uuid REFERENCES signal_proposals(id) ON DELETE RESTRICT,
    publication jsonb NOT NULL,
    relevance text NOT NULL,
    locator text,
    status text NOT NULL DEFAULT 'pending',
    idempotency_key uuid NOT NULL,
    payload_hash text NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    reviewed_at timestamptz,
    CONSTRAINT signal_pub_proposals_exactly_one_target CHECK ((signal_id IS NULL) <> (signal_proposal_id IS NULL)),
    CONSTRAINT signal_pub_proposals_status_valid CHECK (status IN ('pending', 'approved', 'rejected')),
    CONSTRAINT signal_pub_proposals_review_consistent CHECK ((status = 'pending' AND reviewed_at IS NULL) OR (status <> 'pending' AND reviewed_at IS NOT NULL)),
    CONSTRAINT signal_pub_proposals_pub_object CHECK (jsonb_typeof(publication) = 'object'),
    CONSTRAINT signal_pub_proposals_relevance_valid CHECK (char_length(btrim(relevance)) BETWEEN 20 AND 3000),
    CONSTRAINT signal_pub_proposals_locator_valid CHECK (locator IS NULL OR char_length(btrim(locator)) BETWEEN 1 AND 500),
    CONSTRAINT signal_pub_proposals_hash_valid CHECK (payload_hash ~ '^[a-f0-9]{64}$'),
    CONSTRAINT signal_pub_proposals_credit_owner CHECK (reporter_profile_user_id IS NULL OR reporter_profile_user_id = user_id)
);
CREATE UNIQUE INDEX IF NOT EXISTS signal_pub_proposals_user_retry_uq ON signal_publication_proposals(user_id, idempotency_key);
CREATE INDEX IF NOT EXISTS signal_pub_proposals_status_created_idx ON signal_publication_proposals(status, created_at);
CREATE INDEX IF NOT EXISTS signal_pub_proposals_signal_idx ON signal_publication_proposals(signal_id);
CREATE INDEX IF NOT EXISTS signal_pub_proposals_proposal_idx ON signal_publication_proposals(signal_proposal_id);
CREATE INDEX IF NOT EXISTS signal_pub_proposals_user_created_idx ON signal_publication_proposals(user_id, created_at);
COMMIT;
