import { inArray, sql } from 'drizzle-orm';
import { check, date, index, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';
import { reviewCheckConstraints } from '../constants/reviewCheck.constraints.js';
import { Signals_Table } from './signal.table.js';
import { SignalRevisions_Table } from './signalRevision.table.js';
import { ReviewSessions_Table } from './reviewSession.table.js';
import { Users_Table } from './user.table.js';

/** Only whitelisted categorical facts. Never expose individual rows publicly. */
export const AnonymousReviewChecks_Table = pgTable(
    'anonymous_review_checks',
    {
        id: uuid('id').primaryKey().defaultRandom(),
        signalId: uuid('signal_id')
            .notNull()
            .references(() => Signals_Table.id, { onDelete: 'restrict' }),
        signalRevisionId: uuid('signal_revision_id')
            .notNull()
            .references(() => SignalRevisions_Table.id, {
                onDelete: 'restrict',
            }),
        checkStatus: text('check_status', { enum: reviewCheckConstraints.checkStatus.enum }).notNull(),
        finding: text('finding', { enum: reviewCheckConstraints.finding.enum }),
        userVerdict: text('user_verdict', { enum: reviewCheckConstraints.userVerdict.enum }),
        agentSuggestedVerdict: text('agent_suggested_verdict', {
            enum: reviewCheckConstraints.agentSuggestedVerdict.enum,
        }),
        fixStatus: text('fix_status', { enum: reviewCheckConstraints.fixStatus.enum }),
        signalFeedback: text('signal_feedback', { enum: reviewCheckConstraints.signalFeedback.enum }),
        humanValidation: text('human_validation', { enum: reviewCheckConstraints.humanValidation.enum }),
        servedOn: date('served_on', { mode: 'date' }).notNull(),
        checkedOn: date('checked_on', { mode: 'date' }),
        reportedOn: date('reported_on', { mode: 'date' }),
    },
    (t) => [
        index('anonymous_review_checks_signal_idx').on(t.signalId),
        index('anonymous_review_checks_revision_idx').on(t.signalRevisionId),
        check(
            'anonymous_review_checks_status_valid',
            inArray(t.checkStatus, [...reviewCheckConstraints.checkStatus.enum]).inlineParams(),
        ),
        check(
            'anonymous_review_checks_finding_valid',
            sql`${t.finding} IS NULL OR ${inArray(t.finding, [...reviewCheckConstraints.finding.enum]).inlineParams()}`,
        ),
        check(
            'anonymous_review_checks_verdict_valid',
            sql`${t.userVerdict} IS NULL OR ${inArray(t.userVerdict, [...reviewCheckConstraints.userVerdict.enum]).inlineParams()} OR ${t.userVerdict} = 'confirmed'`,
        ),
        check(
            'anonymous_review_checks_agent_valid',
            sql`${t.agentSuggestedVerdict} IS NULL OR ${inArray(t.agentSuggestedVerdict, [...reviewCheckConstraints.agentSuggestedVerdict.enum]).inlineParams()}`,
        ),
        check(
            'anonymous_review_checks_agent_checked',
            sql`${t.agentSuggestedVerdict} IS NULL OR (${t.checkStatus} = 'checked' AND ${t.finding} = 'suspected' AND ${t.userVerdict} <> 'withheld')`,
        ),
        check(
            'anonymous_review_checks_fix_valid',
            sql`${t.fixStatus} IS NULL OR ${inArray(t.fixStatus, [...reviewCheckConstraints.fixStatus.enum]).inlineParams()}`,
        ),
        check(
            'anonymous_review_checks_feedback_valid',
            sql`${t.signalFeedback} IS NULL OR ${inArray(t.signalFeedback, [...reviewCheckConstraints.signalFeedback.enum]).inlineParams()}`,
        ),
        check(
            'anonymous_review_checks_validation_valid',
            sql`${t.humanValidation} IS NULL OR ${inArray(t.humanValidation, [...reviewCheckConstraints.humanValidation.enum]).inlineParams()}`,
        ),
        check(
            'anonymous_review_checks_validation_checked',
            sql`${t.humanValidation} IS NULL OR ${t.checkStatus} = 'checked'`,
        ),
        check('anonymous_review_checks_dates_valid', sql`${t.checkedOn} IS NULL OR ${t.checkedOn} >= ${t.servedOn}`),
        check(
            'anonymous_review_checks_reporting_valid',
            sql`(${t.checkStatus} = 'served') = (${t.reportedOn} IS NULL)`,
        ),
    ],
);

export const ReviewAnonymizationConsents_Table = pgTable(
    'review_anonymization_consents',
    {
        tokenHash: text('token_hash').primaryKey(),
        userId: uuid('user_id')
            .notNull()
            .references(() => Users_Table.id, { onDelete: 'cascade' }),
        reviewSessionId: uuid('review_session_id')
            .notNull()
            .references(() => ReviewSessions_Table.id, { onDelete: 'cascade' }),
        expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
        humanOwnerId: uuid('human_owner_id').notNull(),
    },
    (t) => [
        index('review_anonymization_consents_session_idx').on(t.reviewSessionId),
        check('review_anonymization_consents_hash_valid', sql`${t.tokenHash} ~ '^[a-f0-9]{64}$'`),
    ],
);

/** HMAC-only short retry receipts: never raw IDs or direct owner linkage. */
export const ReviewAnonymizationReceipts_Table = pgTable(
    'review_anonymization_receipts',
    {
        intentHash: text('intent_hash').primaryKey(),
        sessionHash: text('session_hash').notNull(),
        createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    },
    (t) => [
        check(
            'review_anonymization_receipts_hash_valid',
            sql`${t.intentHash} ~ '^[a-f0-9]{64}$' AND ${t.sessionHash} ~ '^[a-f0-9]{64}$'`,
        ),
    ],
);
export type AnonymousReviewCheck_Select = typeof AnonymousReviewChecks_Table.$inferSelect;
export type AnonymousReviewCheck_Insert = typeof AnonymousReviewChecks_Table.$inferInsert;
