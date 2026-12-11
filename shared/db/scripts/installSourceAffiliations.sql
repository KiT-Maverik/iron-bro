-- Install on a fresh Drizzle schema or after migrateSources.sql.
-- Only links to existing public Signal Sets are allowed; links are additive only.
BEGIN;

-- Acquire the shared scoring lock before ANY row is locked by the writer.
-- A BEFORE ROW UPDATE trigger runs after the target tuple is locked, so it can
-- still deadlock with reporting. Statement-level BEFORE triggers avoid that.
CREATE OR REPLACE FUNCTION sources_acquire_scoring_lock() RETURNS trigger
LANGUAGE plpgsql AS $source_lock$
BEGIN
    PERFORM pg_advisory_xact_lock(47653, 1);
    RETURN NEW;
END
$source_lock$;
DROP TRIGGER IF EXISTS sources_acquire_scoring_lock_before_write ON sources;
CREATE TRIGGER sources_acquire_scoring_lock_before_write
BEFORE INSERT OR UPDATE OF affiliations ON sources
FOR EACH STATEMENT EXECUTE FUNCTION sources_acquire_scoring_lock();
DROP TRIGGER IF EXISTS signal_sources_acquire_scoring_lock_before_write ON signal_sources;
CREATE TRIGGER signal_sources_acquire_scoring_lock_before_write
BEFORE INSERT OR UPDATE OF source_id, signal_id ON signal_sources
FOR EACH STATEMENT EXECUTE FUNCTION sources_acquire_scoring_lock();

CREATE OR REPLACE FUNCTION sources_validate_affiliations() RETURNS trigger
LANGUAGE plpgsql AS $$
BEGIN
    -- Serialize with concurrent set deletions; UUID[] does not support foreign keys.
    PERFORM 1 FROM public.signal_sets WHERE id = ANY(NEW.affiliations) FOR KEY SHARE;
    IF EXISTS (
        SELECT 1 FROM unnest(NEW.affiliations) AS affiliated(set_id)
        GROUP BY affiliated.set_id HAVING count(*) > 1
    ) OR (SELECT count(*) FROM public.signal_sets WHERE id = ANY(NEW.affiliations)) <> cardinality(NEW.affiliations) THEN
        RAISE EXCEPTION 'Source affiliations must be unique, existing Signal Set UUIDs';
    END IF;
    RETURN NEW;
END
$$;
DROP TRIGGER IF EXISTS sources_validate_affiliations_before_write ON sources;
CREATE TRIGGER sources_validate_affiliations_before_write
BEFORE INSERT OR UPDATE OF affiliations ON sources
FOR EACH ROW EXECUTE FUNCTION sources_validate_affiliations();

-- This restricted SECURITY DEFINER function updates junction rows and public
-- derived scores without granting the local curator unrestricted table UPDATE.
CREATE OR REPLACE FUNCTION sources_propagate_affiliations(p_source_id uuid, p_signal_id uuid DEFAULT NULL)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER
SET search_path = pg_catalog, public, pg_temp
AS $$
DECLARE affected uuid[];
BEGIN
    PERFORM pg_advisory_xact_lock(47653, 1);
    WITH inserted AS (
        INSERT INTO public.signal_set_members(set_id, signal_id)
        SELECT a.set_id, ss.signal_id
        FROM public.sources s
        CROSS JOIN LATERAL unnest(s.affiliations) AS a(set_id)
        JOIN public.signal_sources ss ON ss.source_id = s.id
        WHERE s.id = p_source_id AND (p_signal_id IS NULL OR ss.signal_id = p_signal_id)
        ON CONFLICT DO NOTHING
        RETURNING set_id
    )
    SELECT array_agg(DISTINCT set_id) INTO affected FROM inserted;

    IF cardinality(affected) > 0 THEN
        UPDATE public.signal_sets sets
        SET weight = COALESCE((
              SELECT avg(s.weight) FROM public.signal_set_members m
              JOIN public.signals s ON s.id = m.signal_id WHERE m.set_id = sets.id
            ), 0),
            rating = COALESCE((
              SELECT avg(s.rating) FROM public.signal_set_members m
              JOIN public.signals s ON s.id = m.signal_id WHERE m.set_id = sets.id
            ), 0),
            performance_score = COALESCE((
              SELECT avg(s.performance_score) FROM public.signal_set_members m
              JOIN public.signals s ON s.id = m.signal_id WHERE m.set_id = sets.id
            ), 0),
            consensus_score = (
              SELECT avg(s.consensus_score) FROM public.signal_set_members m
              JOIN public.signals s ON s.id = m.signal_id WHERE m.set_id = sets.id
            )
        WHERE sets.id = ANY(affected);
    END IF;
END
$$;
REVOKE ALL ON FUNCTION sources_propagate_affiliations(uuid, uuid) FROM PUBLIC;
-- Invoker roles trigger definer-owned wrappers; they do not get arbitrary function execution rights.

CREATE OR REPLACE FUNCTION sources_affiliations_changed() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER
SET search_path = pg_catalog, public, pg_temp AS $$
BEGIN
    PERFORM public.sources_propagate_affiliations(NEW.id);
    RETURN NEW;
END
$$;
DROP TRIGGER IF EXISTS sources_affiliations_changed_after_write ON sources;
CREATE TRIGGER sources_affiliations_changed_after_write
AFTER INSERT OR UPDATE OF affiliations ON sources
FOR EACH ROW EXECUTE FUNCTION sources_affiliations_changed();

CREATE OR REPLACE FUNCTION signal_sources_affiliations_changed() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER
SET search_path = pg_catalog, public, pg_temp AS $$
BEGIN
    PERFORM public.sources_propagate_affiliations(NEW.source_id, NEW.signal_id);
    RETURN NEW;
END
$$;
DROP TRIGGER IF EXISTS signal_sources_affiliations_changed_after_write ON signal_sources;
CREATE TRIGGER signal_sources_affiliations_changed_after_write
AFTER INSERT OR UPDATE OF source_id, signal_id ON signal_sources
FOR EACH ROW EXECUTE FUNCTION signal_sources_affiliations_changed();

-- PostgreSQL cannot represent UUID[] elements as regular foreign keys.
-- Forbid removing a still-affiliated set rather than silently orphaning IDs.
CREATE OR REPLACE FUNCTION signal_sets_guard_affiliations_delete() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    IF EXISTS (SELECT 1 FROM sources WHERE OLD.id = ANY(affiliations)) THEN
        RAISE EXCEPTION 'Cannot delete a Signal Set referenced in source affiliations';
    END IF;
    RETURN OLD;
END
$$;
DROP TRIGGER IF EXISTS signal_sets_guard_affiliations_delete ON signal_sets;
CREATE TRIGGER signal_sets_guard_affiliations_delete
BEFORE DELETE ON signal_sets
FOR EACH ROW EXECUTE FUNCTION signal_sets_guard_affiliations_delete();

COMMIT;
