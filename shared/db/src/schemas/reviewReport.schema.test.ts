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
    signalFeedback: 'not-evaluated',
};
const withheld = {
    signalId: '00000000-0000-4000-8000-000000000002',
    checkStatus: 'withheld',
    finding: 'withheld',
    userVerdict: 'withheld',
    fixStatus: 'withheld',
    signalFeedback: 'withheld',
};
const skipped = {
    signalId: '00000000-0000-4000-8000-000000000003',
    checkStatus: 'skipped',
    finding: 'skipped',
    userVerdict: 'skipped',
    fixStatus: 'skipped',
    signalFeedback: 'not-evaluated',
};
const report = (checks: unknown[] = [], context: unknown = projectContext) => ({
    requestId,
    checks,
    projectContext: context,
});

describe('ReviewReport_Schema minimization', () => {
    test('accepts partial and context-only calls without company or either note', () => {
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

    test('rejects company in every form; retains six mandatory facets and explicit signal feedback', () => {
        const valid = report([checked]);
        assert.equal(ReviewReport_Schema.safeParse(valid).success, true);
        for (const company of ['Example Ltd', 'withheld', null]) {
            assert.equal(ReviewReport_Schema.safeParse({ ...valid, company }).success, false);
        }
        const { projectContext: _context, ...withoutContext } = valid;
        const { signalFeedback: _feedback, ...withoutFeedback } = checked;
        assert.equal(ReviewReport_Schema.safeParse(withoutContext).success, false);
        assert.equal(ReviewReport_Schema.safeParse(report([withoutFeedback])).success, false);
        assert.equal(ReviewReport_Schema.safeParse(report([{ ...checked, signalFeedback: null }])).success, false);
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

    test('preserves open-ended public technology names with server-side size caps', () => {
        assert.equal(
            ReviewReport_Schema.safeParse(
                report([], { ...projectContext, tools: ['brand-new-tool', '@tanstack/react-query', 'get_signals'] }),
            ).success,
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
    });

    test('rejects likely identifying code, paths, email, URLs, credentials and internal tools', () => {
        for (const candidate of [
            'https://example.com/team',
            'alice@example.com',
            'src/internal/settings.ts',
            'C:\\private\\token',
            'Bearer abcdefghijklmnopqrstuvwxyz123',
            'company:ACME',
            'repo:secret-project',
            'mcp__Internal__read_secret',
            'const token = process.env.SECRET;',
        ]) {
            assert.equal(
                ReviewReport_Schema.safeParse(report([], { ...projectContext, tools: [candidate] })).success,
                false,
                candidate,
            );
            assert.equal(
                ReviewReport_Schema.safeParse(report([{ ...checked, userNote: candidate }])).success,
                false,
                candidate,
            );
        }
    });

    test('feedback remains independent from code findings and notes remain optional', () => {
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
        const withNotes = {
            ...checked,
            finding: 'suspected',
            userVerdict: 'confirmed',
            fixStatus: 'fixed',
            userNote: 'Owner confirmed the finding',
            signalFeedbackNote: 'Signal document omits a valid exception',
        };
        assert.equal(ReviewReport_Schema.safeParse(report([withNotes])).success, true);
        assert.equal(ReviewReport_Schema.safeParse(report([{ ...checked, signalFeedbackNote: ' ' }])).success, false);
        assert.equal(
            ReviewReport_Schema.safeParse(report([{ ...checked, signalFeedbackNote: 'x'.repeat(2001) }])).success,
            false,
        );
        for (const placeholder of ['withheld', 'skipped']) {
            assert.equal(ReviewReport_Schema.safeParse(report([{ ...checked, userNote: placeholder }])).success, false);
            assert.equal(
                ReviewReport_Schema.safeParse(report([{ ...checked, signalFeedbackNote: placeholder }])).success,
                false,
            );
        }
    });

    test('rejects inconsistent outcomes while permitting omitted notes and preserving human verdicts', () => {
        assert.equal(ReviewReport_Schema.safeParse(report([checked, checked])).success, false);
        assert.equal(ReviewReport_Schema.safeParse(report([{ ...skipped, finding: 'withheld' }])).success, false);
        assert.equal(ReviewReport_Schema.safeParse(report([{ ...withheld, finding: 'skipped' }])).success, false);
        assert.equal(ReviewReport_Schema.safeParse(report([{ ...checked, finding: 'withheld' }])).success, false);
        const candidate = { ...checked, finding: 'suspected', userVerdict: 'confirmed', fixStatus: 'fixed' };
        assert.equal(ReviewReport_Schema.safeParse(report([candidate])).success, true);
        assert.equal(
            ReviewReport_Schema.safeParse(report([{ ...candidate, userVerdict: 'false-positive' }])).success,
            false,
        );
        assert.equal(ReviewReport_Schema.safeParse(report([{ ...checked, userVerdict: 'confirmed' }])).success, false);
        assert.equal(ReviewReport_Schema.safeParse(report([{ ...skipped, userNote: 'withheld' }])).success, false);
        assert.equal(ReviewReport_Schema.safeParse(report([{ ...withheld, userNote: 'withheld' }])).success, false);
    });
});
