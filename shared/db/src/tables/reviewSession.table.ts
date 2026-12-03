import { inArray, sql } from 'drizzle-orm';
import { check, index, jsonb, pgTable, text, timestamp, uniqueIndex, uuid } from 'drizzle-orm/pg-core';
import { Users_Table } from './user.table';
import { ReviewProfiles_Table } from './reviewProfile.table';

/** A durable multi-delivery, owner-scoped logical review. */
export const ReviewSessions_Table = pgTable(
    'review_sessions',
    {
        id: uuid('id').defaultRandom().primaryKey(),
        userId: uuid('user_id')
            .notNull()
            .references(() => Users_Table.id, { onDelete: 'restrict' }),
        reviewProfileId: uuid('review_profile_id').references(() => ReviewProfiles_Table.id, { onDelete: 'set null' }),
        profileSnapshot: jsonb('profile_snapshot').$type<Record<string, unknown>>(),
        name: text('name'),
        description: text('description'),
        createdTier: text('created_tier', { enum: ['free', 'premium'] })
            .notNull()
            .default('free'),
        status: text('status', { enum: ['open', 'completed', 'cancelled'] })
            .notNull()
            .default('open'),
        visibility: text('visibility', { enum: ['private', 'unlisted'] })
            .notNull()
            .default('private'),
        shareTokenHash: text('share_token_hash'),
        resultsSnapshot: jsonb('results_snapshot').$type<Record<string, unknown>>(),
        createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
        updatedAt: timestamp('updated_at', { withTimezone: true })
            .notNull()
            .defaultNow()
            .$onUpdate(() => new Date()),
        completedAt: timestamp('completed_at', { withTimezone: true }),
    },
    (table) => [
        index('logical_reviews_user_created_idx').on(table.userId, table.createdAt),
        index('logical_reviews_profile_id_idx').on(table.reviewProfileId),
        uniqueIndex('logical_reviews_share_token_hash_uq').on(table.shareTokenHash),
        check('logical_reviews_created_tier_valid', inArray(table.createdTier, ['free', 'premium']).inlineParams()),
        check('logical_reviews_status_valid', inArray(table.status, ['open', 'completed', 'cancelled']).inlineParams()),
        check('logical_reviews_visibility_valid', inArray(table.visibility, ['private', 'unlisted']).inlineParams()),
        check(
            'logical_reviews_share_token_format',
            sql`${table.shareTokenHash} IS NULL OR ${table.shareTokenHash} ~ '^[a-f0-9]{64}$'`,
        ),
        check(
            'logical_reviews_name_valid',
            sql`${table.name} IS NULL OR length(btrim(${table.name})) BETWEEN 1 AND 120`,
        ),
        check(
            'logical_reviews_completed_at_consistent',
            sql`(${table.status} = 'completed') = (${table.completedAt} IS NOT NULL)`,
        ),
    ],
);
export type ReviewSession_Select = typeof ReviewSessions_Table.$inferSelect;
export type ReviewSession_Insert = typeof ReviewSessions_Table.$inferInsert;
