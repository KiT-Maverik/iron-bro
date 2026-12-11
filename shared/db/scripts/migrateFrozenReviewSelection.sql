-- Additive, forward-only migration for existing populated databases after #125.
-- Review before executing; NEVER run db:init:fresh on user data.
-- Usage: psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f shared/db/scripts/migrateFrozenReviewSelection.sql
-- Deliberately non-idempotent: a second run or schema drift fails, rather than hiding errors.
BEGIN;

ALTER TABLE review_sessions
    ADD COLUMN selection_snapshot jsonb,
    ADD COLUMN batch_size integer NOT NULL DEFAULT 10,
    ADD COLUMN creation_key uuid,
    ADD COLUMN creation_fingerprint text,
    ADD COLUMN selection_limit integer,
    ADD COLUMN selection_count integer NOT NULL DEFAULT 0,
    ADD COLUMN next_position integer NOT NULL DEFAULT 0;

CREATE UNIQUE INDEX logical_reviews_creation_key_uq ON review_sessions(user_id, creation_key);
-- Only newly frozen reviews are indexed: pre-existing legacy open sessions are
-- preserved unchanged, and the new creator rejects ANY open review for this owner.
-- PR #138 must bring legacy session writers into the same owner admission flow.
CREATE UNIQUE INDEX logical_reviews_one_open_frozen_uq
    ON review_sessions(user_id)
    WHERE status = 'open' AND selection_snapshot IS NOT NULL;

ALTER TABLE review_sessions
    ADD CONSTRAINT logical_reviews_creation_fingerprint_valid CHECK (
        (creation_key IS NULL AND creation_fingerprint IS NULL)
        OR (creation_key IS NOT NULL AND creation_fingerprint ~ '^[a-f0-9]{64}$')
    ),
    ADD CONSTRAINT logical_reviews_batch_size_valid CHECK (batch_size IN (10, 20, 30, 40, 50)),
    ADD CONSTRAINT logical_reviews_selection_limit_valid CHECK (
        selection_limit IS NULL OR selection_limit > 0
    ),
    ADD CONSTRAINT logical_reviews_selection_progress_valid CHECK (
        selection_count >= 0 AND next_position >= 0 AND next_position <= selection_count
    ),
    ADD CONSTRAINT logical_reviews_selection_snapshot_object CHECK (
        selection_snapshot IS NULL OR jsonb_typeof(selection_snapshot) = 'object'
    );

CREATE TABLE review_session_signals (
    review_session_id uuid NOT NULL,
    signal_id uuid NOT NULL,
    position integer NOT NULL,
    CONSTRAINT review_session_signals_position_pk PRIMARY KEY (review_session_id, position),
    CONSTRAINT review_session_signals_review_session_id_review_sessions_id_fk
        FOREIGN KEY (review_session_id) REFERENCES review_sessions(id) ON DELETE CASCADE,
    CONSTRAINT review_session_signals_signal_id_signals_id_fk
        FOREIGN KEY (signal_id) REFERENCES signals(id) ON DELETE RESTRICT,
    CONSTRAINT review_session_signals_position_valid CHECK (position >= 0)
);

CREATE UNIQUE INDEX review_session_signals_session_signal_uq
    ON review_session_signals(review_session_id, signal_id);
CREATE INDEX review_session_signals_signal_idx ON review_session_signals(signal_id);
COMMIT;

-- Check after applying: npm run -w @iron-bro/db db:verify
