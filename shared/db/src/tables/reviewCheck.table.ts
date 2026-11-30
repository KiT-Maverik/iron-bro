import { sql } from 'drizzle-orm';
import { check, index, integer, pgTable, text, timestamp, uniqueIndex, uuid } from 'drizzle-orm/pg-core';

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
        batchNumber: integer('batch_number').notNull(),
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
        fixStatus: text('fix_status', {
            enum: ['deferred', 'wont-fix', 'fixed'],
        }),
        userNote: text('user_note'),
        servedAt: timestamp('served_at', { withTimezone: true }).notNull().defaultNow(),
        checkedAt: timestamp('checked_at', { withTimezone: true }),
    },
    (table) => [
        uniqueIndex('review_checks_session_signal_uq').on(table.reviewSessionId, table.signalId),
        index('review_checks_signal_id_idx').on(table.signalId),
        index('review_checks_session_batch_idx').on(table.reviewSessionId, table.batchNumber),
        check('review_checks_batch_positive', sql`${table.batchNumber} > 0`),
        check('review_checks_status_valid', sql`${table.checkStatus} IN ('served', 'checked', 'skipped')`),
        check('review_checks_finding_valid', sql`${table.finding} IS NULL OR ${table.finding} IN ('not-found', 'suspected', 'not-applicable')`),
        check('review_checks_verdict_valid', sql`${table.userVerdict} IS NULL OR ${table.userVerdict} IN ('confirmed', 'false-positive', 'irrelevant', 'trivial', 'spam')`),
        check('review_checks_fix_status_valid', sql`${table.fixStatus} IS NULL OR ${table.fixStatus} IN ('deferred', 'wont-fix', 'fixed')`),
        check('review_checks_finding_requires_check', sql`${table.finding} IS NULL OR ${table.checkStatus} = 'checked'`),
        check('review_checks_checked_requires_finding', sql`${table.checkStatus} <> 'checked' OR ${table.finding} IS NOT NULL`),
        check('review_checks_verdict_requires_finding', sql`${table.userVerdict} IS NULL OR COALESCE(${table.finding}, '') = 'suspected'`),
        check('review_checks_fix_status_requires_verdict', sql`${table.fixStatus} IS NULL OR COALESCE(${table.userVerdict}, '') IN ('confirmed', 'trivial')`),
        check('review_checks_note_requires_finding', sql`${table.userNote} IS NULL OR COALESCE(${table.finding}, '') = 'suspected'`),
        check('review_checks_checked_at_requires_check', sql`${table.checkedAt} IS NULL OR ${table.checkStatus} = 'checked'`),
        check('review_checks_checked_requires_timestamp', sql`${table.checkStatus} <> 'checked' OR ${table.checkedAt} IS NOT NULL`),
    ],
);

export type ReviewCheck_Select = typeof ReviewChecks_Table.$inferSelect;
export type ReviewCheck_Insert = typeof ReviewChecks_Table.$inferInsert;
