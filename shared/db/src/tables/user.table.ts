import { sql } from 'drizzle-orm';
import { pgTable, uuid, text, uniqueIndex } from 'drizzle-orm/pg-core';

import { logger } from '@constants/restricted';
import { userConstraints } from '@constraints/safe';
import { refinementEngine } from '@utils/safe';

const { refine } = refinementEngine(userConstraints);

export const Users_Table = pgTable(
    'users',
    {
        id: uuid('id').defaultRandom().primaryKey(),

        displayName: text('display_name').notNull(),

        bio: text('bio').notNull().default(''),

        email: text('email').notNull(),

        avatar: text('avatar'),

        coverImage: text('cover_image'),

        ...logger,
    },

    (table) => [...refine.db(table), uniqueIndex('users_email_unique_idx').on(sql`lower(${table.email})`)],
);

export type User_Select = typeof Users_Table.$inferSelect;
export type User_Insert = typeof Users_Table.$inferInsert;
