-- Run after creating the Drizzle schema on a NEW, EMPTY database.
-- This is a fresh-schema bootstrap ONLY. No legacy data, counter backfill or ID conversion.
-- Install before permitting the first published signal INSERT.
BEGIN;

CREATE TABLE IF NOT EXISTS signal_category_counters (
    category signal_primary_category PRIMARY KEY,
    last_index bigint NOT NULL CHECK (last_index >= 0)
);

-- Fail rather than silently fabricating historical indices if someone runs
-- the bootstrap on a populated database. Empty databases are the only target.
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM signals) THEN
        RAISE EXCEPTION 'Signal index bootstrap requires an empty signals table';
    END IF;
    IF EXISTS (SELECT 1 FROM signal_category_counters) THEN
        RAISE EXCEPTION 'Signal index bootstrap requires an empty counter table';
    END IF;
END;
$$;

CREATE OR REPLACE FUNCTION signals_allocate_index() RETURNS trigger
LANGUAGE plpgsql AS $$
DECLARE next_value bigint;
BEGIN
    IF NEW."index" IS NOT NULL THEN
        RAISE EXCEPTION 'Signal index is database-owned and must not be supplied'
            USING ERRCODE = '23514';
    END IF;

    INSERT INTO signal_category_counters (category, last_index)
    VALUES (NEW.category, 1)
    ON CONFLICT (category) DO UPDATE
        SET last_index = signal_category_counters.last_index + 1
    RETURNING last_index INTO next_value;

    IF next_value > 2147483647 THEN
        RAISE EXCEPTION 'Signal index exhausted for category %', NEW.category
            USING ERRCODE = '22003';
    END IF;

    NEW."index" := next_value::integer;
    RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION signals_prevent_address_change() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
    IF NEW.id IS DISTINCT FROM OLD.id
        OR NEW.category IS DISTINCT FROM OLD.category
        OR NEW."index" IS DISTINCT FROM OLD."index" THEN
        RAISE EXCEPTION 'Published signal identity, category and index are immutable'
            USING ERRCODE = '23514';
    END IF;
    RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS signals_allocate_index_before_insert ON signals;
CREATE TRIGGER signals_allocate_index_before_insert
BEFORE INSERT ON signals FOR EACH ROW EXECUTE FUNCTION signals_allocate_index();

DROP TRIGGER IF EXISTS signals_immutable_address_before_update ON signals;
CREATE TRIGGER signals_immutable_address_before_update
BEFORE UPDATE ON signals FOR EACH ROW EXECUTE FUNCTION signals_prevent_address_change();

COMMIT;
