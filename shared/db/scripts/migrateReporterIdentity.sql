-- Back up the production DB first. This is a forward-only additive upgrade.
-- Execute explicitly against an EXISTING database after reviewing it:
-- psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f shared/db/scripts/migrateReporterIdentity.sql
-- NEVER use db:init:fresh on populated data.
BEGIN;
ALTER TABLE reporter_profiles ADD COLUMN IF NOT EXISTS display_name text;
ALTER TABLE reporter_profiles ADD COLUMN IF NOT EXISTS identity_type text;
ALTER TABLE reporter_profiles ADD COLUMN IF NOT EXISTS personal_identity_consent_at timestamptz;

-- Previously disclosed legal names/LinkedIn are preserved privately; legacy
-- people become public pseudonyms until they explicitly acknowledge new terms.
-- public_id is an independent random UUID (not users.id).
UPDATE reporter_profiles
SET display_name = 'Meatbag-' || translate(left(replace(public_id::text, '-', ''), 8), '0123456789abcdef', 'abcdefghijklmnop')
WHERE display_name IS NULL;
UPDATE reporter_profiles SET identity_type = 'meatbag' WHERE identity_type IS NULL;

ALTER TABLE reporter_profiles
    ALTER COLUMN display_name SET DEFAULT 'Iron Bro',
    ALTER COLUMN display_name SET NOT NULL,
    ALTER COLUMN identity_type SET DEFAULT 'iron-bro',
    ALTER COLUMN identity_type SET NOT NULL,
    ALTER COLUMN first_name DROP NOT NULL,
    ALTER COLUMN last_name DROP NOT NULL,
    ALTER COLUMN linkedin_id DROP NOT NULL;

DO $$ BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid = 'reporter_profiles'::regclass AND conname = 'reporter_profiles_persona_type_valid') THEN
        ALTER TABLE reporter_profiles ADD CONSTRAINT reporter_profiles_persona_type_valid
        CHECK (identity_type IN ('meatbag', 'iron-bro'));
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conrelid = 'reporter_profiles'::regclass AND conname = 'reporter_profiles_display_name_length_valid') THEN
        ALTER TABLE reporter_profiles ADD CONSTRAINT reporter_profiles_display_name_length_valid
        CHECK (length(btrim(display_name)) BETWEEN 2 AND 64);
    END IF;
END $$;
-- Mandatory PII scrubbing before any on-delete SET NULL unlink.
\ir installReporterAttributionPrivacy.sql
COMMIT;

-- Check privately that existing profiles retained all 3 personal columns,
-- opt-in flags and published signal reporter_user_id foreign-key associations.
-- New browser-only acknowledgements start NULL for every legacy profile.
-- Finish with npm run -w @iron-bro/db db:verify.
