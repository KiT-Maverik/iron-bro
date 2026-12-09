-- PR #255: Contract the unused pre-launch review/report architecture.
-- Run after delivery ownership, signal revision, identity privacy, and anonymization migrations.
-- This repository has no historical reviews or deliveries. Never fabricate snapshots/revisions.
-- Fail CLOSED on any populated review/anonymized facts; do not silently discard user evidence.
-- Signals, sources, sets, users, subscriptions, identities and agent credits remain intact.
BEGIN;
LOCK TABLE review_sessions, signal_deliveries, review_checks, anonymous_review_checks,
    signals, signal_proposals IN ACCESS EXCLUSIVE MODE;

DO $preflight$
BEGIN
    IF EXISTS(SELECT 1 FROM review_sessions)
       OR EXISTS(SELECT 1 FROM signal_deliveries)
       OR EXISTS(SELECT 1 FROM review_checks)
       OR EXISTS(SELECT 1 FROM anonymous_review_checks) THEN
        RAISE EXCEPTION 'Prelaunch cleanup refused: review evidence exists. Stop and reconcile before changing the schema.';
    END IF;
    IF EXISTS(
        SELECT 1 FROM information_schema.columns
        WHERE table_schema=current_schema() AND table_name='signals' AND column_name='reporter'
    ) THEN
        IF EXISTS(SELECT 1 FROM signals WHERE reporter IS NOT NULL) THEN
            RAISE EXCEPTION 'Prelaunch cleanup refused: signals contain non-null historical reporter JSON';
        END IF;
    END IF;
    IF EXISTS(
        SELECT 1 FROM information_schema.columns
        WHERE table_schema=current_schema() AND table_name='signal_proposals' AND column_name='reporter'
    ) THEN
        IF EXISTS(SELECT 1 FROM signal_proposals WHERE reporter IS NOT NULL) THEN
            RAISE EXCEPTION 'Prelaunch cleanup refused: proposals contain non-null historical reporter JSON';
        END IF;
    END IF;
END
$preflight$;

ALTER TABLE review_sessions DROP CONSTRAINT IF EXISTS logical_reviews_synthetic_legacy_valid;
ALTER TABLE review_sessions DROP COLUMN IF EXISTS is_synthetic_legacy;
ALTER TABLE review_sessions ALTER COLUMN selection_snapshot SET NOT NULL;
ALTER TABLE review_sessions DROP CONSTRAINT IF EXISTS logical_reviews_selection_snapshot_object;
ALTER TABLE review_sessions ADD CONSTRAINT logical_reviews_selection_snapshot_object
    CHECK (jsonb_typeof(selection_snapshot) = 'object');
DROP INDEX IF EXISTS logical_reviews_one_open_frozen_uq;
CREATE UNIQUE INDEX logical_reviews_one_open_frozen_uq ON review_sessions(user_id) WHERE status='open';

ALTER TABLE review_checks ALTER COLUMN signal_revision_id SET NOT NULL;
ALTER TABLE anonymous_review_checks ALTER COLUMN signal_revision_id SET NOT NULL;

ALTER TABLE signals DROP CONSTRAINT IF EXISTS signals_reporter_null;
ALTER TABLE signal_proposals DROP CONSTRAINT IF EXISTS signal_proposals_reporter_null;
ALTER TABLE signals DROP COLUMN IF EXISTS reporter;
ALTER TABLE signal_proposals DROP COLUMN IF EXISTS reporter;

DO $verify$
BEGIN
    IF EXISTS(SELECT 1 FROM information_schema.columns WHERE table_schema=current_schema()
        AND column_name='reporter' AND table_name IN ('signals','signal_proposals'))
       OR EXISTS(SELECT 1 FROM information_schema.columns WHERE table_schema=current_schema()
        AND column_name='is_synthetic_legacy' AND table_name='review_sessions')
       OR EXISTS(SELECT 1 FROM information_schema.columns WHERE table_schema=current_schema()
        AND ((table_name='review_sessions' AND column_name='selection_snapshot' AND is_nullable='YES')
        OR (table_name IN ('review_checks','anonymous_review_checks') AND column_name='signal_revision_id' AND is_nullable='YES')))
    THEN
        RAISE EXCEPTION 'Prelaunch review contract verification failed';
    END IF;
END $verify$;
COMMIT;
