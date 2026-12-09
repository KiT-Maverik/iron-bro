import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { calculatePortableReviewMetrics, readPortableReview, ReviewExport_V1_Review_Schema } from './reviewExport';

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
    assert.throws(() => readPortableReview({ ...exportFile, version: 3 }), /Unsupported review file version/);
    assert.throws(() => readPortableReview({ ...exportFile, checks: [...checks, { ...checks[0], finding: '<img>' }] }));
    assert.throws(() =>
        readPortableReview({ ...exportFile, checks: [...checks, { ...checks[0], signalRevisionId: uuid }] }),
    );
});

test('committed v1 golden fixture remains readable independently of changing MCP schemas', () => {
    // This fixture is a literal archived JSON document, NOT generated from current MCP wire schemas.
    const file: unknown = JSON.parse(
        readFileSync(new URL('./fixtures/ironbro-review-v1.json', import.meta.url), 'utf8'),
    );
    const parsed = readPortableReview(file);
    assert.equal(parsed.format, 'ironbro.review');
    assert.equal(parsed.version, 1);
    assert.equal(parsed.review.score, 50);
    assert.equal(parsed.review.coverage, 0.4);
    assert.equal(parsed.review.disclosureCompletion, 0.8);
    assert.equal(parsed.review.pending, 1);
    assert.equal(parsed.review.acceptedFindings, 1);
    assert.equal(parsed.checks[0]?.signalRevisionNumber, 2);
    assert.equal(parsed.checks[3]?.userVerdict, 'withheld');
    const frozenKeys = Object.keys(ReviewExport_V1_Review_Schema.shape).sort();
    assert.deepEqual(Object.keys(parsed.review).sort(), frozenKeys);
    assert.throws(() =>
        readPortableReview({
            ...parsed,
            review: { ...parsed.review, aFutureMcpOnlyRequiredField: 'value' },
        }),
    );
    assert.throws(() => readPortableReview({ ...parsed, format: 'another.product' }));
    assert.throws(() => readPortableReview({ ...parsed, version: 3 }), /Unsupported review file version/);
    assert.throws(() =>
        readPortableReview({
            ...parsed,
            checks: [{ ...parsed.checks[0], signalId: '<script>alert(1)</script>' }, ...parsed.checks.slice(1)],
        }),
    );
    assert.throws(
        () =>
            readPortableReview({
                ...parsed,
                review: { ...parsed.review, checked: 99 },
            }),
        /totals/,
    );
});

test('v2 carries UTC days without inventing occurrence times; archived v1 remains readable', () => {
    const archived = readPortableReview(
        JSON.parse(readFileSync(new URL('./fixtures/ironbro-review-v1.json', import.meta.url), 'utf8')),
    );
    assert.equal(archived.version, 1);
    if (archived.version !== 1) throw new Error('Expected archived v1');
    const current = {
        ...archived,
        version: 2,
        checks: archived.checks.map((check) => {
            const { servedAt, checkedAt, reportedAt, analyticsDate: _legacyDate, ...outcome } = check;
            return {
                ...outcome,
                servedOn: servedAt.slice(0, 10),
                checkedOn: checkedAt?.slice(0, 10) ?? null,
                reportedOn: reportedAt?.slice(0, 10) ?? null,
            };
        }),
    };
    const parsed = readPortableReview(current);
    assert.equal(parsed.version, 2);
    if (parsed.version !== 2) throw new Error('Expected current v2');
    assert.equal(parsed.checks[0]?.reportedOn, '2026-12-09');
    assert.equal(parsed.review.score, archived.review.score);
    assert.equal('servedAt' in parsed.checks[0]!, false);
    assert.throws(() =>
        readPortableReview({
            ...current,
            checks: current.checks.map((row, index) => (index === 0 ? { ...row, servedOn: '2026-12-10' } : row)),
        }),
    );
    assert.equal(readPortableReview(archived).version, 1);
});
