import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mkdtemp, mkdir, writeFile, rm, symlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { PoolClient } from 'pg';
import { digest } from './queue.js';
import { RelationshipChange_Schema, actionOf } from './relationships.schema.js';
import { readRelationshipFiles, type RelationshipFile } from './relationships.queue.js';
import { planRelationships } from './relationships.js';

function changeFile(name: string, change: unknown): RelationshipFile {
    const parsed = RelationshipChange_Schema.parse(change);
    return { name, path: name, sha256: digest(JSON.stringify(change)), change: parsed };
}

function fakeDb(
    entities: Record<string, string>,
    pairs: ReadonlySet<string> = new Set(),
) {
    const queries: string[] = [];
    return {
        client: {
            query: async (sql: string, params: unknown[] = []) => {
                queries.push(sql);
                const entity = /SELECT id FROM "([a-z_]+)"/.exec(sql)?.[1];
                if (entity) {
                    const id = entities[entity + ':' + params[0]];
                    return { rows: id ? [{ id }] : [], rowCount: id ? 1 : 0 };
                }
                const relation = /SELECT 1 FROM "([a-z_]+)"/.exec(sql)?.[1];
                if (relation) {
                    const key = [relation, params[0], params[1]].join(':');
                    return { rows: pairs.has(key) ? [{ exists: true }] : [] };
                }
                throw new Error('Unexpected query: ' + sql);
            },
        } as unknown as PoolClient,
        queries,
    };
}

const signal = 'signal-a';
const setA = 'set-a';
const setB = 'set-b';
const entities = {
    ['signals:' + signal]: 'signal-id',
    ['signal_sets:' + setA]: 'set-id-a',
    ['signal_sets:' + setB]: 'set-id-b',
    'publications:paper-a': 'paper-id',
};

test('schema: one config is one action, XOR enforced by strict Zod objects', () => {
    const base = { table: 'signal_set_members', from: signal, to: setA };
    assert.equal(actionOf(RelationshipChange_Schema.parse({ ...base, add: true })), 'add');
    assert.equal(actionOf(RelationshipChange_Schema.parse({ ...base, delete: true })), 'delete');
    assert.equal(actionOf(RelationshipChange_Schema.parse({ ...base, replace: { to: setB } })), 'replace');
    for (const config of [
        base, { ...base, add: true, delete: true },
        { ...base, add: false }, { ...base, delete: 'true' },
        { ...base, replace: {} }, { ...base, replace: { to: setA } },
        { ...base, add: true, id: 'injected' },
        { ...base, replace: { to: setB, id: 'untrusted' } },
        { ...base, table: 'signals', delete: true },
        { ...base, from: 'not valid', add: true },
    ]) assert.equal(RelationshipChange_Schema.safeParse(config).success, false);
});

test('reads one object per JSON config, rejects symlinks and directories', async () => {
    const root = await mkdtemp(join(tmpdir(), 'iron-bro-relation-'));
    try {
        await writeFile(join(root, '001-add.json'), JSON.stringify({
            table: 'signal_set_members', from: signal, to: setA, add: true,
        }));
        const files = await readRelationshipFiles(root);
        assert.equal(files.length, 1);
        assert.equal(files[0].name, '001-add.json');
        await writeFile(join(root, '002-invalid.json'), JSON.stringify([
            { table: 'signal_set_members', from: signal, to: setA, add: true },
        ]));
        await assert.rejects(readRelationshipFiles(root), /002-invalid/);
        await rm(join(root, '002-invalid.json'));
        await symlink(join(root, '001-add.json'), join(root, '002-symlink.json'));
        await assert.rejects(readRelationshipFiles(root), /Unsafe/);
        await rm(join(root, '002-symlink.json'));
        await mkdir(join(root, 'subdir'));
        await assert.rejects(readRelationshipFiles(root), /Unsupported/);
    } finally {
        await rm(root, { recursive: true, force: true });
    }
});

test('preview add resolves UUIDs without performing writes', async () => {
    const db = fakeDb(entities);
    const plan = await planRelationships(db.client, [
        changeFile('001-add.json', { table: 'signal_set_members', from: signal, to: setA, add: true }),
    ]);
    assert.equal(plan.preview.changes[0].action, 'add');
    assert.equal(plan.items[0].oldPair.fromId, 'signal-id');
    assert.equal(plan.items[0].oldPair.toId, 'set-id-a');
    assert.ok(db.queries.every((query) => query.startsWith('SELECT')));
});

test('delete requires existing pair, add requires absent pair', async () => {
    const current = new Set(['signal_set_members:signal-id:set-id-a']);
    const deleted = changeFile('001.json', {
        table: 'signal_set_members', from: signal, to: setA, delete: true,
    });
    const added = changeFile('002.json', {
        table: 'signal_set_members', from: signal, to: setA, add: true,
    });
    await assert.rejects(planRelationships(fakeDb(entities).client, [deleted]), /does not exist/);
    await assert.rejects(planRelationships(fakeDb(entities, current).client, [added]), /already exists/);
    const plan = await planRelationships(fakeDb(entities, current).client, [deleted]);
    assert.equal(plan.preview.changes[0].action, 'delete');
});

test('replace changes one endpoint, rejects occupied target and duplicates', async () => {
    const pair = new Set(['signal_set_members:signal-id:set-id-a']);
    const replacement = changeFile('move.json', {
        table: 'signal_set_members', from: signal, to: setA, replace: { to: setB },
    });
    const plan = await planRelationships(fakeDb(entities, pair).client, [replacement]);
    assert.deepEqual(plan.preview.changes[0].replace, { from: signal, to: setB });
    assert.equal(plan.items[0].newPair?.toId, 'set-id-b');

    const both = new Set([...pair, 'signal_set_members:signal-id:set-id-b']);
    await assert.rejects(planRelationships(fakeDb(entities, both).client, [replacement]), /already exists/);

    const conflict = changeFile('another.json', {
        table: 'signal_set_members', from: signal, to: setB, add: true,
    });
    await assert.rejects(planRelationships(fakeDb(entities, pair).client, [replacement, conflict]), /modified more than once/);
});

test('unknown endpoint, table mismatch and changed UUID invalidate preview', async () => {
    const config = changeFile('source.json', {
        table: 'signal_publications', from: signal, to: 'paper-a', add: true,
    });
    await assert.rejects(planRelationships(fakeDb({}).client, [config]), /Unresolved/);
    const first = await planRelationships(fakeDb(entities).client, [config]);
    const changed = await planRelationships(fakeDb({ ...entities, 'publications:paper-a': 'other-uuid' }).client, [config]);
    assert.notEqual(first.planId, changed.planId);
});
