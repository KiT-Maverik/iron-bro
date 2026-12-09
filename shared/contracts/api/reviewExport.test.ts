import assert from 'node:assert/strict';
import { test } from 'node:test';
import { calculatePortableReviewMetrics, readPortableReview } from './reviewExport';

const uuid = '00000000-0000-4000-8000-000000000001';
const date = '2026-12-09T12:00:00.000Z';
const check = (checkStatus: 'checked' | 'served' | 'skipped' | 'withheld', finding: string | null) => ({
    signalId: uuid,
    signalRevisionId: null,
    signalRevisionNumber: null,
    deliveryOrdinal: 0,
    checkStatus,
    finding,
    userVerdict:
        checkStatus === 'checked'
            ? finding === 'not-found'
                ? 'skipped'
                : 'fix-now'
            : checkStatus === 'served'
              ? null
              : checkStatus,
    agentSuggestedVerdict: null,
    fixStatus:
        checkStatus === 'checked'
            ? finding === 'not-found'
                ? 'skipped'
                : 'fixed'
            : checkStatus === 'served'
              ? null
              : checkStatus,
    humanValidation: null,
    signalFeedback: checkStatus === 'served' ? null : 'ok',
    servedAt: date,
    checkedAt: checkStatus === 'checked' ? date : null,
    reportedAt: checkStatus === 'served' ? null : date,
    analyticsDate: checkStatus === 'served' ? null : '2026-12-09',
});
test('cancelled export preserves pending/skipped/withheld and observed score', () => {
    const checks = [
        check('checked', 'not-found'),
        check('checked', 'suspected'),
        check('served', null),
        check('skipped', 'skipped'),
        check('withheld', 'withheld'),
    ];
    const metrics = calculatePortableReviewMetrics(checks as never);
    const exportFile = {
        format: 'ironbro.review',
        version: 1,
        generatedAt: date,
        scorePolicyVersion: 'observed-v1',
        review: {
            reviewSessionId: uuid,
            status: 'cancelled',
            visibility: 'private',
            createdAt: date,
            completedAt: null,
            ...metrics,
        },
        checks,
    };
    assert.equal(metrics.pending, 1);
    assert.equal(metrics.disclosureCompletion, 0.8);
    assert.equal(metrics.coverage, 0.4);
    assert.equal(metrics.score, 50);
    assert.deepEqual(readPortableReview(exportFile).review, exportFile.review);
    assert.throws(
        () =>
            readPortableReview({
                ...exportFile,
                review: { ...exportFile.review, score: 100 },
            }),
        /totals/,
    );
    assert.throws(() => readPortableReview({ ...exportFile, version: 2 }), /Unsupported review file version/);
    assert.throws(() => readPortableReview({ ...exportFile, checks: [...checks, { ...checks[0], finding: '<img>' }] }));
    assert.throws(() =>
        readPortableReview({ ...exportFile, checks: [...checks, { ...checks[0], signalRevisionId: uuid }] }),
    );
});
