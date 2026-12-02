-- Existing deliveries predate set attribution; do not backfill from signal overlap.
-- Apply after the library schema migration and before deploying new session writes.
BEGIN;
ALTER TABLE review_sessions
    ADD COLUMN IF NOT EXISTS signal_set_id text REFERENCES signal_sets(id) ON DELETE SET NULL;
CREATE INDEX IF NOT EXISTS review_sessions_signal_set_id_idx ON review_sessions(signal_set_id);
COMMIT;
