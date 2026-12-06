import { mkdir, lstat, readFile, unlink, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { PoolClient } from 'pg';
import { z } from 'zod';
import { connect } from './curator.js';
import { AUDIT_ROOT, digest } from './queue.js';
import {
    actionOf,
    RELATIONSHIP_TABLE_MAP,
    type RelationshipAction,
    type RelationshipTable,
} from './relationships.schema.js';
import {
    assertRelationshipFilesUnchanged,
    readRelationshipFiles,
    type RelationshipFile,
} from './relationships.queue.js';

type QueryClient = Pick<PoolClient, 'query'>;
type Pair = { from: string; to: string; fromId: string; toId: string };
type PlannedChange = { file: RelationshipFile; action: RelationshipAction; oldPair: Pair; newPair?: Pair };
export interface RelationshipPlan {
    planId: string;
    items: PlannedChange[];
    preview: {
        planId: string;
        changes: Array<{
            file: string;
            table: RelationshipTable;
            action: RelationshipAction;
            from: string;
            to: string;
            replace?: { from: string; to: string };
        }>;
    };
}

async function findId(client: QueryClient, table: 'signals' | 'signal_sets' | 'publications', slug: string) {
    // Table is taken only from the trusted static map above.
    const result = await client.query<{ id: string }>('SELECT id FROM "' + table + '" WHERE slug = $1', [slug]);
    const id = result.rows[0]?.id;
    if (!id) throw new Error('Unresolved relation endpoint ' + table + '/' + slug);
    return id;
}

async function pairFor(
    client: QueryClient,
    table: RelationshipTable,
    from: string,
    to: string,
): Promise<Pair> {
    const mapping = RELATIONSHIP_TABLE_MAP[table];
    const [fromId, toId] = await Promise.all([
        findId(client, mapping.fromTable, from),
        findId(client, mapping.toTable, to),
    ]);
    return { from, to, fromId, toId };
}

async function exists(client: QueryClient, table: RelationshipTable, pair: Pair): Promise<boolean> {
    const { fromColumn, toColumn } = RELATIONSHIP_TABLE_MAP[table];
    const result = await client.query(
        'SELECT 1 FROM "' + table + '" WHERE "' + fromColumn + '" = $1 AND "' + toColumn + '" = $2',
        [pair.fromId, pair.toId],
    );
    return result.rows.length > 0;
}

function key(table: RelationshipTable, pair: Pair): string {
    return table + ':' + pair.fromId + ':' + pair.toId;
}

/**
 * Reads only. Rejects missing targets, duplicate edits, add-on-existing, delete-on-missing,
 * and replacement collisions. Recomputed inside the eventual write transaction.
 */
export async function planRelationships(client: QueryClient, files: readonly RelationshipFile[]): Promise<RelationshipPlan> {
    const seen = new Set<string>();
    const items: PlannedChange[] = [];
    for (const file of files) {
        const change = file.change;
        const action = actionOf(change);
        const oldPair = await pairFor(client, change.table, change.from, change.to);
        const oldKey = key(change.table, oldPair);
        if (seen.has(oldKey)) throw new Error(file.name + ': relationship is modified more than once in batch');
        seen.add(oldKey);
        const oldExists = await exists(client, change.table, oldPair);
        if (action === 'add' && oldExists) throw new Error(file.name + ': relationship already exists');
        if (action !== 'add' && !oldExists) throw new Error(file.name + ': relationship does not exist');

        let newPair: Pair | undefined;
        if ('replace' in change) {
            const from = change.replace.from ?? change.from;
            const to = change.replace.to ?? change.to;
            newPair = await pairFor(client, change.table, from, to);
            const newKey = key(change.table, newPair);
            if (seen.has(newKey)) throw new Error(file.name + ': replacement conflicts with another change');
            seen.add(newKey);
            if (await exists(client, change.table, newPair))
                throw new Error(file.name + ': replacement relationship already exists');
        }
        items.push({ file, action, oldPair, ...(newPair ? { newPair } : {}) });
    }
    const planId = digest(JSON.stringify(items.map(({ file, action, oldPair, newPair }) => ({
        filename: file.name,
        checksum: file.sha256,
        action,
        table: file.change.table,
        oldIds: [oldPair.fromId, oldPair.toId],
        newIds: newPair ? [newPair.fromId, newPair.toId] : null,
    }))));
    return {
        planId,
        items,
        preview: {
            planId,
            changes: items.map(({ file, action, oldPair, newPair }) => ({
                file: file.name,
                table: file.change.table,
                action,
                from: oldPair.from,
                to: oldPair.to,
                ...(newPair ? { replace: { from: newPair.from, to: newPair.to } } : {}),
            })),
        },
    };
}

async function insertPair(client: QueryClient, table: RelationshipTable, pair: Pair) {
    const { fromColumn, toColumn } = RELATIONSHIP_TABLE_MAP[table];
    const result = await client.query(
        'INSERT INTO "' + table + '" ("' + fromColumn + '", "' + toColumn +
            '") VALUES ($1, $2) RETURNING "' + fromColumn + '"',
        [pair.fromId, pair.toId],
    );
    if (result.rowCount !== 1) throw new Error('Relationship insert did not insert exactly one row');
}

async function deletePair(client: QueryClient, table: RelationshipTable, pair: Pair) {
    const { fromColumn, toColumn } = RELATIONSHIP_TABLE_MAP[table];
    const result = await client.query(
        'DELETE FROM "' + table + '" WHERE "' + fromColumn + '" = $1 AND "' +
            toColumn + '" = $2 RETURNING "' + fromColumn + '"',
        [pair.fromId, pair.toId],
    );
    if (result.rowCount !== 1) throw new Error('Relationship deletion did not affect exactly one row');
}

async function executePlan(client: QueryClient, plan: RelationshipPlan) {
    for (const item of plan.items) {
        const table = item.file.change.table;
        if (item.action !== 'add') await deletePair(client, table, item.oldPair);
        if (item.action !== 'delete') await insertPair(client, table, item.newPair ?? item.oldPair);
    }
}

const noArguments = z.object({}).strict();

export async function listRelationshipChanges(input: unknown = {}) {
    noArguments.parse(input ?? {});
    return (await readRelationshipFiles()).map((file) => ({
        file: file.name,
        table: file.change.table,
        action: actionOf(file.change),
        sha256: file.sha256,
    }));
}

export async function previewRelationshipChanges(input: unknown = {}) {
    noArguments.parse(input ?? {});
    const files = await readRelationshipFiles();
    const { pool, client } = await connect();
    try {
        return (await planRelationships(client, files)).preview;
    } finally {
        client.release();
        await pool.end();
    }
}

const applyInput = z.object({ planId: z.string().regex(/^[a-f0-9]{64}$/) }).strict();

export async function applyRelationshipChanges(input: unknown) {
    const { planId } = applyInput.parse(input);
    const files = await readRelationshipFiles();
    if (!files.length) throw new Error('No relationship configs to apply');
    const { pool, client } = await connect();
    let plan: RelationshipPlan;
    try {
        await client.query('BEGIN ISOLATION LEVEL SERIALIZABLE');
        try {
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
    // Commit happened: cleanup failures are reported separately; never retry DB writes automatically.
    const cleanupErrors: string[] = [];
    try {
        const directory = join(AUDIT_ROOT, 'relationships');
        await mkdir(directory, { recursive: true });
        await writeFile(join(directory, planId + '.json'),
            JSON.stringify({
                planId, committedAt: new Date().toISOString(),
                changes: plan!.preview.changes,
                fingerprints: files.map(({ name, sha256 }) => ({ name, sha256 })),
            }, null, 2) + '\n', { flag: 'wx' });
        for (const file of files) {
            try {
                const stat = await lstat(file.path);
                if (!stat.isFile() || stat.isSymbolicLink() ||
                    digest(await readFile(file.path, 'utf8')) !== file.sha256)
                    throw new Error('Config changed after commit');
                await unlink(file.path);
            } catch (error) {
                cleanupErrors.push(file.name + ': ' + String(error));
            }
        }
    } catch (error) {
        cleanupErrors.push('Audit/cleanup failed: ' + String(error));
    }
    return { applied: true, planId, changes: plan!.preview.changes, cleanupErrors };
}
