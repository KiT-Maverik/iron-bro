import assert from 'node:assert/strict';
import { test } from 'node:test';
import { issuanceFingerprint } from './issuanceIdempotency.js';

test('fingerprint is stable under different object property insertion orders', () => {
    assert.equal(
        issuanceFingerprint({ a: 1, context: { frameworks: ['react'], languages: ['ts'] } }),
        issuanceFingerprint({ context: { languages: ['ts'], frameworks: ['react'] }, a: 1 }),
    );
});

test('fingerprint distinguishes conflicting reuse for mode, review, cursor or filters', () => {
    const base = {
        queryIntent: { category: 'security', size: 10 },
        reviewSessionId: 'new',
        isPremium: true,
        sampling: { mode: 'random', seed: 'seed' },
    };
    const hash = issuanceFingerprint(base);
    assert.notEqual(hash, issuanceFingerprint({ ...base, reviewSessionId: 'existing-id' }));
    assert.notEqual(hash, issuanceFingerprint({ ...base, sampling: { mode: 'balanced', seed: 'seed' } }));
    assert.notEqual(hash, issuanceFingerprint({ ...base, queryIntent: { category: 'security', size: 5 } }));
    assert.notEqual(hash, issuanceFingerprint({ ...base, queryIntent: { ...base.queryIntent, cursor: 'next' } }));
});
