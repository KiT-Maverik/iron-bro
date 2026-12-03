import { sql } from 'drizzle-orm';
import { check, index, pgTable, text, timestamp, uniqueIndex, uuid } from 'drizzle-orm/pg-core';
import { Users_Table } from './user.table';

/** Single-use, 10-minute, MCP-issued browser authentication challenges. */
export const ReviewWebLoginCodes_Table = pgTable(
    'review_web_login_codes',
    {
        id: uuid('id').defaultRandom().primaryKey(),
        userId: uuid('user_id')
            .notNull()
            .references(() => Users_Table.id, { onDelete: 'cascade' }),
        codeHash: text('code_hash').notNull(),
        expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
        consumedAt: timestamp('consumed_at', { withTimezone: true }),
        createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    },
    (table) => [
        uniqueIndex('review_web_login_code_hash_uq').on(table.codeHash),
        index('review_web_login_code_user_idx').on(table.userId),
        check('review_web_login_code_hash_valid', sql`${table.codeHash} ~ '^[a-f0-9]{64}$'`),
    ],
);
/** Browser bearer material is stored only as a SHA-256 digest. */
export const ReviewWebSessions_Table = pgTable(
    'review_web_sessions',
    {
        id: uuid('id').defaultRandom().primaryKey(),
        userId: uuid('user_id')
            .notNull()
            .references(() => Users_Table.id, { onDelete: 'cascade' }),
        tokenHash: text('token_hash').notNull(),
        expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
        revokedAt: timestamp('revoked_at', { withTimezone: true }),
        createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    },
    (table) => [
        uniqueIndex('review_web_session_token_hash_uq').on(table.tokenHash),
        index('review_web_session_user_idx').on(table.userId),
        check('review_web_session_token_hash_valid', sql`${table.tokenHash} ~ '^[a-f0-9]{64}$'`),
    ],
);
export type ReviewWebLoginCode_Select = typeof ReviewWebLoginCodes_Table.$inferSelect;
export type ReviewWebLoginCode_Insert = typeof ReviewWebLoginCodes_Table.$inferInsert;
export type ReviewWebSession_Select = typeof ReviewWebSessions_Table.$inferSelect;
export type ReviewWebSession_Insert = typeof ReviewWebSessions_Table.$inferInsert;
