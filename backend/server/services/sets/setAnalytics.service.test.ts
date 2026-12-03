import assert from 'node:assert/strict';
import { test } from 'node:test';
import { GetSignalSetAnalytics_Output_Schema } from '@iron-bro/contracts/api';

test('privacy-suppressed metrics are nullable, not fabricated zeros', () => {
    const suppressed = {
        setId: '00000000-0000-4000-8000-000000000044',
        available: false,
        setPageRequests: null,
        issuedChecks: null,
        checked: null,
        suspected: null,
        confirmed: null,
        falsePositive: null,
        confirmationRate: null,
    };
    assert.deepEqual(GetSignalSetAnalytics_Output_Schema.parse(suppressed), suppressed);
    assert.equal(GetSignalSetAnalytics_Output_Schema.safeParse({ ...suppressed, confirmed: -1 }).success, false);
});
