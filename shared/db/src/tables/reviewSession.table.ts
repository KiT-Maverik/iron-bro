import { inArray, sql } from 'drizzle-orm';
import { boolean, check, index, jsonb, pgTable, text, timestamp, uniqueIndex, uuid } from 'drizzle-orm/pg-core';

import { reviewSessionConstraints, reportDisclosureValue } from '../constants/reviewSession.constraints.js';

import type { TechnologyFacetArray, TechnologyFacetKey } from '../constants/signal.constraints.js';

import { Users_Table } from './user.table';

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
export const ReviewSessions_Table = pgTable(
    'review_sessions',
    {
        id: uuid('id').defaultRandom().primaryKey(),
        userId: uuid('user_id').notNull().references(() => Users_Table.id, { onDelete: 'restrict' }),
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
        createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
        /** Timestamp of completed reporting; partial reports leave it null. */
        reportedAt: timestamp('reported_at', { withTimezone: true }),
    },
    (table) => [
        index('review_sessions_created_at_idx').on(table.createdAt),
        index('review_sessions_user_id_idx').on(table.userId),
        /** A free account may hold only one pending delivery; premium deliveries do not block. */
        uniqueIndex('review_sessions_user_pending_free_uq')
            .on(table.userId)
            .where(sql`${table.isPremium} = false AND ${table.isReported} = false`),
        check('review_sessions_reported_at_consistent', sql`(${table.isReported} = (${table.reportedAt} IS NOT NULL))`),
        check('review_sessions_company_valid', sql`${table.company} IS NULL OR (length(btrim(${table.company})) BETWEEN 1 AND 200)`),
        check('review_sessions_project_context_object', sql`jsonb_typeof(${table.projectContext}) = 'object'`),
        check('review_sessions_identity_source_valid', sql`${table.modelIdentitySource} IS NULL OR ${inArray(table.modelIdentitySource, [...reviewSessionConstraints.modelIdentitySource.enum]).inlineParams()}`),
    ],
);

export type ReviewSession_Select = typeof ReviewSessions_Table.$inferSelect;
export type ReviewSession_Insert = typeof ReviewSessions_Table.$inferInsert;
