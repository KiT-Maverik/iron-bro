import assert from 'node:assert/strict';
import { test } from 'node:test';
import { z } from 'zod';
import { ReviewProfileConfig_Schema } from '@iron-bro/contracts/mcp';
import { projectSignalNested } from './signal.projection.js';

const publicReporter = {
    firstName: 'Ada',
    lastName: 'Lovelace',
    linkedinId: 'ada-lovelace',
};
const publication = {
    id: '11111111-1111-4111-8111-111111111111',
    type: 'book' as const,
    title: 'Engineering Source',
    url: null,
    year: null,
    publisher: null,
    authors: null,
};

test('persisted nested signal data accepts only public reporter and publication fields', () => {
    const signal = projectSignalNested({ reporter: publicReporter, supportingPublications: [publication] });
    assert.deepEqual(signal.reporter, publicReporter);
    assert.deepEqual(signal.supportingPublications, [publication]);
    assert.equal(Object.hasOwn(signal, 'userId'), false);
});

test('extra account metadata in reporter JSONB is rejected rather than serialized', () => {
    assert.throws(
        () =>
            projectSignalNested({
                reporter: { ...publicReporter, userId: 'private-internal-account' },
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
