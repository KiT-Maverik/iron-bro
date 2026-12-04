import assert from 'node:assert/strict';
import { test } from 'node:test';
import { GetSignalSet_Input_Schema } from './sets.js';

test('public set detail accepts canonical slugs and legacy UUIDs', () => {
    assert.deepEqual(GetSignalSet_Input_Schema.parse({ id: 'a-philosophy-of-software-design' }), {
        id: 'a-philosophy-of-software-design',
    });
    assert.deepEqual(GetSignalSet_Input_Schema.parse({ id: '11111111-1111-4111-8111-111111111111' }), {
        id: '11111111-1111-4111-8111-111111111111',
    });
});

test('public set detail rejects malformed identifiers and extra fields', () => {
    for (const invalid of [{ id: 'Bad Slug' }, { id: '../escape' }, { id: '' }, { id: 'abc', extra: true }]) {
        assert.equal(GetSignalSet_Input_Schema.safeParse(invalid).success, false);
    }
});

test('signal set filtering accepts canonical types and member facets only', async () => {
    const { ListSignalSets_Input_Schema } = await import('./sets.js');
    const parsed = ListSignalSets_Input_Schema.parse({
        type: 'ai-providers',
        category: 'ARC',
        area: 'backend',
        languages: 'typescript',
        frameworks: 'react',
        limit: 8,
        page: 1,
    });
    assert.equal(parsed.type, 'ai-providers');
    assert.equal(parsed.category, 'ARC');
    assert.equal(ListSignalSets_Input_Schema.safeParse({ type: 'not-a-type' }).success, false);
    assert.equal(ListSignalSets_Input_Schema.safeParse({ category: 'frontend' }).success, false);
    assert.equal(ListSignalSets_Input_Schema.safeParse({ area: 'nonsense' }).success, false);
    assert.equal(ListSignalSets_Input_Schema.safeParse({ type: 'book', unwanted: 123 }).success, false);
});

test('MCP set discovery accepts filters without HTTP pagination', async () => {
    const { GetSets_Input_Schema, GetSets_Output_Schema } = await import('../mcp/getSets.js');
    assert.equal(GetSets_Input_Schema.safeParse({ type: 'book', area: 'backend' }).success, true);
    assert.equal(GetSets_Input_Schema.safeParse({ type: 'book', page: 1 }).success, false);
    assert.equal(
        GetSets_Output_Schema.safeParse({
            sets: [
                {
                    id: '00000000-0000-4000-8000-000000000044',
                    slug: 'clean-code',
                    name: 'Clean Code',
                    description: null,
                    type: 'book',
                },
            ],
        }).success,
        true,
    );
});
