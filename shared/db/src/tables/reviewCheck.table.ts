import { inArray, sql } from 'drizzle-orm';
import { check, index, pgTable, text, timestamp, uniqueIndex, uuid } from 'drizzle-orm/pg-core';

import { reviewCheckConstraints } from '../constants/reviewCheck.constraints.js';

import { ReviewSessions_Table } from './reviewSession.table';
import { Signals_Table } from './signal.table';

/** One atomic record per signal delivered in one request. Served is not reported. */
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
            enum: reviewCheckConstraints.checkStatus.enum,
        }).notNull().default('served'),
        finding: text('finding', { enum: reviewCheckConstraints.finding.enum }),
        userVerdict: text('user_verdict', {
            enum: reviewCheckConstraints.userVerdict.enum,
        }),
        fixStatus: text('fix_status', {
            enum: reviewCheckConstraints.fixStatus.enum,
        }),
        userNote: text('user_note'),
        servedAt: timestamp('served_at', { withTimezone: true }).notNull().defaultNow(),
        checkedAt: timestamp('checked_at', { withTimezone: true }),
        /** Set for checked/skipped/withheld; null while the request remains unreported. */
        reportedAt: timestamp('reported_at', { withTimezone: true }),
    },
    (table) => [
        uniqueIndex('review_checks_session_signal_uq').on(table.reviewSessionId, table.signalId),
        index('review_checks_signal_id_idx').on(table.signalId),
        index('review_checks_session_status_idx').on(table.reviewSessionId, table.checkStatus),
        check('review_checks_status_valid', inArray(table.checkStatus, [...reviewCheckConstraints.checkStatus.enum]).inlineParams()),
        check('review_checks_finding_valid', sql`${table.finding} IS NULL OR ${inArray(table.finding, [...reviewCheckConstraints.finding.enum]).inlineParams()}`),
        check('review_checks_verdict_valid', sql`${table.userVerdict} IS NULL OR ${inArray(table.userVerdict, [...reviewCheckConstraints.userVerdict.enum]).inlineParams()}`),
        check('review_checks_fix_status_valid', sql`${table.fixStatus} IS NULL OR ${inArray(table.fixStatus, [...reviewCheckConstraints.fixStatus.enum]).inlineParams()}`),
        check('review_checks_finding_requires_check', sql`${table.finding} IS NULL OR ${table.checkStatus} = 'checked'`),
        check('review_checks_checked_requires_finding', sql`${table.checkStatus} <> 'checked' OR ${table.finding} IS NOT NULL`),
        check('review_checks_verdict_requires_finding', sql`${table.userVerdict} IS NULL OR COALESCE(${table.finding}, '') = 'suspected'`),
        check('review_checks_fix_status_requires_verdict', sql`${table.fixStatus} IS NULL OR COALESCE(${table.userVerdict}, '') IN ('confirmed', 'trivial')`),
        check('review_checks_note_requires_finding', sql`${table.userNote} IS NULL OR COALESCE(${table.finding}, '') = 'suspected'`),
        check('review_checks_checked_at_requires_check', sql`${table.checkedAt} IS NULL OR ${table.checkStatus} = 'checked'`),
        check('review_checks_checked_requires_timestamp', sql`${table.checkStatus} <> 'checked' OR ${table.checkedAt} IS NOT NULL`),
        check('review_checks_reported_at_consistent', sql`(${table.checkStatus} = 'served') = (${table.reportedAt} IS NULL)`),
        check('review_checks_unchecked_have_no_results', sql`
            ${table.checkStatus} = 'checked' OR (
                ${table.finding} IS NULL
                AND ${table.userVerdict} IS NULL
                AND ${table.fixStatus} IS NULL
                AND ${table.userNote} IS NULL
                AND ${table.checkedAt} IS NULL
            )
        `),
    ],
);

export type ReviewCheck_Select = typeof ReviewChecks_Table.$inferSelect;
export type ReviewCheck_Insert = typeof ReviewChecks_Table.$inferInsert;
