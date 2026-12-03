import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
    collectDeliveryIncrements,
    collectStatisticIncrements,
    selectUnreportedChecks,
    type ReportedCheck,
} from './report-statistics.js';

const served: ReportedCheck = {
    signalId: 'CI-001',
    checkStatus: 'served',
    finding: null,
    userVerdict: null,
    fixStatus: null,
    userNote: null,
    signalFeedback: null,
};
const withheld: ReportedCheck = {
    signalId: 'CI-001',
    checkStatus: 'withheld',
    finding: 'withheld',
    userVerdict: 'withheld',
    fixStatus: 'withheld',
    userNote: 'withheld',
    signalFeedback: null,
};
const skipped: ReportedCheck = {
    signalId: 'CI-002',
    checkStatus: 'skipped',
    finding: 'skipped',
    userVerdict: 'skipped',
    fixStatus: 'skipped',
    userNote: 'skipped',
    signalFeedback: null,
};
const checked: ReportedCheck = {
    signalId: 'CI-001',
    checkStatus: 'checked',
    finding: 'suspected',
    userVerdict: 'confirmed',
    fixStatus: 'fixed',
    userNote: 'private note must not leak',
    signalFeedback: 'ok',
};

const count = (values: ReturnType<typeof collectStatisticIncrements>, parameter: string, value: string) =>
    values.find((item) => item.parameter === parameter && item.value === value)?.count;

test('a newly submitted result increments six dimensions without leaking note text', () => {
    const increments = collectStatisticIncrements([checked]);
    assert.equal(increments.length, 6);
    assert.equal(count(increments, 'userNote', 'provided'), 1);
    assert.equal(count(increments, 'signalFeedback', 'ok'), 1);
    assert.equal(
        increments.some((i) => i.value.includes('private note')),
        false,
    );
    assert.equal(count(increments, 'finding', 'suspected'), 1);
});

test('withheld is not skipped and unreported checks are never counted', () => {
    const increments = collectStatisticIncrements([served, withheld, skipped]);
    assert.equal(increments.length, 10);
    assert.equal(
        increments.filter((i) => i.signalId === 'CI-001').every((i) => i.value === 'withheld'),
        true,
    );
    assert.equal(
        increments.filter((i) => i.signalId === 'CI-002').every((i) => i.value === 'skipped'),
        true,
    );
});

test('signal quality feedback is independent of finding status', () => {
    const increments = collectStatisticIncrements([{ ...skipped, signalFeedback: 'incomplete' }]);
    assert.equal(count(increments, 'signalFeedback', 'incomplete'), 1);
    assert.equal(count(increments, 'finding', 'skipped'), 1);
});

test('wrong signal categorization is reported as a separate feedback statistic', () => {
    const increments = collectStatisticIncrements([{ ...checked, signalFeedback: 'incorrect-classification' }]);
    assert.equal(count(increments, 'signalFeedback', 'incorrect-classification'), 1);
    assert.equal(count(increments, 'finding', 'suspected'), 1);
});

test('same buckets in a batch collapse into one UPSERT value', () => {
    const increments = collectStatisticIncrements([withheld, withheld]);
    assert.equal(increments.length, 5);
    assert.equal(count(increments, 'checkStatus', 'withheld'), 2);
});

test('empty incremental report has no counts', () => {
    assert.deepEqual(collectStatisticIncrements([]), []);
});

test('subsequent reports can only fill missing checks; changes to old answers are ignored', () => {
    const issued = new Map([
        ['CI-001', { checkStatus: 'checked' }],
        ['CI-002', { checkStatus: 'served' }],
        ['CI-003', { checkStatus: 'withheld' }],
    ]);
    const submitted = [
        { signalId: 'CI-001', finding: 'not-found' },
        { signalId: 'CI-002', finding: 'suspected' },
        { signalId: 'CI-003', finding: 'suspected' },
    ];
    assert.deepEqual(selectUnreportedChecks(submitted, issued), [submitted[1]]);
});

test('every successful delivery counts as served, without requiring a report', () => {
    assert.deepEqual(collectDeliveryIncrements(['CI-001', 'CI-002', 'CI-001']), [
        { signalId: 'CI-001', parameter: 'delivery', value: 'served', count: 2 },
        { signalId: 'CI-002', parameter: 'delivery', value: 'served', count: 1 },
    ]);
    assert.deepEqual(collectDeliveryIncrements([]), []);
});
