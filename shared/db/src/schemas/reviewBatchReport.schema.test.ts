import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { ReviewBatchReport_Schema } from './reviewBatchReport.schema';

const reviewId = '11111111-1111-4111-8111-111111111111';

const checked = {
    signalId: 'CI-001',
    checkStatus: 'checked' as const,
    finding: 'not-found' as const,
    userVerdict: 'skipped' as const,
    fixStatus: 'skipped' as const,
    userNote: 'skipped',
};

const skipped = {
    signalId: 'CI-002',
    checkStatus: 'skipped' as const,
    finding: 'skipped' as const,
    userVerdict: 'skipped' as const,
    fixStatus: 'skipped' as const,
    userNote: 'skipped',
};

const report = (checks: unknown[]) => ({ reviewId, batchNumber: 1, checks });

describe('ReviewBatchReport_Schema', () => {
    test('accepts checked and explicitly skipped signals', () => {
        assert.equal(ReviewBatchReport_Schema.safeParse(report([checked, skipped])).success, true);
    });

    test('requires every field and rejects unspecified extras', () => {
        const { userNote, ...missingNote } = checked;
        assert.equal(ReviewBatchReport_Schema.safeParse(report([missingNote])).success, false);
        assert.equal(ReviewBatchReport_Schema.safeParse(report([{ ...checked, invented: true }])).success, false);
        assert.equal(ReviewBatchReport_Schema.safeParse({ ...report([checked]), unexpected: true }).success, false);
    });

    test('requires a finding for checked and skipped finding for skipped', () => {
        assert.equal(ReviewBatchReport_Schema.safeParse(report([{ ...checked, finding: 'skipped' }])).success, false);
        assert.equal(ReviewBatchReport_Schema.safeParse(report([{ ...skipped, finding: 'not-found' }])).success, false);
    });

    test('accepts a user-confirmed finding and fix decision', () => {
        const candidate = {
            ...checked,
            finding: 'suspected',
            userVerdict: 'confirmed',
            fixStatus: 'wont-fix',
            userNote: 'Remediation deferred by user',
        };
        assert.equal(ReviewBatchReport_Schema.safeParse(report([candidate])).success, true);
        assert.equal(ReviewBatchReport_Schema.safeParse(report([{ ...candidate, userVerdict: 'false-positive', fixStatus: 'fixed' }])).success, false);
        assert.equal(ReviewBatchReport_Schema.safeParse(report([{ ...checked, userVerdict: 'confirmed' }])).success, false);
    });

    test('rejects duplicate signals, empty batches and invalid batch numbers', () => {
        assert.equal(ReviewBatchReport_Schema.safeParse(report([checked, checked])).success, false);
        assert.equal(ReviewBatchReport_Schema.safeParse(report([])).success, false);
        assert.equal(ReviewBatchReport_Schema.safeParse({ ...report([checked]), batchNumber: 0 }).success, false);
    });
});
