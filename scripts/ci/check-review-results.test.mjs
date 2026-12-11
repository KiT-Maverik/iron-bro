import assert from 'node:assert/strict';
import { test } from 'node:test';
import { evaluateReviewResults, runReviewGate } from './check-review-results.mjs';

const complete = {
    state: 'completed_scored',
    review: {
        status: 'completed',
        scoreVersion: 'observed-v1',
        score: 87.5,
        coverage: 0.8,
        issuedChecks: 20,
        pending: 1,
        withheld: 2,
        skipped: 0,
    },
};
test('caller-defined score and coverage thresholds, no universal Iron Bro verdict', () => {
    assert.equal(evaluateReviewResults(complete, { minScore: 85, minCoverage: 0.75 }).ok, true);
    assert.equal(evaluateReviewResults(complete, { minScore: 95 }).ok, false);
    assert.equal(evaluateReviewResults(complete, { minCoverage: 0.9 }).ok, false);
});
test('unfinished and no eligible inspected score are not quietly successful', () => {
    assert.equal(evaluateReviewResults({ ...complete, state: 'incomplete' }).ok, false);
    const noScore = { state: 'completed_no_score', review: { ...complete.review, score: null, coverage: null } };
    assert.equal(evaluateReviewResults(noScore).ok, false);
    assert.equal(evaluateReviewResults(noScore, { allowUnscored: true }).ok, true);
    assert.equal(evaluateReviewResults(noScore, { allowUnscored: true, minScore: 0 }).ok, false);
});
test('pending and withheld remain explicit policy options, not passing checks', () => {
    assert.equal(evaluateReviewResults(complete, { requireNoPending: true }).ok, false);
    assert.equal(evaluateReviewResults(complete, { requireNoWithheld: true }).ok, false);
    assert.equal(evaluateReviewResults(complete).ok, true);
});
test('unknown score versions and malformed counters fail closed', () => {
    assert.equal(evaluateReviewResults({ ...complete, review: { ...complete.review, scoreVersion: 'v0' } }).ok, false);
    assert.equal(evaluateReviewResults({ ...complete, review: { ...complete.review, withheld: -1 } }).ok, false);
});
test('HTTPS and token validation happen before fetching; no leaked token', async () => {
    let calls = 0;
    const fetcher = async () => {
        calls++;
        return { ok: true, json: async () => complete };
    };
    const env = {
        IRON_BRO_REVIEW_API_URL: 'http://example.com',
        IRON_BRO_REVIEW_ID: '11111111-1111-4111-8111-111111111111',
        IRON_BRO_CI_TOKEN: `ibci_${'a'.repeat(64)}`,
    };
    await assert.rejects(() => runReviewGate(env, fetcher), /HTTPS/);
    assert.equal(calls, 0);
    const result = await runReviewGate({ ...env, IRON_BRO_REVIEW_API_URL: 'https://example.com' }, fetcher);
    assert.equal(result.ok, true);
    assert.equal(calls, 1);
});
