import { inArray, sql } from 'drizzle-orm';
import { check, date, index, jsonb, pgTable, text, uniqueIndex, uuid } from 'drizzle-orm/pg-core';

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
        /** Every new check must identify exactly the immutable revision the agent received. */
        signalRevisionId: uuid('signal_revision_id').notNull(),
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
        /** Mandatory in new MCP reports; nullable for served checks and immutable historical reports. */
        signalFeedback: text('signal_feedback', { enum: reviewCheckConstraints.signalFeedback.enum }),
        /** Optional attribution for THIS check, never copied from delivery-wide model guesses. */
        modelProvenance: jsonb('model_provenance').$type<CheckModelProvenance>(),
        servedAt: date('served_on', { mode: 'date' })
            .notNull()
            .default(sql`(now() AT TIME ZONE 'UTC')::date`),
        checkedAt: date('checked_on', { mode: 'date' }),
        reportedAt: date('reported_on', { mode: 'date' }),
    },
    (table) => [
        uniqueIndex('review_checks_delivery_signal_uq').on(table.signalDeliveryId, table.signalId),
        index('review_checks_signal_id_idx').on(table.signalId),
        index('review_checks_signal_revision_idx').on(table.signalRevisionId),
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
                OR (${table.agentSuggestedVerdict} IN ('fix-now', 'put-in-backlog', 'too-expensive-to-fix')
                    AND ${table.checkStatus} = 'checked' AND ${table.finding} = 'suspected'
                    AND ${table.userVerdict} <> 'withheld')`,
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
                AND ${table.signalFeedback} IS NULL
            ) OR (
                ${table.checkStatus} IN ('skipped', 'withheld')
                AND ${table.finding} = ${table.checkStatus}
                AND ${table.userVerdict} = ${table.checkStatus}
                AND ${table.fixStatus} = ${table.checkStatus}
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
                    )
                )
                AND (
                    ${table.fixStatus} IN ('skipped', 'withheld')
                    OR ${table.userVerdict} IN ('fix-now', 'put-in-backlog', 'too-expensive-to-fix')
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
