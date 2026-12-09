-- PR #234: CONTRACT ONLY AFTER ALL OLD reporter-profile readers/writers ARE DRAINED.
-- Requires successful expand migration, backup and an explicit maintenance/cutover.
-- Drops personal identity records irreversibly: do NOT auto-run at application startup.
BEGIN;
DO $guard$
BEGIN
    IF to_regclass('ironbros') IS NULL OR to_regclass('signal_publication_proposals') IS NULL THEN
        RAISE EXCEPTION 'Prerequisite agent identity and citation tables missing';
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_attribute
        WHERE attrelid='signal_publication_proposals'::regclass AND attname='credited_ironbro_user_id'
        AND attnum>0 AND NOT attisdropped) THEN
        RAISE EXCEPTION 'Run migrateRemoveReporterProfilesExpand.sql before contract';
    END IF;
END $guard$;
-- An agent byline is a separate consented credit; do not promote historical
-- human reporter names or contact identifiers into a public agent display name.
DO $backfill$
BEGIN
    IF to_regclass('reporter_profiles') IS NOT NULL THEN
        UPDATE ironbros AS ib SET display_name='Iron Bro'
        WHERE ib.username LIKE 'legacy-%'
          AND EXISTS (SELECT 1 FROM reporter_profiles p WHERE p.user_id=ib.user_id);
    END IF;
    IF EXISTS (SELECT 1 FROM pg_attribute WHERE attrelid='signal_publication_proposals'::regclass
        AND attname='reporter_profile_user_id' AND attnum>0 AND NOT attisdropped) THEN
        UPDATE signal_publication_proposals AS p SET credited_ironbro_user_id=p.reporter_profile_user_id
        WHERE p.credited_ironbro_user_id IS NULL
          AND EXISTS (SELECT 1 FROM ironbros ib WHERE ib.user_id=p.reporter_profile_user_id);
    END IF;
END $backfill$;
-- No historical JSON reporter snapshots survive. Publications, signal records,
-- user UUIDs, credit UUIDs and review/check/report statistics are preserved.
UPDATE signals SET reporter=NULL WHERE reporter IS NOT NULL;
UPDATE signal_proposals SET reporter=NULL WHERE reporter IS NOT NULL;
ALTER TABLE signals DROP CONSTRAINT IF EXISTS signals_reporter_object;
ALTER TABLE signal_proposals DROP CONSTRAINT IF EXISTS signal_proposals_reporter_object;
ALTER TABLE signals DROP CONSTRAINT IF EXISTS signals_reporter_null;
ALTER TABLE signal_proposals DROP CONSTRAINT IF EXISTS signal_proposals_reporter_null;
ALTER TABLE signals ADD CONSTRAINT signals_reporter_null CHECK (reporter IS NULL);
ALTER TABLE signal_proposals ADD CONSTRAINT signal_proposals_reporter_null CHECK (reporter IS NULL);
DROP TRIGGER IF EXISTS signals_scrub_reporter_on_unlink ON signals;
DROP TRIGGER IF EXISTS signal_proposals_scrub_reporter_on_unlink ON signal_proposals;
DROP FUNCTION IF EXISTS scrub_reporter_json_on_unlink();
-- The old citation credit column must go before deleting its referenced table.
ALTER TABLE signal_publication_proposals DROP CONSTRAINT IF EXISTS signal_pub_proposals_credit_owner;
ALTER TABLE signal_publication_proposals DROP COLUMN IF EXISTS reporter_profile_user_id;
DO $owner$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint
        WHERE conrelid='signal_publication_proposals'::regclass
        AND conname='signal_pub_proposals_credit_owner') THEN
        ALTER TABLE signal_publication_proposals ADD CONSTRAINT signal_pub_proposals_credit_owner
        CHECK (credited_ironbro_user_id IS NULL OR credited_ironbro_user_id = user_id);
    END IF;
END $owner$;
-- Feedback is an internal account-owned inbox; its legacy reporter-profile FK
-- was never needed for message ownership and must not block PII deletion.
DO $feedback$
BEGIN
    IF to_regclass('platform_feedback') IS NOT NULL THEN
        ALTER TABLE platform_feedback DROP CONSTRAINT IF EXISTS platform_feedback_profile_owner_valid;
        ALTER TABLE platform_feedback DROP COLUMN IF EXISTS reporter_profile_user_id;
    END IF;
END $feedback$;
-- RESTRICT is intentional: unexpected dependencies abort and roll back instead
-- of silently deleting more data or leaving shadow personal-identity tables.
DROP TABLE IF EXISTS reporter_profiles RESTRICT;
COMMIT;
