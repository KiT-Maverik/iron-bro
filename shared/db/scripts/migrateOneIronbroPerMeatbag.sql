-- Forward-only owner cardinality change: one Iron Bro service account per Meatbag.
-- A Meatbag may still issue many API credentials and use many external MCP clients.
-- Review a production backup first. Never silently choose, merge or delete accounts.
BEGIN;
LOCK TABLE ironbros IN ACCESS EXCLUSIVE MODE;
DO $constraint$
BEGIN
    IF EXISTS (
        SELECT 1
        FROM ironbros
        WHERE owner_meatbag_id IS NOT NULL
        GROUP BY owner_meatbag_id
        HAVING count(*) > 1
    ) THEN
        RAISE EXCEPTION 'Cannot enforce one Iron Bro per Meatbag: existing owner has multiple accounts; resolve explicitly before migration';
    END IF;
END;
$constraint$;
-- PostgreSQL UNIQUE permits multiple NULL owner references (unclaimed rows).
CREATE UNIQUE INDEX IF NOT EXISTS ironbros_owner_meatbag_uq ON ironbros (owner_meatbag_id);
-- The unique B-tree subsumes the previous nonunique owner lookup index.
DROP INDEX IF EXISTS ironbros_owner_idx;
COMMIT;
