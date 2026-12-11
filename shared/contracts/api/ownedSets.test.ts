import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
    OwnedSignalSet_Schema,
    ListOwnedSignalSets_Input_Schema,
    SaveOwnedSignalSet_Input_Schema,
} from './ownedSets.js';

const id = '11111111-1111-4111-8111-111111111111';
const payload = {
    id,
    name: 'Custom checks',
    description: 'Useful for project review',
    revision: 1,
    visibility: 'public',
    type: 'community',
    slug: 'community-' + id,
    signalIds: [] as string[],
    createdAt: '2026-12-11T00:00:00.000Z',
    updatedAt: '2026-12-11T00:00:00.000Z',
};

test('visibility and editorial type remain separate properties', () => {
    assert.equal(OwnedSignalSet_Schema.parse(payload).visibility, 'public');
    assert.equal(OwnedSignalSet_Schema.parse({ ...payload, visibility: 'private', slug: null }).type, 'community');
    assert.equal(OwnedSignalSet_Schema.safeParse({ ...payload, visibility: 'community' }).success, false);
    assert.equal(OwnedSignalSet_Schema.safeParse({ ...payload, type: 'public' }).success, false);
    assert.equal(OwnedSignalSet_Schema.safeParse({ ...payload, type: 'book' }).success, false);
});

test('owner listing enforces bounded pagination and rejects unknown query parameters', () => {
    const parsed = ListOwnedSignalSets_Input_Schema.parse({ page: '2', limit: '8' });
    assert.equal(parsed.page, 2);
    assert.equal(parsed.limit, 8);
    assert.equal(ListOwnedSignalSets_Input_Schema.safeParse({ page: '0' }).success, false);
    assert.equal(ListOwnedSignalSets_Input_Schema.safeParse({ ownerId: id }).success, false);
});

test('save validates visibility and owner-agnostic member IDs', () => {
    const valid = { name: 'Project checks', description: null, visibility: 'public', signalIds: [id] };
    assert.equal(SaveOwnedSignalSet_Input_Schema.safeParse(valid).success, true);
    // The API requires a membership field, but creating an empty set is valid.
    assert.equal(SaveOwnedSignalSet_Input_Schema.safeParse({ ...valid, signalIds: [] }).success, true);
    assert.equal(SaveOwnedSignalSet_Input_Schema.safeParse({ ...valid, visibility: 'community' }).success, false);
    assert.equal(SaveOwnedSignalSet_Input_Schema.safeParse({ ...valid, signalIds: ['not-a-uuid'] }).success, false);
    assert.equal(SaveOwnedSignalSet_Input_Schema.safeParse({ ...valid, name: '' }).success, false);
    assert.equal(SaveOwnedSignalSet_Input_Schema.safeParse({ ...valid, name: 'x'.repeat(121) }).success, false);
    assert.equal(SaveOwnedSignalSet_Input_Schema.safeParse({ ...valid, description: 'x'.repeat(501) }).success, false);
});
