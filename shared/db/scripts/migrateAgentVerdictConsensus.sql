-- ONE-OFF additive upgrade for populated Iron Bro databases.
-- Apply before starting code that selects consensus_score or agent_suggested_verdict.
-- The transaction is atomic; existing review history remains unchanged.
BEGIN;
ALTER TABLE review_checks ADD COLUMN IF NOT EXISTS agent_suggested_verdict text;
ALTER TABLE signals ADD COLUMN IF NOT EXISTS consensus_score double precision;
ALTER TABLE signal_sets ADD COLUMN IF NOT EXISTS consensus_score double precision;


-- Existing pre-masking snapshots are scrubbed without touching historical NULLs.
-- A NULL legacy proposal is unknown, not an invented withholding decision.
UPDATE review_checks
SET agent_suggested_verdict = 'withheld'
WHERE user_verdict = 'withheld' AND agent_suggested_verdict IS NOT NULL
  AND agent_suggested_verdict <> 'withheld';

-- The former 'deferred-to-human' meant uncertainty, not a verified human handoff.
-- Preserve such historical reports as unknown (NULL), never fabricate a delegation.
UPDATE review_checks SET agent_suggested_verdict = NULL WHERE agent_suggested_verdict = 'deferred-to-human';

-- Legacy 'undetermined' meant uncertainty, not a real human handoff.\n-- Preserve those prior proposals as unknown rather than inventing a delegation.\nUPDATE review_checks SET agent_suggested_verdict = NULL WHERE agent_suggested_verdict = 'undetermined';\n\n-- Recreate these constraints on every run: earlier feature-branch databases
-- may still have the original, narrower accepted vocabulary.
ALTER TABLE review_checks DROP CONSTRAINT IF EXISTS review_checks_agent_suggested_verdict_valid;
ALTER TABLE review_checks ADD CONSTRAINT review_checks_agent_suggested_verdict_valid CHECK (
    agent_suggested_verdict IS NULL
    OR agent_suggested_verdict IN ('confirmed','false-positive','irrelevant','trivial','spam','deferred-to-human','skipped','not-applicable','withheld')
);
ALTER TABLE review_checks DROP CONSTRAINT IF EXISTS review_checks_agent_suggested_verdict_checked;
ALTER TABLE review_checks ADD CONSTRAINT review_checks_agent_suggested_verdict_checked CHECK (
    agent_suggested_verdict IS NULL
    OR (agent_suggested_verdict = 'withheld' AND (
        user_verdict = 'withheld' OR (check_status = 'checked' AND finding = 'suspected')
    ))
    OR (user_verdict <> 'withheld' AND (
        (agent_suggested_verdict = 'skipped' AND check_status = 'skipped')
        OR (agent_suggested_verdict = 'not-applicable' AND check_status = 'checked'
            AND finding IN ('not-found','not-applicable'))
        OR (agent_suggested_verdict IN ('confirmed','false-positive','irrelevant','trivial','spam','deferred-to-human')
            AND check_status = 'checked' AND finding = 'suspected')
    ))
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
                OR (parameter = 'userVerdict' AND value IN ('confirmed','false-positive','irrelevant','trivial','spam','skipped','withheld'))
                OR (parameter = 'fixStatus' AND value IN ('deferred','wont-fix','fixed','skipped','withheld'))
                OR (parameter = 'userNote' AND value IN ('provided','skipped','withheld'))
                OR (parameter = 'signalFeedback' AND value IN ('ok','incorrect','incorrect-classification','incomplete','unclear','duplicate','ai-slop','not-evaluated','withheld'))
            ) AND (unit = 'count' OR (parameter <> 'delivery' AND value <> 'withheld'
                AND NOT (parameter = 'signalFeedback' AND value = 'not-evaluated'))))
    );

COMMIT;

-- After applying, run the score rebuild under the existing scoring advisory lock:
-- npm exec --workspace=@iron-bro/server -- tsx scripts/rebuildSignalScores.cli.ts
