import assert from 'node:assert/strict';
import { test } from 'node:test';
import { organizeSignalStatistics } from './signalStatistics.projection.js';

test('groups aggregate buckets under their categorical parameter and value', () => {
    assert.deepEqual(
        organizeSignalStatistics({
            buckets: [
                { parameter: 'delivery', value: 'served', count: 48 },
                { parameter: 'checkStatus', value: 'checked', count: 25 },
                { parameter: 'checkStatus', value: 'withheld', count: 12 },
                { parameter: 'finding', value: 'not-found', count: 14 },
                { parameter: 'agentProposition', value: 'confirmed', count: 11 },
                { parameter: 'verdictAgreement', value: 'agree', count: 9 },
                { parameter: 'userNote', value: 'provided', count: 6 },
                { parameter: 'signalFeedback', value: 'incomplete', count: 3 },
                { parameter: 'signalFeedback', value: 'incorrect-classification', count: 2 },
            ],
        }),
        {
            delivery: { served: 48 },
            checkStatus: { checked: 25, withheld: 12 },
            finding: { 'not-found': 14 },
            userVerdict: {},
            agentProposition: { confirmed: 11 },
            verdictAgreement: { agree: 9 },
            fixStatus: {},
            userNote: { provided: 6 },
            signalFeedback: { incomplete: 3, 'incorrect-classification': 2 },
        },
    );
});

test('suppressed statistics are empty and do not manufacture zeros', () => {
    const view = organizeSignalStatistics({ buckets: null });
    assert.equal(view, null);
});

test('unknown categorization and raw note values are rejected', () => {
    assert.throws(() =>
        organizeSignalStatistics({
            buckets: [{ parameter: 'userNote', value: 'private user note', count: 100 }],
        }),
    );
    assert.throws(() =>
        organizeSignalStatistics({
            buckets: [{ parameter: 'signalFeedback', value: 'untrusted', count: 1 }],
        }),
    );
});
