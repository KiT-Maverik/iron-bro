import { inArray, sql } from 'drizzle-orm';
import { check, index, integer, jsonb, pgTable, text, timestamp, uniqueIndex, uuid } from 'drizzle-orm/pg-core';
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
        /** Immutable selection plan captured at creation. Null for pre-migration reviews. */
        selectionSnapshot: jsonb('selection_snapshot').$type<Record<string, unknown>>(),
        /** Strict per-delivery size, separate from the total population cap. */
        batchSize: integer('batch_size').notNull().default(10),
        /** Creation idempotency is separate from per-delivery idempotency. */
        creationKey: uuid('creation_key'),
        creationFingerprint: text('creation_fingerprint'),
        selectionLimit: integer('selection_limit'),
        selectionCount: integer('selection_count').notNull().default(0),
        /** Sequential issuance position; distributed assignments will own their own cursors. */
        nextPosition: integer('next_position').notNull().default(0),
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
        createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
        updatedAt: timestamp('updated_at', { withTimezone: true })
            .notNull()
            .defaultNow()
            .$onUpdate(() => new Date()),
        completedAt: timestamp('completed_at', { withTimezone: true }),
    },
    (table) => [
        index('logical_reviews_user_created_idx').on(table.userId, table.createdAt),
        uniqueIndex('logical_reviews_creation_key_uq').on(table.userId, table.creationKey),
        check('logical_reviews_creation_fingerprint_valid', sql`(${table.creationKey} IS NULL AND ${table.creationFingerprint} IS NULL) OR (${table.creationKey} IS NOT NULL AND ${table.creationFingerprint} ~ '^[a-f0-9]{64}
        check('logical_reviews_batch_size_valid', sql`${table.batchSize} IN (10,20,30,40,50)`),
        check('logical_reviews_selection_limit_valid', sql`${table.selectionLimit} IS NULL OR ${table.selectionLimit} > 0`),
        check('logical_reviews_selection_progress_valid', sql`${table.selectionCount} >= 0 AND ${table.nextPosition} >= 0 AND ${table.nextPosition} <= ${table.selectionCount}`),
        check('logical_reviews_selection_snapshot_object', sql`${table.selectionSnapshot} IS NULL OR jsonb_typeof(${table.selectionSnapshot}) = 'object'`),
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
)`),
        check('logical_reviews_batch_size_valid', sql`${table.batchSize} IN (10,20,30,40,50)`),
        check('logical_reviews_selection_limit_valid', sql`${table.selectionLimit} IS NULL OR ${table.selectionLimit} > 0`),
        check('logical_reviews_selection_progress_valid', sql`${table.selectionCount} >= 0 AND ${table.nextPosition} >= 0 AND ${table.nextPosition} <= ${table.selectionCount}`),
        check('logical_reviews_selection_snapshot_object', sql`${table.selectionSnapshot} IS NULL OR jsonb_typeof(${table.selectionSnapshot}) = 'object'`),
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
