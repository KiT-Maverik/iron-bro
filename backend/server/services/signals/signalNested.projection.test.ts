import assert from 'node:assert/strict';
import { test } from 'node:test';
import { z } from 'zod';
import { ReviewProfileConfig_Schema } from '@iron-bro/contracts/mcp';
import { projectSignalNested } from './signal.projection.js';

const publication = {
    id: '11111111-1111-4111-8111-111111111111',
    type: 'book' as const,
    title: 'Engineering Source',
    url: null,
};

test('published signals omit historical personal reporter attribution', () => {
    const signal = projectSignalNested({ reporter: null, supportingPublications: [publication] });
    assert.equal(signal.reporter, null);
    assert.deepEqual(signal.supportingPublications, [publication]);
    assert.equal(Object.hasOwn(signal, 'userId'), false);
});

test('legacy identity JSONB cannot be serialized', () => {
    assert.throws(
        () =>
            projectSignalNested({
                reporter: { firstName: 'Hidden', lastName: 'Human', linkedinId: 'hidden' },
                supportingPublications: [],
            }),
        z.ZodError,
    );
});

test('unexpected keys in persisted source JSONB are rejected rather than leaked', () => {
    assert.throws(
        () =>
            projectSignalNested({
                reporter: null,
                supportingPublications: [{ ...publication, secretAuditNote: 'internal-only' }],
            }),
        z.ZodError,
    );
});

test('persisted Review Profile config rejects unknown keys instead of merging them into effective filters', () => {
    assert.deepEqual(ReviewProfileConfig_Schema.parse({ category: 'SEC' }), { category: 'SEC' });
    assert.equal(ReviewProfileConfig_Schema.safeParse({ category: 'SEC', userId: 'private-account' }).success, false);
});
