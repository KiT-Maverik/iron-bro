import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { SignalAuthoring_Schema, SignalProposalAuthoring_Schema } from './signalAuthoring.schema.js';

describe('signal and proposal creation contracts', () => {
    test('both attribution decisions are mandatory; named human reporter details are rejected', () => {
        for (const schema of [SignalAuthoring_Schema, SignalProposalAuthoring_Schema]) {
            for (const name of ['supportingPublications', 'reporter'] as const) {
                const field = schema.shape[name];
                assert.equal(field.safeParse(undefined).success, false, `${name} must not be omitted`);
                assert.equal(field.safeParse(null).success, true, `${name} must allow deliberate null`);
            }
            assert.equal(schema.shape.supportingPublications.safeParse([]).success, false);
            assert.equal(
                schema.shape.supportingPublications.safeParse(
                    schema === SignalAuthoring_Schema
                        ? ['00000000-0000-4000-8000-000000000044']
                        : [{ type: 'article', title: 'Research article', url: 'https://example.org/article' }],
                ).success,
                true,
            );
            assert.equal(
                schema.shape.reporter.safeParse({
                    firstName: 'Ada',
                    lastName: 'Lovelace',
                    linkedinId: 'ada-lovelace',
                }).success,
                false,
            );
        }
    });

    test('signal authoring requires both explicit decisions at full-object validation', () => {
        const base = {
            slug: 'noisy-ci-logs',
            category: 'ARC',
            areas: ['ci-cd'],
            name: 'Noisy CI logs',
            summary: 'Excessive CI output',
            source: 'human',
            problem: 'Oversized log output',
            consequences: 'Review becomes difficult',
            detection: 'Inspect CI logs',
            recommendations: 'Reduce unnecessary output',
            exceptions: 'Verbose diagnostics while debugging',
        };
        assert.equal(SignalAuthoring_Schema.safeParse(base).success, false);
        assert.equal(
            SignalAuthoring_Schema.safeParse({
                ...base,
                supportingPublications: null,
                reporter: null,
            }).success,
            true,
        );
        for (const forbidden of [
            { id: '00000000-0000-4000-8000-000000000001' },
            { index: 1 },
            { code: 'ARC-001' },
            { weight: 500 },
            { rating: 4.5 },
            { performanceScore: 22.5 },
            { category: 'architecture' },
        ]) {
            assert.equal(
                SignalAuthoring_Schema.safeParse({
                    ...base,
                    supportingPublications: null,
                    reporter: null,
                    ...forbidden,
                }).success,
                false,
                JSON.stringify(forbidden),
            );
        }
    });
});
