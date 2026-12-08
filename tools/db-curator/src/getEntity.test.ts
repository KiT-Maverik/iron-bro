import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { PoolClient } from 'pg';
import { GetEntity_Input_Schema, readEntityById } from './getEntity.js';

const UUID = '77777777-7777-4777-8777-777777777777';

test('get_entity accepts only a catalog table and valid UUID', () => {
    assert.deepEqual(GetEntity_Input_Schema.parse({ table: 'signals', entityId: UUID }), {
        table: 'signals',
        entityId: UUID,
    });
    for (const invalid of [
        { table: 'signals', entityId: 'CDQ-220' },
        { table: 'users', entityId: UUID },
        { table: 'reporter_profiles', entityId: UUID },
        { table: 'signal_set_members', entityId: UUID },
        { table: 'signals', entityId: UUID, sql: 'DROP TABLE users' },
    ])
        assert.equal(GetEntity_Input_Schema.safeParse(invalid).success, false);
});

test('get_entity returns full allowlisted editorial fields, not private reporter/account data', async () => {
    const calls: Array<{ sql: string; params: unknown[] }> = [];
    const client = {
        query: async (sql: string, params: unknown[]) => {
            calls.push({ sql, params });
            return {
                rows: [
                    {
                        id: UUID,
                        slug: 'example-signal',
                        name: 'Example',
                        problem: 'Unbounded retries',
                        recommendations: 'Bound retries',
                    },
                ],
            };
        },
    } as unknown as PoolClient;
    const result = await readEntityById(client, { table: 'signals', entityId: UUID });
    assert.equal(result.entity.recommendations, 'Bound retries');
    assert.equal(result.entity.problem, 'Unbounded retries');
    assert.equal(calls.length, 1);
    assert.match(calls[0].sql, /"problem" AS "problem"/);
    assert.match(calls[0].sql, /"performance_score" AS "performanceScore"/);
    assert.match(calls[0].sql, /WHERE id = \$1 LIMIT 1/);
    assert.ok(!calls[0].sql.includes('reporter_user_id'));
    assert.ok(!calls[0].sql.includes('"reporter"'));
    assert.deepEqual(calls[0].params, [UUID]);
});

test('get_entity returns only minimal source references and fails closed on missing rows', async () => {
    const calls: string[] = [];
    const exists = {
        query: async (sql: string) => {
            calls.push(sql);
            return {
                rows: [{ id: UUID, title: 'Source', type: 'book', url: 'https://example.org/book', affiliations: [] }],
            };
        },
    } as unknown as PoolClient;
    const item = await readEntityById(exists, { table: 'sources', entityId: UUID });
    assert.equal(item.entity.url, 'https://example.org/book');
    assert.match(calls[0], /"url" AS "url"/);
    assert.doesNotMatch(calls[0], /"cover_url"|"authors"|"slug"/);
    const absent = { query: async () => ({ rows: [] }) } as unknown as PoolClient;
    await assert.rejects(readEntityById(absent, { table: 'signals', entityId: UUID }), /ENTITY_NOT_FOUND/);
});
