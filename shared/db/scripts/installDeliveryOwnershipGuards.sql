-- Install on fresh Drizzle schema AFTER db:push (populated DB uses migrateDeliverySessionOwnership.sql).
-- These deferred checks make the owner-key ledger a verified derivative of the
-- session owner, not a second source of authorization.
CREATE FUNCTION assert_signal_delivery_owner_key(delivery_id uuid) RETURNS void LANGUAGE plpgsql AS $owner_key$
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM signal_deliveries d
        JOIN review_sessions r ON r.id = d.review_session_id
        JOIN signal_delivery_owner_keys k ON k.signal_delivery_id = d.id
        WHERE d.id = delivery_id
          AND k.user_id = r.user_id
          AND k.idempotency_key = d.idempotency_key
          AND k.is_pending_free = (NOT d.is_premium AND NOT d.is_reported AND d.agent_assignment_id IS NULL)
    ) THEN
        RAISE EXCEPTION 'Delivery owner-key invariant violated' USING ERRCODE = '23514';
    END IF;
END;
$owner_key$;

-- Trigger functions are table-specific; a shared CASE over NEW's row fields
-- fails to compile on PostgreSQL because the other table lacks that field.
CREATE FUNCTION check_delivery_owner_key_from_delivery() RETURNS trigger LANGUAGE plpgsql AS $delivery_key$
BEGIN
    PERFORM assert_signal_delivery_owner_key(NEW.id);
    RETURN NEW;
END;
$delivery_key$;
CREATE FUNCTION check_delivery_owner_key_from_ledger() RETURNS trigger LANGUAGE plpgsql AS $ledger_key$
BEGIN
    PERFORM assert_signal_delivery_owner_key(NEW.signal_delivery_id);
    RETURN NEW;
END;
$ledger_key$;

CREATE CONSTRAINT TRIGGER signal_deliveries_owner_key_check
    AFTER INSERT OR UPDATE OF review_session_id, idempotency_key, is_premium, is_reported, agent_assignment_id
    ON signal_deliveries DEFERRABLE INITIALLY DEFERRED
    FOR EACH ROW EXECUTE FUNCTION check_delivery_owner_key_from_delivery();

CREATE CONSTRAINT TRIGGER signal_delivery_owner_keys_integrity_check
    AFTER INSERT OR UPDATE ON signal_delivery_owner_keys
    DEFERRABLE INITIALLY DEFERRED
    FOR EACH ROW EXECUTE FUNCTION check_delivery_owner_key_from_ledger();

-- An explicit ledger deletion without deleting its session/delivery must fail.
CREATE FUNCTION protect_signal_delivery_owner_key_delete() RETURNS trigger LANGUAGE plpgsql AS $owner_key_delete$
BEGIN
    IF EXISTS (SELECT 1 FROM signal_deliveries WHERE id = OLD.signal_delivery_id) THEN
        RAISE EXCEPTION 'Cannot remove owner-key for a surviving delivery' USING ERRCODE = '23514';
    END IF;
    RETURN OLD;
END;
$owner_key_delete$;
CREATE CONSTRAINT TRIGGER signal_delivery_owner_keys_delete_check
    AFTER DELETE ON signal_delivery_owner_keys DEFERRABLE INITIALLY DEFERRED
    FOR EACH ROW EXECUTE FUNCTION protect_signal_delivery_owner_key_delete();

-- Prevent cross-account review-profile references from being smuggled into
-- a delivery by an internal/direct database writer.
CREATE FUNCTION check_signal_delivery_review_profile_owner() RETURNS trigger LANGUAGE plpgsql AS $delivery_profile$
DECLARE actual_owner uuid;
DECLARE profile_owner uuid;
BEGIN
    IF NEW.review_profile_id IS NOT NULL THEN
        SELECT user_id INTO actual_owner FROM review_sessions
        WHERE id = NEW.review_session_id FOR KEY SHARE;
        SELECT user_id INTO profile_owner FROM review_profiles
        WHERE id = NEW.review_profile_id FOR KEY SHARE;
        IF actual_owner IS NULL OR profile_owner IS DISTINCT FROM actual_owner THEN
            RAISE EXCEPTION 'Delivery review profile belongs to another session owner' USING ERRCODE = '23514';
        END IF;
    END IF;
    RETURN NEW;
END;
$delivery_profile$;
CREATE TRIGGER signal_deliveries_profile_owner_before_write
    BEFORE INSERT OR UPDATE OF review_session_id, review_profile_id ON signal_deliveries
    FOR EACH ROW EXECUTE FUNCTION check_signal_delivery_review_profile_owner();
