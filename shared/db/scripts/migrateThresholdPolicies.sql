-- ADDITIVE ONLY. Review against the live database before applying; do not run db:init:fresh.
-- For a fresh PostgreSQL 16 database, Drizzle db:push creates these same tables.
-- Run using: psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f shared/db/scripts/migrateThresholdPolicies.sql
-- A second execution intentionally fails rather than concealing a drifted or partial migration.
BEGIN;

CREATE TABLE threshold_policies (
    user_id uuid PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    revision integer NOT NULL DEFAULT 0,
    updated_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT threshold_policies_revision_valid CHECK (revision >= 0)
);

CREATE TABLE threshold_rules (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    policy_user_id uuid NOT NULL REFERENCES threshold_policies(user_id) ON DELETE CASCADE,
    position integer NOT NULL,
    kind text NOT NULL,
    parameter text,
    value text,
    unit text,
    metric text,
    "operator" text NOT NULL,
    threshold double precision NOT NULL,
    CONSTRAINT threshold_rules_position_valid CHECK (position >= 0 AND position < 64),
    CONSTRAINT threshold_rules_operator_valid CHECK ("operator" IN ('lt','lte','eq','neq','gte','gt')),
    CONSTRAINT threshold_rules_dimensions_valid CHECK (
        (kind = 'score' AND metric IS NOT NULL AND metric IN ('weight','rating','performanceScore')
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
    ),
    CONSTRAINT threshold_rules_numeric_valid CHECK (
        threshold NOT IN ('NaN'::float8,'Infinity'::float8,'-Infinity'::float8)
        AND (kind = 'score' OR (threshold = trunc(threshold) AND threshold >= 0
            AND threshold <= 9007199254740991 AND (unit = 'count' OR threshold <= 100)))
    ),
    CONSTRAINT threshold_rules_policy_position_uq UNIQUE (policy_user_id, position)
);
-- Identical rule signatures are rejected in SQL. Different operators form legitimate AND ranges.
CREATE UNIQUE INDEX threshold_rules_statistic_unique
    ON threshold_rules(policy_user_id, parameter, value, unit, "operator", threshold)
    WHERE kind = 'statistic';
CREATE UNIQUE INDEX threshold_rules_score_unique
    ON threshold_rules(policy_user_id, metric, "operator", threshold)
    WHERE kind = 'score';
CREATE INDEX threshold_rules_policy_idx ON threshold_rules(policy_user_id);

COMMIT;

-- Validate independently after applying:
-- npm run -w @iron-bro/db db:verify
-- Do NOT run db:init:fresh or an unreviewed drizzle-kit push on a populated database.
