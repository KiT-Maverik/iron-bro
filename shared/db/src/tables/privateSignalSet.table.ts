import { sql } from 'drizzle-orm';
import { check, index, integer, pgTable, primaryKey, text, timestamp, uniqueIndex, uuid } from 'drizzle-orm/pg-core';
import { Users_Table } from './user.table';
import { Signals_Table } from './signal.table';
import { privateSignalSetConstraints } from '../constants/signalSet.constraints.js';

/** Premium private collections: published signals only; public curated sets remain separate. */
export const PrivateSignalSets_Table = pgTable(
    'private_signal_sets',
    {
        id: uuid('id').defaultRandom().primaryKey(),
        userId: uuid('user_id')
            .notNull()
            .references(() => Users_Table.id, { onDelete: 'cascade' }),
        name: text('name').notNull(),
        description: text('description'),
        revision: integer('revision').notNull().default(1),
        createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
        updatedAt: timestamp('updated_at', { withTimezone: true })
            .notNull()
            .defaultNow()
            .$onUpdate(() => new Date()),
    },
    (table) => [
        uniqueIndex('private_sets_owner_name_uq').on(table.userId, table.name),
        index('private_sets_owner_updated_idx').on(table.userId, table.updatedAt),
        check('private_sets_name_valid', sql`length(btrim(${table.name})) BETWEEN ${sql.raw(String(privateSignalSetConstraints.name.minLength))} AND ${sql.raw(String(privateSignalSetConstraints.name.maxLength))}`),
        check(
            'private_sets_description_valid',
            sql`${table.description} IS NULL OR length(btrim(${table.description})) BETWEEN ${sql.raw(String(privateSignalSetConstraints.description.minLength))} AND ${sql.raw(String(privateSignalSetConstraints.description.maxLength))}`,
        ),
        check('private_sets_revision_positive', sql`${table.revision} > 0`),
    ],
);

export const PrivateSignalSetMembers_Table = pgTable(
    'private_signal_set_members',
    {
        setId: uuid('set_id')
            .notNull()
            .references(() => PrivateSignalSets_Table.id, { onDelete: 'cascade' }),
        signalId: uuid('signal_id')
            .notNull()
            .references(() => Signals_Table.id, { onDelete: 'restrict' }),
    },
    (table) => [
        primaryKey({ columns: [table.setId, table.signalId] }),
        index('private_set_members_signal_idx').on(table.signalId),
    ],
);

export type PrivateSignalSet_Select = typeof PrivateSignalSets_Table.$inferSelect;
export type PrivateSignalSet_Insert = typeof PrivateSignalSets_Table.$inferInsert;
