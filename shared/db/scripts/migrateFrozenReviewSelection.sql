-- Additive, explicit migration for populated databases. Run AFTER #125 thresholds.
-- psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f shared/db/scripts/migrateFrozenReviewSelection.sql
-- Fresh databases use Drizzle db:push with matching declarations.
-- The script intentionally fails on repeated execution / incompatible schema.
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
ALTER TABLE review_sessions
    ADD CONSTRAINT logical_reviews_creation_fingerprint_valid CHECK ((creation_key IS NULL AND creation_fingerprint IS NULL) OR (creation_key IS NOT NULL AND creation_fingerprint ~ '^[a-f0-9]{64} CHECK (batch_size IN (10,20,30,40,50)),
    ADD CONSTRAINT logical_reviews_selection_limit_valid CHECK (selection_limit IS NULL OR selection_limit > 0),
    ADD CONSTRAINT logical_reviews_selection_progress_valid CHECK (
        selection_count >= 0 AND next_position >= 0 AND next_position <= selection_count
    ),
    ADD CONSTRAINT logical_reviews_selection_snapshot_object CHECK (
        selection_snapshot IS NULL OR jsonb_typeof(selection_snapshot) = 'object'
    );

CREATE TABLE review_session_signals (
    review_session_id uuid NOT NULL REFERENCES review_sessions(id) ON DELETE CASCADE,
    signal_id uuid NOT NULL REFERENCES signals(id) ON DELETE RESTRICT,
    position integer NOT NULL,
    CONSTRAINT review_session_signals_position_pk PRIMARY KEY (review_session_id, position),
    CONSTRAINT review_session_signals_position_valid CHECK (position >= 0)
);
CREATE UNIQUE INDEX review_session_signals_session_signal_uq
    ON review_session_signals(review_session_id, signal_id);
CREATE INDEX review_session_signals_signal_idx ON review_session_signals(signal_id);
COMMIT;

-- Verify against the live schema:
-- npm run -w @iron-bro/db db:verify
-- Do not run db:init:fresh on a populated database.
)),
    ADD CONSTRAINT logical_reviews_batch_size_valid CHECK (batch_size IN (10,20,30,40,50)),
    ADD CONSTRAINT logical_reviews_selection_limit_valid CHECK (selection_limit IS NULL OR selection_limit > 0),
    ADD CONSTRAINT logical_reviews_selection_progress_valid CHECK (
        selection_count >= 0 AND next_position >= 0 AND next_position <= selection_count
    ),
    ADD CONSTRAINT logical_reviews_selection_snapshot_object CHECK (
        selection_snapshot IS NULL OR jsonb_typeof(selection_snapshot) = 'object'
    );

CREATE TABLE review_session_signals (
    review_session_id uuid NOT NULL REFERENCES review_sessions(id) ON DELETE CASCADE,
    signal_id uuid NOT NULL REFERENCES signals(id) ON DELETE RESTRICT,
    position integer NOT NULL,
    CONSTRAINT review_session_signals_position_pk PRIMARY KEY (review_session_id, position),
    CONSTRAINT review_session_signals_position_valid CHECK (position >= 0)
);
CREATE UNIQUE INDEX review_session_signals_session_signal_uq
    ON review_session_signals(review_session_id, signal_id);
CREATE INDEX review_session_signals_signal_idx ON review_session_signals(signal_id);
COMMIT;

-- Verify against the live schema:
-- npm run -w @iron-bro/db db:verify
-- Do not run db:init:fresh on a populated database.
