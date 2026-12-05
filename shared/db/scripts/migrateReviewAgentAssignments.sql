-- Forward-only populated-DB upgrade after migrateFrozenReviewSelection.sql.
-- Inspect and run explicitly: psql "$DATABASE_URL" -v ON_ERROR_STOP=1
--   -f shared/db/scripts/migrateReviewAgentAssignments.sql
-- No existing delivery, check, report or statistics record is deleted.
BEGIN;
CREATE TABLE review_agent_assignments (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    review_session_id uuid NOT NULL REFERENCES review_sessions(id) ON DELETE CASCADE,
    slot integer NOT NULL,
    start_position integer NOT NULL,
    end_position integer NOT NULL,
    next_position integer NOT NULL,
    CONSTRAINT review_agent_assignments_slot_valid CHECK (slot BETWEEN 1 AND 64),
    CONSTRAINT review_agent_assignments_range_valid CHECK (start_position >= 0 AND end_position > start_position),
    CONSTRAINT review_agent_assignments_cursor_valid CHECK (next_position >= start_position AND next_position <= end_position)
);
CREATE UNIQUE INDEX review_agent_assignments_session_slot_uq ON review_agent_assignments(review_session_id, slot);
CREATE UNIQUE INDEX review_agent_assignments_session_id_uq ON review_agent_assignments(review_session_id, id);
CREATE INDEX review_agent_assignments_session_next_idx ON review_agent_assignments(review_session_id, next_position);

-- Even direct DB writers cannot make overlapping assignments or exceed the
-- materialized selection. Lock the parent session to serialize competing inserts.
CREATE FUNCTION enforce_review_agent_assignment_partition() RETURNS trigger LANGUAGE plpgsql AS $partition$
DECLARE frozen_count integer;
BEGIN
    IF TG_OP = 'UPDATE' AND (
        OLD.review_session_id IS DISTINCT FROM NEW.review_session_id OR
        OLD.slot IS DISTINCT FROM NEW.slot OR
        OLD.start_position IS DISTINCT FROM NEW.start_position OR
        OLD.end_position IS DISTINCT FROM NEW.end_position OR
        NEW.next_position < OLD.next_position
    ) THEN
        RAISE EXCEPTION 'Assignment partition and cursor cannot be reassigned or rewound' USING ERRCODE = '23514';
    END IF;
    SELECT selection_count INTO frozen_count FROM review_sessions
      WHERE id = NEW.review_session_id AND selection_snapshot IS NOT NULL FOR UPDATE;
    IF frozen_count IS NULL OR NEW.end_position > frozen_count THEN
        RAISE EXCEPTION 'Assignment is outside its frozen session selection' USING ERRCODE = '23514';
    END IF;
    IF TG_OP = 'INSERT' AND EXISTS (
        SELECT 1 FROM review_agent_assignments a
         WHERE a.review_session_id = NEW.review_session_id
           AND int4range(a.start_position, a.end_position, '[)') &&
               int4range(NEW.start_position, NEW.end_position, '[)')
    ) THEN
        RAISE EXCEPTION 'Overlapping assignment positions' USING ERRCODE = '23514';
    END IF;
    RETURN NEW;
END;
$partition$;
CREATE TRIGGER review_agent_assignments_partition_before_write
    BEFORE INSERT OR UPDATE ON review_agent_assignments
    FOR EACH ROW EXECUTE FUNCTION enforce_review_agent_assignment_partition();

ALTER TABLE signal_deliveries ADD COLUMN agent_assignment_id uuid;
CREATE INDEX signal_deliveries_assignment_idx ON signal_deliveries(agent_assignment_id);
ALTER TABLE signal_deliveries ADD CONSTRAINT signal_deliveries_assignment_review_required
    CHECK (agent_assignment_id IS NULL OR review_session_id IS NOT NULL);
ALTER TABLE signal_deliveries ADD CONSTRAINT signal_deliveries_assignment_same_review_fk
    FOREIGN KEY (review_session_id, agent_assignment_id)
    REFERENCES review_agent_assignments(review_session_id, id)
    ON DELETE RESTRICT;

-- Preserve the legacy account-wide Free guard for sequential reviews, while
-- allowing one independent pending delivery per distributed assignment.
DROP INDEX signal_deliveries_user_pending_free_uq;
CREATE UNIQUE INDEX signal_deliveries_user_pending_free_uq
    ON signal_deliveries(user_id)
    WHERE is_premium = false AND is_reported = false AND agent_assignment_id IS NULL;
CREATE UNIQUE INDEX signal_deliveries_assignment_pending_uq
    ON signal_deliveries(agent_assignment_id)
    WHERE agent_assignment_id IS NOT NULL AND is_reported = false;
COMMIT;

-- Verify with: npm run -w @iron-bro/db db:verify
