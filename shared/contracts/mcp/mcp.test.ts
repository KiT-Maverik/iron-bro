import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { z } from 'zod';

import { createReportRequiredError, signalConstraints } from '@iron-bro/db/safe';

import { AddSignal_Input_Schema, AddSignal_Validation_Schema } from './addSignal';
import { GetSignals_Input_Schema, GetSignals_Output_Schema } from './getSignals';
import { GetSignalsPremium_Input_Schema, GetSignalsPremium_Output_Schema } from './getSignalsPremium';
import { Report_Input_Schema, Report_Validation_Schema } from './report';
import { ReportRequired_Error_Schema } from './reportRequired';
import {
    CreateReporterProfile_Input_Schema,
    GetReporterProfile_Input_Schema,
    GetReporterProfile_Output_Schema,
    UpdateReporterProfile_Input_Schema,
} from './reporterProfile';
import { IRON_BRO_MCP_INSTRUCTIONS, MCP_TOOL_DEFINITIONS } from './tools';

const pendingId = '11111111-1111-4111-8111-111111111111';

const proposedSignal = {
    name: 'Excessively noisy CI logs',
    summary: 'Log volume hides useful diagnostics.',
    source: 'human',
    categories: ['ci'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: ['github-actions'],
    agentEnvironments: [],
    description: null,
    problem: 'Huge CI output obscures failures.',
    consequences: 'Agents lose context and time.',
    detection: 'Check CI job log sizes.',
    remediation: 'Reduce repetitive log output.',
    exceptions: 'Short-lived debug sessions.',
    supportingPublications: null,
    attributeToMyAccount: false,
} as const;

describe('MCP contract tools', () => {
    test('exports exactly seven tools with documented input and output fields', () => {
        assert.deepEqual(Object.keys(MCP_TOOL_DEFINITIONS).sort(), [
            'add_signal',
            'create_reporter_profile',
            'get_reporter_profile',
            'get_sets',
            'get_signals',
            'get_signals_premium',
            'report',
        ]);
        for (const tool of Object.values(MCP_TOOL_DEFINITIONS)) {
            assert.ok(tool.title.length > 5);
            assert.ok(tool.description.length > 40);
            assert.ok(tool.inputSchema.description?.length);
            assert.ok(tool.outputSchema.description?.length);

            for (const [name, field] of Object.entries(tool.inputSchema.shape)) {
                assert.ok(field.description?.length, `${tool.name} input field ${name} has no description`);
            }
            for (const [name, field] of Object.entries(tool.outputSchema.shape)) {
                assert.ok(field.description?.length, `${tool.name} output field ${name} has no description`);
            }
            const inputJsonSchema = z.toJSONSchema(tool.inputSchema, { io: 'input' });
            const outputJsonSchema = z.toJSONSchema(tool.outputSchema, { io: 'output' });
            assert.equal(inputJsonSchema.type, 'object');
            assert.equal(outputJsonSchema.type, 'object');
        }

        assert.match(IRON_BRO_MCP_INSTRUCTIONS, /false positives/i);
        assert.match(IRON_BRO_MCP_INSTRUCTIONS, /withheld/i);
    });

    test('get_signals cannot be used to assert user identity or premium entitlement', () => {
        // JSON-Schema tool inputs leave both filters optional; the backend rejects neither supplied.
        assert.equal(GetSignals_Input_Schema.safeParse({}).success, true);
        assert.equal(GetSignals_Input_Schema.safeParse({ setId: 'clean-code' }).success, true);
        assert.equal(
            GetSignals_Input_Schema.safeParse({
                category: 'ci',
                projectContext: { languages: ['brand-new-language'] },
                size: 10,
            }).success,
            true,
        );
        assert.equal(GetSignals_Input_Schema.safeParse({ category: 'ci', userId: pendingId }).success, false);
        assert.equal(GetSignals_Input_Schema.safeParse({ category: 'ci', isPremium: true }).success, false);
        assert.equal(GetSignals_Input_Schema.safeParse({ category: 'ci', size: 1000 }).success, false);
        assert.equal(GetSignals_Output_Schema.shape.isPremium.safeParse(false).success, true);
        assert.equal(GetSignals_Output_Schema.shape.isPremium.safeParse(true).success, false);
        assert.equal(GetSignalsPremium_Output_Schema.shape.isPremium.safeParse(true).success, true);
    });

    test('free and Premium share the primary category filter backed by DB taxonomy', () => {
        const categories = signalConstraints.categories.items.enum;
        assert.ok(categories.includes('architecture'));
        assert.ok(categories.includes('testing'));
        assert.ok(categories.includes('ci'));
        for (const value of [
            'ai-engineering',
            'api',
            'backend',
            'database',
            'cloud',
            'performance',
            'observability',
            'reliability',
            'accessibility',
            'mobile',
            'data-engineering',
            'other',
        ]) {
            assert.equal((categories as readonly string[]).includes(value), true, `Missing category ${value}`);
        }
        for (const retired of ['context', 'mcp', 'skills']) {
            assert.equal((categories as readonly string[]).includes(retired), false, `Retired category ${retired}`);
        }
        assert.equal(categories.length, 24);

        for (const schema of [GetSignals_Input_Schema, GetSignalsPremium_Input_Schema]) {
            assert.equal(schema.safeParse({}).success, true);
            assert.equal(schema.safeParse({ setId: 'clean-code' }).success, true);
            assert.equal(schema.safeParse({ setId: 'clean-code', category: 'ci' }).success, true);
            assert.equal(
                schema.safeParse({
                    category: 'ai-engineering',
                    architectureStyles: ['microservices', 'event-driven'],
                    projectContext: { languages: ['typescript'], frameworks: ['nextjs'] },
                    size: 10,
                    cursor: undefined,
                }).success,
                true,
            );
            assert.equal(schema.parse({ category: 'ci' }).size, 10);
            for (const category of categories) {
                assert.equal(schema.safeParse({ category }).success, true);
            }
            for (const category of [[], ['ci'], ['ci', 'testing'], null, 'unsupported-category']) {
                assert.equal(schema.safeParse({ category }).success, false);
            }
            assert.equal(schema.safeParse({ categories: ['ci'] }).success, false);
            for (const size of [0, 11, 10000, 1.5]) {
                assert.equal(schema.safeParse({ category: 'ci', size }).success, false);
            }
            assert.equal(schema.safeParse({ category: 'ci', exclude: ['CI-001'] }).success, false);
            assert.equal(schema.safeParse({ category: 'ci', architectureStyles: [] }).success, false);
            assert.equal(schema.safeParse({ category: 'ci', architectureStyles: ['other'] }).success, true);
            assert.equal(
                schema.safeParse({ category: 'ci', architectureStyles: ['new-architecture-style'] }).success,
                true,
            );
            const json = z.toJSONSchema(schema, { io: 'input' });
            const properties = json.properties as Record<string, Record<string, unknown>>;
            assert.equal(json.required?.includes('category') ?? false, false);
            assert.equal(properties.setId.type, 'string');
            assert.equal(properties.category.type, 'string');
            assert.deepEqual(properties.category.enum, [...categories]);
            assert.equal(properties.size.maximum, 10);
            assert.equal(properties.cursor.type, 'string');
            const styleJson = properties.architectureStyles;
            assert.equal(styleJson.type, 'array');
            assert.ok(String(styleJson.description).includes('Optional architecture applicability filter'));
            assert.equal((styleJson.items as { type: string }).type, 'string');
        }
    });

    test('add_signal requires explicit attribution decisions and rejects moderation fields', () => {
        const valid = { ...proposedSignal };
        assert.equal(AddSignal_Input_Schema.safeParse(valid).success, true);
        assert.equal(AddSignal_Validation_Schema.safeParse(valid).success, true);
        const styled = { ...valid, architectureStyles: ['microservices', 'event-driven'] };
        assert.equal(AddSignal_Input_Schema.safeParse(styled).success, true);
        assert.equal(AddSignal_Validation_Schema.safeParse(styled).success, true);
        assert.equal(AddSignal_Input_Schema.safeParse({ ...valid, architectureStyles: ['agnostic'] }).success, true);
        assert.equal(AddSignal_Input_Schema.safeParse({ ...valid, architectureStyles: ['other'] }).success, true);
        assert.equal(AddSignal_Input_Schema.safeParse({ ...valid, architectureStyles: [123] }).success, false);
        const { attributeToMyAccount: _consent, ...withoutConsent } = valid;
        assert.equal(AddSignal_Input_Schema.safeParse(withoutConsent).success, false);
        assert.equal(AddSignal_Validation_Schema.safeParse(withoutConsent).success, false);
        assert.equal(AddSignal_Input_Schema.safeParse({ ...valid, reporter: null }).success, false);
        assert.equal(AddSignal_Input_Schema.safeParse({ ...valid, reporterUserId: pendingId }).success, false);
        assert.equal(AddSignal_Input_Schema.safeParse({ ...valid, attributeToMyAccount: true }).success, true);
        const { supportingPublications: _publications, ...noPublications } = valid;
        assert.equal(AddSignal_Input_Schema.safeParse(noPublications).success, false);
        assert.equal(AddSignal_Input_Schema.safeParse({ ...valid, supportingPublications: [] }).success, false);
        assert.equal(AddSignal_Input_Schema.safeParse({ ...valid, submittedByUserId: pendingId }).success, false);
        assert.equal(AddSignal_Input_Schema.safeParse({ ...valid, status: 'approved' }).success, false);
        assert.equal(AddSignal_Input_Schema.safeParse({ ...valid, approvedSignalId: 'CI-001' }).success, false);
    });

    test('reporter profile tools use explicit consent and never accept caller-supplied IDs', () => {
        const profile = {
            firstName: 'Ada',
            lastName: 'Lovelace',
            linkedinId: 'ada-lovelace',
            showOnLeaderboard: false,
        };
        assert.equal(GetReporterProfile_Input_Schema.safeParse({}).success, true);
        assert.equal(GetReporterProfile_Input_Schema.safeParse({ userId: pendingId }).success, false);
        assert.equal(CreateReporterProfile_Input_Schema.safeParse(profile).success, true);
        assert.equal(CreateReporterProfile_Input_Schema.safeParse({ ...profile, userId: pendingId }).success, false);
        assert.equal(
            CreateReporterProfile_Input_Schema.safeParse({ ...profile, reporterUserId: pendingId }).success,
            false,
        );
        assert.equal(
            CreateReporterProfile_Input_Schema.safeParse({ ...profile, showOnLeaderboard: undefined }).success,
            false,
        );
        assert.equal(
            CreateReporterProfile_Input_Schema.safeParse({
                ...profile,
                linkedinId: 'https://linkedin.com/company/iron-bro',
            }).success,
            false,
        );
        assert.equal(
            CreateReporterProfile_Input_Schema.safeParse({ ...profile, linkedinId: '../evil' }).success,
            false,
        );
        assert.equal(
            CreateReporterProfile_Input_Schema.safeParse({
                ...profile,
                linkedinUrl: 'https://linkedin.com/in/ada-lovelace',
            }).success,
            false,
        );
        assert.equal(
            CreateReporterProfile_Input_Schema.safeParse({
                ...profile,
                firstName: `Ada${String.fromCharCode(0x202e)}`,
            }).success,
            false,
        );
        assert.equal(GetReporterProfile_Output_Schema.safeParse({ exists: false, profile: null }).success, true);
        assert.equal(GetReporterProfile_Output_Schema.safeParse({ exists: true, profile }).success, true);
        assert.equal(
            GetReporterProfile_Output_Schema.safeParse({ exists: true, profile: { ...profile, userId: pendingId } })
                .success,
            false,
        );
        assert.equal(UpdateReporterProfile_Input_Schema.safeParse({}).success, false);
        assert.equal(UpdateReporterProfile_Input_Schema.safeParse({ showOnLeaderboard: true }).success, true);
        assert.equal(UpdateReporterProfile_Input_Schema.safeParse({ userId: pendingId }).success, false);
    });

    test('get_signals always reports profile presence on both successful tiers', () => {
        const base = {
            requestId: pendingId,
            signals: [],
            pagination: { totalMatches: 0, hasMore: false, nextCursor: null },
        };
        assert.equal(GetSignals_Output_Schema.safeParse({ ...base, isPremium: false }).success, false);
        assert.equal(
            GetSignals_Output_Schema.safeParse({ ...base, isPremium: false, hasReporterProfile: false }).success,
            true,
        );
        assert.equal(
            GetSignals_Output_Schema.safeParse({ ...base, isPremium: false, hasReporterProfile: true }).success,
            true,
        );
        assert.equal(GetSignalsPremium_Output_Schema.safeParse({ ...base, isPremium: true }).success, false);
        assert.equal(
            GetSignalsPremium_Output_Schema.safeParse({ ...base, isPremium: true, hasReporterProfile: true }).success,
            true,
        );
    });

    test('report accepts partial or withheld information but preserves DB cross-field validation', () => {
        const companyOnly = {
            requestId: pendingId,
            company: 'withheld',
            checks: [],
            projectContext: {},
        };
        assert.equal(Report_Input_Schema.safeParse(companyOnly).success, true);
        assert.equal(Report_Validation_Schema.safeParse(companyOnly).success, true);

        const inconsistent = {
            ...companyOnly,
            checks: [
                {
                    signalId: 'CI-001',
                    checkStatus: 'skipped',
                    finding: 'suspected',
                    userVerdict: 'confirmed',
                    fixStatus: 'fixed',
                    userNote: 'claimed check',
                },
            ],
        };
        assert.equal(Report_Input_Schema.safeParse(inconsistent).success, true);
        assert.equal(Report_Validation_Schema.safeParse(inconsistent).success, false);
        assert.equal(Report_Input_Schema.safeParse({ ...companyOnly, userId: pendingId }).success, false);
    });

    test('report publicly exposes optional signal-quality enum and private note', () => {
        const check = {
            signalId: 'CI-001',
            checkStatus: 'checked',
            finding: 'not-found',
            userVerdict: 'withheld',
            fixStatus: 'withheld',
            userNote: 'withheld',
        };
        const base = { requestId: pendingId, checks: [check], projectContext: {} };
        assert.equal(Report_Input_Schema.safeParse(base).success, true);
        const withFeedback = {
            ...base,
            checks: [{ ...check, signalFeedback: 'ai-slop', signalFeedbackNote: 'Unverifiable claim' }],
        };
        assert.equal(Report_Input_Schema.safeParse(withFeedback).success, true);
        assert.equal(Report_Validation_Schema.safeParse(withFeedback).success, true);
        assert.equal(
            Report_Validation_Schema.safeParse({
                ...base,
                checks: [{ ...check, signalFeedback: 'incorrect-classification' }],
            }).success,
            true,
        );
        assert.equal(
            Report_Input_Schema.safeParse({ ...base, checks: [{ ...check, signalFeedback: 'unrecognized' }] }).success,
            false,
        );
        assert.equal(
            Report_Validation_Schema.safeParse({ ...base, checks: [{ ...check, signalFeedbackNote: 'orphan note' }] })
                .success,
            false,
        );
        const item = z.toJSONSchema(Report_Input_Schema.shape.checks.element, { io: 'input' });
        const properties = item.properties as Record<string, { enum?: string[] }>;
        assert.deepEqual(properties.signalFeedback.enum, [
            'ok',
            'incorrect',
            'incorrect-classification',
            'incomplete',
            'unclear',
            'duplicate',
            'ai-slop',
            'not-evaluated',
            'withheld',
        ]);
        assert.equal(item.required?.includes('signalFeedback'), false);
        assert.equal(item.required?.includes('signalFeedbackNote'), false);
    });

    test('REPORT_REQUIRED error schema matches the canonical DB safe error formatter', () => {
        const error = createReportRequiredError({
            requestId: pendingId,
            totalChecks: 1,
            pendingChecks: [{ signalId: 'CI-001', name: 'Noisy CI', summary: 'Check oversized logs' }],
            missingProjectContext: ['languages', 'agentEnvironments'],
            missingCompany: true,
            hasReporterProfile: false,
        });
        assert.equal(ReportRequired_Error_Schema.safeParse(error).success, true);
        assert.equal(error.hasReporterProfile, false);
        const { hasReporterProfile: _status, ...withoutStatus } = error;
        assert.equal(ReportRequired_Error_Schema.safeParse(withoutStatus).success, false);
        assert.equal(error.nextAction.tool, 'report');
    });
});

describe('curated signal sets', () => {
    test('both review tiers accept a cross-category set ID without a category', () => {
        assert.equal(GetSignals_Input_Schema.safeParse({ setId: 'clean-code' }).success, true);
        assert.equal(GetSignalsPremium_Input_Schema.safeParse({ setId: 'clean-code' }).success, true);
        assert.equal(GetSignals_Input_Schema.safeParse({ setId: '' }).success, false);
        assert.equal(GetSignals_Input_Schema.safeParse({ setId: 'x'.repeat(129) }).success, false);
    });
});
