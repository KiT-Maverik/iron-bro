import { sql } from 'drizzle-orm';
import { check, index, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';

/**
 * One review session. Model identity is optional and self-reported unless
 * metadata comes directly from a trusted integration.
 */
export const ReviewSessions_Table = pgTable(
    'review_sessions',
    {
        id: uuid('id').defaultRandom().primaryKey(),
        catalogVersion: text('catalog_version').notNull(),
        agent: text('agent'),
        executionPlatform: text('execution_platform'),
        provider: text('provider'),
        model: text('model'),
        modelVersion: text('model_version'),
        modelIdentitySource: text('model_identity_source', {
            enum: ['api-metadata', 'agent-environment', 'self-report'],
        }),
        createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
        reportedAt: timestamp('reported_at', { withTimezone: true }),
    },
    (table) => [
        index('review_sessions_created_at_idx').on(table.createdAt),
        check('review_sessions_identity_source_valid', sql`${table.modelIdentitySource} IS NULL OR ${table.modelIdentitySource} IN ('api-metadata', 'agent-environment', 'self-report')`),
    ],
);

export type ReviewSession_Select = typeof ReviewSessions_Table.$inferSelect;
export type ReviewSession_Insert = typeof ReviewSessions_Table.$inferInsert;
