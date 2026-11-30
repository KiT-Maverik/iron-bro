import { sql } from 'drizzle-orm';
import { check, index, pgTable, text, timestamp, uniqueIndex, uuid } from 'drizzle-orm/pg-core';

import { ReviewSessions_Table } from './reviewSession.table';
import { Signals_Table } from './signal.table';

/** A row means a signal was served, NOT that an agent checked or verified it. */
export const ReviewChecks_Table = pgTable(
    'review_checks',
    {
        id: uuid('id').defaultRandom().primaryKey(),
        reviewSessionId: uuid('review_session_id')
            .notNull()
            .references(() => ReviewSessions_Table.id, { onDelete: 'cascade' }),
        signalId: text('signal_id')
            .notNull()
            .references(() => Signals_Table.id, { onDelete: 'restrict' }),
        checkStatus: text('check_status', {
            enum: ['served', 'checked', 'skipped'],
        }).notNull().default('served'),
        finding: text('finding', { enum: ['not-found', 'suspected', 'not-applicable'] }),
        userVerdict: text('user_verdict', {
            enum: ['confirmed', 'false-positive', 'irrelevant', 'trivial', 'spam'],
        }),
        resolution: text('resolution', {
            enum: ['pending', 'deferred', 'wont-fix', 'fixed'],
        }),
        userNote: text('user_note'),
        servedAt: timestamp('served_at', { withTimezone: true }).notNull().defaultNow(),
        checkedAt: timestamp('checked_at', { withTimezone: true }),
    },
    (table) => [
        uniqueIndex('review_checks_session_signal_uq').on(table.reviewSessionId, table.signalId),
        index('review_checks_signal_id_idx').on(table.signalId),
        check('review_checks_status_valid', sql`${table.checkStatus} IN ('served', 'checked', 'skipped')`),
        check('review_checks_finding_valid', sql`${table.finding} IS NULL OR ${table.finding} IN ('not-found', 'suspected', 'not-applicable')`),
        check('review_checks_verdict_valid', sql`${table.userVerdict} IS NULL OR ${table.userVerdict} IN ('confirmed', 'false-positive', 'irrelevant', 'trivial', 'spam')`),
        check('review_checks_resolution_valid', sql`${table.resolution} IS NULL OR ${table.resolution} IN ('pending', 'deferred', 'wont-fix', 'fixed')`),
        check('review_checks_finding_requires_check', sql`${table.finding} IS NULL OR ${table.checkStatus} = 'checked'`),
        check('review_checks_verdict_requires_finding', sql`${table.userVerdict} IS NULL OR COALESCE(${table.finding}, '') = 'suspected'`),
        check('review_checks_resolution_requires_finding', sql`${table.resolution} IS NULL OR COALESCE(${table.finding}, '') = 'suspected'`),
        check('review_checks_note_requires_finding', sql`${table.userNote} IS NULL OR COALESCE(${table.finding}, '') = 'suspected'`),
        check('review_checks_checked_at_requires_check', sql`${table.checkedAt} IS NULL OR ${table.checkStatus} = 'checked'`),
    ],
);

export type ReviewCheck_Select = typeof ReviewChecks_Table.$inferSelect;
export type ReviewCheck_Insert = typeof ReviewChecks_Table.$inferInsert;
