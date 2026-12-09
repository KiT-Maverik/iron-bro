import { sql } from 'drizzle-orm';
import { check, index, integer, jsonb, pgTable, timestamp, uniqueIndex, uuid } from 'drizzle-orm/pg-core';
import { Signals_Table } from './signal.table.js';

/**
 * Published, immutable agent-facing text. The database publication triggers
 * own the revision counter, current pointer and composite FK installation; app writers must not
 * insert, update, or delete these rows directly.
 *
 * Content deliberately contains no reporter identity, account IDs, or scores.
 */
export const SignalRevisions_Table = pgTable(
    'signal_revisions',
    {
        id: uuid('id').defaultRandom().primaryKey(),
        signalId: uuid('signal_id')
            .notNull()
            .references(() => Signals_Table.id, { onDelete: 'cascade' }),
        revisionNumber: integer('revision_number').notNull(),
        content: jsonb('content').$type<Record<string, unknown>>().notNull(),
        publishedAt: timestamp('published_at', { withTimezone: true }).notNull().defaultNow(),
    },
    (table) => [
        uniqueIndex('signal_revisions_signal_number_uq').on(table.signalId, table.revisionNumber),
        uniqueIndex('signal_revisions_id_signal_uq').on(table.id, table.signalId),
        index('signal_revisions_signal_published_idx').on(table.signalId, table.publishedAt),
        check('signal_revisions_number_positive', sql`${table.revisionNumber} > 0`),
        check('signal_revisions_content_object', sql`jsonb_typeof(${table.content}) = 'object'`),
    ],
);

export type SignalRevision_Select = typeof SignalRevisions_Table.$inferSelect;
export type SignalRevision_Insert = typeof SignalRevisions_Table.$inferInsert;
