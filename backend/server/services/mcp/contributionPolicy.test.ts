import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
    CONTRIBUTION_RESTRICTION_HOURS,
    extendContributionRestriction,
    getContributionAccessMode,
} from '../contribution/contributionPolicy.js';

test('new users and expired restrictions have the High Ground by default', () => {
    const now = new Date('2026-12-05T12:00:00Z');
    assert.equal(getContributionAccessMode(null, now), 'the-high-ground');
    assert.equal(getContributionAccessMode(undefined, now), 'the-high-ground');
    assert.equal(getContributionAccessMode(new Date('2026-12-05T12:00:00Z'), now), 'the-high-ground');
    assert.equal(getContributionAccessMode(new Date('2026-12-05T11:59:59Z'), now), 'the-high-ground');
    assert.equal(getContributionAccessMode(new Date('2026-12-05T12:00:01Z'), now), 'anakin-slop-walker');
});

test('24h restriction is rolling and replaying the same event cannot extend it', () => {
    assert.equal(CONTRIBUTION_RESTRICTION_HOURS, 24);
    const first = new Date('2026-12-05T12:00:00Z');
    const firstExpiry = extendContributionRestriction(null, first);
    assert.equal(firstExpiry.toISOString(), '2026-12-06T12:00:00.000Z');
    assert.equal(extendContributionRestriction(firstExpiry, first).getTime(), firstExpiry.getTime());
    assert.equal(
        extendContributionRestriction(firstExpiry, new Date('2026-12-05T11:00:00Z')).getTime(),
        firstExpiry.getTime(),
    );
    assert.equal(
        extendContributionRestriction(firstExpiry, new Date('2026-12-05T15:00:00Z')).toISOString(),
        '2026-12-06T15:00:00.000Z',
    );
});

test('access clock rejects invalid time inputs and does not depend on timezone', () => {
    assert.throws(() => getContributionAccessMode(null, new Date(Number.NaN)), RangeError);
    assert.throws(() => getContributionAccessMode(new Date(Number.NaN), new Date()), RangeError);
    assert.throws(() => extendContributionRestriction(null, new Date(Number.NaN)), RangeError);
    assert.throws(() => extendContributionRestriction(new Date(Number.NaN), new Date()), RangeError);
    assert.equal(
        extendContributionRestriction(null, new Date('2026-03-29T00:30:00+02:00')).toISOString(),
        '2026-03-29T22:30:00.000Z',
    );
});
