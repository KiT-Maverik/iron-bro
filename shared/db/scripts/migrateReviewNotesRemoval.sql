-- Destructive, forward-only removal of review free-text notes from a POPULATED database.
-- Deploy the strict report writer to ALL nodes and stop legacy writers before this change.
-- Run once: psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f shared/db/scripts/migrateReviewNotesRemoval.sql
-- Do not restore note-bearing columns or copy private note text into Signal Discussions.
BEGIN;
SET LOCAL lock_timeout = '15s';
LOCK TABLE review_checks, signal_statistics, review_session_statistics, threshold_rules, threshold_policies IN ACCESS EXCLUSIVE MODE;

DO $migration$
BEGIN
  IF NOT EXISTS (
      SELECT 1 FROM information_schema.columns
      WHERE table_schema = current_schema() AND table_name = 'review_checks'
        AND column_name = 'user_note'
  ) OR NOT EXISTS (
      SELECT 1 FROM information_schema.columns
      WHERE table_schema = current_schema() AND table_name = 'review_checks'
        AND column_name = 'signal_feedback_note'
  ) THEN
      RAISE EXCEPTION 'Review note columns missing: migration already applied or schema drift detected';
  END IF;
END
$migration$;

-- Preserve the exact non-note aggregates, including historical NULL feedback and
-- all existing delivery/score/consensus evidence. Only note-presence buckets retire.
CREATE TEMP TABLE _signal_stats_before ON COMMIT DROP AS
  SELECT signal_id, parameter, value, count FROM signal_statistics WHERE parameter <> 'userNote';
CREATE TEMP TABLE _review_stats_before ON COMMIT DROP AS
  SELECT review_session_id, parameter, value, count FROM review_session_statistics WHERE parameter <> 'userNote';

ALTER TABLE review_checks
  DROP CONSTRAINT review_checks_results_consistent,
  DROP CONSTRAINT review_checks_signal_feedback_note_valid,
  DROP COLUMN user_note,
  DROP COLUMN signal_feedback_note;

-- Mirrors the canonical Drizzle constraint with no note-related requirements.
ALTER TABLE review_checks ADD CONSTRAINT review_checks_results_consistent CHECK (
  COALESCE((
    (
      check_status = 'served'
      AND finding IS NULL AND user_verdict IS NULL AND fix_status IS NULL
      AND signal_feedback IS NULL
    ) OR (
      check_status IN ('skipped', 'withheld')
      AND finding = check_status AND user_verdict = check_status AND fix_status = check_status
    ) OR (
      check_status = 'checked'
      AND finding IN ('not-found', 'suspected', 'not-applicable')
      AND user_verdict IS NOT NULL AND fix_status IS NOT NULL
      AND (
        finding = 'suspected'
        OR (user_verdict IN ('skipped', 'withheld') AND fix_status IN ('skipped', 'withheld'))
      )
      AND (fix_status IN ('skipped', 'withheld') OR user_verdict IN ('fix-now', 'put-in-backlog', 'too-expensive-to-fix'))
    )
  ), FALSE)
);

DELETE FROM signal_statistics WHERE parameter = 'userNote';
DELETE FROM review_session_statistics WHERE parameter = 'userNote';

-- Retired note-based filtering cannot keep pointing at deleted aggregates.
-- Change only affected saved threshold policies; preserve all other rules and
-- bump their revisions so stale clients must re-read after the migration.
CREATE TEMP TABLE _affected_note_threshold_policies ON COMMIT DROP AS
  SELECT DISTINCT policy_user_id FROM threshold_rules WHERE parameter = 'userNote';
CREATE TEMP TABLE _threshold_survivors_before ON COMMIT DROP AS
  SELECT * FROM threshold_rules WHERE parameter IS DISTINCT FROM 'userNote';
DELETE FROM threshold_rules WHERE parameter = 'userNote';
UPDATE threshold_policies
SET revision = revision + 1, updated_at = now()
WHERE user_id IN (SELECT policy_user_id FROM _affected_note_threshold_policies);

ALTER TABLE threshold_rules DROP CONSTRAINT threshold_rules_dimensions_valid;
ALTER TABLE threshold_rules ADD CONSTRAINT threshold_rules_dimensions_valid CHECK (
  (
    kind = 'score' AND metric IS NOT NULL
    AND metric IN ('weight', 'rating', 'performanceScore', 'consensusScore')
    AND parameter IS NULL AND value IS NULL AND unit IS NULL
  ) OR (
    kind = 'statistic' AND metric IS NULL AND parameter IS NOT NULL
    AND value IS NOT NULL AND unit IN ('count', 'percent')
    AND (
         (parameter = 'delivery' AND value = 'served')
      OR (parameter = 'checkStatus' AND value IN ('checked', 'skipped', 'withheld'))
      OR (parameter = 'finding' AND value IN ('not-found', 'suspected', 'not-applicable', 'skipped', 'withheld'))
      OR (parameter = 'userVerdict' AND value IN (
        'fix-now', 'put-in-backlog', 'too-expensive-to-fix', 'false-positive',
        'irrelevant', 'trivial', 'spam', 'not-worth-fixing', 'skipped', 'withheld'
      ))
      OR (parameter = 'fixStatus' AND value IN ('deferred', 'wont-fix', 'fixed', 'skipped', 'withheld'))
      OR (parameter = 'signalFeedback' AND value IN (
        'ok', 'incorrect', 'incorrect-classification', 'incomplete',
        'unclear', 'duplicate', 'ai-slop', 'not-evaluated', 'withheld'
      ))
    )
    AND (
      unit = 'count'
      OR (parameter <> 'delivery' AND value <> 'withheld'
          AND NOT (parameter = 'signalFeedback' AND value = 'not-evaluated'))
    )
  )
);

ALTER TABLE signal_statistics
  DROP CONSTRAINT signal_statistics_parameter_valid,
  DROP CONSTRAINT signal_statistics_value_valid;
ALTER TABLE signal_statistics ADD CONSTRAINT signal_statistics_parameter_valid CHECK (
  parameter IN ('delivery', 'checkStatus', 'finding', 'userVerdict', 'fixStatus', 'signalFeedback')
);
ALTER TABLE signal_statistics ADD CONSTRAINT signal_statistics_value_valid CHECK (
     (parameter = 'delivery' AND value = 'served')
  OR (parameter = 'checkStatus' AND value IN ('checked', 'skipped', 'withheld'))
  OR (parameter = 'finding' AND value IN ('not-found', 'suspected', 'not-applicable', 'skipped', 'withheld'))
  OR (parameter = 'userVerdict' AND value IN (
        'fix-now', 'put-in-backlog', 'too-expensive-to-fix',
        'false-positive', 'irrelevant', 'trivial', 'spam', 'not-worth-fixing', 'skipped', 'withheld'
      ))
  OR (parameter = 'fixStatus' AND value IN ('deferred', 'wont-fix', 'fixed', 'skipped', 'withheld'))
  OR (parameter = 'signalFeedback' AND value IN (
        'ok', 'incorrect', 'incorrect-classification', 'incomplete', 'unclear',
        'duplicate', 'ai-slop', 'not-evaluated', 'withheld'
      ))
);

ALTER TABLE review_session_statistics
  DROP CONSTRAINT review_session_statistics_parameter_valid,
  DROP CONSTRAINT review_session_statistics_value_valid;
ALTER TABLE review_session_statistics ADD CONSTRAINT review_session_statistics_parameter_valid CHECK (
  parameter IN (
    'delivery', 'uniqueSignals', 'checkStatus', 'finding', 'userVerdict',
    'fixStatus', 'humanValidation', 'signalFeedback'
  )
);
ALTER TABLE review_session_statistics ADD CONSTRAINT review_session_statistics_value_valid CHECK (
     (parameter IN ('delivery', 'uniqueSignals') AND value = 'issued')
  OR (parameter = 'checkStatus' AND value IN ('served', 'checked', 'skipped', 'withheld'))
  OR (parameter = 'finding' AND value IN ('not-found', 'suspected', 'not-applicable'))
  OR (parameter = 'userVerdict' AND value IN (
        'fix-now', 'put-in-backlog', 'too-expensive-to-fix',
        'false-positive', 'irrelevant', 'trivial', 'spam', 'not-worth-fixing', 'skipped', 'withheld'
      ))
  OR (parameter = 'fixStatus' AND value IN ('deferred', 'wont-fix', 'fixed', 'skipped', 'withheld'))
  OR (parameter = 'humanValidation' AND value IN ('validated', 'not-validated', 'withheld'))
  OR (parameter = 'signalFeedback' AND value IN (
        'ok', 'incorrect', 'incorrect-classification', 'incomplete', 'unclear',
        'duplicate', 'ai-slop', 'not-evaluated', 'withheld'
      ))
);

DO $verification$
BEGIN
  IF EXISTS (
    (SELECT * FROM _signal_stats_before EXCEPT SELECT signal_id, parameter, value, count FROM signal_statistics)
    UNION ALL
    (SELECT signal_id, parameter, value, count FROM signal_statistics EXCEPT SELECT * FROM _signal_stats_before)
  ) OR EXISTS (
    (SELECT * FROM _review_stats_before EXCEPT SELECT review_session_id, parameter, value, count FROM review_session_statistics)
    UNION ALL
    (SELECT review_session_id, parameter, value, count FROM review_session_statistics EXCEPT SELECT * FROM _review_stats_before)
  ) THEN
    RAISE EXCEPTION 'Unexpected change in structured review aggregates';
  END IF;
  IF EXISTS (
    (SELECT * FROM _threshold_survivors_before EXCEPT SELECT * FROM threshold_rules)
    UNION ALL
    (SELECT * FROM threshold_rules EXCEPT SELECT * FROM _threshold_survivors_before)
  ) THEN
    RAISE EXCEPTION 'Unexpected modification of surviving threshold rules';
  END IF;
END
$verification$;
COMMIT;
-- Once the commit succeeds, old note text is unavailable from live tables.
-- Backups, WAL, exported snapshots, logs, tracing and replicas require separate purge/retention review.
