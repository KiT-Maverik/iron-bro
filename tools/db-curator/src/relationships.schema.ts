import { z } from 'zod';
import { slug } from './schema.js';

/** Only these junction tables support add/replace/delete. No arbitrary SQL or table names. */
export const RELATIONSHIP_TABLES = ['signal_set_members', 'signal_publications'] as const;
export type RelationshipTable = (typeof RELATIONSHIP_TABLES)[number];

/**
 * A relationship always points FROM a signal (slug) TO a set/publication (slug).
 * Existing pair lives in top-level from/to; replace describes the new pair.
 */
const endpoints = z.object({
    table: z.enum(RELATIONSHIP_TABLES),
    from: slug,
    to: slug,
});
const replacement = z.union([
    z.object({ from: slug, to: slug.optional() }).strict(),
    z.object({ from: slug.optional(), to: slug }).strict(),
]);

export const RelationshipChange_Schema = z
    .union([
        endpoints.extend({ add: z.literal(true) }).strict(),
        endpoints.extend({ delete: z.literal(true) }).strict(),
        endpoints.extend({ replace: replacement }).strict(),
    ])
    .refine(
        (change) => {
            if (!('replace' in change)) return true;
            const nextFrom = change.replace.from ?? change.from;
            const nextTo = change.replace.to ?? change.to;
            return nextFrom !== change.from || nextTo !== change.to;
        },
        'Replacement must change at least one endpoint',
    );

/**
 * Structural TypeScript XOR: unlike Zod's inferred union, it prevents combined
 * operations even during compile-time object assignments. Zod enforces the
 * same rule for JSON at the MCP boundary.
 */
type Replacement = { from: string; to?: string } | { from?: string; to: string };
type RelationshipEndpoints = { table: RelationshipTable; from: string; to: string };
export type RelationshipChange = RelationshipEndpoints &
    (
        | { add: true; replace?: never; delete?: never }
        | { delete: true; replace?: never; add?: never }
        | { replace: Replacement; add?: never; delete?: never }
    );
export type RelationshipAction = 'add' | 'replace' | 'delete';

export function actionOf(change: RelationshipChange): RelationshipAction {
    if ('add' in change) return 'add';
    if ('delete' in change) return 'delete';
    return 'replace';
}

/** SQL names are exclusively constants; neither agent input nor config controls identifiers. */
export const RELATIONSHIP_TABLE_MAP = {
    signal_set_members: {
        fromTable: 'signals',
        toTable: 'signal_sets',
        fromColumn: 'signal_id',
        toColumn: 'set_id',
    },
    signal_publications: {
        fromTable: 'signals',
        toTable: 'publications',
        fromColumn: 'signal_id',
        toColumn: 'publication_id',
    },
} as const satisfies Record<
    RelationshipTable,
    { fromTable: 'signals'; toTable: 'signal_sets' | 'publications'; fromColumn: 'signal_id'; toColumn: string }
>;
