import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
    batchDisablesSec,
    needsSecDisableConfirmation,
    safeguardChanges,
    safeguardFormValues,
} from './safeguardForm';

test('SEC cannot be disabled accidentally: an additional confirmation is required', () => {
    assert.equal(needsSecDisableConfirmation({ category: 'SEC', requireHumanApproval: true }), true);
    assert.equal(needsSecDisableConfirmation({ category: 'SEC', requireHumanApproval: false }), false);
    assert.equal(needsSecDisableConfirmation({ category: 'CDQ', requireHumanApproval: true }), false);
});

test('safeguard POST includes category, expected state and new state for CAS', () => {
    assert.deepEqual(safeguardFormValues({ category: 'SEC', requireHumanApproval: true }), {
        kind: 'safeguard-update',
        category: 'SEC',
        expectedRequireHumanApproval: 'true',
        requireHumanApproval: 'false',
    });
    assert.deepEqual(safeguardFormValues({ category: 'CDQ', requireHumanApproval: false }), {
        kind: 'safeguard-update',
        category: 'CDQ',
        expectedRequireHumanApproval: 'false',
        requireHumanApproval: 'true',
    });
});

test('Apply stays disabled without draft edits, enables for changes and disables again on revert', () => {
    const policies = [
        { category: 'SEC' as const, requireHumanApproval: true },
        { category: 'CDQ' as const, requireHumanApproval: false },
    ];
    const original = { SEC: true, CDQ: false };
    assert.deepEqual(safeguardChanges(policies, original), []);
    assert.deepEqual(safeguardChanges(policies, { SEC: true, CDQ: true }), [{
        category: 'CDQ',
        expectedRequireHumanApproval: false,
        requireHumanApproval: true,
    }]);
    assert.deepEqual(safeguardChanges(policies, { SEC: false, CDQ: true }), [
        { category: 'SEC', expectedRequireHumanApproval: true, requireHumanApproval: false },
        { category: 'CDQ', expectedRequireHumanApproval: false, requireHumanApproval: true },
    ]);
    assert.deepEqual(safeguardChanges(policies, { SEC: true, CDQ: false }), []);
});

test('SEC disable needs the extra confirmation even inside a mixed batch', () => {
    const policies = [
        { category: 'SEC' as const, requireHumanApproval: true },
        { category: 'CDQ' as const, requireHumanApproval: false },
    ];
    assert.equal(batchDisablesSec(safeguardChanges(policies, { SEC: false, CDQ: true })), true);
    assert.equal(batchDisablesSec(safeguardChanges(policies, { SEC: true, CDQ: true })), false);
});
