import { sql } from 'drizzle-orm';
import { check, index, integer, pgTable, primaryKey, uniqueIndex, uuid } from 'drizzle-orm/pg-core';
import { ReviewSessions_Table } from './reviewSession.table';
import { Signals_Table } from './signal.table';

/**
 * An immutable ordered candidate list. A row is NOT a delivery or finding.
 * The signal FK RESTRICTs hard deletes of any snapshotted catalog entry;
 * it cannot silently be replaced by a different signal after deletion.
 */
export const ReviewSessionSignals_Table = pgTable(
    'review_session_signals',
    {
        reviewSessionId: uuid('review_session_id')
            .notNull()
            .references(() => ReviewSessions_Table.id, { onDelete: 'cascade' }),
        signalId: uuid('signal_id')
            .notNull()
            .references(() => Signals_Table.id, { onDelete: 'restrict' }),
        position: integer('position').notNull(),
    },
    (table) => [
        primaryKey({ name: 'review_session_signals_position_pk', columns: [table.reviewSessionId, table.position] }),
        uniqueIndex('review_session_signals_session_signal_uq').on(table.reviewSessionId, table.signalId),
        index('review_session_signals_signal_idx').on(table.signalId),
        check('review_session_signals_position_valid', sql`${table.position} >= 0`),
    ],
);
export type ReviewSessionSignal_Select = typeof ReviewSessionSignals_Table.$inferSelect;
export type ReviewSessionSignal_Insert = typeof ReviewSessionSignals_Table.$inferInsert;
