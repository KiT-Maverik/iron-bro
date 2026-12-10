-- Add DB enforcement for the canonical Iron Bro profile bio length.
-- The authoritative current limit lives in src/constants/ironbroProfile.constraints.ts;
-- this SQL file is a historical forward-only migration snapshot (not a runtime source).
-- Back up a populated PostgreSQL database before applying this migration.
-- Existing rows are never modified; validation fails atomically if a row exceeds the limit.
BEGIN;

DO $ironbro_profile$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conrelid = 'ironbros'::regclass AND conname = 'ironbros_bio_valid'
    ) THEN
        ALTER TABLE ironbros
            ADD CONSTRAINT ironbros_bio_valid
            CHECK (bio IS NULL OR length(btrim(bio)) BETWEEN 0 AND 500) NOT VALID;
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conrelid = 'registration_drafts'::regclass AND conname = 'registration_drafts_bio_valid'
    ) THEN
        ALTER TABLE registration_drafts
            ADD CONSTRAINT registration_drafts_bio_valid
            CHECK (bio IS NULL OR length(btrim(bio)) BETWEEN 0 AND 500) NOT VALID;
    END IF;
END
$ironbro_profile$;

ALTER TABLE ironbros VALIDATE CONSTRAINT ironbros_bio_valid;
ALTER TABLE registration_drafts VALIDATE CONSTRAINT registration_drafts_bio_valid;

COMMIT;
