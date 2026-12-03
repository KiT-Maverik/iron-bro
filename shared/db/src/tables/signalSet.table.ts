import { sql } from 'drizzle-orm';
import { check, pgTable, text, uuid } from 'drizzle-orm/pg-core';

/**
 * A curated cross-category set of existing signal IDs.
 * Membership is intentionally a PostgreSQL UUID array; its elements cannot
 * individually carry foreign keys. Readers always resolve through signals.
 */
export const SignalSets_Table = pgTable(
    'signal_sets',
    {
        id: text('id').primaryKey(),
        name: text('name').notNull(),
        /** Legacy sets may not yet have an editorial description. */
        description: text('description'),
        signalIds: uuid('signal_ids')
            .array()
            .notNull()
            .default(sql`ARRAY[]::uuid[]`),
    },
    (table) => [
        check('signal_sets_id_nonempty', sql`length(btrim(${table.id})) > 0`),
        check('signal_sets_name_nonempty', sql`length(btrim(${table.name})) > 0`),
        check(
            'signal_sets_description_nonempty',
            sql`${table.description} IS NULL OR length(btrim(${table.description})) > 0`,
        ),
    ],
);

export type SignalSet_Select = typeof SignalSets_Table.$inferSelect;
export type SignalSet_Insert = typeof SignalSets_Table.$inferInsert;
