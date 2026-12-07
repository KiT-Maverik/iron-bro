import { z } from 'zod';

/**
 * Only two real junction tables are supported:
 *   signals -> signal_sets    = signal_set_members
 *   signals -> publications   = signal_sources
 *
 * Entity identity is always the UUID. No arbitrary table names or slugs.
 */
export const RelationshipOperation_Schema = z.enum(['add', 'delete', 'remove']);
export type RelationshipOperation = z.infer<typeof RelationshipOperation_Schema>;

export const FromEntity_Schema = z
    .object({
        table: z.literal('signals'),
        entityId: z.uuid(),
    })
    .strict();

export const ToSignalSet_Schema = z
    .object({
        table: z.literal('signal_sets'),
        entityId: z.uuid(),
    })
    .strict();

export const ToSource_Schema = z
    .object({
        table: z.literal('sources'),
        entityId: z.uuid(),
    })
    .strict();

export const RelationshipChange_Schema = z.union([
    z
        .object({
            from: FromEntity_Schema,
            to: ToSignalSet_Schema,
            operation: RelationshipOperation_Schema,
        })
        .strict(),
    z
        .object({
            from: FromEntity_Schema,
            to: ToSource_Schema,
            operation: RelationshipOperation_Schema,
        })
        .strict(),
]);

export type RelationshipChange = z.infer<typeof RelationshipChange_Schema>;
export type RelationshipTable = 'signal_set_members' | 'signal_sources';

export type EntityRef = RelationshipChange['from'] | RelationshipChange['to'];

/** Table and foreign-key column names originate only from this constant. */
export const RELATIONSHIP_TABLE_MAP = {
    signal_set_members: {
        fromTable: 'signals',
        toTable: 'signal_sets',
        fromColumn: 'signal_id',
        toColumn: 'set_id',
    },
    signal_sources: {
        fromTable: 'signals',
        toTable: 'sources',
        fromColumn: 'signal_id',
        toColumn: 'source_id',
    },
} as const;

export function relationTable(change: RelationshipChange): RelationshipTable {
    return change.to.table === 'signal_sets' ? 'signal_set_members' : 'signal_sources';
}

/** delete and remove are intentional aliases: both unlink, neither deletes an entity. */
export function isRemoval(operation: RelationshipOperation): boolean {
    return operation === 'delete' || operation === 'remove';
}
