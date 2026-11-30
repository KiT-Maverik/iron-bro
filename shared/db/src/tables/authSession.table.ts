import { pgTable, uuid, text, timestamp, foreignKey, index, uniqueIndex } from 'drizzle-orm/pg-core';

import { logger } from '@constants/restricted';

import { Users_Table } from './user.table';

export const AuthSessions_Table = pgTable(
    'auth_sessions',
    {
        id: uuid('id').defaultRandom().primaryKey(),
        userId: uuid('user_id').notNull(),
        refreshTokenHash: text('refresh_token_hash').notNull(),
        createdAt: logger.createdAt,
        expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
        rotatedAt: timestamp('rotated_at', { withTimezone: true }),
        revokedAt: timestamp('revoked_at', { withTimezone: true }),
    },

    (table) => [
        foreignKey({
            name: 'auth_sessions_user_id_users_id_fk',
            columns: [table.userId],
            foreignColumns: [Users_Table.id],
        }).onDelete('cascade'),

        index('auth_sessions_user_id_idx').on(table.userId),

        index('auth_sessions_expires_at_idx').on(table.expiresAt),

        uniqueIndex('auth_sessions_refresh_token_hash_unique_idx').on(table.refreshTokenHash),
    ],
);

export type AuthSession_Select = typeof AuthSessions_Table.$inferSelect;
export type AuthSession_Insert = typeof AuthSessions_Table.$inferInsert;
