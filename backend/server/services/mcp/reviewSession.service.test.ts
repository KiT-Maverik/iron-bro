import assert from 'node:assert/strict';
import { test } from 'node:test';
import { calculateReviewMetrics } from './reviewSession.service.js';

test('observed v1 score does not treat pending, skipped, withheld or inapplicable as passing', () => {
    const result = calculateReviewMetrics(
        [
            { signalId: 'S-1', checkStatus: 'checked', finding: 'not-found', userVerdict: 'withheld' },
            { signalId: 'S-1', checkStatus: 'checked', finding: 'suspected', userVerdict: 'confirmed' },
            { signalId: 'S-2', checkStatus: 'checked', finding: 'not-applicable', userVerdict: 'skipped' },
            { signalId: 'S-3', checkStatus: 'skipped', finding: 'skipped', userVerdict: 'skipped' },
            { signalId: 'S-4', checkStatus: 'withheld', finding: 'withheld', userVerdict: 'withheld' },
            { signalId: 'S-5', checkStatus: 'served', finding: null, userVerdict: null },
        ],
        3,
    );
    assert.deepEqual(
        {
            issuedDeliveries: result.issuedDeliveries,
            issuedChecks: result.issuedChecks,
            uniqueSignals: result.uniqueSignals,
            score: result.score,
            scoreDenominator: result.scoreDenominator,
            checked: result.checked,
            withheld: result.withheld,
            pending: result.pending,
            coverage: result.coverage,
        },
        {
            issuedDeliveries: 3,
            issuedChecks: 6,
            uniqueSignals: 5,
            score: 50,
            scoreDenominator: 2,
            checked: 3,
            withheld: 1,
            pending: 1,
            coverage: 0.5,
        },
    );
});

test('fully withheld and zero-denominator review have null score, never a fictitious 100', () => {
    const withheld = calculateReviewMetrics(
        [{ signalId: 'S-1', checkStatus: 'withheld', finding: 'withheld', userVerdict: 'withheld' }],
        1,
    );
    assert.equal(withheld.score, null);
    assert.equal(withheld.disclosureCompletion, 1);
    const empty = calculateReviewMetrics([], 0);
    assert.equal(empty.score, null);
    assert.equal(empty.coverage, null);
});
