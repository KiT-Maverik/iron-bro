import assert from 'node:assert/strict';
import { test } from 'node:test';
import { mkdtemp, mkdir, readFile, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { PoolClient } from 'pg';
import {
    compactValue,
    fieldsToExport,
    parseIndexConfig,
    parseIndexName,
    selectedIndexNames,
} from './indexes.schema.js';
import { generateIndex, listIndexProfiles, readIndexConfig } from './indexes.js';

const config = {
    table: 'signals',
    name: 'compact',
    fields: ['slug', 'name', 'summary'],
    orderBy: 'name',
    order: 'asc',
    maxRows: null,
    maxTextChars: 16,
    maxArrayItems: 2,
} as const;

const detailed = {
    ...config,
    name: 'deduplication',
    fields: ['slug', 'name', 'problem'],
    maxTextChars: 650,
} as const;

test('profile selection is explicit and validates every table__profile identifier', () => {
    assert.equal(selectedIndexNames({ indexes: 'all' }), 'all');
    assert.deepEqual(
        selectedIndexNames({ indexes: ['signals__compact', 'signals__deduplication', 'sources__compact'] }),
        ['signals__compact', 'signals__deduplication', 'sources__compact'],
    );
    assert.deepEqual(parseIndexName('signal_sets__my-profile'), {
        index: 'signal_sets__my-profile',
        table: 'signal_sets',
        name: 'my-profile',
    });
    for (const invalid of [
        {},
        { tables: 'all' },
        { indexes: [] },
        { indexes: 'signals' },
        { indexes: ['signals'] },
        { indexes: ['signal_set_members__compact'] },
        { indexes: ['reporter_profiles__compact'] },
        { indexes: ['signals__compact', 'signals__compact'] },
        { indexes: ['signals__../secrets'] },
        { indexes: ['signals__compact.json'] },
        { indexes: ['signals__COMPACT'] },
    ])
        assert.throws(() => selectedIndexNames(invalid));
});

test('index config enforces table/name identity, allowlisted columns and mandatory UUID', () => {
    assert.deepEqual(fieldsToExport(parseIndexConfig('signals', 'compact', config)), ['id', 'slug', 'name', 'summary']);
    for (const bad of [
        { ...config, table: 'sources' },
        { ...config, name: 'different' },
        { ...config, fields: ['id', 'name'] },
        { ...config, fields: ['name', 'name'] },
        { ...config, fields: ['email'] },
        { ...config, fields: ['reporter'] },
        { ...config, orderBy: 'DROP TABLE users' },
        { ...config, maxRows: 0 },
        { ...config, maxTextChars: 4 },
    ])
        assert.throws(() => parseIndexConfig('signals', 'compact', bad));
    assert.equal(compactValue('1234567890', 5, 10), '12345');
    assert.deepEqual(compactValue(['aa', 'bb', 'cc'], 16, 2), ['aa', 'bb']);
});

test('each named profile has its own independently validated JSON config', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'curator-index-config-'));
    try {
        await writeFile(join(dir, 'signals__compact.json'), JSON.stringify(config));
        await writeFile(join(dir, 'signals__deduplication.json'), JSON.stringify(detailed));
        await writeFile(
            join(dir, 'sources__compact.json'),
            JSON.stringify({
                ...config,
                table: 'sources',
                fields: ['title', 'url'],
                orderBy: 'title',
            }),
        );
        await writeFile(join(dir, '.gitkeep'), '');
        assert.deepEqual(await listIndexProfiles(dir), [
            'signals__compact',
            'signals__deduplication',
            'sources__compact',
        ]);
        assert.equal((await readIndexConfig('signals__compact', dir)).name, 'compact');
        assert.equal((await readIndexConfig('signals__deduplication', dir)).maxTextChars, 650);
        await assert.rejects(readIndexConfig('signals__missing', dir));
        await writeFile(join(dir, 'signals__compact.json'), JSON.stringify({ ...config, name: 'wrong' }));
        await assert.rejects(readIndexConfig('signals__compact', dir), /table\/name must match/);
        await rm(join(dir, 'signals__compact.json'));
        await symlink(join(dir, 'signals__deduplication.json'), join(dir, 'signals__compact.json'));
        await assert.rejects(listIndexProfiles(dir), /Unsafe index config/);
        await rm(join(dir, 'signals__compact.json'));
        await writeFile(join(dir, 'stray.txt'), '');
        await assert.rejects(listIndexProfiles(dir), /Unexpected index config/);
    } finally {
        await rm(dir, { recursive: true, force: true });
    }
});

function indexDb(rows: Array<Record<string, unknown>>, total = rows.length) {
    const queries: string[] = [];
    const client = {
        query: async (sql: string, params: unknown[] = []) => {
            queries.push(sql);
            if (sql.startsWith('SELECT count(*)')) return { rows: [{ total: String(total) }] };
            if (sql.startsWith('SELECT ')) {
                assert.match(sql, /ORDER BY "name" ASC NULLS LAST, "id" ASC/);
                assert.ok(!sql.includes('reporter'));
                return { rows: rows.slice(Number(params[1]), Number(params[1]) + Number(params[0])) };
            }
            if (sql.startsWith('BEGIN') || sql === 'COMMIT' || sql === 'ROLLBACK') return { rows: [] };
            throw new Error('Unexpected SQL query: ' + sql);
        },
    } as unknown as PoolClient;
    return { client, queries };
}

test('two profiles of one table create separate JSONL and manifest files', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'curator-index-generated-'));
    const rows = [
        {
            id: 'uuid-one',
            slug: 'first',
            name: 'One',
            summary: 'This is a long summary not for full export',
            problem: 'Long problem',
        },
        { id: 'uuid-two', slug: 'second', name: 'Two', summary: 'Short', problem: 'Another problem' },
    ];
    const db = indexDb(rows);
    try {
        const compact = await generateIndex(db.client, 'signals', parseIndexConfig('signals', 'compact', config), dir);
        const dedup = await generateIndex(
            db.client,
            'signals',
            parseIndexConfig('signals', 'deduplication', detailed),
            dir,
        );
        assert.equal(compact.index, 'signals__compact');
        assert.equal(dedup.index, 'signals__deduplication');
        assert.notEqual(compact.file, dedup.file);
        assert.equal(compact.rows, 2);
        assert.equal(dedup.rows, 2);
        assert.equal(compact.truncated, false);
        const compactLines = (await readFile(join(dir, 'signals__compact.jsonl'), 'utf8'))
            .trim()
            .split('\n')
            .map((line) => JSON.parse(line));
        const dedupLines = (await readFile(join(dir, 'signals__deduplication.jsonl'), 'utf8'))
            .trim()
            .split('\n')
            .map((line) => JSON.parse(line));
        assert.deepEqual(Object.keys(compactLines[0]), ['id', 'slug', 'name', 'summary']);
        assert.deepEqual(Object.keys(dedupLines[0]), ['id', 'slug', 'name', 'problem']);
        assert.equal(compactLines[0].summary, 'This is a long s');
        assert.equal(dedupLines[0].problem, 'Long problem');
        assert.equal(compactLines[0].id, 'uuid-one');
        const compactManifest = JSON.parse(await readFile(join(dir, 'signals__compact.manifest.json'), 'utf8'));
        const dedupManifest = JSON.parse(await readFile(join(dir, 'signals__deduplication.manifest.json'), 'utf8'));
        assert.equal(compactManifest.index, 'signals__compact');
        assert.equal(dedupManifest.index, 'signals__deduplication');
        assert.equal(compactManifest.name, 'compact');
        assert.deepEqual(compactManifest.fields, ['id', 'slug', 'name', 'summary']);
        assert.equal(compactManifest.sha256, compact.sha256);
        assert.ok(db.queries.some((sql) => sql.startsWith('BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY')));
        assert.ok(db.queries.every((sql) => !/\b(INSERT|UPDATE|DELETE|DROP|ALTER|TRUNCATE)\b/i.test(sql)));
    } finally {
        await rm(dir, { recursive: true, force: true });
    }
});

test('maxRows caps the profile export but preserves the total DB row count', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'curator-index-truncated-'));
    try {
        const db = indexDb([{ id: 'id-one', slug: 'slug', name: 'Name', summary: 'Summary' }], 9);
        const result = await generateIndex(
            db.client,
            'signals',
            parseIndexConfig('signals', 'compact', { ...config, maxRows: 1 }),
            dir,
        );
        assert.equal(result.index, 'signals__compact');
        assert.equal(result.rows, 1);
        assert.equal(result.totalRows, 9);
        assert.equal(result.truncated, true);
    } finally {
        await rm(dir, { recursive: true, force: true });
    }
});

test('unsafe output symlink directory is rejected', async () => {
    const root = await mkdtemp(join(tmpdir(), 'curator-index-unsafe-'));
    try {
        await mkdir(join(root, 'real'));
        await symlink(join(root, 'real'), join(root, 'linked'));
        const db = indexDb([]);
        await assert.rejects(
            generateIndex(db.client, 'signals', parseIndexConfig('signals', 'compact', config), join(root, 'linked')),
            /Unsafe directory/,
        );
    } finally {
        await rm(root, { recursive: true, force: true });
    }
});
