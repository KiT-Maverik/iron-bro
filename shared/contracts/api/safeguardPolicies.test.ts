import assert from 'node:assert/strict';
import { test } from 'node:test';
import { WebSafeguardPolicies_BatchUpdateRequest_Schema } from './safeguardPolicies';

const sec = { category: 'SEC', requireHumanApproval: false, expectedRequireHumanApproval: true };
const cdq = { category: 'CDQ', requireHumanApproval: true, expectedRequireHumanApproval: false };

test('batch contract accepts distinct valid category toggles', () => {
    assert.equal(WebSafeguardPolicies_BatchUpdateRequest_Schema.safeParse({ updates: [sec, cdq] }).success, true);
});

test('batch contract rejects empty, duplicate, unchanged and foreign/invalid updates', () => {
    const invalid = [
        { updates: [] },
        { updates: [sec, sec] },
        { updates: [{ ...sec, requireHumanApproval: true }] },
        { updates: [{ ...sec, category: 'HAX' }] },
        { updates: [{ ...sec, requireHumanApproval: 'false' }] },
        { updates: [sec], ironbroId: 'foreign' },
    ];
    for (const value of invalid) {
        assert.equal(WebSafeguardPolicies_BatchUpdateRequest_Schema.safeParse(value).success, false);
    }
});
