-- Read-only operator preflight for the catalog-only #231 + #233 integration.
-- This does NOT apply migrations or certify production backup / restore.
-- Execute on the intended database under a maintenance window with writers stopped.
BEGIN TRANSACTION READ ONLY;
SET LOCAL statement_timeout = '10s';
DO $preflight$
DECLARE rel text; populated boolean;
BEGIN
    IF to_regclass('signals') IS NULL OR to_regclass('signal_sets') IS NULL THEN
        RAISE EXCEPTION 'Expected signal catalog tables missing: inspect the deployed schema before upgrading';
    END IF;
    -- No historic identities/reviews/reports were declared for this prelaunch upgrade.
    -- Do not fabricate, delete, or silently transfer unexpected records.
    FOREACH rel IN ARRAY ARRAY[
        'users', 'ironbros', 'meatbags', 'agent_credentials', 'agent_claims',
        'registration_flows', 'review_web_login_codes', 'review_web_sessions',
        'meatbag_sessions', 'agent_web_sessions',
        'reporter_profiles', 'review_sessions', 'review_checks',
        'signal_deliveries', 'anonymous_review_checks',
        'review_anonymization_consents', 'review_anonymization_receipts',
        'signal_comments', 'signal_comment_votes'
    ] LOOP
        IF to_regclass(format('%I.%I', current_schema(), rel)) IS NOT NULL THEN
            EXECUTE format('SELECT EXISTS(SELECT 1 FROM %I.%I LIMIT 1)', current_schema(), rel)
                INTO populated;
            IF populated THEN
                RAISE EXCEPTION 'Cross-integration upgrade refused: unexpected populated %.%; do not delete or synthesize records',
                    current_schema(), rel;
            END IF;
        END IF;
    END LOOP;
END $preflight$;
SELECT
    (SELECT count(*) FROM signals) AS catalog_signals,
    (SELECT count(*) FROM signal_sets) AS catalog_signal_sets,
    to_regclass('books') IS NOT NULL AS legacy_books_present,
    to_regclass('sources') IS NOT NULL AS sources_present,
    to_regclass('ironbros_owner_meatbag_uq') IS NOT NULL AS ownership_index_present;
ROLLBACK;
