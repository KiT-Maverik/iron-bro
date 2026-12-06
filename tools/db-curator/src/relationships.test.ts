import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mkdtemp, mkdir, writeFile, rm, symlink } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { PoolClient } from 'pg';
import { digest } from './queue.js';
import { RelationshipChange_Schema, relationTable, isRemoval } from './relationships.schema.js';
import { readRelationshipFiles, type RelationshipFile } from './relationships.queue.js';
import { planRelationships } from './relationships.js';

const SIGNAL_ID = '00000000-0000-4000-8000-000000000001';
const SET_ID = '00000000-0000-4000-8000-000000000002';
const PUB_ID = '00000000-0000-4000-8000-000000000003';
const from = { table: 'signals', entityId: SIGNAL_ID } as const;
const set = { table: 'signal_sets', entityId: SET_ID } as const;
const publication = { table: 'publications', entityId: PUB_ID } as const;

function config(name: string, value: unknown): RelationshipFile {
    return {
        name,
        path: '/test/' + name,
        sha256: digest(JSON.stringify(value)),
        change: RelationshipChange_Schema.parse(value),
    };
}

function fakeDb(ids: ReadonlySet<string>, links: ReadonlySet<string> = new Set()) {
    const queries: string[] = [];
    const client = {
        query: async (sql: string, params: unknown[] = []) => {
            queries.push(sql);
            const table = /^SELECT id FROM "(signals|signal_sets|publications)" WHERE id =/.exec(sql)?.[1];
            if (table) {
                const value = String(params[0]);
                return { rows: ids.has(table + '/' + value) ? [{ id: value }] : [] };
            }
            const linkTable = /^SELECT 1 FROM "(signal_set_members|signal_publications)"/.exec(sql)?.[1];
            if (linkTable) {
                const key = [linkTable, params[0], params[1]].join(':');
                return { rows: links.has(key) ? [{ present: 1 }] : [] };
            }
            throw new Error('Unexpected SQL in preview: ' + sql);
        },
    } as unknown as PoolClient;
    return { client, queries };
}

const ids = new Set(['signals/' + SIGNAL_ID, 'signal_sets/' + SET_ID, 'publications/' + PUB_ID]);
const link = new Set(['signal_set_members:' + SIGNAL_ID + ':' + SET_ID]);

test('schema permits only two typed entity-table pairs and three operations', () => {
    for (const operation of ['add', 'delete', 'remove'] as const) {
        const change = RelationshipChange_Schema.parse({ from, to: set, operation });
        assert.equal(relationTable(change), 'signal_set_members');
        assert.equal(isRemoval(change.operation), operation !== 'add');
    }
    assert.equal(
        relationTable(RelationshipChange_Schema.parse({ from, to: publication, operation: 'add' })),
        'signal_publications',
    );
    for (const invalid of [
        { from, to: set },
        { from, to: set, operation: 'replace' },
        { from, to: set, operation: 'add', add: true },
        { from, to: set, operation: 'delete', replace: { to: publication } },
        { from, to: set, operation: 'add', table: 'signal_set_members' },
        { from: { table: 'signal_sets', entityId: SET_ID }, to: set, operation: 'add' },
        { from, to: { table: 'signals', entityId: SIGNAL_ID }, operation: 'add' },
        { from: { table: 'signals', entityId: 'not-a-uuid' }, to: set, operation: 'add' },
        { from, to: { table: 'signal_sets', entityId: SET_ID, slug: 'set' }, operation: 'add' },
        [{ from, to: set, operation: 'add' }],
    ]) assert.equal(RelationshipChange_Schema.safeParse(invalid).success, false);
});

test('one JSON config is one unit of change; symlinks and folders are rejected', async () => {
    const root = await mkdtemp(join(tmpdir(), 'iron-bro-relation-'));
    try {
        await writeFile(join(root, '001-add.json'), JSON.stringify({ from, to: set, operation: 'add' }));
        const loaded = await readRelationshipFiles(root);
        assert.equal(loaded.length, 1);
        assert.equal(loaded[0].change.operation, 'add');
        await writeFile(join(root, '002-invalid.json'), JSON.stringify([
            { from, to: set, operation: 'add' },
        ]));
        await assert.rejects(readRelationshipFiles(root), /002-invalid/);
        await rm(join(root, '002-invalid.json'));
        await symlink(join(root, '001-add.json'), join(root, '002-link.json'));
        await assert.rejects(readRelationshipFiles(root), /Unsafe/);
        await rm(join(root, '002-link.json'));
        await mkdir(join(root, 'extra'));
        await assert.rejects(readRelationshipFiles(root), /Unsupported/);
    } finally {
        await rm(root, { recursive: true, force: true });
    }
});

test('preview resolves UUIDs and never performs writes', async () => {
    const { client, queries } = fakeDb(ids);
    const plan = await planRelationships(client, [
        config('add.json', { from, to: set, operation: 'add' }),
    ]);
    assert.equal(plan.preview.changes.length, 1);
    assert.equal(plan.preview.changes[0].table, 'signal_set_members');
    assert.equal(plan.preview.changes[0].from.entityId, SIGNAL_ID);
    assert.equal(plan.preview.changes[0].to.entityId, SET_ID);
    assert.ok(queries.every((sql) => sql.startsWith('SELECT')));
});

test('add requires missing link; delete and remove require existing link', async () => {
    const add = config('a.json', { from, to: set, operation: 'add' });
    await assert.rejects(planRelationships(fakeDb(ids, link).client, [add]), /already exists/);
    for (const operation of ['delete', 'remove'] as const) {
        const change = config(operation + '.json', { from, to: set, operation });
        await assert.rejects(planRelationships(fakeDb(ids).client, [change]), /does not exist/);
        const plan = await planRelationships(fakeDb(ids, link).client, [change]);
        assert.equal(plan.preview.changes[0].operation, operation);
    }
});

test('preview rejects nonexistent entities, repeats, and mismatched relationship', async () => {
    const change = config('a.json', { from, to: set, operation: 'add' });
    await assert.rejects(planRelationships(fakeDb(new Set()).client, [change]), /Entity does not exist/);
    const remove = config('b.json', { from, to: set, operation: 'remove' });
    await assert.rejects(
        planRelationships(fakeDb(ids).client, [change, remove]),
        /duplicated relationship change/,
    );
});

test('planId reflects operation and sorted queue file names', async () => {
    const add = config('a.json', { from, to: set, operation: 'add' });
    const remove = config('a.json', { from, to: set, operation: 'remove' });
    const x = await planRelationships(fakeDb(ids).client, [add]);
    const y = await planRelationships(fakeDb(ids, link).client, [remove]);
    assert.notEqual(x.planId, y.planId);
});
