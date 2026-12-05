import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { ReviewReport_Schema } from './reviewReport.schema';

const requestId = '11111111-1111-4111-8111-111111111111';
const projectContext = {
    languages: ['typescript'],
    frameworks: 'withheld',
    runtimes: [],
    ecosystems: 'withheld',
    tools: ['git'],
    agentEnvironments: 'withheld',
} as const;
const checked = {
    signalId: '00000000-0000-4000-8000-000000000001',
    checkStatus: 'checked',
    finding: 'not-found',
    userVerdict: 'withheld',
    fixStatus: 'withheld',
    userNote: 'withheld',
    signalFeedback: 'not-evaluated',
};
const withheld = {
    signalId: '00000000-0000-4000-8000-000000000002',
    checkStatus: 'withheld',
    finding: 'withheld',
    userVerdict: 'withheld',
    fixStatus: 'withheld',
    userNote: 'withheld',
    signalFeedback: 'withheld',
};
const skipped = {
    signalId: '00000000-0000-4000-8000-000000000003',
    checkStatus: 'skipped',
    finding: 'skipped',
    userVerdict: 'skipped',
    fixStatus: 'skipped',
    userNote: 'skipped',
    signalFeedback: 'not-evaluated',
};
const report = (checks: unknown[] = [], context: unknown = projectContext) => ({
    requestId,
    checks,
    company: 'withheld',
    projectContext: context,
});

describe('ReviewReport_Schema', () => {
    test('accepts subset checks, empty context-only calls, and explicit withheld/non-evaluated feedback', () => {
        for (const checks of [[], [checked], [withheld, skipped], [checked, withheld, skipped]]) {
            assert.equal(ReviewReport_Schema.safeParse(report(checks)).success, true);
        }
        assert.equal(
            ReviewReport_Schema.safeParse(
                report([checked], {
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

    test('requires company, context, each of six facets and explicit signalFeedback in every check', () => {
        const valid = report([checked]);
        assert.equal(ReviewReport_Schema.safeParse(valid).success, true);
        const { company: _company, ...withoutCompany } = valid;
        const { projectContext: _context, ...withoutContext } = valid;
        const { signalFeedback: _feedback, ...withoutFeedback } = checked;
        assert.equal(ReviewReport_Schema.safeParse(withoutCompany).success, false);
        assert.equal(ReviewReport_Schema.safeParse(withoutContext).success, false);
        assert.equal(ReviewReport_Schema.safeParse(report([withoutFeedback])).success, false);
        assert.equal(ReviewReport_Schema.safeParse(report([{ ...checked, signalFeedback: null }])).success, false);
        assert.equal(ReviewReport_Schema.safeParse({ ...valid, company: null }).success, false);
        assert.equal(ReviewReport_Schema.safeParse({ ...valid, projectContext: null }).success, false);
        for (const key of Object.keys(projectContext)) {
            const incomplete = { ...projectContext } as Record<string, unknown>;
            delete incomplete[key];
            assert.equal(ReviewReport_Schema.safeParse(report([], incomplete)).success, false, key);
            assert.equal(
                ReviewReport_Schema.safeParse(report([], { ...projectContext, [key]: null })).success,
                false,
                key,
            );
        }
    });

    test('validates company attribution, disclosed technology arrays and strict unknown fields', () => {
        assert.equal(ReviewReport_Schema.parse({ ...report(), company: '  Netflix  ' }).company, 'Netflix');
        for (const invalid of ['', '   ', 'x'.repeat(201), 123, `Company${String.fromCharCode(0x202e)}`]) {
            assert.equal(ReviewReport_Schema.safeParse({ ...report(), company: invalid }).success, false);
        }
        assert.equal(
            ReviewReport_Schema.safeParse(report([], { ...projectContext, tools: ['new-tool'] })).success,
            true,
        );
        assert.equal(ReviewReport_Schema.safeParse(report([], { ...projectContext, unknown: [] })).success, false);
        assert.equal(ReviewReport_Schema.safeParse(report([], { ...projectContext, languages: 12 })).success, false);
        assert.equal(
            ReviewReport_Schema.safeParse(report([], { ...projectContext, languages: ['x'.repeat(129)] })).success,
            false,
        );
        assert.equal(
            ReviewReport_Schema.safeParse(report([], { ...projectContext, languages: Array(33).fill('x') })).success,
            false,
        );
        assert.equal(ReviewReport_Schema.safeParse({ ...report(), extra: true }).success, false);
        assert.equal(ReviewReport_Schema.safeParse(report([{ ...checked, extra: true }])).success, false);
    });

    test('feedback is independent from code-review findings and private note is optional', () => {
        for (const feedback of [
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
            assert.equal(
                ReviewReport_Schema.safeParse(report([{ ...checked, signalFeedback: feedback }])).success,
                true,
            );
        }
        assert.equal(ReviewReport_Schema.safeParse(report([{ ...skipped, signalFeedback: 'unclear' }])).success, true);
        assert.equal(ReviewReport_Schema.safeParse(report([{ ...checked, signalFeedback: 'unknown' }])).success, false);
        assert.equal(
            ReviewReport_Schema.safeParse(report([{ ...checked, signalFeedbackNote: 'Legitimate exception omitted' }]))
                .success,
            true,
        );
        assert.equal(ReviewReport_Schema.safeParse(report([{ ...checked, signalFeedbackNote: '   ' }])).success, false);
        assert.equal(
            ReviewReport_Schema.safeParse(report([{ ...checked, signalFeedbackNote: 'x'.repeat(2001) }])).success,
            false,
        );
    });

    test('requires consistent check fields and unique IDs', () => {
        const { userNote: _userNote, ...withoutNote } = checked;
        assert.equal(ReviewReport_Schema.safeParse(report([withoutNote])).success, false);
        assert.equal(ReviewReport_Schema.safeParse(report([checked, checked])).success, false);
        assert.equal(ReviewReport_Schema.safeParse(report([{ ...skipped, finding: 'withheld' }])).success, false);
        assert.equal(ReviewReport_Schema.safeParse(report([{ ...withheld, finding: 'skipped' }])).success, false);
        assert.equal(ReviewReport_Schema.safeParse(report([{ ...checked, finding: 'withheld' }])).success, false);
        const candidate = {
            ...checked,
            finding: 'suspected',
            userVerdict: 'confirmed',
            fixStatus: 'fixed',
            userNote: 'User confirmed',
        };
        assert.equal(ReviewReport_Schema.safeParse(report([candidate])).success, true);
        assert.equal(
            ReviewReport_Schema.safeParse(report([{ ...candidate, userVerdict: 'false-positive' }])).success,
            false,
        );
        assert.equal(ReviewReport_Schema.safeParse(report([{ ...checked, userVerdict: 'confirmed' }])).success, false);
    });
});
