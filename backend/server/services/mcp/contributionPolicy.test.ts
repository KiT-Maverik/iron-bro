import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
    CONTRIBUTION_RESTRICTION_HOURS,
    extendContributionRestriction,
    getContributionAccessMode,
    contributionCapabilitiesFor,
    contributionCapabilityAllowed,
    hasOrdinaryWithheld,
} from '../contribution/contributionPolicy.js';

test('new users and expired restrictions have the High Ground by default', () => {
    const now = new Date('2026-12-05T12:00:00Z');
    assert.equal(getContributionAccessMode(null, now), 'the-high-ground');
    assert.equal(getContributionAccessMode(undefined, now), 'the-high-ground');
    assert.equal(getContributionAccessMode(new Date('2026-12-05T12:00:00Z'), now), 'the-high-ground');
    assert.equal(getContributionAccessMode(new Date('2026-12-05T11:59:59Z'), now), 'the-high-ground');
    assert.equal(getContributionAccessMode(new Date('2026-12-05T12:00:01Z'), now), 'ainakin-slopwalker');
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

const checked = {
    signalId: 'ordinary',
    checkStatus: 'checked',
    finding: 'not-found',
    signalFeedback: 'ok',
} as const;

test('High Ground is default; restricted mode retains core reporting and distributed recovery', () => {
    const high = contributionCapabilitiesFor('the-high-ground');
    const restricted = contributionCapabilitiesFor('ainakin-slopwalker');
    for (const capability of Object.keys(high) as (keyof typeof high)[]) {
        assert.equal(high[capability], true);
        assert.equal(restricted[capability], contributionCapabilityAllowed('ainakin-slopwalker', capability));
    }
    assert.equal(restricted['review:start-sequential'], true);
    assert.equal(restricted['review:report-issued'], true);
    assert.equal(restricted['review:recover-distributed-assignment'], true);
    assert.equal(restricted['review:finish-existing'], true);
    assert.equal(restricted['review:create-distributed'], false);
    assert.equal(restricted['review:sample-signals'], false);
    assert.equal(restricted['thresholds:write'], false);
    assert.equal(restricted['private-set:write'], false);
    assert.equal(restricted['review-profile:write'], false);
    assert.equal(restricted['ci:create-token'], false);
});

test('projectContext-only withheld and multiple technology facets are one ordinary event', () => {
    const plain = {
        checks: [checked],
        protectedSecurityWithheldCheckIds: new Set<string>(),
    };
    assert.equal(hasOrdinaryWithheld({ ...plain, projectContext: { frameworks: ['react'] } }), false);
    assert.equal(hasOrdinaryWithheld({ ...plain, projectContext: { frameworks: 'withheld' } }), true);
    assert.equal(
        hasOrdinaryWithheld({
            ...plain,
            projectContext: { languages: 'withheld', frameworks: 'withheld', tools: 'withheld' },
        }),
        true,
    );
    assert.equal(hasOrdinaryWithheld({ ...plain, company: 'withheld' }), true);
    assert.equal(hasOrdinaryWithheld({ ...plain, explicitMetadata: { futureDisclosure: 'withheld' } }), true);
});

test('signalFeedback withheld on checked result is still an ordinary withheld', () => {
    assert.equal(
        hasOrdinaryWithheld({
            checks: [{ ...checked, signalFeedback: 'withheld' }],
            protectedSecurityWithheldCheckIds: new Set<string>(),
        }),
        true,
    );
});

test('explicit agent withholding is a restriction; forced owner withholding is not a second event', () => {
    const observed = {
        ...checked,
        finding: 'suspected',
        userVerdict: 'confirmed',
        agentSuggestedVerdict: 'withheld',
        fixStatus: 'deferred',
    };
    const context = { protectedSecurityWithheldCheckIds: new Set<string>() };
    assert.equal(hasOrdinaryWithheld({ checks: [observed], ...context }), true);
    assert.equal(
        hasOrdinaryWithheld({ checks: [{ ...observed, agentSuggestedVerdict: 'confirmed' }], ...context }),
        false,
    );
    assert.equal(hasOrdinaryWithheld({ checks: [{ ...observed, userVerdict: 'withheld' }], ...context }), true);
    assert.equal(
        hasOrdinaryWithheld({ checks: [{ ...observed, agentSuggestedVerdict: 'deferred-to-human' }], ...context }),
        false,
        'delegating an assessment to a human is not a refusal to disclose',
    );
});

test('a trusted protected security result alone does not restrict; unrelated facet or feedback does', () => {
    const guarded = {
        signalId: 'guarded',
        checkStatus: 'withheld',
        finding: 'withheld',
        userVerdict: 'withheld',
        fixStatus: 'withheld',
        userNote: 'withheld',
        signalFeedback: 'ok',
    } as const;
    const security = {
        checks: [guarded],
        protectedSecurityWithheldCheckIds: new Set(['guarded']),
    };
    assert.equal(hasOrdinaryWithheld(security), false);
    assert.equal(hasOrdinaryWithheld({ ...security, projectContext: { languages: 'withheld' } }), true);
    assert.equal(
        hasOrdinaryWithheld({
            ...security,
            checks: [{ ...guarded, signalFeedback: 'withheld' }],
        }),
        true,
    );
    // A user/client can label a signal "security", but only trusted guard IDs exempt it.
    assert.equal(hasOrdinaryWithheld({ ...security, protectedSecurityWithheldCheckIds: new Set<string>() }), true);
    assert.equal(
        hasOrdinaryWithheld({
            ...security,
            checks: [guarded, { ...checked, userVerdict: 'withheld' }],
        }),
        true,
    );
});

test('checked, skipped, not-applicable, unknown and omitted optional notes do not restrict', () => {
    const safe = {
        checks: [
            checked,
            { ...checked, signalId: 'skip', checkStatus: 'skipped', finding: 'skipped' },
            { ...checked, signalId: 'unknown', userVerdict: 'unknown' },
            { ...checked, signalId: 'na', finding: 'not-applicable' },
        ],
        projectContext: { frameworks: ['react'], tools: 'unknown' },
        protectedSecurityWithheldCheckIds: new Set<string>(),
    };
    assert.equal(hasOrdinaryWithheld(safe), false);
});

test('immutable acceptedAt is idempotent even after later independent events and expiry', () => {
    const original = new Date('2026-01-01T01:00:00Z');
    const independent = new Date('2026-01-01T10:00:00Z');
    const expiry = extendContributionRestriction(extendContributionRestriction(null, original), independent);
    assert.equal(extendContributionRestriction(expiry, original).getTime(), expiry.getTime());
    assert.equal(getContributionAccessMode(expiry, new Date('2026-01-02T10:00:00Z')), 'the-high-ground');
});
