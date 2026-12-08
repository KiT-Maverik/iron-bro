-- ONE-OFF additive upgrade. Execute only after an operator-verified backup,
-- with writers paused; safe to re-run if a previous attempt committed.
-- Keep this in sync with the canonical Drizzle table declarations.
BEGIN;
SELECT pg_advisory_xact_lock(47653, 1);

ALTER TABLE review_checks ADD COLUMN IF NOT EXISTS agent_proposition text;
ALTER TABLE signals ADD COLUMN IF NOT EXISTS concordance double precision;
ALTER TABLE signal_sets ADD COLUMN IF NOT EXISTS concordance double precision;

ALTER TABLE review_checks DROP CONSTRAINT IF EXISTS review_checks_agent_proposition_valid;
ALTER TABLE review_checks ADD CONSTRAINT review_checks_agent_proposition_valid
    CHECK (
        agent_proposition IS NULL OR (
            check_status = 'checked'
            AND finding = 'suspected'
            AND agent_proposition IN ('confirmed', 'false-positive', 'irrelevant', 'trivial', 'spam')
        )
    );

ALTER TABLE signals DROP CONSTRAINT IF EXISTS signals_concordance_range;
ALTER TABLE signals ADD CONSTRAINT signals_concordance_range
    CHECK (concordance IS NULL OR (concordance >= 0 AND concordance <= 100));
ALTER TABLE signal_sets DROP CONSTRAINT IF EXISTS signal_sets_concordance_range;
ALTER TABLE signal_sets ADD CONSTRAINT signal_sets_concordance_range
    CHECK (concordance IS NULL OR (concordance >= 0 AND concordance <= 100));

-- Statistics dimensions are bounded enumerations: explicitly upgrade BOTH
-- constraints, rather than allowing arbitrary source text into a public bucket.
ALTER TABLE signal_statistics DROP CONSTRAINT IF EXISTS signal_statistics_parameter_valid;
ALTER TABLE signal_statistics ADD CONSTRAINT signal_statistics_parameter_valid
    CHECK (parameter IN (
        'delivery', 'checkStatus', 'finding', 'userVerdict', 'agentProposition',
        'verdictAgreement', 'fixStatus', 'userNote', 'signalFeedback'
    ));
ALTER TABLE signal_statistics DROP CONSTRAINT IF EXISTS signal_statistics_value_valid;
ALTER TABLE signal_statistics ADD CONSTRAINT signal_statistics_value_valid
    CHECK (
        (parameter = 'delivery' AND value = 'served')
        OR (parameter = 'checkStatus' AND value IN ('checked', 'skipped', 'withheld'))
        OR (parameter = 'finding' AND value IN ('not-found', 'suspected', 'not-applicable', 'skipped', 'withheld'))
        OR (parameter = 'userVerdict' AND value IN ('confirmed', 'false-positive', 'irrelevant', 'trivial', 'spam', 'skipped', 'withheld'))
        OR (parameter = 'agentProposition' AND value IN ('confirmed', 'false-positive', 'irrelevant', 'trivial', 'spam'))
        OR (parameter = 'verdictAgreement' AND value IN ('agree', 'disagree'))
        OR (parameter = 'fixStatus' AND value IN ('deferred', 'wont-fix', 'fixed', 'skipped', 'withheld'))
        OR (parameter = 'userNote' AND value IN ('provided', 'skipped', 'withheld'))
        OR (parameter = 'signalFeedback' AND value IN (
            'ok', 'incorrect', 'incorrect-classification', 'incomplete', 'unclear',
            'duplicate', 'ai-slop', 'not-evaluated', 'withheld'
        ))
    );
-- Threshold policies are persisted in a separate normalized table.
-- Accept Consensus as a numeric score metric, with a nonnegative percentage
-- bound, plus the new bounded proposition/agreement statistic dimensions.
ALTER TABLE threshold_rules DROP CONSTRAINT IF EXISTS threshold_rules_dimensions_valid;
ALTER TABLE threshold_rules ADD CONSTRAINT threshold_rules_dimensions_valid CHECK (
    (kind = 'score'
        AND metric IS NOT NULL
        AND metric IN ('weight', 'rating', 'performanceScore', 'concordance')
        AND parameter IS NULL AND value IS NULL AND unit IS NULL)
    OR (kind = 'statistic' AND metric IS NULL
        AND parameter IS NOT NULL AND value IS NOT NULL AND unit IN ('count', 'percent')
        AND (
            (parameter = 'delivery' AND value = 'served')
            OR (parameter = 'checkStatus' AND value IN ('checked','skipped','withheld'))
            OR (parameter = 'finding' AND value IN ('not-found','suspected','not-applicable','skipped','withheld'))
            OR (parameter = 'userVerdict' AND value IN ('confirmed','false-positive','irrelevant','trivial','spam','skipped','withheld'))
            OR (parameter = 'agentProposition' AND value IN ('confirmed','false-positive','irrelevant','trivial','spam'))
            OR (parameter = 'verdictAgreement' AND value IN ('agree','disagree'))
            OR (parameter = 'fixStatus' AND value IN ('deferred','wont-fix','fixed','skipped','withheld'))
            OR (parameter = 'userNote' AND value IN ('provided','skipped','withheld'))
            OR (parameter = 'signalFeedback' AND value IN ('ok','incorrect','incorrect-classification','incomplete','unclear','duplicate','ai-slop','not-evaluated','withheld'))
        )
        AND (unit = 'count' OR (parameter <> 'delivery' AND value <> 'withheld'
            AND NOT (parameter = 'signalFeedback' AND value = 'not-evaluated')))
    )
);
ALTER TABLE threshold_rules DROP CONSTRAINT IF EXISTS threshold_rules_numeric_valid;
ALTER TABLE threshold_rules ADD CONSTRAINT threshold_rules_numeric_valid CHECK (
    threshold NOT IN ('NaN'::float8, 'Infinity'::float8, '-Infinity'::float8)
    AND (
        (kind = 'score' AND (metric <> 'concordance' OR (threshold >= 0 AND threshold <= 100)))
        OR (kind = 'statistic' AND threshold = trunc(threshold)
            AND threshold >= 0 AND threshold <= 9007199254740991
            AND (unit = 'count' OR threshold <= 100))
    )
);

-- Historical reports never contained agent propositions, so new metrics remain
-- NULL until explicit, comparable post-upgrade assessments are collected.
COMMIT;
