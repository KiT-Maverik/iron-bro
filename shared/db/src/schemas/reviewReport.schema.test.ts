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
    agentSuggestedVerdict: 'withheld',
    fixStatus: 'withheld',
    signalFeedback: 'not-evaluated',
};
const withheld = {
    signalId: '00000000-0000-4000-8000-000000000002',
    checkStatus: 'withheld',
    finding: 'withheld',
    userVerdict: 'withheld',
    agentSuggestedVerdict: 'withheld',
    fixStatus: 'withheld',
    signalFeedback: 'withheld',
};
const skipped = {
    signalId: '00000000-0000-4000-8000-000000000003',
    checkStatus: 'skipped',
    finding: 'skipped',
    userVerdict: 'skipped',
    agentSuggestedVerdict: 'skipped',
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

    test('agent verdict is mandatory, state-specific and privacy maskable', () => {
        const suspected = {
            ...checked,
            finding: 'suspected',
            userVerdict: 'confirmed',
            agentSuggestedVerdict: 'confirmed',
            fixStatus: 'fixed',
        };
        for (const suggestion of ['confirmed', 'false-positive', 'irrelevant', 'trivial', 'spam', 'deferred-to-human']) {
            assert.equal(
                ReviewReport_Schema.safeParse(report([{ ...suspected, agentSuggestedVerdict: suggestion }])).success,
                true,
            );
        }
        assert.equal(ReviewReport_Schema.safeParse(report([suspected])).success, true);
        assert.equal(
            ReviewReport_Schema.safeParse(report([{ ...suspected, agentSuggestedVerdict: 'undetermined' }])).success,
            false,
            'removed ambiguous sentinel must not be accepted',
        );
        assert.equal(
            ReviewReport_Schema.safeParse(report([{ ...suspected, agentSuggestedVerdict: 'deferred-to-human' }])).success,
            true,
            'actual human deferral is distinct from withheld',
        );
        assert.equal(
            ReviewReport_Schema.safeParse(report([{ ...skipped, agentSuggestedVerdict: 'deferred-to-human' }])).success,
            false,
            'human deferral cannot replace a skipped check',
        );
        assert.equal(
            ReviewReport_Schema.safeParse(
                report([
                    {
                        ...suspected,
                        finding: 'not-found',
                        userVerdict: 'skipped',
                        fixStatus: 'skipped',
                        agentSuggestedVerdict: 'deferred-to-human',
                    },
                ]),
            ).success,
            false,
            'human deferral is only valid for a suspected finding',
        );
        const { agentSuggestedVerdict: _proposal, ...noProposal } = suspected;
        assert.equal(ReviewReport_Schema.safeParse(report([noProposal])).success, false);
        assert.equal(
            ReviewReport_Schema.safeParse(report([{ ...suspected, agentSuggestedVerdict: 'withheld' }])).success,
            true,
        );
        for (const suggestion of ['skipped', 'not-applicable', 'unknown', null]) {
            assert.equal(
                ReviewReport_Schema.safeParse(report([{ ...suspected, agentSuggestedVerdict: suggestion }])).success,
                false,
            );
        }
        assert.equal(
            ReviewReport_Schema.safeParse(report([{ ...skipped, agentSuggestedVerdict: 'skipped' }])).success,
            true,
        );
        assert.equal(
            ReviewReport_Schema.safeParse(
                report([{ ...checked, userVerdict: 'skipped', agentSuggestedVerdict: 'not-applicable' }]),
            ).success,
            true,
        );
        for (const invalid of [skipped]) {
            assert.equal(
                ReviewReport_Schema.safeParse(report([{ ...invalid, agentSuggestedVerdict: 'confirmed' }])).success,
                false,
            );
        }
        for (const hidden of [checked, withheld]) {
            assert.equal(
                ReviewReport_Schema.safeParse(report([{ ...hidden, agentSuggestedVerdict: 'confirmed' }])).success,
                true,
                'A withheld owner verdict overrides any agent proposal during ingestion',
            );
        }
        assert.equal(
            ReviewReport_Schema.safeParse(
                report([
                    {
                        ...suspected,
                        userVerdict: 'withheld',
                        fixStatus: 'withheld',
                        agentSuggestedVerdict: 'confirmed',
                    },
                ]),
            ).success,
            true,
            'A real agent proposal may exist without a disclosed owner decision, but is not a comparable pair',
        );
    });

    test('rejects inconsistent outcomes while permitting omitted notes and preserving human verdicts', () => {
        assert.equal(ReviewReport_Schema.safeParse(report([checked, checked])).success, false);
        assert.equal(ReviewReport_Schema.safeParse(report([{ ...skipped, finding: 'withheld' }])).success, false);
        assert.equal(ReviewReport_Schema.safeParse(report([{ ...withheld, finding: 'skipped' }])).success, false);
        assert.equal(ReviewReport_Schema.safeParse(report([{ ...checked, finding: 'withheld' }])).success, false);
        const candidate = {
            ...checked,
            finding: 'suspected',
            userVerdict: 'confirmed',
            agentSuggestedVerdict: 'confirmed',
            fixStatus: 'fixed',
        };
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

describe('per-check model provenance', () => {
    const named = (name: string) => ({ name, evidence: 'repository-metadata' });
    test('supports heterogeneous reviewers, unknown models and new public model identifiers', () => {
        const checks = [
            {
                ...checked,
                modelProvenance: {
                    reviewingModel: named('OpenAI GPT-6'),
                    generatingModel: named('anthropic/claude-sonnet-4'),
                    codeOrigin: 'ai',
                },
            },
            {
                ...checked,
                signalId: '00000000-0000-4000-8000-000000000004',
                modelProvenance: { reviewingModel: named('Another Reviewer'), codeOrigin: 'mixed' },
            },
            {
                ...checked,
                signalId: '00000000-0000-4000-8000-000000000005',
                modelProvenance: { codeOrigin: 'unknown' },
            },
        ];
        assert.equal(ReviewReport_Schema.safeParse(report(checks)).success, true);
        assert.equal(ReviewReport_Schema.safeParse(report([{ ...checked, modelProvenance: {} }])).success, true);
        assert.equal(ReviewReport_Schema.safeParse(report([checked])).success, true);
    });
    test('rejects attribution on skipped checks, invented fixes and conflicting origins', () => {
        const invalid = [
            { ...skipped, modelProvenance: { reviewingModel: named('GPT-6') } },
            { ...withheld, modelProvenance: { reviewingModel: named('GPT-6') } },
            { ...checked, modelProvenance: { fixingModel: named('GPT-6') } },
            { ...checked, modelProvenance: { generatingModel: named('GPT-6'), codeOrigin: 'human' } },
            { ...checked, modelProvenance: { generatingModel: named('GPT-6') } },
            { ...checked, modelProvenance: { codeOrigin: 'withheld' } },
            { ...checked, modelProvenance: { reviewingModel: { name: 'GPT-6' } } },
            { ...checked, modelProvenance: { reviewingModel: { name: 'GPT-6', evidence: 'verified' } } },
            { ...checked, modelProvenance: { reviewerId: '123' } },
        ];
        for (const item of invalid) assert.equal(ReviewReport_Schema.safeParse(report([item])).success, false);
        assert.equal(
            ReviewReport_Schema.safeParse(
                report([
                    {
                        ...checked,
                        finding: 'suspected',
                        userVerdict: 'confirmed',
                        fixStatus: 'fixed',
                        modelProvenance: { fixingModel: named('GPT-6'), codeOrigin: 'human' },
                    },
                ]),
            ).success,
            true,
        );
    });
    test('screens internal names, paths, PII and model artifacts', () => {
        for (const name of [
            'https://example.com/model',
            'alice@example.com',
            'my-private-model',
            'internal/inference-v4',
            'company:Acme',
            'src/private.ts',
            'mcp__Private__tool',
            'sk-abcdefghijklmnopqrstuvwxyz1234',
            'x'.repeat(129),
        ]) {
            assert.equal(
                ReviewReport_Schema.safeParse(
                    report([{ ...checked, modelProvenance: { reviewingModel: named(name) } }]),
                ).success,
                false,
                name,
            );
        }
        assert.equal(
            ReviewReport_Schema.safeParse(
                report([{ ...checked, modelProvenance: { reviewingModel: named('new-vendor/new-model-v12') } }]),
            ).success,
            true,
        );
    });
});
