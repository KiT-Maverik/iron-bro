-- ONE-OFF additive upgrade for populated Iron Bro databases.
-- Apply before starting code that selects consensus_score or agent_suggested_verdict.
-- The transaction is atomic; existing review history remains unchanged.
BEGIN;
ALTER TABLE review_checks ADD COLUMN IF NOT EXISTS agent_suggested_verdict text;
ALTER TABLE signals ADD COLUMN IF NOT EXISTS consensus_score double precision;
ALTER TABLE signal_sets ADD COLUMN IF NOT EXISTS consensus_score double precision;


-- The previous agent vocabulary included negative dispositions, skipped,
-- withheld, and deferred-to-human. None is a positive recommendation. Do
-- not fabricate a new agent action from that history.
UPDATE review_checks
SET agent_suggested_verdict = NULL
WHERE agent_suggested_verdict IS NOT NULL
  AND (agent_suggested_verdict NOT IN ('fix-now','put-in-backlog','too-expensive-to-fix')
       OR user_verdict = 'withheld'
       OR check_status <> 'checked' OR finding <> 'suspected');

-- Preserve historical confirmed owner results without inventing urgency or a
-- backlog decision. New MCP reports only accept the new owner vocabulary.
ALTER TABLE review_checks DROP CONSTRAINT IF EXISTS review_checks_verdict_valid;
ALTER TABLE review_checks ADD CONSTRAINT review_checks_verdict_valid CHECK (
    user_verdict IS NULL
    OR user_verdict IN ('fix-now','put-in-backlog','too-expensive-to-fix',
                        'false-positive','irrelevant','trivial','spam','not-worth-fixing',
                        'skipped','withheld','confirmed')
);

ALTER TABLE review_checks DROP CONSTRAINT IF EXISTS review_checks_agent_suggested_verdict_valid;
ALTER TABLE review_checks ADD CONSTRAINT review_checks_agent_suggested_verdict_valid CHECK (
    agent_suggested_verdict IS NULL
    OR agent_suggested_verdict IN ('fix-now','put-in-backlog','too-expensive-to-fix')
);
ALTER TABLE review_checks DROP CONSTRAINT IF EXISTS review_checks_agent_suggested_verdict_checked;
ALTER TABLE review_checks ADD CONSTRAINT review_checks_agent_suggested_verdict_checked CHECK (
    agent_suggested_verdict IS NULL
    OR (check_status = 'checked' AND finding = 'suspected' AND user_verdict <> 'withheld')
);

-- Replace the old result consistency rule, which required confirmed/trivial
-- for actual fix statuses, with positive owner decisions (plus historical
-- confirmed/trivial outcomes that already exist in populated databases).
ALTER TABLE review_checks DROP CONSTRAINT IF EXISTS review_checks_results_consistent;
ALTER TABLE review_checks ADD CONSTRAINT review_checks_results_consistent CHECK (
    COALESCE((
        (check_status = 'served'
            AND finding IS NULL AND user_verdict IS NULL AND fix_status IS NULL
            AND user_note IS NULL AND signal_feedback IS NULL AND signal_feedback_note IS NULL)
        OR (check_status IN ('skipped','withheld')
            AND finding = check_status AND user_verdict = check_status
            AND fix_status = check_status
            AND (user_note IS NULL OR user_note = check_status))
        OR (check_status = 'checked'
            AND finding IN ('not-found','suspected','not-applicable')
            AND user_verdict IS NOT NULL AND fix_status IS NOT NULL
            AND (finding = 'suspected' OR (
                user_verdict IN ('skipped','withheld')
                AND fix_status IN ('skipped','withheld')
                AND (user_note IS NULL OR user_note IN ('skipped','withheld'))
            ))
            AND (fix_status IN ('skipped','withheld') OR
                user_verdict IN ('fix-now','put-in-backlog','too-expensive-to-fix','confirmed','trivial')))
    ), FALSE)
);

DO $migration$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conrelid = 'signals'::regclass
        AND conname = 'signals_consensus_score_range'
    ) THEN
        ALTER TABLE signals ADD CONSTRAINT signals_consensus_score_range CHECK (
            consensus_score IS NULL OR (consensus_score >= 0 AND consensus_score <= 100)
        );
    END IF;
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conrelid = 'signal_sets'::regclass
        AND conname = 'signal_sets_consensus_score_range'
    ) THEN
        ALTER TABLE signal_sets ADD CONSTRAINT signal_sets_consensus_score_range CHECK (
            consensus_score IS NULL OR (consensus_score >= 0 AND consensus_score <= 100)
        );
    END IF;
END
$migration$;
-- Existing threshold_rules CHECK constraints predate Consensus. Upgrade them
-- in the same transaction so the MCP threshold tool can store the new metric.
-- This is additive in accepted values and preserves existing rule rows.
ALTER TABLE threshold_rules DROP CONSTRAINT IF EXISTS threshold_rules_dimensions_valid;
ALTER TABLE threshold_rules ADD CONSTRAINT threshold_rules_dimensions_valid CHECK (
        (kind = 'score' AND metric IS NOT NULL AND metric IN ('weight','rating','performanceScore','consensusScore')
            AND parameter IS NULL AND value IS NULL AND unit IS NULL)
        OR (kind = 'statistic' AND metric IS NULL AND parameter IS NOT NULL AND value IS NOT NULL
            AND unit IS NOT NULL AND unit IN ('count','percent') AND (
                (parameter = 'delivery' AND value = 'served')
                OR (parameter = 'checkStatus' AND value IN ('checked','skipped','withheld'))
                OR (parameter = 'finding' AND value IN ('not-found','suspected','not-applicable','skipped','withheld'))
                OR (parameter = 'userVerdict' AND value IN ('fix-now','put-in-backlog','too-expensive-to-fix','false-positive','irrelevant','trivial','spam','not-worth-fixing','confirmed','skipped','withheld'))
                OR (parameter = 'fixStatus' AND value IN ('deferred','wont-fix','fixed','skipped','withheld'))
                OR (parameter = 'userNote' AND value IN ('provided','skipped','withheld'))
                OR (parameter = 'signalFeedback' AND value IN ('ok','incorrect','incorrect-classification','incomplete','unclear','duplicate','ai-slop','not-evaluated','withheld'))
            ) AND (unit = 'count' OR (parameter <> 'delivery' AND value <> 'withheld'
                AND NOT (parameter = 'signalFeedback' AND value = 'not-evaluated'))))
    );

COMMIT;

-- After applying, run the score rebuild under the existing scoring advisory lock:
-- npm exec --workspace=@iron-bro/server -- tsx scripts/rebuildSignalScores.cli.ts
