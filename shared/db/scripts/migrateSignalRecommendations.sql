-- Lossless schema rename. PostgreSQL RENAME COLUMN preserves values, indexes and NOT NULL.
-- Review the live schema and coordinate an application cutover before executing.
-- DO NOT use db:init:fresh or db:push on a populated production database.
-- This script is intentionally not idempotent: drift or repeated execution fails closed.
-- Run only after approval: psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f shared/db/scripts/migrateSignalRecommendations.sql
BEGIN;
ALTER TABLE signals RENAME COLUMN remediation TO recommendations;
ALTER TABLE signal_proposals RENAME COLUMN remediation TO recommendations;
COMMIT;
