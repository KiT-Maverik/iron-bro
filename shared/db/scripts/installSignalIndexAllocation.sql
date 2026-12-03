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


-- Enforce same-owner integrity even for direct SQL and future trusted jobs.
-- Parent ownership is immutable so a valid child cannot become cross-account later.
CREATE OR REPLACE FUNCTION review_prevent_owner_reassignment() RETURNS trigger
LANGUAGE plpgsql AS $owner$
BEGIN
    IF NEW.user_id IS DISTINCT FROM OLD.user_id THEN
        RAISE EXCEPTION 'Review/profile owner is immutable' USING ERRCODE = '23514';
    END IF;
    RETURN NEW;
END;
$owner$;

CREATE TRIGGER review_sessions_immutable_owner_before_update
BEFORE UPDATE OF user_id ON review_sessions
FOR EACH ROW EXECUTE FUNCTION review_prevent_owner_reassignment();

CREATE TRIGGER review_profiles_immutable_owner_before_update
BEFORE UPDATE OF user_id ON review_profiles
FOR EACH ROW EXECUTE FUNCTION review_prevent_owner_reassignment();

-- Explicit owner comparison is required because independent nullable FKs
-- cannot express ON DELETE SET NULL (only review_session_id or profile_id)
-- with a composite FK through the current Drizzle schema.
CREATE OR REPLACE FUNCTION review_assert_child_owner() RETURNS trigger
LANGUAGE plpgsql AS $owner$
DECLARE actual_owner uuid;
BEGIN
    IF TG_TABLE_NAME = 'signal_deliveries' OR TG_TABLE_NAME = 'review_sessions' THEN
        IF NEW.review_profile_id IS NOT NULL THEN
            SELECT user_id INTO actual_owner FROM review_profiles
            WHERE id = NEW.review_profile_id FOR KEY SHARE;
            IF actual_owner IS DISTINCT FROM NEW.user_id THEN
                RAISE EXCEPTION 'Review profile belongs to a different owner' USING ERRCODE = '23514';
            END IF;
        END IF;
    END IF;
    IF TG_TABLE_NAME = 'signal_deliveries' OR TG_TABLE_NAME = 'review_ci_tokens' THEN
        IF NEW.review_session_id IS NOT NULL THEN
            SELECT user_id INTO actual_owner FROM review_sessions
            WHERE id = NEW.review_session_id FOR KEY SHARE;
            IF actual_owner IS DISTINCT FROM NEW.user_id THEN
                RAISE EXCEPTION 'Logical review belongs to a different owner' USING ERRCODE = '23514';
            END IF;
        END IF;
    END IF;
    RETURN NEW;
END;
$owner$;

CREATE TRIGGER review_sessions_profile_owner_before_write
BEFORE INSERT OR UPDATE OF user_id, review_profile_id ON review_sessions
FOR EACH ROW EXECUTE FUNCTION review_assert_child_owner();

CREATE TRIGGER signal_deliveries_owner_before_write
BEFORE INSERT OR UPDATE OF user_id, review_session_id, review_profile_id ON signal_deliveries
FOR EACH ROW EXECUTE FUNCTION review_assert_child_owner();

CREATE TRIGGER review_ci_tokens_owner_before_write
BEFORE INSERT OR UPDATE OF user_id, review_session_id ON review_ci_tokens
FOR EACH ROW EXECUTE FUNCTION review_assert_child_owner();

COMMIT;
