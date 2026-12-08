import { pgTable, text, timestamp, uniqueIndex, uuid } from 'drizzle-orm/pg-core';

/** Stable internal principal; historical OAuth identifiers exist only for migrated DB records. */
export const Users_Table = pgTable(
    'users',
    {
        id: uuid('id').defaultRandom().primaryKey(),
        /** Deprecated historical identifiers; never used for authentication. */
        authIssuer: text('auth_issuer'),
        authSubject: text('auth_subject'),
        createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
    },
    (table) => [uniqueIndex('users_issuer_subject_uq').on(table.authIssuer, table.authSubject)],
);

export type User_Select = typeof Users_Table.$inferSelect;
export type User_Insert = typeof Users_Table.$inferInsert;
