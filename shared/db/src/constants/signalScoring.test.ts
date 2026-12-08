import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
    calculateSignalScores,
    calculateConcordance,
    reportedVerdictAgreement,
    SIGNAL_CONCORDANCE_MIN_COMPARISONS,
    scoreReportedCheck,
    SIGNAL_SCORING_PRIOR,
} from './signalScoring.js';

test('first-report verdicts get one score, with fixed superseding confirmed', () => {
    const checked = (userVerdict: string | null, fixStatus: string | null) =>
        scoreReportedCheck({ checkStatus: 'checked', userVerdict, fixStatus });
    assert.deepEqual(checked('confirmed', 'fixed'), { weight: 5, evaluated: 1 });
    assert.deepEqual(checked('confirmed', 'deferred'), { weight: 2, evaluated: 1 });
    assert.deepEqual(checked('confirmed', 'wont-fix'), { weight: -1, evaluated: 1 });
    assert.deepEqual(checked('false-positive', 'skipped'), { weight: -4, evaluated: 1 });
    assert.deepEqual(checked('irrelevant', 'skipped'), { weight: -1, evaluated: 1 });
    assert.deepEqual(checked('trivial', 'fixed'), { weight: -1, evaluated: 1 });
    assert.deepEqual(checked('spam', 'skipped'), { weight: 0, evaluated: 1 });
    assert.deepEqual(checked('skipped', 'skipped'), { weight: 0, evaluated: 1 });
    assert.deepEqual(scoreReportedCheck({ checkStatus: 'skipped', userVerdict: 'skipped', fixStatus: 'skipped' }), {
        weight: -1,
        evaluated: 1,
    });
    assert.deepEqual(scoreReportedCheck({ checkStatus: 'withheld', userVerdict: 'withheld', fixStatus: 'withheld' }), {
        weight: 0,
        evaluated: 0,
    });
    assert.deepEqual(scoreReportedCheck({ checkStatus: 'served', userVerdict: null, fixStatus: null }), {
        weight: 0,
        evaluated: 0,
    });
});

test('Bayesian and logarithmic scores prefer evidenced strong performers', () => {
    const newSignal = calculateSignalScores(0, 0);
    assert.deepEqual(newSignal, { weight: 0, rating: 0, performanceScore: 0 });
    const one = calculateSignalScores(5, 1);
    const many = calculateSignalScores(500, 100);
    assert.equal(one.rating, 5 / (1 + SIGNAL_SCORING_PRIOR));
    assert.ok(many.performanceScore > one.performanceScore);
    assert.ok(calculateSignalScores(-100, 100).performanceScore < 0);
    assert.throws(() => calculateSignalScores(1, -1));
});

test('Concordance compares only independent, explicit agent and owner verdicts', () => {
    const pair = {
        checkStatus: 'checked',
        finding: 'suspected',
        agentProposition: 'confirmed',
        userVerdict: 'confirmed',
    };
    assert.equal(reportedVerdictAgreement(pair), 'agree');
    assert.equal(reportedVerdictAgreement({ ...pair, userVerdict: 'false-positive' }), 'disagree');
    assert.equal(reportedVerdictAgreement({ ...pair, agentProposition: null }), null);
    assert.equal(reportedVerdictAgreement({ ...pair, userVerdict: 'withheld' }), null);
    assert.equal(reportedVerdictAgreement({ ...pair, userVerdict: 'skipped' }), null);
    assert.equal(reportedVerdictAgreement({ ...pair, finding: 'not-found' }), null);
    assert.equal(reportedVerdictAgreement({ ...pair, checkStatus: 'skipped' }), null);
});

test('Concordance remains unknown before minimum evidence and never uses fabricated zeros', () => {
    const threshold = SIGNAL_CONCORDANCE_MIN_COMPARISONS;
    assert.equal(threshold, 20);
    assert.equal(calculateConcordance(0, 0), null);
    assert.equal(calculateConcordance(19, threshold - 1), null);
    assert.equal(calculateConcordance(0, threshold), 0);
    assert.equal(calculateConcordance(15, threshold), 75);
    assert.equal(calculateConcordance(threshold, threshold), 100);
    assert.throws(() => calculateConcordance(-1, 20));
    assert.throws(() => calculateConcordance(21, 20));
});
