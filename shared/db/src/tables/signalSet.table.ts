import { inArray, sql } from 'drizzle-orm';
import { privateSignalSetConstraints, signalSetTypeValues } from '../constants/signalSet.constraints.js';
import {
    check,
    doublePrecision,
    index,
    integer,
    pgTable,
    text,
    timestamp,
    uniqueIndex,
    uuid,
} from 'drizzle-orm/pg-core';
import { Sources_Table } from './source.table.js';
import { Users_Table } from './user.table.js';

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
        /** Access policy: unrelated to editorial type. */
        visibility: text('visibility', { enum: ['public', 'private'] })
            .notNull()
            .default('public'),
        /** Null for editorial sets; community contributions always have an owner. */
        ownerUserId: uuid('owner_user_id').references(() => Users_Table.id, { onDelete: 'cascade' }),
        revision: integer('revision').notNull().default(1),
        createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
        updatedAt: timestamp('updated_at', { withTimezone: true })
            .notNull()
            .defaultNow()
            .$onUpdate(() => new Date()),
        /** Arithmetic means of the member signals, including members with no reviews. */
        weight: doublePrecision('weight').notNull().default(0),
        rating: doublePrecision('rating').notNull().default(0),
        performanceScore: doublePrecision('performance_score').notNull().default(0),
        /** Mean of member Signals that have comparable agent and owner verdicts. */
        consensusScore: doublePrecision('consensus_score'),
    },
    (table) => [
        index('signal_sets_owner_updated_idx').on(table.ownerUserId, table.updatedAt),
        uniqueIndex('signal_sets_owned_name_uq')
            .on(table.ownerUserId, table.name)
            .where(sql`${table.ownerUserId} IS NOT NULL`),
        check('signal_sets_visibility_valid', inArray(table.visibility, ['public', 'private']).inlineParams()),
        check(
            'signal_sets_private_owner_valid',
            sql`${table.visibility} = 'public' OR ${table.ownerUserId} IS NOT NULL`,
        ),
        check('signal_sets_revision_positive', sql`${table.revision} > 0`),
        check(
            'signal_sets_owned_community_valid',
            sql`${table.ownerUserId} IS NULL OR (${table.type} = 'community' AND ${table.sourceId} IS NULL AND length(btrim(${table.name})) BETWEEN ${sql.raw(String(privateSignalSetConstraints.name.minLength))} AND ${sql.raw(String(privateSignalSetConstraints.name.maxLength))} AND (${table.description} IS NULL OR length(btrim(${table.description})) BETWEEN ${sql.raw(String(privateSignalSetConstraints.description.minLength))} AND ${sql.raw(String(privateSignalSetConstraints.description.maxLength))}))`,
        ),
        check('signal_sets_type_valid', inArray(table.type, [...signalSetTypeValues]).inlineParams()),
        check(
            'signal_sets_slug_format',
            sql`${table.slug} ~ '^[a-z0-9]+(-[a-z0-9]+)*$' AND length(${table.slug}) <= 160`,
        ),
        check(
            'signal_sets_consensus_score_range',
            sql`${table.consensusScore} IS NULL OR (${table.consensusScore} >= 0 AND ${table.consensusScore} <= 100)`,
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
