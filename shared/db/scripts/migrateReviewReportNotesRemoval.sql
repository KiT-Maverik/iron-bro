-- Forward-only privacy migration for populated databases.
-- Deploy after a version that includes structured signalFeedback and agent verdicts.
-- Quiesce report writers during the migration; the transaction takes ACCESS EXCLUSIVE locks.
-- Usage: psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f shared/db/scripts/migrateReviewReportNotesRemoval.sql
--
-- This intentionally DESTROYS historical free-text review notes. Do not migrate
-- them into signal discussions, JSON, audit events, or public analytics.
-- Dropping columns makes them unreachable through new queries and exports;
-- physical table pages, PITR/WAL, replicas and old backups require a separate
-- retention/purge plan. Rolling back application code is NOT a safe rollback.
BEGIN;
SET LOCAL lock_timeout = '10s';
LOCK TABLE review_checks, signal_statistics, review_session_statistics IN ACCESS EXCLUSIVE MODE;

-- First remove the constraints that refer to the soon-to-be-dropped columns.
ALTER TABLE review_checks
    DROP CONSTRAINT review_checks_results_consistent,
    DROP CONSTRAINT review_checks_signal_feedback_note_valid;

-- No historical note content is copied or transformed. Existing structured
-- verdicts, feedback (including NULL), provenance and timestamps are untouched.
ALTER TABLE review_checks
    DROP COLUMN user_note,
    DROP COLUMN signal_feedback_note;

-- Match the canonical Drizzle table constraint, without the legacy note cases.
ALTER TABLE review_checks
    ADD CONSTRAINT review_checks_results_consistent CHECK (
        COALESCE((
            (check_status = 'served'
                AND finding IS NULL AND user_verdict IS NULL
                AND fix_status IS NULL AND signal_feedback IS NULL)
            OR (check_status IN ('skipped', 'withheld')
                AND finding = check_status
                AND user_verdict = check_status
                AND fix_status = check_status)
            OR (check_status = 'checked'
                AND finding IN ('not-found', 'suspected', 'not-applicable')
                AND user_verdict IS NOT NULL AND fix_status IS NOT NULL
                AND (finding = 'suspected' OR (
                    user_verdict IN ('skipped', 'withheld')
                    AND fix_status IN ('skipped', 'withheld')
                ))
                AND (fix_status IN ('skipped', 'withheld') OR
                    user_verdict IN ('fix-now', 'put-in-backlog', 'too-expensive-to-fix')))
        ), FALSE)
    );

-- Retire *only* note-presence buckets. All other counters and scores remain
-- exactly as stored; the updated rebuild scripts can independently verify them.
DELETE FROM signal_statistics WHERE parameter = 'userNote';
DELETE FROM review_session_statistics WHERE parameter = 'userNote';

ALTER TABLE signal_statistics
    DROP CONSTRAINT signal_statistics_parameter_valid,
    DROP CONSTRAINT signal_statistics_value_valid;
ALTER TABLE signal_statistics
    ADD CONSTRAINT signal_statistics_parameter_valid CHECK (
        parameter IN ('delivery', 'checkStatus', 'finding', 'userVerdict', 'fixStatus', 'signalFeedback')
    ),
    ADD CONSTRAINT signal_statistics_value_valid CHECK (
        (parameter = 'delivery' AND value = 'served')
        OR (parameter = 'checkStatus' AND value IN ('checked', 'skipped', 'withheld'))
        OR (parameter = 'finding' AND value IN ('not-found', 'suspected', 'not-applicable', 'skipped', 'withheld'))
        OR (parameter = 'userVerdict' AND value IN (
            'fix-now', 'put-in-backlog', 'too-expensive-to-fix',
            'false-positive', 'irrelevant', 'trivial', 'spam', 'not-worth-fixing',
            'skipped', 'withheld'))
        OR (parameter = 'fixStatus' AND value IN ('deferred', 'wont-fix', 'fixed', 'skipped', 'withheld'))
        OR (parameter = 'signalFeedback' AND value IN (
            'ok', 'incorrect', 'incorrect-classification', 'incomplete',
            'unclear', 'duplicate', 'ai-slop', 'not-evaluated', 'withheld'))
    );

ALTER TABLE review_session_statistics
    DROP CONSTRAINT review_session_statistics_parameter_valid,
    DROP CONSTRAINT review_session_statistics_value_valid;
ALTER TABLE review_session_statistics
    ADD CONSTRAINT review_session_statistics_parameter_valid CHECK (
        parameter IN (
            'delivery', 'uniqueSignals', 'checkStatus', 'finding',
            'userVerdict', 'fixStatus', 'humanValidation', 'signalFeedback'
        )
    ),
    ADD CONSTRAINT review_session_statistics_value_valid CHECK (
        (parameter = 'delivery' AND value = 'issued')
        OR (parameter = 'uniqueSignals' AND value = 'issued')
        OR (parameter = 'checkStatus' AND value IN ('served', 'checked', 'skipped', 'withheld'))
        OR (parameter = 'finding' AND value IN ('not-found', 'suspected', 'not-applicable'))
        OR (parameter = 'userVerdict' AND value IN (
            'fix-now', 'put-in-backlog', 'too-expensive-to-fix',
            'false-positive', 'irrelevant', 'trivial', 'spam', 'not-worth-fixing',
            'skipped', 'withheld'))
        OR (parameter = 'fixStatus' AND value IN ('deferred', 'wont-fix', 'fixed', 'skipped', 'withheld'))
        OR (parameter = 'humanValidation' AND value IN ('validated', 'not-validated', 'withheld'))
        OR (parameter = 'signalFeedback' AND value IN (
            'ok', 'incorrect', 'incorrect-classification', 'incomplete',
            'unclear', 'duplicate', 'ai-slop', 'not-evaluated', 'withheld'))
    );

-- Transaction fails closed if unexpected dependent views, constraints, or
-- incompatible legacy enum values exist. Do not silently CASCADE/drop views.
COMMIT;

-- Verify with: npm run -w @iron-bro/db db:verify
-- Verify: SELECT attname FROM pg_attribute WHERE attrelid='review_checks'::regclass
--         AND attname IN ('user_note','signal_feedback_note') AND NOT attisdropped;
-- Both this query and SELECTs of note-presence buckets must return zero rows.
