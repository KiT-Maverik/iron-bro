-- PR #234: EXPAND FIRST. Backup and verify before running on populated PostgreSQL.
-- May run while legacy app readers still exist; do NOT drop reporter_profiles yet.
-- Idempotent for re-runs. Requires migrateAgentIdentity.sql (ironbros) first.
BEGIN;
DO $verify$
BEGIN
    IF to_regclass('ironbros') IS NULL OR to_regclass('signal_publication_proposals') IS NULL THEN
        RAISE EXCEPTION 'Run agent identity and publication-proposal migrations before identity cleanup';
    END IF;
END $verify$;
ALTER TABLE signal_publication_proposals ADD COLUMN IF NOT EXISTS credited_ironbro_user_id uuid;
DO $expand$
DECLARE rel text; previous_fk record; has_orphans boolean;
BEGIN
    -- The original reporter_user_id UUIDs refer to account IDs; their new FK
    -- is an Ironbro principal, never a personal reporter profile.
    FOREACH rel IN ARRAY ARRAY['signals','signal_proposals'] LOOP
        FOR previous_fk IN
            SELECT conname FROM pg_constraint
            WHERE conrelid = to_regclass(rel) AND confrelid = to_regclass('reporter_profiles') AND contype = 'f'
        LOOP
            EXECUTE format('ALTER TABLE %I DROP CONSTRAINT %I', rel, previous_fk.conname);
        END LOOP;
        -- Preserve attribution: a missing agent principal is a migration
        -- prerequisite error, never permission to erase credited authorship.
        EXECUTE format(
            'SELECT EXISTS(SELECT 1 FROM %I AS t WHERE t.reporter_user_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM ironbros i WHERE i.user_id=t.reporter_user_id))',
            rel
        ) INTO has_orphans;
        IF has_orphans THEN
            RAISE EXCEPTION 'Legacy credit in % has no Ironbro account. Backfill migrateAgentIdentity.sql before expanding.', rel;
        END IF;
        IF NOT EXISTS (
            SELECT 1 FROM pg_constraint c
            WHERE c.conrelid = to_regclass(rel) AND c.confrelid = to_regclass('ironbros') AND c.contype = 'f'
        ) THEN
            EXECUTE format('ALTER TABLE %I ADD CONSTRAINT %I FOREIGN KEY (reporter_user_id) REFERENCES ironbros(user_id) ON DELETE SET NULL NOT VALID',
                rel, rel || '_reporter_ironbro_fk');
        END IF;
    END LOOP;
    -- Existing citation consent is backfilled, never overwritten when already
    -- recorded under the new column. A second pass occurs at contract cutover.
    IF EXISTS (
        SELECT 1 FROM pg_attribute
        WHERE attrelid = 'signal_publication_proposals'::regclass
          AND attname = 'reporter_profile_user_id' AND attnum > 0 AND NOT attisdropped
    ) THEN
        IF EXISTS (
            SELECT 1 FROM signal_publication_proposals AS p
            WHERE p.reporter_profile_user_id IS NOT NULL
              AND NOT EXISTS (SELECT 1 FROM ironbros i WHERE i.user_id=p.reporter_profile_user_id)
        ) THEN
            RAISE EXCEPTION 'Legacy publication credit has no Ironbro account. Backfill identities before expanding.';
        END IF;
        UPDATE signal_publication_proposals AS p
        SET credited_ironbro_user_id = p.reporter_profile_user_id
        WHERE p.credited_ironbro_user_id IS NULL
          AND EXISTS (SELECT 1 FROM ironbros i WHERE i.user_id = p.reporter_profile_user_id);
    END IF;
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint c WHERE c.conrelid = 'signal_publication_proposals'::regclass
          AND c.confrelid = 'ironbros'::regclass AND c.contype = 'f'
    ) THEN
        ALTER TABLE signal_publication_proposals
        ADD CONSTRAINT signal_pub_proposals_ironbro_credit_fk
        FOREIGN KEY (credited_ironbro_user_id) REFERENCES ironbros(user_id) ON DELETE SET NULL NOT VALID;
    END IF;
END $expand$;
-- Validate existing links without disabling their protection.
DO $validate$
DECLARE rel text;
BEGIN
    FOREACH rel IN ARRAY ARRAY['signals','signal_proposals'] LOOP
        IF EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid=to_regclass(rel) AND conname=rel || '_reporter_ironbro_fk') THEN
            EXECUTE format('ALTER TABLE %I VALIDATE CONSTRAINT %I', rel, rel || '_reporter_ironbro_fk');
        END IF;
    END LOOP;
    IF EXISTS (SELECT 1 FROM pg_constraint WHERE conname='signal_pub_proposals_ironbro_credit_fk'
        AND conrelid='signal_publication_proposals'::regclass) THEN
        ALTER TABLE signal_publication_proposals VALIDATE CONSTRAINT signal_pub_proposals_ironbro_credit_fk;
    END IF;
END $validate$;
COMMIT;
