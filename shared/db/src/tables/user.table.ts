import { pgTable, text, timestamp, uniqueIndex, uuid } from 'drizzle-orm/pg-core';

/** OAuth identity only; passwords and provider access tokens are never persisted here. */
export const Users_Table = pgTable(
    'users',
    {
        id: uuid('id').defaultRandom().primaryKey(),
        authIssuer: text('auth_issuer').notNull(),
        authSubject: text('auth_subject').notNull(),
        createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    },
    (table) => [
        uniqueIndex('users_issuer_subject_uq').on(table.authIssuer, table.authSubject),
    ],
);

export type User_Select = typeof Users_Table.$inferSelect;
export type User_Insert = typeof Users_Table.$inferInsert;
