import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { calculatePortableReviewMetrics, readPortableReview, ReviewExportSummary_Schema } from './reviewExport';

const uuid = '00000000-0000-4000-8000-000000000001';
const timestamp = '2026-12-09T12:00:00.000Z';
const day = '2026-12-09';
const check = (checkStatus: 'checked' | 'served' | 'skipped' | 'withheld', finding: string | null) => ({
    signalId: uuid,
    signalRevisionId: '00000000-0000-4000-8000-000000000101',
    signalRevisionNumber: 2,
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
    servedOn: day,
    checkedOn: checkStatus === 'checked' ? day : null,
    reportedOn: checkStatus === 'served' ? null : day,
});

test('single export contract preserves cancelled, pending, skipped and withheld checks', () => {
    const checks = [
        check('checked', 'not-found'),
        check('checked', 'suspected'),
        check('served', null),
        check('skipped', 'skipped'),
        check('withheld', 'withheld'),
    ];
    const metrics = calculatePortableReviewMetrics(checks);
    const exportFile = {
        format: 'ironbro.review',
        generatedAt: timestamp,
        scorePolicyVersion: 'observed-v1',
        review: {
            reviewSessionId: uuid,
            status: 'cancelled',
            visibility: 'private',
            createdAt: timestamp,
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
    assert.throws(() => readPortableReview({ ...exportFile, review: { ...exportFile.review, score: 100 } }), /totals/);
    assert.throws(() => readPortableReview({ ...exportFile, version: 1 }));
    assert.throws(() => readPortableReview({ ...exportFile, version: 2 }));
    assert.throws(() => readPortableReview({ ...exportFile, checks: [...checks, { ...checks[0], finding: '<img>' }] }));
    assert.throws(() =>
        readPortableReview({ ...exportFile, checks: [...checks, { ...checks[0], signalRevisionId: null }] }),
    );
    assert.throws(() =>
        readPortableReview({
            ...exportFile,
            checks: checks.map((row, i) => (i === 0 ? { ...row, servedOn: '2026-12-10' } : row)),
        }),
    );
});

test('golden current archive remains strict and independent of MCP contract evolution', () => {
    const file: unknown = JSON.parse(readFileSync(new URL('./fixtures/ironbro-review.json', import.meta.url), 'utf8'));
    const parsed = readPortableReview(file);
    assert.equal(parsed.format, 'ironbro.review');
    assert.equal('version' in parsed, false);
    assert.equal(parsed.review.score, 50);
    assert.equal(parsed.review.coverage, 0.4);
    assert.equal(parsed.review.disclosureCompletion, 0.8);
    assert.equal(parsed.review.pending, 1);
    assert.equal(parsed.review.acceptedFindings, 1);
    assert.equal(parsed.checks[0]?.signalRevisionNumber, 2);
    assert.equal(parsed.checks[3]?.userVerdict, 'withheld');
    assert.equal(parsed.checks[0]?.reportedOn, day);
    assert.deepEqual(Object.keys(parsed.review).sort(), Object.keys(ReviewExportSummary_Schema.shape).sort());
    assert.throws(() => readPortableReview({ ...parsed, review: { ...parsed.review, futureField: true } }));
    assert.throws(() => readPortableReview({ ...parsed, format: 'another.product' }));
    assert.throws(() => readPortableReview({ ...parsed, version: 2030 }));
    assert.throws(() =>
        readPortableReview({
            ...parsed,
            checks: [{ ...parsed.checks[0], signalId: '<script>alert(1)</script>' }, ...parsed.checks.slice(1)],
        }),
    );
    assert.throws(() => readPortableReview({ ...parsed, review: { ...parsed.review, checked: 99 } }), /totals/);
});
