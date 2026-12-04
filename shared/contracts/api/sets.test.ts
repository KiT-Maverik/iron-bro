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
