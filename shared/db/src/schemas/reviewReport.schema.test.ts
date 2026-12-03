import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { ReviewReport_Schema } from './reviewReport.schema';

const requestId = '11111111-1111-4111-8111-111111111111';

const checked = {
    signalId: '00000000-0000-4000-8000-000000000001',
    checkStatus: 'checked',
    finding: 'not-found',
    userVerdict: 'withheld',
    fixStatus: 'withheld',
    userNote: 'withheld',
};

const withheld = {
    signalId: '00000000-0000-4000-8000-000000000002',
    checkStatus: 'withheld',
    finding: 'withheld',
    userVerdict: 'withheld',
    fixStatus: 'withheld',
    userNote: 'withheld',
};

const skipped = {
    signalId: '00000000-0000-4000-8000-000000000003',
    checkStatus: 'skipped',
    finding: 'skipped',
    userVerdict: 'skipped',
    fixStatus: 'skipped',
    userNote: 'skipped',
};

const report = (checks: unknown[], projectContext: Record<string, unknown> = {}) => ({
    requestId,
    checks,
    projectContext,
});

describe('ReviewReport_Schema', () => {
    test('accepts partial reports, a full withheld report, and later context updates', () => {
        assert.equal(ReviewReport_Schema.safeParse(report([checked])).success, true);
        assert.equal(ReviewReport_Schema.safeParse(report([withheld, skipped])).success, true);
        assert.equal(ReviewReport_Schema.safeParse(report([], { frameworks: 'withheld' })).success, true);
        assert.equal(
            ReviewReport_Schema.safeParse(
                report([withheld], {
                    languages: 'withheld',
                    frameworks: 'withheld',
                    runtimes: 'withheld',
                    ecosystems: 'withheld',
                    tools: 'withheld',
                    agentEnvironments: 'withheld',
                }),
            ).success,
            true,
        );
    });

    test('accepts explicit company attribution or withheld, without forcing it in partial calls', () => {
        assert.equal(ReviewReport_Schema.safeParse({ ...report([]), company: 'Netflix' }).success, true);
        assert.equal(ReviewReport_Schema.safeParse({ ...report([]), company: 'withheld' }).success, true);
        assert.equal(ReviewReport_Schema.safeParse({ ...report([]), company: '  Netflix  ' }).success, true);
        assert.equal(ReviewReport_Schema.parse({ ...report([]), company: '  Netflix  ' }).company, 'Netflix');
        assert.equal(ReviewReport_Schema.safeParse({ ...report([]), company: '' }).success, false);
        assert.equal(ReviewReport_Schema.safeParse({ ...report([]), company: '   ' }).success, false);
        assert.equal(ReviewReport_Schema.safeParse({ ...report([]), company: 'x'.repeat(201) }).success, false);
        assert.equal(ReviewReport_Schema.safeParse({ ...report([]), company: 123 }).success, false);
        assert.equal(
            ReviewReport_Schema.safeParse({ ...report([]), company: `Company${String.fromCharCode(0x202e)}` }).success,
            false,
        );
    });

    test('accepts optional signal-quality feedback independently from the code finding', () => {
        for (const value of [
            'ok',
            'incorrect',
            'incorrect-classification',
            'incomplete',
            'unclear',
            'duplicate',
            'ai-slop',
            'not-evaluated',
            'withheld',
        ]) {
            assert.equal(ReviewReport_Schema.safeParse(report([{ ...checked, signalFeedback: value }])).success, true);
        }
        assert.equal(
            ReviewReport_Schema.safeParse(report([{ ...checked, signalFeedback: 'incomplete', signalFeedbackNote: 'Detection criteria omit false positives' }])).success,
            true,
        );
        assert.equal(ReviewReport_Schema.safeParse(report([{ ...skipped, signalFeedback: 'unclear' }])).success, true);
        assert.equal(ReviewReport_Schema.safeParse(report([{ ...checked, signalFeedback: 'wrong' }])).success, false);
        assert.equal(ReviewReport_Schema.safeParse(report([{ ...checked, signalFeedbackNote: 'Missing classification' }])).success, false);
        assert.equal(ReviewReport_Schema.safeParse(report([{ ...checked, signalFeedback: 'ok', signalFeedbackNote: '   ' }])).success, false);
        assert.equal(ReviewReport_Schema.safeParse(report([{ ...checked, signalFeedback: 'ok', signalFeedbackNote: 'x'.repeat(2001) }])).success, false);
    });

    test('requires complete item fields and forbids unexpected fields', () => {
        const { userNote: omitted, ...withoutUserNote } = checked;
        assert.equal(ReviewReport_Schema.safeParse(report([withoutUserNote])).success, false);
        assert.equal(ReviewReport_Schema.safeParse(report([{ ...checked, extra: true }])).success, false);
        assert.equal(ReviewReport_Schema.safeParse({ ...report([checked]), extra: true }).success, false);
        assert.equal(ReviewReport_Schema.safeParse(report([checked], { unknown: ['x'] })).success, false);
    });

    test('distinguishes skipped from withheld and rejects invented findings', () => {
        assert.equal(ReviewReport_Schema.safeParse(report([{ ...skipped, finding: 'withheld' }])).success, false);
        assert.equal(ReviewReport_Schema.safeParse(report([{ ...withheld, finding: 'skipped' }])).success, false);
        assert.equal(ReviewReport_Schema.safeParse(report([{ ...checked, finding: 'withheld' }])).success, false);
    });

    test('accepts a confirmed suspected finding but refuses impossible verdict/fix pairs', () => {
        const candidate = {
            ...checked,
            finding: 'suspected',
            userVerdict: 'confirmed',
            fixStatus: 'fixed',
            userNote: 'User-confirmed finding',
        };
        assert.equal(ReviewReport_Schema.safeParse(report([candidate])).success, true);
        assert.equal(
            ReviewReport_Schema.safeParse(report([{ ...candidate, userVerdict: 'false-positive' }])).success,
            false,
        );
        assert.equal(ReviewReport_Schema.safeParse(report([{ ...checked, userVerdict: 'confirmed' }])).success, false);
    });

    test('requires at least one field, unique signal IDs, and a valid context facet', () => {
        assert.equal(ReviewReport_Schema.safeParse(report([])).success, false);
        assert.equal(ReviewReport_Schema.safeParse(report([checked, checked])).success, false);
        assert.equal(ReviewReport_Schema.safeParse(report([], { languages: ['typescript'] })).success, true);
        assert.equal(ReviewReport_Schema.safeParse(report([], { languages: 12 })).success, false);
        assert.equal(ReviewReport_Schema.safeParse(report([], { languages: ['x'.repeat(129)] })).success, false);
        assert.equal(
            ReviewReport_Schema.safeParse(report([], { languages: Array(33).fill('typescript') })).success,
            false,
        );
        assert.equal(
            ReviewReport_Schema.safeParse(report([{ ...checked, userNote: 'x'.repeat(2001) }])).success,
            false,
        );
        assert.equal(ReviewReport_Schema.safeParse(report([{ ...checked, userNote: '  ' }])).success, false);
    });
});
