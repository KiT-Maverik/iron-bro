import { sql } from 'drizzle-orm';
import { boolean, check, index, integer, pgTable, text, timestamp, uuid } from 'drizzle-orm/pg-core';

import { Users_Table } from './user.table';

/**
 * One authenticated review. One credit is spent at start; only a complete,
 * timely report from every batch can earn a single credit back.
 */
export const ReviewSessions_Table = pgTable(
    'review_sessions',
    {
        id: uuid('id').defaultRandom().primaryKey(),
        userId: uuid('user_id').notNull().references(() => Users_Table.id, { onDelete: 'restrict' }),
        accessType: text('access_type', { enum: ['credit', 'subscription'] }).notNull(),
        status: text('status', { enum: ['active', 'completed', 'expired'] }).notNull().default('active'),
        /** Zero until the first batch is issued; only the current batch accepts reports. */
        currentBatchNumber: integer('current_batch_number').notNull().default(0),
        /** Once set to false, bypassing an unreported batch cannot be undone. */
        rewardEligible: boolean('reward_eligible').notNull().default(true),
        agent: text('agent'),
        executionPlatform: text('execution_platform'),
        provider: text('provider'),
        model: text('model'),
        modelVersion: text('model_version'),
        modelIdentitySource: text('model_identity_source', {
            enum: ['api-metadata', 'agent-environment', 'self-report'],
        }),
        createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
        expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
        completedAt: timestamp('completed_at', { withTimezone: true }),
        /** Set only on successful completion of an entire, timely review report. */
        reportedAt: timestamp('reported_at', { withTimezone: true }),
    },
    (table) => [
        index('review_sessions_created_at_idx').on(table.createdAt),
        index('review_sessions_user_id_idx').on(table.userId),
        check('review_sessions_access_type_valid', sql`${table.accessType} IN ('credit', 'subscription')`),
        check('review_sessions_status_valid', sql`${table.status} IN ('active', 'completed', 'expired')`),
        check('review_sessions_batch_nonnegative', sql`${table.currentBatchNumber} >= 0`),
        check('review_sessions_expiry_valid', sql`${table.expiresAt} > ${table.createdAt}`),
        check('review_sessions_completed_at_consistent', sql`(${table.status} = 'completed') = (${table.completedAt} IS NOT NULL)`),
        check('review_sessions_reported_at_requires_completion', sql`${table.reportedAt} IS NULL OR ${table.status} = 'completed'`),
        check('review_sessions_identity_source_valid', sql`${table.modelIdentitySource} IS NULL OR ${table.modelIdentitySource} IN ('api-metadata', 'agent-environment', 'self-report')`),
    ],
);

export type ReviewSession_Select = typeof ReviewSessions_Table.$inferSelect;
export type ReviewSession_Insert = typeof ReviewSessions_Table.$inferInsert;
