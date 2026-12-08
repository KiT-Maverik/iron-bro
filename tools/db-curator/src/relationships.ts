import { mkdir, lstat, readFile, unlink, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { PoolClient } from 'pg';
import { z } from 'zod';
import { connect } from './curator.js';
import { AUDIT_ROOT, digest } from './queue.js';
import {
    isRemoval,
    relationTable,
    RELATIONSHIP_TABLE_MAP,
    type RelationshipOperation,
    type RelationshipTable,
    type RelationshipChange,
} from './relationships.schema.js';
import {
    assertRelationshipFilesUnchanged,
    readRelationshipFiles,
    type RelationshipFile,
} from './relationships.queue.js';

type QueryClient = Pick<PoolClient, 'query'>;

export interface PlannedRelationship {
    file: RelationshipFile;
    table: RelationshipTable;
    fromId: string;
    toId: string;
    operation: RelationshipOperation;
}

export interface RelationshipPlan {
    planId: string;
    items: PlannedRelationship[];
    preview: {
        planId: string;
        changes: Array<{
            file: string;
            table: RelationshipTable;
            operation: RelationshipOperation;
            from: RelationshipChange['from'];
            to: RelationshipChange['to'];
        }>;
    };
}

async function assertEntityExists(
    client: QueryClient,
    table: 'signals' | 'signal_sets' | 'sources',
    entityId: string,
): Promise<void> {
    // The table name comes only from a Zod-validated enum, never arbitrary input.
    const result = await client.query('SELECT id FROM "' + table + '" WHERE id = $1', [entityId]);
    if (result.rows.length !== 1) throw new Error('Entity does not exist: ' + table + '/' + entityId);
}

async function linkExists(
    client: QueryClient,
    table: RelationshipTable,
    fromId: string,
    toId: string,
): Promise<boolean> {
    const mapping = RELATIONSHIP_TABLE_MAP[table];
    const sql =
        'SELECT 1 FROM "' + table + '" WHERE "' + mapping.fromColumn + '" = $1 AND "' + mapping.toColumn + '" = $2';
    const result = await client.query(sql, [fromId, toId]);
    return result.rows.length !== 0;
}

/**
 * Read-only preview:
 * - verify both UUIDs belong to the explicitly named entity tables;
 * - check link absent for add, present for delete/remove;
 * - reject repeated changes to one link in the same batch.
 */
export async function planRelationships(
    client: QueryClient,
    files: readonly RelationshipFile[],
): Promise<RelationshipPlan> {
    const items: PlannedRelationship[] = [];
    const seen = new Set<string>();
    for (const file of files) {
        const { from, to, operation } = file.change;
        const table = relationTable(file.change);
        const key = [table, from.entityId, to.entityId].join(':');
        if (seen.has(key)) throw new Error(file.name + ': duplicated relationship change');
        seen.add(key);

        await assertEntityExists(client, from.table, from.entityId);
        await assertEntityExists(client, to.table, to.entityId);
        const present = await linkExists(client, table, from.entityId, to.entityId);
        if (operation === 'add' && present) throw new Error(file.name + ': relationship already exists');
        if (isRemoval(operation) && !present) throw new Error(file.name + ': relationship does not exist');

        items.push({
            file,
            table,
            operation,
            fromId: from.entityId,
            toId: to.entityId,
        });
    }

    const planId = digest(
        JSON.stringify(
            items.map((item) => ({
                file: item.file.name,
                checksum: item.file.sha256,
                table: item.table,
                operation: item.operation,
                fromId: item.fromId,
                toId: item.toId,
            })),
        ),
    );
    return {
        planId,
        items,
        preview: {
            planId,
            changes: items.map((item) => ({
                file: item.file.name,
                table: item.table,
                operation: item.operation,
                from: item.file.change.from,
                to: item.file.change.to,
            })),
        },
    };
}

/** Hardcoded INSERT and DELETE against junction rows only. */
async function executePlan(client: QueryClient, plan: RelationshipPlan): Promise<void> {
    for (const item of plan.items) {
        const { fromColumn, toColumn } = RELATIONSHIP_TABLE_MAP[item.table];
        const sql = isRemoval(item.operation)
            ? 'DELETE FROM "' +
              item.table +
              '" WHERE "' +
              fromColumn +
              '" = $1 AND "' +
              toColumn +
              '" = $2 RETURNING "' +
              fromColumn +
              '"'
            : 'INSERT INTO "' +
              item.table +
              '" ("' +
              fromColumn +
              '", "' +
              toColumn +
              '") VALUES ($1, $2) RETURNING "' +
              fromColumn +
              '"';
        const result = await client.query(sql, [item.fromId, item.toId]);
        if (result.rowCount !== 1) throw new Error(item.file.name + ': expected exactly one affected relation row');
    }
}

const noArguments = z.object({}).strict();
const applyInput = z.object({ planId: z.string().regex(/^[a-f0-9]{64}$/) }).strict();

export async function listRelationshipChanges(input: unknown = {}) {
    noArguments.parse(input);
    return (await readRelationshipFiles()).map((file) => ({
        file: file.name,
        table: relationTable(file.change),
        operation: file.change.operation,
        from: file.change.from,
        to: file.change.to,
        sha256: file.sha256,
    }));
}

export async function previewRelationshipChanges(input: unknown = {}) {
    noArguments.parse(input);
    const files = await readRelationshipFiles();
    const { pool, client } = await connect();
    try {
        return (await planRelationships(client, files)).preview;
    } finally {
        client.release();
        await pool.end();
    }
}

export async function applyRelationshipChanges(input: unknown) {
    const { planId } = applyInput.parse(input);
    const files = await readRelationshipFiles();
    if (files.length === 0) throw new Error('No relationship configs to apply');
    const { pool, client } = await connect();
    let plan: RelationshipPlan | undefined;
    try {
        await client.query('BEGIN ISOLATION LEVEL SERIALIZABLE');
        try {
            await client.query('SELECT pg_advisory_xact_lock(47653, 1)');
            await client.query('SELECT pg_advisory_xact_lock(19061, 22001)');
            plan = await planRelationships(client, files);
            if (plan.planId !== planId) throw new Error('STALE_PLAN: preview relationships again');
            await executePlan(client, plan);
            await assertRelationshipFilesUnchanged(files);
            await client.query('COMMIT');
        } catch (error) {
            await client.query('ROLLBACK');
            throw error;
        }
    } finally {
        client.release();
        await pool.end();
    }

    if (!plan) throw new Error('Missing committed relationship plan');
    const cleanupErrors: string[] = [];
    try {
        const directory = join(AUDIT_ROOT, 'relationships');
        await mkdir(directory, { recursive: true });
        await writeFile(
            join(directory, planId + '.json'),
            JSON.stringify(
                {
                    planId,
                    committedAt: new Date().toISOString(),
                    changes: plan.preview.changes,
                    fingerprints: files.map(({ name, sha256 }) => ({ name, sha256 })),
                },
                null,
                2,
            ) + '\n',
            { flag: 'wx' },
        );
        for (const file of files) {
            try {
                const stat = await lstat(file.path);
                if (
                    !stat.isFile() ||
                    stat.isSymbolicLink() ||
                    digest(await readFile(file.path, 'utf8')) !== file.sha256
                )
                    throw new Error('Config changed after commit');
                await unlink(file.path);
            } catch (error) {
                cleanupErrors.push(file.name + ': ' + String(error));
            }
        }
    } catch (error) {
        cleanupErrors.push('Audit/cleanup failed: ' + String(error));
    }
    return { applied: true, planId, changes: plan.preview.changes, cleanupErrors };
}
