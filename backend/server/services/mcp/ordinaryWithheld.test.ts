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
    agentSuggestedVerdict: 'withheld',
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

test('undetermined means insufficient evidence, never an ordinary-withheld disclosure', () => {
    const inconclusive = {
        ...withheldResult,
        checkStatus: 'checked',
        finding: 'suspected',
        userVerdict: 'confirmed',
        agentSuggestedVerdict: 'undetermined',
        fixStatus: 'deferred',
    };
    const result = classifyOrdinaryWithheld([inconclusive], {}, {}, pending, new Set());
    assert.deepEqual(result.fieldPaths, []);
    assert.equal(result.pendingChecks.length, 0);
});

test('agent withheld alone warns and scopes only the independent field', () => {
    const report = {
        ...withheldResult,
        checkStatus: 'checked',
        finding: 'suspected',
        userVerdict: 'confirmed',
        agentSuggestedVerdict: 'withheld',
        fixStatus: 'deferred',
    };
    const ordinary = classifyOrdinaryWithheld([report], {}, {}, pending, new Set());
    assert.deepEqual(ordinary.fieldPaths, ['checks[' + signalId + '].agentSuggestedVerdict']);
    assert.equal(ordinary.pendingChecks.length, 1);
    assert.equal(classifyOrdinaryWithheld([report], {}, {}, new Set(), new Set()).pendingChecks.length, 0);
});

test('derived agent masking cannot double count an already withheld owner decision', () => {
    const report = {
        ...withheldResult,
        checkStatus: 'checked',
        finding: 'suspected',
        agentSuggestedVerdict: 'withheld',
        fixStatus: 'withheld',
    };
    const ordinary = classifyOrdinaryWithheld([report], {}, {}, pending, new Set());
    assert.deepEqual(ordinary.fieldPaths, [
        'checks[' + signalId + '].fixStatus',
        'checks[' + signalId + '].userVerdict',
    ]);
    assert.equal(ordinary.pendingChecks.length, 1);
});
