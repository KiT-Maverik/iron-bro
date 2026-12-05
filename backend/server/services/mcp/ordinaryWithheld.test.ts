import assert from 'node:assert/strict';
import { test } from 'node:test';
import { classifyOrdinaryWithheld } from './ordinaryWithheld.service.js';

const signalId = '00000000-0000-4000-8000-000000000001';
const protectedChecks = new Set([signalId]);
const pending = new Set([signalId]);
const withheldResult = {
    signalId,
    checkStatus: 'withheld',
    finding: 'withheld',
    userVerdict: 'withheld',
    fixStatus: 'withheld',
    signalFeedback: 'ok',
};

test('protected security outcome is exempt only for its result placeholders', () => {
    const ordinary = classifyOrdinaryWithheld([withheldResult], {}, {}, pending, protectedChecks);
    assert.deepEqual(ordinary.fieldPaths, []);
    assert.equal(ordinary.pendingChecks.length, 0);
});

test('signal feedback withheld remains ordinary even for protected security result', () => {
    const ordinary = classifyOrdinaryWithheld(
        [{ ...withheldResult, signalFeedback: 'withheld' }],
        {},
        {},
        pending,
        protectedChecks,
    );
    assert.deepEqual(ordinary.fieldPaths, ['checks[' + signalId + '].signalFeedback']);
    assert.equal(ordinary.pendingChecks.length, 1);
});

test('independent technology withholding is not exempted by security result', () => {
    const ordinary = classifyOrdinaryWithheld(
        [withheldResult],
        { languages: 'withheld', frameworks: 'withheld' },
        { frameworks: [] },
        pending,
        protectedChecks,
    );
    assert.deepEqual(ordinary.fieldPaths, ['projectContext.languages']);
});
