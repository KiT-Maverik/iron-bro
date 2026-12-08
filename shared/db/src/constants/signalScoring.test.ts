import assert from 'node:assert/strict';
import { test } from 'node:test';
import { calculateSignalScores, scoreReportedCheck, SIGNAL_SCORING_PRIOR } from './signalScoring.js';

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
