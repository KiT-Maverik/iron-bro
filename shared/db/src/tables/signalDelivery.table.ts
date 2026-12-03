import { inArray, sql } from 'drizzle-orm';
import { boolean, check, index, jsonb, pgTable, text, timestamp, uniqueIndex, uuid } from 'drizzle-orm/pg-core';

import { reporterProfileConstraints } from '../constants/reporterProfile.constraints.js';
import { reviewSessionConstraints } from '../constants/reviewSession.constraints.js';
import type { reportDisclosureValue } from '../constants/reviewSession.constraints.js';

import type { TechnologyFacetArray, TechnologyFacetKey } from '../constants/signal.constraints.js';

import { Users_Table } from './user.table';
import { SignalSets_Table } from './signalSet.table';
import { ReviewSessions_Table } from './reviewSession.table';
import { ReviewProfiles_Table } from './reviewProfile.table';

/** Each technology facet accepts suggested values and arbitrary new strings. */
export type ReviewProjectFacet<K extends TechnologyFacetKey = TechnologyFacetKey> =
    TechnologyFacetArray<K> | typeof reportDisclosureValue;

export type ReviewProjectContext = Partial<{
    [K in TechnologyFacetKey]: ReviewProjectFacet<K>;
}>;

/**
 * One signal-delivery request, not a multi-batch review orchestrator.
 * isReported reflects complete reporting of all issued checks and all context facets.
 * The MCP report handler must reconcile it in the SAME transaction as the partial report.
 */
export const SignalDeliveries_Table = pgTable(
    'signal_deliveries',
    {
        id: uuid('id').defaultRandom().primaryKey(),
        userId: uuid('user_id')
            .notNull()
            .references(() => Users_Table.id, { onDelete: 'restrict' }),
        reviewSessionId: uuid('review_session_id').references(() => ReviewSessions_Table.id, { onDelete: 'set null' }),
        reviewProfileId: uuid('review_profile_id').references(() => ReviewProfiles_Table.id, { onDelete: 'set null' }),
        selectionSnapshot: jsonb('selection_snapshot').$type<Record<string, unknown>>(),
        /** Unique per account across all issuance tools, supplied by the caller. */
        idempotencyKey: uuid('idempotency_key').notNull(),
        /** Canonical request intent hash to reject a conflicting reuse of this key. */
        issuanceFingerprint: text('issuance_fingerprint').notNull(),
        /** Original delivery response excluding its one-time bearer sharePath. */
        issuanceResponse: jsonb('issuance_response').$type<Record<string, unknown>>(),
        /** The set used to issue this review, when explicitly selected. */
        signalSetId: text('signal_set_id').references(() => SignalSets_Table.id, { onDelete: 'set null' }),
        /** Snapshot of premium entitlement when this request was served. */
        isPremium: boolean('is_premium').notNull().default(false),
        /** True only after every served check and context field has been reported. */
        isReported: boolean('is_reported').notNull().default(false),
        /** Incrementally filled as reports arrive; withheld is a valid final facet value. */
        projectContext: jsonb('project_context')
            .$type<ReviewProjectContext>()
            .notNull()
            .default(sql`'{}'::jsonb`),
        /** Self-reported organization name, 'withheld', or null until supplied. Never verified. */
        company: text('company'),
        agent: text('agent'),
        executionPlatform: text('execution_platform'),
        provider: text('provider'),
        model: text('model'),
        modelVersion: text('model_version'),
        modelIdentitySource: text('model_identity_source', {
            enum: reviewSessionConstraints.modelIdentitySource.enum,
        }),
        /** Optional consented snapshot at reporting time; never infer from authentication or a public profile. */
        professionalBackground: text('professional_background', {
            enum: reporterProfileConstraints.professionalBackground.enum,
        }),
        engineeringExperience: text('engineering_experience', {
            enum: reporterProfileConstraints.engineeringExperience.enum,
        }),
        aiCodingExperience: text('ai_coding_experience', { enum: reporterProfileConstraints.aiCodingExperience.enum }),
        aiCodingAdoption: text('ai_coding_adoption', { enum: reporterProfileConstraints.aiCodingAdoption.enum }),
        /** Optional context about the reviewed repository, not the reporter's permanent identity. */
        repositoryType: text('repository_type', { enum: reviewSessionConstraints.repositoryType.enum }),
        repositoryMaturity: text('repository_maturity', { enum: reviewSessionConstraints.repositoryMaturity.enum }),
        codeOrigin: text('code_origin', { enum: reviewSessionConstraints.codeOrigin.enum }),
        repositoryRelationship: text('repository_relationship', {
            enum: reviewSessionConstraints.repositoryRelationship.enum,
        }),
        createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
        /** Timestamp of completed reporting; partial reports leave it null. */
        reportedAt: timestamp('reported_at', { withTimezone: true }),
    },
    (table) => [
        index('signal_deliveries_created_at_idx').on(table.createdAt),
        uniqueIndex('signal_deliveries_user_idempotency_uq').on(table.userId, table.idempotencyKey),
        check('signal_deliveries_fingerprint_format', sql`${table.issuanceFingerprint} ~ '^[a-f0-9]{64}
        index('signal_deliveries_user_id_idx').on(table.userId),
        index('signal_deliveries_signal_set_id_idx').on(table.signalSetId),
        /** A free account may hold only one pending delivery; premium deliveries do not block. */
        uniqueIndex('signal_deliveries_user_pending_free_uq')
            .on(table.userId)
            .where(sql`${table.isPremium} = false AND ${table.isReported} = false`),
        check('signal_deliveries_reported_at_consistent', sql`(${table.isReported} = (${table.reportedAt} IS NOT NULL))`),
        check(
            'signal_deliveries_company_valid',
            sql`${table.company} IS NULL OR (length(btrim(${table.company})) BETWEEN 1 AND 200)`,
        ),
        check('signal_deliveries_project_context_object', sql`jsonb_typeof(${table.projectContext}) = 'object'`),
        check(
            'signal_deliveries_professional_background_valid',
            sql`${table.professionalBackground} IS NULL OR ${inArray(table.professionalBackground, [...reporterProfileConstraints.professionalBackground.enum]).inlineParams()}`,
        ),
        check(
            'signal_deliveries_engineering_experience_valid',
            sql`${table.engineeringExperience} IS NULL OR ${inArray(table.engineeringExperience, [...reporterProfileConstraints.engineeringExperience.enum]).inlineParams()}`,
        ),
        check(
            'signal_deliveries_ai_coding_experience_valid',
            sql`${table.aiCodingExperience} IS NULL OR ${inArray(table.aiCodingExperience, [...reporterProfileConstraints.aiCodingExperience.enum]).inlineParams()}`,
        ),
        check(
            'signal_deliveries_ai_coding_adoption_valid',
            sql`${table.aiCodingAdoption} IS NULL OR ${inArray(table.aiCodingAdoption, [...reporterProfileConstraints.aiCodingAdoption.enum]).inlineParams()}`,
        ),
        check(
            'signal_deliveries_repository_type_valid',
            sql`${table.repositoryType} IS NULL OR ${inArray(table.repositoryType, [...reviewSessionConstraints.repositoryType.enum]).inlineParams()}`,
        ),
        check(
            'signal_deliveries_repository_maturity_valid',
            sql`${table.repositoryMaturity} IS NULL OR ${inArray(table.repositoryMaturity, [...reviewSessionConstraints.repositoryMaturity.enum]).inlineParams()}`,
        ),
        check(
            'signal_deliveries_code_origin_valid',
            sql`${table.codeOrigin} IS NULL OR ${inArray(table.codeOrigin, [...reviewSessionConstraints.codeOrigin.enum]).inlineParams()}`,
        ),
        check(
            'signal_deliveries_repository_relationship_valid',
            sql`${table.repositoryRelationship} IS NULL OR ${inArray(table.repositoryRelationship, [...reviewSessionConstraints.repositoryRelationship.enum]).inlineParams()}`,
        ),
        check(
            'signal_deliveries_identity_source_valid',
            sql`${table.modelIdentitySource} IS NULL OR ${inArray(table.modelIdentitySource, [...reviewSessionConstraints.modelIdentitySource.enum]).inlineParams()}`,
        ),
    ],
);

export type SignalDelivery_Select = typeof SignalDeliveries_Table.$inferSelect;
export type SignalDelivery_Insert = typeof SignalDeliveries_Table.$inferInsert;
`),
        index('signal_deliveries_user_id_idx').on(table.userId),
        index('signal_deliveries_signal_set_id_idx').on(table.signalSetId),
        /** A free account may hold only one pending delivery; premium deliveries do not block. */
        uniqueIndex('signal_deliveries_user_pending_free_uq')
            .on(table.userId)
            .where(sql`${table.isPremium} = false AND ${table.isReported} = false`),
        check('signal_deliveries_reported_at_consistent', sql`(${table.isReported} = (${table.reportedAt} IS NOT NULL))`),
        check(
            'signal_deliveries_company_valid',
            sql`${table.company} IS NULL OR (length(btrim(${table.company})) BETWEEN 1 AND 200)`,
        ),
        check('signal_deliveries_project_context_object', sql`jsonb_typeof(${table.projectContext}) = 'object'`),
        check(
            'signal_deliveries_professional_background_valid',
            sql`${table.professionalBackground} IS NULL OR ${inArray(table.professionalBackground, [...reporterProfileConstraints.professionalBackground.enum]).inlineParams()}`,
        ),
        check(
            'signal_deliveries_engineering_experience_valid',
            sql`${table.engineeringExperience} IS NULL OR ${inArray(table.engineeringExperience, [...reporterProfileConstraints.engineeringExperience.enum]).inlineParams()}`,
        ),
        check(
            'signal_deliveries_ai_coding_experience_valid',
            sql`${table.aiCodingExperience} IS NULL OR ${inArray(table.aiCodingExperience, [...reporterProfileConstraints.aiCodingExperience.enum]).inlineParams()}`,
        ),
        check(
            'signal_deliveries_ai_coding_adoption_valid',
            sql`${table.aiCodingAdoption} IS NULL OR ${inArray(table.aiCodingAdoption, [...reporterProfileConstraints.aiCodingAdoption.enum]).inlineParams()}`,
        ),
        check(
            'signal_deliveries_repository_type_valid',
            sql`${table.repositoryType} IS NULL OR ${inArray(table.repositoryType, [...reviewSessionConstraints.repositoryType.enum]).inlineParams()}`,
        ),
        check(
            'signal_deliveries_repository_maturity_valid',
            sql`${table.repositoryMaturity} IS NULL OR ${inArray(table.repositoryMaturity, [...reviewSessionConstraints.repositoryMaturity.enum]).inlineParams()}`,
        ),
        check(
            'signal_deliveries_code_origin_valid',
            sql`${table.codeOrigin} IS NULL OR ${inArray(table.codeOrigin, [...reviewSessionConstraints.codeOrigin.enum]).inlineParams()}`,
        ),
        check(
            'signal_deliveries_repository_relationship_valid',
            sql`${table.repositoryRelationship} IS NULL OR ${inArray(table.repositoryRelationship, [...reviewSessionConstraints.repositoryRelationship.enum]).inlineParams()}`,
        ),
        check(
            'signal_deliveries_identity_source_valid',
            sql`${table.modelIdentitySource} IS NULL OR ${inArray(table.modelIdentitySource, [...reviewSessionConstraints.modelIdentitySource.enum]).inlineParams()}`,
        ),
    ],
);

export type SignalDelivery_Select = typeof SignalDeliveries_Table.$inferSelect;
export type SignalDelivery_Insert = typeof SignalDeliveries_Table.$inferInsert;
