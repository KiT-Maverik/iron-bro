import assert from 'node:assert/strict';
import { test } from 'node:test';
import { visibilityAfterShareRevocation } from './reviewVisibility.js';

test('a Free-created review cannot gain paid private visibility by revoking its share link', () => {
    assert.equal(visibilityAfterShareRevocation('free'), 'unlisted');
});

test('revocation can restore privacy for a Premium-created review even after downgrade', () => {
    assert.equal(visibilityAfterShareRevocation('premium'), 'private');
});
