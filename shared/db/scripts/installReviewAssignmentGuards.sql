-- Install after fresh Drizzle db:push, or through migrateReviewAgentAssignments.sql.
-- Apply only to a schema without the trigger; deliberate failures expose drift.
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

