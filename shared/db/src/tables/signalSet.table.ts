import { inArray, sql } from 'drizzle-orm';
import { signalSetTypeValues } from '../constants/signalSet.constraints.js';
import { check, doublePrecision, pgTable, text, uuid } from 'drizzle-orm/pg-core';
import { Sources_Table } from './source.table.js';

/** Database-owned UUID identity, editorially stable unique slug. */
export const SignalSets_Table = pgTable(
    'signal_sets',
    {
        id: uuid('id').primaryKey().defaultRandom(),
        slug: text('slug').notNull().unique(),
        name: text('name').notNull(),
        description: text('description'),
        sourceId: uuid('source_id').references(() => Sources_Table.id, { onDelete: 'set null' }),
        type: text('type', { enum: signalSetTypeValues }).notNull().default('other'),
        /** Arithmetic means of the member signals, including members with no reviews. */
        weight: doublePrecision('weight').notNull().default(0),
        rating: doublePrecision('rating').notNull().default(0),
        performanceScore: doublePrecision('performance_score').notNull().default(0),
        /** Mean among members with enough paired verdicts; NULL if none qualify. */
        concordance: doublePrecision('concordance'),
    },
    (table) => [
        check(
            'signal_sets_concordance_range',
            sql`${table.concordance} IS NULL OR (${table.concordance} >= 0 AND ${table.concordance} <= 100)`,
        ),
        check('signal_sets_type_valid', inArray(table.type, [...signalSetTypeValues]).inlineParams()),
        check(
            'signal_sets_slug_format',
            sql`${table.slug} ~ '^[a-z0-9]+(-[a-z0-9]+)*$' AND length(${table.slug}) <= 160`,
        ),
        check('signal_sets_name_nonempty', sql`length(btrim(${table.name})) > 0`),
        check(
            'signal_sets_description_nonempty',
            sql`${table.description} IS NULL OR length(btrim(${table.description})) > 0`,
        ),
    ],
);

export type SignalSet_Select = typeof SignalSets_Table.$inferSelect;
export type SignalSet_Insert = typeof SignalSets_Table.$inferInsert;
