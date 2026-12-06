import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { PoolClient } from 'pg';
import { compactValue, fieldsToExport, INDEX_TABLES, parseIndexConfig, selectedIndexTables } from './indexes.schema.js';
import { generateIndex, readIndexConfig } from './indexes.js';

const config = {
    table: 'signals',
    fields: ['slug', 'name', 'summary'],
    orderBy: 'name',
    order: 'asc',
    maxRows: null,
    maxTextChars: 16,
    maxArrayItems: 2,
} as const;

test('selection is explicit, unique and limited to catalog entities with UUIDs', () => {
    assert.deepEqual(selectedIndexTables({ tables: 'all' }), [...INDEX_TABLES]);
    assert.deepEqual(selectedIndexTables({ tables: ['signals', 'signals', 'books'] }), ['signals', 'books']);
    assert.throws(() => selectedIndexTables({}), /invalid_type|Invalid input/i);
    assert.throws(() => selectedIndexTables({ tables: ['signal_set_members'] }));
    assert.throws(() => selectedIndexTables({ tables: ['reporter_profiles'] }));
    assert.throws(() => selectedIndexTables({ tables: 'signals' }));
});

test('schema allows only table-specific fields; ID is mandatory and automatic', () => {
    assert.deepEqual(fieldsToExport(parseIndexConfig('signals', config)), ['id', 'slug', 'name', 'summary']);
    for (const bad of [
        { ...config, fields: ['id', 'name'] },
        { ...config, fields: ['name', 'name'] },
        { ...config, fields: ['email'] },
        { ...config, fields: ['reporter'] },
        { ...config, orderBy: 'DROP TABLE users' },
        { ...config, table: 'books' },
        { ...config, maxRows: 0 },
        { ...config, maxTextChars: 4 },
    ])
        assert.throws(() => parseIndexConfig('signals', bad));
    assert.equal(compactValue('1234567890', 5, 10), '12345');
    assert.deepEqual(compactValue(['aa', 'bb', 'cc'], 16, 2), ['aa', 'bb']);
});

test('config loader strictly validates file and table identity', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'curator-index-config-'));
    try {
        await writeFile(join(dir, 'signals.json'), JSON.stringify(config));
        const loaded = await readIndexConfig('signals', dir);
        assert.equal(loaded.orderBy, 'name');
        await writeFile(join(dir, 'signals.json'), JSON.stringify({ ...config, table: 'books' }));
        await assert.rejects(readIndexConfig('signals', dir), /config.table must match/);
    } finally {
        await rm(dir, { recursive: true, force: true });
    }
});

test('read-only index generation writes compact JSONL plus manifest and no private fields', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'curator-index-generated-'));
    const rows = [
        { id: 'uuid-one', slug: 'first', name: 'One', summary: 'This is a long summary not for full export' },
        { id: 'uuid-two', slug: 'second', name: 'Two', summary: 'Short' },
    ];
    const queries: string[] = [];
    const client = {
        query: async (sql: string, params: unknown[] = []) => {
            queries.push(sql);
            if (sql.startsWith('SELECT count(*)')) return { rows: [{ total: '2' }] };
            if (sql.startsWith('SELECT ')) {
                assert.match(sql, /ORDER BY "name" ASC NULLS LAST, "id" ASC/);
                assert.ok(!sql.includes('reporter'));
                return { rows: rows.slice(Number(params[1]), Number(params[1]) + Number(params[0])) };
            }
            if (sql.startsWith('BEGIN') || sql === 'COMMIT' || sql === 'ROLLBACK') return { rows: [] };
            throw new Error('Unexpected SQL query: ' + sql);
        },
    } as unknown as PoolClient;
    try {
        const summary = await generateIndex(client, 'signals', parseIndexConfig('signals', config), dir);
        assert.equal(summary.rows, 2);
        assert.equal(summary.totalRows, 2);
        assert.equal(summary.truncated, false);
        const lines = (await readFile(join(dir, 'signals.jsonl'), 'utf8'))
            .trim()
            .split('\n')
            .map((line) => JSON.parse(line));
        assert.deepEqual(Object.keys(lines[0]), ['id', 'slug', 'name', 'summary']);
        assert.equal(lines[0].summary, 'This is a long s');
        assert.equal(lines[0].id, 'uuid-one');
        const manifest = JSON.parse(await readFile(join(dir, 'signals.manifest.json'), 'utf8'));
        assert.deepEqual(manifest.fields, ['id', 'slug', 'name', 'summary']);
        assert.equal(manifest.sha256, summary.sha256);
        assert.equal(manifest.rows, 2);
        assert.ok(queries.some((sql) => sql.startsWith('BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY')));
        assert.ok(queries.every((sql) => !/\b(INSERT|UPDATE|DELETE|DROP|ALTER|TRUNCATE)\b/i.test(sql)));
    } finally {
        await rm(dir, { recursive: true, force: true });
    }
});

test('maxRows limits output while manifest records real database row count', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'curator-index-truncated-'));
    const client = {
        query: async (sql: string) => {
            if (sql.startsWith('SELECT count(*)')) return { rows: [{ total: '9' }] };
            if (sql.startsWith('SELECT '))
                return {
                    rows: [{ id: 'id-one', slug: 'slug', name: 'Name', summary: 'Summary' }],
                };
            return { rows: [] };
        },
    } as unknown as PoolClient;
    try {
        const result = await generateIndex(
            client,
            'signals',
            parseIndexConfig('signals', { ...config, maxRows: 1 }),
            dir,
        );
        assert.equal(result.rows, 1);
        assert.equal(result.totalRows, 9);
        assert.equal(result.truncated, true);
    } finally {
        await rm(dir, { recursive: true, force: true });
    }
});

test('unsafe output folder symlink is rejected', async () => {
    const root = await mkdtemp(join(tmpdir(), 'curator-index-unsafe-'));
    try {
        await mkdir(join(root, 'real'));
        const { symlink } = await import('node:fs/promises');
        await symlink(join(root, 'real'), join(root, 'linked'));
        const client = { query: async () => ({ rows: [] }) } as unknown as PoolClient;
        await assert.rejects(
            generateIndex(client, 'signals', parseIndexConfig('signals', config), join(root, 'linked')),
            /Unsafe directory/,
        );
    } finally {
        await rm(root, { recursive: true, force: true });
    }
});
