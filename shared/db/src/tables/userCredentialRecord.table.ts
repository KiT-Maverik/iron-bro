import { pgTable, uuid, text, foreignKey } from 'drizzle-orm/pg-core';

import { Users_Table } from './user.table';

export const UserCredentialRecords_Table = pgTable(
    'user_credential_records',
    {
        userId: uuid('user_id').primaryKey(),

        passwordHash: text('password_hash').notNull(),
    },

    (table) => [
        foreignKey({
            name: 'user_credential_records_user_id_users_id_fk',
            columns: [table.userId],
            foreignColumns: [Users_Table.id],
        }).onDelete('cascade'),
    ],
);

export type UserCredentialRecord_Select = typeof UserCredentialRecords_Table.$inferSelect;
export type UserCredentialRecord_Insert = typeof UserCredentialRecords_Table.$inferInsert;
