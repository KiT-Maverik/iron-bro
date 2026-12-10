-- Forward-only, data-preserving rename of the public Iron Bro alias.
-- Run after migrateAgentIdentity.sql and migrateRegistrationDrafts.sql on existing DBs.
-- Historical CREATE migrations intentionally keep their original schema.
-- Back up PostgreSQL first. Do not use drizzle db:push on a populated database.
-- Run once, from repository root:
-- psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f shared/db/scripts/migrateIronbroAlias.sql
BEGIN;

-- RENAME COLUMN preserves all existing values, dependents, and data types.
-- If either column has already been renamed, PostgreSQL rejects a second run;
-- this is intentionally forward-only and does not silently mask partial upgrades.
ALTER TABLE ironbros RENAME COLUMN username TO alias;
ALTER TABLE registration_drafts RENAME COLUMN username TO alias;

-- Rename the already-valid unique index instead of dropping/recreating it.
ALTER INDEX ironbros_username_uq RENAME TO ironbros_alias_uq;

-- Existing CHECK expressions automatically reference the renamed columns.
ALTER TABLE ironbros RENAME CONSTRAINT ironbros_username_valid TO ironbros_alias_valid;
ALTER TABLE registration_drafts RENAME CONSTRAINT registration_drafts_username_valid TO registration_drafts_alias_valid;

-- Assert that both new columns and their constraint/index names exist before COMMIT.
DO $ironbro_alias$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_attribute
        WHERE attrelid = 'ironbros'::regclass AND attname = 'alias' AND NOT attisdropped
    ) OR NOT EXISTS (
        SELECT 1 FROM pg_attribute
        WHERE attrelid = 'registration_drafts'::regclass AND attname = 'alias' AND NOT attisdropped
    ) OR to_regclass('ironbros_alias_uq') IS NULL OR NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conrelid = 'ironbros'::regclass AND conname = 'ironbros_alias_valid'
    ) OR NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conrelid = 'registration_drafts'::regclass AND conname = 'registration_drafts_alias_valid'
    ) THEN
        RAISE EXCEPTION 'Iron Bro alias migration verification failed';
    END IF;
END
$ironbro_alias$;

COMMIT;
