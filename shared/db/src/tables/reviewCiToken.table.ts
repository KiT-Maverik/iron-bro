import { sql } from 'drizzle-orm';
import { check, index, pgTable, text, timestamp, uniqueIndex, uuid } from 'drizzle-orm/pg-core';
import { Users_Table } from './user.table';
import { ReviewSessions_Table } from './reviewSession.table';

/** A narrowly scoped, revocable, time-limited bearer credential for one review. */
export const ReviewCiTokens_Table = pgTable(
    'review_ci_tokens',
    {
        id: uuid('id').defaultRandom().primaryKey(),
        userId: uuid('user_id')
            .notNull()
            .references(() => Users_Table.id, { onDelete: 'cascade' }),
        reviewSessionId: uuid('review_session_id')
            .notNull()
            .references(() => ReviewSessions_Table.id, { onDelete: 'cascade' }),
        tokenHash: text('token_hash').notNull(),
        expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
        revokedAt: timestamp('revoked_at', { withTimezone: true }),
        createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    },
    (table) => [
        uniqueIndex('review_ci_tokens_hash_uq').on(table.tokenHash),
        index('review_ci_tokens_user_review_idx').on(table.userId, table.reviewSessionId),
        check('review_ci_tokens_hash_valid', sql`${table.tokenHash} ~ '^[a-f0-9]{64}$'`),
    ],
);
export type ReviewCiToken_Select = typeof ReviewCiTokens_Table.$inferSelect;

export type ReviewCiToken_Insert = typeof ReviewCiTokens_Table.$inferInsert;
