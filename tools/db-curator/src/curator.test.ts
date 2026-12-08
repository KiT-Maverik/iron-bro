import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildPlan, validateLocalConnectionUrl, assertRestrictedRole } from './curator.js';
import { parseChange, TABLES, PHASES } from './schema.js';
import { digest, type PendingChange } from './queue.js';
import type { PoolClient } from 'pg';

function file(
    table: PendingChange['table'],
    operation: PendingChange['operation'],
    key: string,
    data: Record<string, unknown>,
): PendingChange {
    return {
        table,
        operation,
        key,
        data,
        relativePath: [table, operation, key + '.json'].join('/'),
        path: '/test/' + key + '.json',
        digest: digest(JSON.stringify(data)),
    };
}
function fakeDb(records: Record<string, Record<string, unknown>>) {
    const calls: string[] = [];
    const client = {
        query: async (sql: string, params?: unknown[]) => {
            calls.push(sql);
            if (sql.includes('pg_roles'))
                return {
                    rows: [
                        {
                            rolsuper: false,
                            rolcreatedb: false,
                            rolcreaterole: false,
                            can_create: false,
                        },
                    ],
                };
            if (sql.includes("'reporter_user_id'")) return { rows: [{ can_select_private: false }] };
            if (sql.includes("'public.signal_category_counters'"))
                return { rows: [{ can_insert: false, can_update: false }] };
            if (sql.includes("'public.sources', 'type', 'UPDATE'"))
                return {
                    rows: [
                        {
                            can_edit_type: false,
                            can_edit_url: false,
                            can_insert_affiliations: true,
                            can_update_affiliations: true,
                            can_update_checkpoint: true,
                            can_assign_set_source: true,
                        },
                    ],
                };
            if (sql.includes('FROM pg_class'))
                return {
                    rows: TABLES.map((name) => ({
                        name,
                        can_delete: name === 'signal_set_members' || name === 'signal_sources',
                        can_truncate: false,
                        can_own: false,
                    })),
                };
            if (sql.includes('FROM "signals" WHERE category')) {
                const key = String(params?.[0]) + '-' + String(params?.[1]);
                return { rows: records[key] ? [records[key]] : [] };
            }
            const table = /FROM "([a-z_]+)" WHERE slug/.exec(sql)?.[1];
            const row = table ? records[table + ':' + String(params?.[0])] : undefined;
            return { rows: row ? [row] : [] };
        },
    };
    return { client: client as unknown as PoolClient, calls };
}

test('local-only connection and privileged credentials are refused', async () => {
    assert.throws(() => validateLocalConnectionUrl(undefined), /DB_CURATOR_DATABASE_URL/);
    assert.throws(() => validateLocalConnectionUrl('postgres://localhost/prod_catalog'), /production/);
    assert.throws(() => validateLocalConnectionUrl('postgres://db.example.org/iron_bro'), /loopback/);
    assert.equal(validateLocalConnectionUrl('postgres://localhost/iron_bro', 'test'), 'postgres://localhost/iron_bro');
    assert.throws(
        () => validateLocalConnectionUrl('postgres://localhost/iron_bro?host=remote.example.org', 'test'),
        /parameters/,
    );
    for (const query of ['database=prod', 'port=6543', 'user=postgres', 'sslrootcert=secrets']) {
        assert.throws(() => validateLocalConnectionUrl('postgres://localhost/iron_bro?' + query, 'test'), /parameters/);
    }
    assert.throws(() => validateLocalConnectionUrl('postgres://db.example.org/prod', 'test'), /explicitly opt in/i);
    assert.throws(
        () => validateLocalConnectionUrl('postgres://localhost/iron_bro', 'production'),
        /explicitly opt in/i,
    );
    assert.equal(
        validateLocalConnectionUrl('postgres://db.example.org/prod?sslmode=require', 'production', '1'),
        'postgres://db.example.org/prod?sslmode=require',
    );
    assert.throws(
        () => validateLocalConnectionUrl('postgres://db.example.org/prod?host=localhost', 'test', '1'),
        /parameters/,
    );

    const fake = fakeDb({});
    await assertRestrictedRole(fake.client);
    assert.ok(fake.calls.some((sql) => sql.includes("'public.sources', 'type', 'UPDATE'")));
    const privileged = { query: async () => ({ rows: [{ rolsuper: true }] }) } as unknown as PoolClient;
    await assert.rejects(assertRestrictedRole(privileged), /non-admin/);
});

test('insert files reject database identity, computed numbers and arbitrary properties', () => {
    assert.throws(() => parseChange('signal_sets', 'insert', { slug: 'test', name: 'Test', id: 'untrusted' }));
    assert.throws(() => parseChange('signals', 'update', { category: 'CDQ' }));
    assert.throws(() => parseChange('signal_set_members', 'update', { signalSlug: 'x' }));
    assert.deepEqual(parseChange('signals', 'update', { name: 'Better title' }), { name: 'Better title' });
    assert.throws(() => parseChange('signals', 'update', {}), /Update must contain/);
    assert.deepEqual(
        parseChange('sources', 'insert', { type: 'article', title: 'Article', url: 'https://example.org/article' }),
        { type: 'article', title: 'Article', url: 'https://example.org/article' },
    );
    assert.throws(() =>
        parseChange('sources', 'insert', { type: 'article', title: 'Bad', url: 'javascript:alert(1)' }),
    );
    assert.throws(() =>
        parseChange('sources', 'insert', {
            type: 'article',
            title: 'Bad',
            url: 'https://example.org',
            authors: ['Old'],
        }),
    );
});

test('Source insert and typed references normalize to a single canonical URL', () => {
    const book = parseChange('sources', 'insert', {
        type: 'book',
        title: 'Canonical book',
        url: 'HTTPS://EXAMPLE.ORG:443',
    });
    const set = parseChange('signal_sets', 'insert', {
        slug: 'canonical-set',
        name: 'Canonical set',
        sourceRef: 'book|https://example.org',
    });
    const citation = parseChange('signal_sources', 'insert', {
        signalSlug: 'existing-signal',
        sourceRef: 'book|https://example.org/',
    });
    assert.equal(book.url, 'https://example.org/');
    assert.equal(set.sourceRef, 'book|https://example.org/');
    assert.equal(citation.sourceRef, 'book|https://example.org/');
});

test('dependency phases put sets before sources; set source references are deferred', () => {
    assert.ok(PHASES[0].includes('signal_sets'));
    assert.ok(PHASES[1].includes('sources'));
    assert.ok(PHASES[2].includes('signal_set_members'));
});

test('preview resolves pending and existing references without writing', async () => {
    const set = file('signal_sets', 'insert', 'new-set', { slug: 'new-set', name: 'New Set' });
    const member = file('signal_set_members', 'insert', 'member-1', {
        setSlug: 'new-set',
        signalSlug: 'existing-signal',
    });
    const { client, calls } = fakeDb({
        'signals:existing-signal': {
            id: 'signal-uuid',
            slug: 'existing-signal',
        },
    });
    const plan = await buildPlan(client, [set, member], ['signal_sets', 'signal_set_members']);
    assert.equal(plan.preview.counts.insert, 2);
    assert.equal(plan.changes[1].references?.setSlug, '@pending:signal_sets:new-set');
    assert.equal(plan.changes[1].references?.signalSlug, 'signal-uuid');
    assert.ok(calls.every((sql) => /^SELECT/.test(sql)));
});

test('preview resolves signal public code and detects stale updates', async () => {
    const change = file('signals', 'update', 'CDQ-220', { name: 'Better name' });
    const first = fakeDb({ 'CDQ-220': { id: 'uuid-1', name: 'Old name', category: 'CDQ', index: 220 } });
    const a = await buildPlan(first.client, [change], ['signals']);
    assert.deepEqual(a.preview.order[0].diff?.name, { before: 'Old name', after: 'Better name' });
    const second = fakeDb({ 'CDQ-220': { id: 'uuid-1', name: 'Changed', category: 'CDQ', index: 220 } });
    const b = await buildPlan(second.client, [change], ['signals']);
    assert.notEqual(a.planId, b.planId);
});

test('typed Source references distinguish book and article with the same URL', async () => {
    const url = 'https://example.org/shared';
    const files = [
        file('sources', 'insert', 'book', { type: 'book', title: 'Book', url }),
        file('sources', 'insert', 'article', { type: 'article', title: 'Article', url }),
        file('signal_sources', 'insert', 'article-link', {
            signalSlug: 'existing-signal',
            sourceRef: 'article|' + url,
        }),
        file('signal_sets', 'insert', 'book-set', {
            slug: 'book-set',
            name: 'Book Set',
            sourceRef: 'book|' + url,
        }),
    ];
    const { client } = fakeDb({
        'signals:existing-signal': { id: 'signal-id', slug: 'existing-signal' },
    });
    const plan = await buildPlan(client, files, ['sources', 'signal_sources', 'signal_sets']);
    assert.equal(plan.preview.counts.insert, 4);
    assert.equal(plan.changes[2]?.references?.sourceRef, '@pending:sources:article|' + url);
    assert.equal(plan.changes[3]?.references?.sourceRef, '@pending:sources:book|' + url);
});

test('unknown association reference is rejected before apply', async () => {
    const change = file('signal_sources', 'insert', 'missing', {
        signalSlug: 'missing',
        sourceRef: 'article|https://example.org/missing',
    });
    await assert.rejects(buildPlan(fakeDb({}).client, [change], ['signal_sources']), /Missing reference/);
});

test('duplicate update targeting the same UUID by slug and signal code is rejected', async () => {
    const byCode = file('signals', 'update', 'CDQ-220', { name: 'Name one' });
    const bySlug = file('signals', 'update', 'same-signal', { name: 'Name two' });
    const row = { id: 'uuid-1', name: 'Old', category: 'CDQ', index: 220 };
    const { client } = fakeDb({ 'CDQ-220': row, 'signals:same-signal': row });
    await assert.rejects(buildPlan(client, [byCode, bySlug], ['signals']), /duplicate update target/);
});
