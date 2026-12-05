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

-- Install the same declarative partition protection as fresh db:push.
\ir installReviewAssignmentGuards.sql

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
