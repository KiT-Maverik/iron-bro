import assert from 'node:assert/strict';
import { test } from 'node:test';
import { needsSecDisableConfirmation, safeguardFormValues } from './safeguardForm';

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
