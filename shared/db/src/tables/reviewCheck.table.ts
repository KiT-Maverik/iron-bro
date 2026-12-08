import { inArray, sql } from 'drizzle-orm';
import { check, index, jsonb, pgTable, text, timestamp, uniqueIndex, uuid } from 'drizzle-orm/pg-core';

import { reviewCheckConstraints } from '../constants/reviewCheck.constraints.js';
import type { CheckModelProvenance } from '../schemas/modelProvenance.schema.js';
import { SignalDeliveries_Table } from './signalDelivery.table';
import { Signals_Table } from './signal.table';

/** One atomic record per signal delivered in a request. Preserve every explicit disclosure choice. */
export const ReviewChecks_Table = pgTable(
    'review_checks',
    {
        id: uuid('id').defaultRandom().primaryKey(),
        signalDeliveryId: uuid('signal_delivery_id')
            .notNull()
            .references(() => SignalDeliveries_Table.id, { onDelete: 'cascade' }),
        signalId: uuid('signal_id')
            .notNull()
            .references(() => Signals_Table.id, { onDelete: 'restrict' }),
        checkStatus: text('check_status', { enum: reviewCheckConstraints.checkStatus.enum })
            .notNull()
            .default('served'),
        finding: text('finding', { enum: reviewCheckConstraints.finding.enum }),
        userVerdict: text('user_verdict', { enum: reviewCheckConstraints.userVerdict.enum }),
        /** Original independent agent proposal; immutable after the first accepted report. */
        agentSuggestedVerdict: text('agent_suggested_verdict', {
            enum: reviewCheckConstraints.agentSuggestedVerdict.enum,
        }),
        fixStatus: text('fix_status', { enum: reviewCheckConstraints.fixStatus.enum }),
        /** Optional human validation of this specific check; not a report-completion requirement. */
        humanValidation: text('human_validation', { enum: reviewCheckConstraints.humanValidation.enum }),
        /** Free text is private and is never used as a statistic dimension. */
        userNote: text('user_note'),
        /** Mandatory in new MCP reports; nullable for served checks and immutable historical reports. */
        signalFeedback: text('signal_feedback', { enum: reviewCheckConstraints.signalFeedback.enum }),
        /** Private explanation of the signal-quality evaluation; never aggregated as raw text. */
        signalFeedbackNote: text('signal_feedback_note'),
        /** Optional attribution for THIS check, never copied from delivery-wide model guesses. */
        modelProvenance: jsonb('model_provenance').$type<CheckModelProvenance>(),
        servedAt: timestamp('served_at', { withTimezone: true }).notNull().defaultNow(),
        checkedAt: timestamp('checked_at', { withTimezone: true }),
        reportedAt: timestamp('reported_at', { withTimezone: true }),
    },
    (table) => [
        uniqueIndex('review_checks_delivery_signal_uq').on(table.signalDeliveryId, table.signalId),
        index('review_checks_signal_id_idx').on(table.signalId),
        index('review_checks_delivery_status_idx').on(table.signalDeliveryId, table.checkStatus),
        check(
            'review_checks_status_valid',
            inArray(table.checkStatus, [...reviewCheckConstraints.checkStatus.enum]).inlineParams(),
        ),
        check(
            'review_checks_finding_valid',
            sql`${table.finding} IS NULL OR ${inArray(table.finding, [...reviewCheckConstraints.finding.enum]).inlineParams()}`,
        ),
        check(
            'review_checks_verdict_valid',
            sql`${table.userVerdict} IS NULL OR ${inArray(table.userVerdict, [...reviewCheckConstraints.userVerdict.enum]).inlineParams()}`,
        ),
        check(
            'review_checks_agent_suggested_verdict_valid',
            sql`${table.agentSuggestedVerdict} IS NULL OR ${inArray(table.agentSuggestedVerdict, [...reviewCheckConstraints.agentSuggestedVerdict.enum]).inlineParams()}`,
        ),
        check(
            'review_checks_agent_suggested_verdict_checked',
            sql`${table.agentSuggestedVerdict} IS NULL
                OR (${table.agentSuggestedVerdict} = 'withheld' AND (
                    ${table.userVerdict} = 'withheld'
                    OR (${table.checkStatus} = 'checked' AND ${table.finding} = 'suspected')
                ))
                OR (${table.userVerdict} <> 'withheld' AND (
                    (${table.agentSuggestedVerdict} = 'skipped' AND ${table.checkStatus} = 'skipped')
                    OR (${table.agentSuggestedVerdict} = 'not-applicable'
                        AND ${table.checkStatus} = 'checked'
                        AND ${table.finding} IN ('not-found', 'not-applicable'))
                    OR (${table.agentSuggestedVerdict} IN ('confirmed', 'false-positive', 'irrelevant', 'trivial', 'spam', 'deferred-to-human')
                        AND ${table.checkStatus} = 'checked' AND ${table.finding} = 'suspected')
                ))`,
        ),
        check(
            'review_checks_fix_status_valid',
            sql`${table.fixStatus} IS NULL OR ${inArray(table.fixStatus, [...reviewCheckConstraints.fixStatus.enum]).inlineParams()}`,
        ),
        check(
            'review_checks_signal_feedback_valid',
            sql`${table.signalFeedback} IS NULL OR ${inArray(table.signalFeedback, [...reviewCheckConstraints.signalFeedback.enum]).inlineParams()}`,
        ),
        check(
            'review_checks_signal_feedback_note_valid',
            sql`${table.signalFeedbackNote} IS NULL OR (${table.signalFeedback} IS NOT NULL AND length(btrim(${table.signalFeedbackNote})) > 0)`,
        ),
        check(
            'review_checks_model_provenance_object',
            sql`${table.modelProvenance} IS NULL OR jsonb_typeof(${table.modelProvenance}) = 'object'`,
        ),
        check(
            'review_checks_human_validation_valid',
            sql`${table.humanValidation} IS NULL OR ${inArray(table.humanValidation, [...reviewCheckConstraints.humanValidation.enum]).inlineParams()}`,
        ),
        check(
            'review_checks_human_validation_checked',
            sql`${table.humanValidation} IS NULL OR ${table.checkStatus} = 'checked'`,
        ),
        check(
            'review_checks_results_consistent',
            sql`COALESCE((
            (
                ${table.checkStatus} = 'served'
                AND ${table.finding} IS NULL
                AND ${table.userVerdict} IS NULL
                AND ${table.fixStatus} IS NULL
                AND ${table.userNote} IS NULL
                AND ${table.signalFeedback} IS NULL
                AND ${table.signalFeedbackNote} IS NULL
            ) OR (
                ${table.checkStatus} IN ('skipped', 'withheld')
                AND ${table.finding} = ${table.checkStatus}
                AND ${table.userVerdict} = ${table.checkStatus}
                AND ${table.fixStatus} = ${table.checkStatus}
                AND (${table.userNote} IS NULL OR ${table.userNote} = ${table.checkStatus})
            ) OR (
                ${table.checkStatus} = 'checked'
                AND ${table.finding} IN ('not-found', 'suspected', 'not-applicable')
                AND ${table.userVerdict} IS NOT NULL
                AND ${table.fixStatus} IS NOT NULL
                AND (
                    ${table.finding} = 'suspected'
                    OR (
                        ${table.userVerdict} IN ('skipped', 'withheld')
                        AND ${table.fixStatus} IN ('skipped', 'withheld')
                        AND (${table.userNote} IS NULL OR ${table.userNote} IN ('skipped', 'withheld'))
                    )
                )
                AND (
                    ${table.fixStatus} IN ('skipped', 'withheld')
                    OR ${table.userVerdict} IN ('confirmed', 'trivial')
                )
            )
        ), FALSE)`,
        ),
        check(
            'review_checks_checked_at_consistent',
            sql`
            (${table.checkStatus} = 'checked') = (${table.checkedAt} IS NOT NULL)
        `,
        ),
        check(
            'review_checks_reported_at_consistent',
            sql`
            (${table.checkStatus} = 'served') = (${table.reportedAt} IS NULL)
        `,
        ),
    ],
);

export type ReviewCheck_Select = typeof ReviewChecks_Table.$inferSelect;
export type ReviewCheck_Insert = typeof ReviewChecks_Table.$inferInsert;
