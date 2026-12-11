import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
    calculateConsensusScore,
    calculateSignalScores,
    scoreReportedCheck,
    SIGNAL_SCORING_PRIOR,
} from './signalScoring.js';

test('positive owner dispositions reward useful findings, rejection and skipped checks reduce scores', () => {
    const checked = (userVerdict: string | null, fixStatus: string | null) =>
        scoreReportedCheck({ checkStatus: 'checked', userVerdict, fixStatus });
    for (const positive of ['fix-now', 'put-in-backlog', 'too-expensive-to-fix']) {
        assert.deepEqual(checked(positive, 'fixed'), { weight: 5, evaluated: 1 });
        assert.deepEqual(checked(positive, 'deferred'), { weight: 2, evaluated: 1 });
        assert.deepEqual(checked(positive, 'wont-fix'), { weight: 2, evaluated: 1 });
    }
    assert.deepEqual(checked('false-positive', 'skipped'), { weight: -4, evaluated: 1 });
    assert.deepEqual(checked('irrelevant', 'skipped'), { weight: -1, evaluated: 1 });
    assert.deepEqual(checked('trivial', 'skipped'), { weight: -1, evaluated: 1 });
    assert.deepEqual(checked('not-worth-fixing', 'skipped'), { weight: -1, evaluated: 1 });
    assert.deepEqual(checked('spam', 'skipped'), { weight: 0, evaluated: 1 });
    // Historical accepted reports keep their original score; the new report API
    // no longer exposes confirmed as an authorable owner verdict.
    assert.deepEqual(checked('confirmed', 'deferred'), { weight: 2, evaluated: 1 });
    assert.deepEqual(checked('confirmed', 'fixed'), { weight: 5, evaluated: 1 });
    assert.deepEqual(checked('confirmed', 'wont-fix'), { weight: -1, evaluated: 1 });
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

test('Consensus is absent without comparable agent/owner verdicts, with conservative shrinkage', () => {
    assert.equal(calculateConsensusScore(0, 0), null);
    assert.ok(calculateConsensusScore(1, 1)! > 50);
    assert.ok(calculateConsensusScore(1, 1)! < 100);
    assert.ok(calculateConsensusScore(0, 1)! < 50);
    assert.equal(calculateConsensusScore(100, 100), (100 * 110) / 120);
    assert.throws(() => calculateConsensusScore(2, 1));
    assert.throws(() => calculateConsensusScore(-1, 1));
});
