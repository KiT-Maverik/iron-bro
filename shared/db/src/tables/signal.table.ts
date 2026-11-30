import { sql } from 'drizzle-orm';
import { check, pgEnum, pgTable, text, timestamp } from 'drizzle-orm/pg-core';

/** Stable, editorially controlled categories; technology facets remain open text arrays. */
export const SignalCategory_Enum = pgEnum('signal_category', [
    'architecture',
    'ci',
    'context',
    'dependencies',
    'documentation',
    'frontend',
    'github',
    'mcp',
    'security',
    'skills',
    'testing',
    'tooling',
    'types',
]);

/** A review signal is an investigation hint, not an automatically confirmed defect. */
export const Signals_Table = pgTable(
    'signals',
    {
        id: text('id').primaryKey(),
        name: text('name').notNull(),
        summary: text('summary').notNull(),
        source: text('source', { enum: ['human', 'ai'] }).notNull(),
        categories: SignalCategory_Enum('categories').array().notNull().default(sql`ARRAY[]::signal_category[]`),
        languages: text('languages').array().notNull().default(sql`ARRAY[]::text[]`),
        frameworks: text('frameworks').array().notNull().default(sql`ARRAY[]::text[]`),
        runtimes: text('runtimes').array().notNull().default(sql`ARRAY[]::text[]`),
        ecosystems: text('ecosystems').array().notNull().default(sql`ARRAY[]::text[]`),
        tools: text('tools').array().notNull().default(sql`ARRAY[]::text[]`),
        agentEnvironments: text('agent_environments').array().notNull().default(sql`ARRAY[]::text[]`),
        description: text('description'),
        problem: text('problem').notNull(),
        consequences: text('consequences').notNull(),
        detection: text('detection').notNull(),
        remediation: text('remediation').notNull(),
        exceptions: text('exceptions').notNull(),
        createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
        updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
    },
    (table) => [
        check('signals_source_valid', sql`${table.source} IN ('human', 'ai')`),
        check('signals_languages_agnostic_exclusive', sql`NOT ('agnostic' = ANY(${table.languages})) OR ${table.languages} = ARRAY['agnostic']::text[]`),
        check('signals_frameworks_agnostic_exclusive', sql`NOT ('agnostic' = ANY(${table.frameworks})) OR ${table.frameworks} = ARRAY['agnostic']::text[]`),
    ],
);

export type Signal_Select = typeof Signals_Table.$inferSelect;
export type Signal_Insert = typeof Signals_Table.$inferInsert;
