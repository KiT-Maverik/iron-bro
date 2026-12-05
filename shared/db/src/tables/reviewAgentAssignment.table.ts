import { sql } from 'drizzle-orm';
import { check, index, integer, pgTable, uniqueIndex, uuid } from 'drizzle-orm/pg-core';
import { ReviewSessions_Table } from './reviewSession.table';

/**
 * A persistent, owner-recoverable range of positions in one frozen review.
 * Not an agent identity, delivery, lease, access token or signal copy.
 * Partition bounds are immutable; only nextPosition advances on issuance.
 */
export const ReviewAgentAssignments_Table = pgTable(
    'review_agent_assignments',
    {
        id: uuid('id').defaultRandom().primaryKey(),
        reviewSessionId: uuid('review_session_id')
            .notNull()
            .references(() => ReviewSessions_Table.id, { onDelete: 'cascade' }),
        slot: integer('slot').notNull(),
        startPosition: integer('start_position').notNull(),
        endPosition: integer('end_position').notNull(),
        nextPosition: integer('next_position').notNull(),
    },
    (table) => [
        uniqueIndex('review_agent_assignments_session_slot_uq').on(table.reviewSessionId, table.slot),
        // Required for the composite delivery FK: a delivery cannot point at
        // an assignment belonging to another review session.
        uniqueIndex('review_agent_assignments_session_id_uq').on(table.reviewSessionId, table.id),
        index('review_agent_assignments_session_next_idx').on(table.reviewSessionId, table.nextPosition),
        check('review_agent_assignments_slot_valid', sql`${table.slot} BETWEEN 1 AND 64`),
        check(
            'review_agent_assignments_range_valid',
            sql`${table.startPosition} >= 0 AND ${table.endPosition} > ${table.startPosition}`,
        ),
        check(
            'review_agent_assignments_cursor_valid',
            sql`${table.nextPosition} >= ${table.startPosition} AND ${table.nextPosition} <= ${table.endPosition}`,
        ),
    ],
);

export type ReviewAgentAssignment_Select = typeof ReviewAgentAssignments_Table.$inferSelect;
export type ReviewAgentAssignment_Insert = typeof ReviewAgentAssignments_Table.$inferInsert;
