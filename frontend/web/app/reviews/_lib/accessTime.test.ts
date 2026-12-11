import assert from 'node:assert/strict';
import test from 'node:test';
import { remainingTime } from './accessTime';

const expiresAt = '2026-12-06T00:00:00.000Z';

test('24-hour restriction countdown has second precision and never goes negative', () => {
    const expiry = Date.parse(expiresAt);
    assert.equal(remainingTime(expiresAt, expiry - 24 * 60 * 60 * 1000), '24:00:00');
    assert.equal(remainingTime(expiresAt, expiry - 3_601_000), '01:00:01');
    assert.equal(remainingTime(expiresAt, expiry - 1), '00:00:01');
    assert.equal(remainingTime(expiresAt, expiry), '00:00:00');
    assert.equal(remainingTime(expiresAt, expiry + 1000), '00:00:00');
});
