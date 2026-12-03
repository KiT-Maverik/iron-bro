-- Run after creating the Drizzle schema on a NEW, EMPTY database.
-- Also invoked logically by the populated-database migration below (same definitions).
-- Run in a transaction. Safe to repeat; counter values never decrease.
BEGIN;

CREATE TABLE IF NOT EXISTS signal_category_counters (
    category signal_primary_category PRIMARY KEY,
    last_index bigint NOT NULL CHECK (last_index >= 0)
);

-- Match the persisted maximum, never reinitialize a category at zero.
INSERT INTO signal_category_counters (category, last_index)
SELECT category, max("index")::bigint FROM signals GROUP BY category
ON CONFLICT (category) DO UPDATE
SET last_index = GREATEST(signal_category_counters.last_index, EXCLUDED.last_index);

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
    IF NEW.category IS DISTINCT FROM OLD.category
        OR NEW."index" IS DISTINCT FROM OLD."index" THEN
        RAISE EXCEPTION 'Published signal category and index are immutable'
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
