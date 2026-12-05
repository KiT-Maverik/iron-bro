import { sql } from 'drizzle-orm';
import { check, pgTable, primaryKey, text, timestamp } from 'drizzle-orm/pg-core';

/**
 * Only human-approved aliases. Historical reports and code-origin claims remain
 * untouched. Consumers may join for normalized analytics only with consent.
 */
export const TechnologyAliases_Table = pgTable(
    'technology_aliases',
    {
        facet: text('facet', {
            enum: ['languages', 'frameworks', 'runtimes', 'ecosystems', 'tools', 'agentEnvironments', 'model'] as const,
        }).notNull(),
        rawValue: text('raw_value').notNull(),
        canonicalValue: text('canonical_value').notNull(),
        rationale: text('rationale').notNull(),
        approvedAt: timestamp('approved_at', { withTimezone: true }).notNull().defaultNow(),
    },
    (table) => [
        primaryKey({ columns: [table.facet, table.rawValue] }),
        check(
            'technology_aliases_length_valid',
            sql`length(btrim(${table.rawValue})) BETWEEN 1 AND 128
                AND length(btrim(${table.canonicalValue})) BETWEEN 1 AND 128
                AND length(btrim(${table.rationale})) BETWEEN 10 AND 500`,
        ),
        check('technology_aliases_not_identity', sql`${table.rawValue} <> ${table.canonicalValue}`),
    ],
);
