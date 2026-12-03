import assert from 'node:assert/strict';
import { test } from 'node:test';
import { collectReportedReviewBuckets } from './reviewSessionStatistics.service.js';

test('review statistics respect explicit checked, skipped, withheld and human outcomes', () => {
    const values = collectReportedReviewBuckets([
        {
            checkStatus: 'checked',
            finding: 'not-found',
            userVerdict: 'skipped',
            fixStatus: 'skipped',
            userNote: 'skipped',
        },
        {
            checkStatus: 'checked',
            finding: 'suspected',
            userVerdict: 'confirmed',
            fixStatus: 'fixed',
            userNote: 'Human accepted',
            humanValidation: 'validated',
        },
        {
            checkStatus: 'checked',
            finding: 'not-applicable',
            userVerdict: 'withheld',
            fixStatus: 'withheld',
            userNote: 'withheld',
        },
        {
            checkStatus: 'skipped',
            finding: 'skipped',
            userVerdict: 'skipped',
            fixStatus: 'skipped',
            userNote: 'skipped',
        },
        {
            checkStatus: 'withheld',
            finding: 'withheld',
            userVerdict: 'withheld',
            fixStatus: 'withheld',
            userNote: 'withheld',
        },
    ]);
    const value = (parameter: string, category: string) =>
        values.find((v) => v.parameter === parameter && v.value === category)?.count ?? 0;
    assert.equal(value('checkStatus', 'checked'), 3);
    assert.equal(value('checkStatus', 'skipped'), 1);
    assert.equal(value('checkStatus', 'withheld'), 1);
    assert.equal(value('finding', 'not-found'), 1);
    assert.equal(value('finding', 'suspected'), 1);
    assert.equal(value('finding', 'not-applicable'), 1);
    assert.equal(value('finding', 'skipped'), 0);
    assert.equal(value('userVerdict', 'confirmed'), 1);
    assert.equal(value('humanValidation', 'validated'), 1);
    assert.equal(value('userNote', 'provided'), 1);
    assert.equal(value('userNote', 'skipped'), 1);
});
test('pending, unknown and empty reports produce no aggregate increments', () => {
    assert.deepEqual(collectReportedReviewBuckets([]), []);
    assert.deepEqual(
        collectReportedReviewBuckets([
            { checkStatus: 'served', finding: null, userVerdict: null, fixStatus: null, userNote: null },
        ]),
        [],
    );
});
