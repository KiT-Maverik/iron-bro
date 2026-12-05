-- Forward-only, privacy-removing migration on an EXISTING populated database.
-- Back up and review data retention policy first; NEVER run db:init:fresh.
-- Usage: psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f shared/db/scripts/migrateReportDataMinimization.sql
-- Deliberately fails if reapplied or run against a drifted schema.
BEGIN;

-- Relax mandatory-note constraints without modifying any previous outcomes or
-- derived statistics. Legacy placeholders remain valid immutable history.
ALTER TABLE review_checks DROP CONSTRAINT review_checks_results_consistent;
ALTER TABLE review_checks ADD CONSTRAINT review_checks_results_consistent CHECK (
    COALESCE((
        (
            check_status = 'served'
            AND finding IS NULL AND user_verdict IS NULL AND fix_status IS NULL
            AND user_note IS NULL AND signal_feedback IS NULL AND signal_feedback_note IS NULL
        ) OR (
            check_status IN ('skipped', 'withheld')
            AND finding = check_status AND user_verdict = check_status AND fix_status = check_status
            AND (user_note IS NULL OR user_note = check_status)
        ) OR (
            check_status = 'checked'
            AND finding IN ('not-found', 'suspected', 'not-applicable')
            AND user_verdict IS NOT NULL AND fix_status IS NOT NULL
            AND (
                finding = 'suspected'
                OR (
                    user_verdict IN ('skipped', 'withheld') AND fix_status IN ('skipped', 'withheld')
                    AND (user_note IS NULL OR user_note IN ('skipped', 'withheld'))
                )
            )
            AND (fix_status IN ('skipped', 'withheld') OR user_verdict IN ('confirmed', 'trivial'))
        )
    ), FALSE)
);

-- DROP irreversibly retires company content in the live relation. Backups,
-- WAL archives and earlier exports need a separate retention/purge review.
ALTER TABLE signal_deliveries DROP CONSTRAINT signal_deliveries_company_valid;
ALTER TABLE signal_deliveries DROP COLUMN company;

-- A formerly company-blocked delivery can become complete if every issued
-- check and all six technology facets were already recorded. No result,
-- note, signal feedback or project context is fabricated.
WITH completion AS (
    SELECT d.id,
        (
            EXISTS (SELECT 1 FROM review_checks c WHERE c.signal_delivery_id = d.id)
            AND NOT EXISTS (
                SELECT 1 FROM review_checks c
                WHERE c.signal_delivery_id = d.id AND c.check_status = 'served'
            )
            AND d.project_context ?& ARRAY[
                'languages', 'frameworks', 'runtimes', 'ecosystems', 'tools', 'agentEnvironments'
            ]::text[]
        ) AS complete
    FROM signal_deliveries d
)
UPDATE signal_deliveries d SET
    is_reported = completion.complete,
    reported_at = CASE
        WHEN completion.complete THEN COALESCE(d.reported_at, now()) ELSE NULL
    END
FROM completion WHERE d.id = completion.id;

COMMIT;
-- Verify using npm run -w @iron-bro/db db:verify.
-- Explicitly expire or purge backups/exports that still contain old company values.
