import assert from 'node:assert/strict';
import { test } from 'node:test';
import { organizeSignalStatistics } from './signalStatistics.projection.js';

test('groups aggregate buckets under their categorical parameter and value', () => {
    assert.deepEqual(
        organizeSignalStatistics({
            available: true,
            buckets: [
                { parameter: 'delivery', value: 'served', count: 48 },
                { parameter: 'checkStatus', value: 'checked', count: 25 },
                { parameter: 'checkStatus', value: 'withheld', count: 12 },
                { parameter: 'finding', value: 'not-found', count: 14 },
                { parameter: 'userNote', value: 'provided', count: 6 },
                { parameter: 'signalFeedback', value: 'incomplete', count: 3 },
                { parameter: 'signalFeedback', value: 'incorrect-classification', count: 2 },
            ],
        }),
        {
            available: true,
            delivery: { served: 48 },
            checkStatus: { checked: 25, withheld: 12 },
            finding: { 'not-found': 14 },
            userVerdict: {},
            fixStatus: {},
            userNote: { provided: 6 },
            signalFeedback: { incomplete: 3, 'incorrect-classification': 2 },
        },
    );
});

test('suppressed statistics are empty and do not manufacture zeros', () => {
    const view = organizeSignalStatistics({
        available: false,
        buckets: [{ parameter: 'delivery', value: 'served', count: 4 }],
    });
    assert.deepEqual(view.delivery, {});
    assert.deepEqual(view.finding, {});
    assert.deepEqual(view.signalFeedback, {});
    assert.equal(view.available, false);
    assert.equal(Object.hasOwn(view.delivery, 'served'), false);
});

test('unknown categorization and raw note values are rejected', () => {
    assert.throws(() =>
        organizeSignalStatistics({
            available: true,
            buckets: [{ parameter: 'userNote', value: 'private user note', count: 100 }],
        }),
    );
    assert.throws(() =>
        organizeSignalStatistics({
            available: true,
            buckets: [{ parameter: 'signalFeedback', value: 'untrusted', count: 1 }],
        }),
    );
});
