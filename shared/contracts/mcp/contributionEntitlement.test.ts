import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
    CONTRIBUTION_CAPABILITIES,
    CONTRIBUTION_ACCESS_LABELS,
    ContributionCapability_Schema,
    ContributionEntitlement_Output_Schema,
} from './contributionEntitlement.js';

test('shared entitlement contract has exhaustive and strict server-defined capabilities', () => {
    assert.equal(CONTRIBUTION_ACCESS_LABELS['ainakin-slopwalker'], 'Ainakin Slopwalker');
    const capabilities = Object.fromEntries(
        Object.keys(CONTRIBUTION_CAPABILITIES).map((capability) => [capability, true]),
    );
    assert.deepEqual(
        ContributionEntitlement_Output_Schema.parse({
            tier: 'the-high-ground',
            restrictionExpiresAt: null,
            capabilities,
        }).capabilities,
        capabilities,
    );
    assert.equal(ContributionCapability_Schema.parse('review:create-distributed'), 'review:create-distributed');
    assert.throws(() =>
        ContributionEntitlement_Output_Schema.parse({
            tier: 'ainakin-slopwalker',
            restrictionExpiresAt: '2026-12-06T12:00:00.000Z',
            capabilities: { 'review:report-issued': true },
        }),
    );
    assert.throws(() =>
        ContributionEntitlement_Output_Schema.parse({
            tier: 'paid',
            restrictionExpiresAt: null,
            capabilities,
        }),
    );
    assert.throws(() =>
        ContributionEntitlement_Output_Schema.parse({
            tier: 'the-high-ground',
            restrictionExpiresAt: null,
            capabilities,
            subscription: 'paid',
        }),
    );
});
