-- PR #256: one verified Meatbag owns at most one Iron Bro account.
-- Explicit, forward-only, non-destructive migration. Never use db:push on a populated database.
-- NULL owners remain legal (unclaimed service accounts). No users, credentials,
-- reviews, signals, signal sets or catalog data are removed or reassigned.
BEGIN;
LOCK TABLE ironbros IN SHARE ROW EXCLUSIVE MODE;
DO $ownership$
BEGIN
    IF EXISTS (
        SELECT 1 FROM ironbros
        WHERE owner_meatbag_id IS NOT NULL
        GROUP BY owner_meatbag_id HAVING count(*) > 1
    ) THEN
        RAISE EXCEPTION 'Duplicate Iron Bro accounts for the same Meatbag: resolve manually before migrateIronbroOwnership.sql';
    END IF;
END;
$ownership$;

CREATE UNIQUE INDEX IF NOT EXISTS ironbros_owner_meatbag_uq ON ironbros(owner_meatbag_id);
DO $ownership$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_index i
        JOIN pg_attribute a ON a.attrelid = i.indrelid
        WHERE i.indexrelid = to_regclass('ironbros_owner_meatbag_uq')
          AND i.indrelid = to_regclass('ironbros')
          AND i.indisunique AND i.indisvalid AND i.indisready
          AND i.indnkeyatts = 1 AND i.indnatts = 1 AND i.indpred IS NULL
          AND a.attnum = i.indkey[0] AND a.attname = 'owner_meatbag_id'
    ) THEN
        RAISE EXCEPTION 'Invalid ownership unique index; migration aborted without changing data';
    END IF;
END;
$ownership$;
DROP INDEX IF EXISTS ironbros_owner_idx;
COMMIT;
