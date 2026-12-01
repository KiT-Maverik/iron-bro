-- One-off migration for EXISTING six-table Iron Bro deployments.
-- For fresh databases, generate the full initial Drizzle migration instead.
-- Refuse to fabricate a choice of withheld vs skipped for legacy NULLs.
BEGIN;

DO $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM review_checks
        WHERE check_status = 'checked'
          AND (user_verdict IS NULL OR fix_status IS NULL OR user_note IS NULL)
    ) THEN
        RAISE EXCEPTION 'Legacy checked rows contain ambiguous NULL values. Resolve them explicitly before statistics migration.';
    END IF;
END $$;

ALTER TABLE review_checks
    DROP CONSTRAINT IF EXISTS review_checks_finding_valid,
    DROP CONSTRAINT IF EXISTS review_checks_verdict_valid,
    DROP CONSTRAINT IF EXISTS review_checks_fix_status_valid,
    DROP CONSTRAINT IF EXISTS review_checks_finding_requires_check,
    DROP CONSTRAINT IF EXISTS review_checks_checked_requires_finding,
    DROP CONSTRAINT IF EXISTS review_checks_verdict_requires_finding,
    DROP CONSTRAINT IF EXISTS review_checks_fix_status_requires_verdict,
    DROP CONSTRAINT IF EXISTS review_checks_note_requires_finding,
    DROP CONSTRAINT IF EXISTS review_checks_checked_at_requires_check,
    DROP CONSTRAINT IF EXISTS review_checks_checked_requires_timestamp,
    DROP CONSTRAINT IF EXISTS review_checks_unchecked_have_no_results,
    DROP CONSTRAINT IF EXISTS review_checks_reported_at_consistent;

-- The check-level status unambiguously determines these four placeholders.
UPDATE review_checks
SET finding = check_status, user_verdict = check_status,
    fix_status = check_status, user_note = check_status
WHERE check_status IN ('skipped', 'withheld');

ALTER TABLE review_checks
    ADD CONSTRAINT review_checks_finding_valid
      CHECK (finding IS NULL OR finding IN ('not-found', 'suspected', 'not-applicable', 'skipped', 'withheld')),
    ADD CONSTRAINT review_checks_verdict_valid
      CHECK (user_verdict IS NULL OR user_verdict IN ('confirmed', 'false-positive', 'irrelevant', 'trivial', 'spam', 'skipped', 'withheld')),
    ADD CONSTRAINT review_checks_fix_status_valid
      CHECK (fix_status IS NULL OR fix_status IN ('deferred', 'wont-fix', 'fixed', 'skipped', 'withheld')),
    ADD CONSTRAINT review_checks_results_consistent CHECK (COALESCE((
        (check_status = 'served'
            AND finding IS NULL AND user_verdict IS NULL AND fix_status IS NULL AND user_note IS NULL)
        OR
        (check_status IN ('skipped', 'withheld')
            AND finding = check_status AND user_verdict = check_status
            AND fix_status = check_status AND user_note = check_status)
        OR
        (check_status = 'checked'
            AND finding IN ('not-found', 'suspected', 'not-applicable')
            AND user_verdict IS NOT NULL AND fix_status IS NOT NULL AND user_note IS NOT NULL
            AND (finding = 'suspected'
                OR (user_verdict IN ('skipped', 'withheld')
                    AND fix_status IN ('skipped', 'withheld')
                    AND user_note IN ('skipped', 'withheld')))
            AND (fix_status IN ('skipped', 'withheld')
                OR user_verdict IN ('confirmed', 'trivial')))
    ), FALSE)),
    ADD CONSTRAINT review_checks_checked_at_consistent
      CHECK ((check_status = 'checked') = (checked_at IS NOT NULL)),
    ADD CONSTRAINT review_checks_reported_at_consistent
      CHECK ((check_status = 'served') = (reported_at IS NULL));

CREATE TABLE signal_statistics (
    signal_id text NOT NULL REFERENCES signals(id) ON DELETE CASCADE,
    parameter text NOT NULL,
    value text NOT NULL,
    count bigint NOT NULL DEFAULT 0,
    CONSTRAINT signal_statistics_pk PRIMARY KEY (signal_id, parameter, value),
    CONSTRAINT signal_statistics_nonnegative_count CHECK (count >= 0),
    CONSTRAINT signal_statistics_parameter_valid
      CHECK (parameter IN ('checkStatus', 'finding', 'userVerdict', 'fixStatus', 'userNote', 'delivery')),
    CONSTRAINT signal_statistics_value_valid CHECK (
        (parameter = 'delivery' AND value = 'served')
        OR (parameter = 'checkStatus' AND value IN ('checked', 'skipped', 'withheld'))
        OR (parameter = 'finding' AND value IN ('not-found', 'suspected', 'not-applicable', 'skipped', 'withheld'))
        OR (parameter = 'userVerdict' AND value IN ('confirmed', 'false-positive', 'irrelevant', 'trivial', 'spam', 'skipped', 'withheld'))
        OR (parameter = 'fixStatus' AND value IN ('deferred', 'wont-fix', 'fixed', 'skipped', 'withheld'))
        OR (parameter = 'userNote' AND value IN ('provided', 'skipped', 'withheld'))
    )
);

-- Backfill before allowing new reporting writes.
INSERT INTO signal_statistics (signal_id, parameter, value, count)
SELECT checks.signal_id, dims.parameter, dims.value, COUNT(*)::bigint
FROM review_checks AS checks
CROSS JOIN LATERAL (VALUES
    ('delivery', 'served'),
    ('checkStatus', checks.check_status),
    ('finding', checks.finding),
    ('userVerdict', checks.user_verdict),
    ('fixStatus', checks.fix_status),
    ('userNote', CASE
        WHEN checks.user_note IN ('skipped', 'withheld') THEN checks.user_note
        WHEN checks.user_note IS NOT NULL THEN 'provided'
        ELSE NULL END)
) AS dims(parameter, value)
WHERE (dims.parameter = 'delivery' OR checks.check_status <> 'served') AND dims.value IS NOT NULL
GROUP BY checks.signal_id, dims.parameter, dims.value;

COMMIT;
