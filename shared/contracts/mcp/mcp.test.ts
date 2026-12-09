import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { z } from 'zod';

import { createReportRequiredError, signalConstraints } from '@iron-bro/db/safe';
import { ReportApi_Request_Schema } from '../api/mcp';

import { AddSignal_Input_Schema, AddSignal_Validation_Schema } from './addSignal';
import { McpSignal_Schema } from './common';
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
import {
    GetReviewSignals_Input_Schema,
    StartReview_Input_Schema,
    NextBatch_Input_Schema,
    GetCurrentReviewSession_Input_Schema,
    GetPendingSignals_Input_Schema,
    CloseReview_Input_Schema,
} from './reviewSessions';
import { GetSampledSignals_Input_Schema } from './getSampledSignals';

const pendingId = '11111111-1111-4111-8111-111111111111';
const deliveryKey = '22222222-2222-4222-8222-222222222222';

const proposedSignal = {
    name: 'Excessively noisy CI logs',
    summary: 'Log volume hides useful diagnostics.',
    source: 'human',
    category: 'EFC',
    areas: ['ci-cd'],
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
    recommendations: 'Reduce repetitive log output.',
    exceptions: 'Short-lived debug sessions.',
    supportingPublications: null,
    attributeToMyAccount: false,
} as const;

describe('MCP contract tools', () => {
    test('exports the available MCP tools with documented input and output fields', () => {
        assert.deepEqual(Object.keys(MCP_TOOL_DEFINITIONS).sort(), [
            'add_signal',
            'close_review',
            'create_reporter_profile',
            'create_review_ci_token',
            'create_web_login_code',
            'delete_private_set',
            'get_current_review_session',
            'get_pending_signals',
            'get_private_sets',
            'get_reporter_profile',
            'get_review_profiles',
            'get_review_session',
            'get_sets',
            'get_thresholds',
            'next_batch',
            'propose_signal_publication',
            'report',
            'revoke_review_ci_token',
            'save_private_set',
            'save_review_profile',
            'set_thresholds',
            'start_review',
            'submit_feedback',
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

        assert.match(IRON_BRO_MCP_INSTRUCTIONS, /false positives|contextual engineering/i);
        assert.match(IRON_BRO_MCP_INSTRUCTIONS, /withheld/i);
    });

    test('get_signals cannot be used to assert user identity or premium entitlement', () => {
        // JSON-Schema tool inputs leave both filters optional; the backend rejects neither supplied.
        assert.equal(GetSignals_Input_Schema.safeParse({}).success, false);
        assert.equal(GetSignals_Input_Schema.safeParse({ idempotencyKey: deliveryKey }).success, true);
        assert.equal(
            GetSignals_Input_Schema.safeParse({ idempotencyKey: 'not-a-uuid', category: 'SEC' }).success,
            false,
        );
        assert.equal(
            GetSignals_Input_Schema.safeParse({
                idempotencyKey: deliveryKey,
                setId: '00000000-0000-4000-8000-000000000044',
            }).success,
            true,
        );
        assert.equal(
            GetSignals_Input_Schema.safeParse({
                idempotencyKey: deliveryKey,
                category: 'EFC',
                projectContext: { languages: ['brand-new-language'] },
                size: 10,
            }).success,
            true,
        );
        assert.equal(
            GetSignals_Input_Schema.safeParse({ idempotencyKey: deliveryKey, category: 'EFC', userId: pendingId })
                .success,
            false,
        );
        assert.equal(
            GetSignals_Input_Schema.safeParse({ idempotencyKey: deliveryKey, category: 'EFC', isPremium: true })
                .success,
            false,
        );
        assert.equal(
            GetSignals_Input_Schema.safeParse({ idempotencyKey: deliveryKey, category: 'EFC', size: 1000 }).success,
            false,
        );
        assert.equal(GetSignals_Output_Schema.shape.isPremium.safeParse(false).success, true);
        assert.equal(GetSignals_Output_Schema.shape.isPremium.safeParse(true).success, false);
        assert.equal(GetSignalsPremium_Output_Schema.shape.isPremium.safeParse(true).success, true);
    });

    test('all three delivery tools accept an exact UUID signalId and reject non-UUID identifiers', () => {
        for (const schema of [GetSignals_Input_Schema, GetSignalsPremium_Input_Schema, GetReviewSignals_Input_Schema]) {
            const extras = schema === GetReviewSignals_Input_Schema ? { reviewSessionId: 'new' } : {};
            const input = { ...extras, signalId: pendingId, idempotencyKey: deliveryKey, size: 1 };
            assert.equal(schema.safeParse(input).success, true);
            assert.equal(schema.safeParse({ ...input, signalId: 'not-a-uuid' }).success, false);
            assert.equal(schema.safeParse({ ...input, signalId: null }).success, false);
        }
    });

    test('free and premium accept one category and optional review area', () => {
        const categories = signalConstraints.category.enum;
        const areas = signalConstraints.areas.items.enum;
        assert.equal(categories.length, 13);
        assert.equal(areas.length, 23);
        for (const schema of [GetSignals_Input_Schema, GetSignalsPremium_Input_Schema]) {
            assert.equal(schema.safeParse({ idempotencyKey: deliveryKey }).success, true);
            assert.equal(
                schema.safeParse({ idempotencyKey: deliveryKey, setId: '00000000-0000-4000-8000-000000000044' })
                    .success,
                true,
            );
            assert.equal(schema.safeParse({ idempotencyKey: deliveryKey, area: 'mcp' }).success, true);
            assert.equal(
                schema.safeParse({
                    idempotencyKey: deliveryKey,
                    category: 'ARC',
                    area: 'frontend',
                    setId: '00000000-0000-4000-8000-000000000044',
                }).success,
                true,
            );
            for (const category of categories)
                assert.equal(schema.safeParse({ idempotencyKey: deliveryKey, category }).success, true);
            for (const area of areas)
                assert.equal(schema.safeParse({ idempotencyKey: deliveryKey, area }).success, true);
            for (const invalid of [[], ['security'], 'frontend', null, 'unknown']) {
                assert.equal(schema.safeParse({ idempotencyKey: deliveryKey, category: invalid }).success, false);
            }
            for (const invalid of [[], ['mcp'], 'ai-engineering', null, 'unknown']) {
                assert.equal(schema.safeParse({ idempotencyKey: deliveryKey, area: invalid }).success, false);
            }
            assert.equal(
                schema.safeParse({ idempotencyKey: deliveryKey, categories: ['architecture'] }).success,
                false,
            );
            assert.equal(
                schema.safeParse({ idempotencyKey: deliveryKey, category: 'ARC', size: 10000 }).success,
                false,
            );
            assert.equal(
                schema.safeParse({ idempotencyKey: deliveryKey, category: 'ARC', exclude: ['AR-001'] }).success,
                false,
            );
            assert.equal(
                schema.safeParse({ idempotencyKey: deliveryKey, category: 'ARC', architectureStyles: [] }).success,
                true,
            );
            assert.equal(
                schema.safeParse({ idempotencyKey: deliveryKey, category: 'ARC', architectureStyles: ['other'] })
                    .success,
                true,
            );
            const json = z.toJSONSchema(schema, { io: 'input' });
            const properties = json.properties as Record<string, Record<string, unknown>>;
            assert.equal(properties.category.type, 'string');
            assert.equal(properties.area.type, 'string');
            assert.deepEqual(properties.category.enum, [...categories]);
            assert.deepEqual(properties.area.enum, [...areas]);
            assert.equal(json.required?.includes('idempotencyKey') ?? false, true);
            assert.equal(json.required?.includes('category') ?? false, false);
            assert.equal(json.required?.includes('area') ?? false, false);
            assert.equal(properties.size.maximum, 10);
        }
    });

    test('add_signal requires explicit attribution decisions and rejects moderation fields', () => {
        assert.equal(Object.hasOwn(McpSignal_Schema.shape, 'recommendations'), true);
        assert.equal(Object.hasOwn(McpSignal_Schema.shape, 'remediation'), false);
        assert.equal(Object.hasOwn(AddSignal_Input_Schema.shape, 'recommendations'), true);
        assert.equal(Object.hasOwn(AddSignal_Input_Schema.shape, 'remediation'), false);
        const valid = { ...proposedSignal };
        assert.equal(AddSignal_Input_Schema.safeParse({ ...valid, category: undefined }).success, false);
        assert.equal(AddSignal_Input_Schema.safeParse({ ...valid, category: 'frontend' }).success, false);
        assert.equal(AddSignal_Input_Schema.safeParse({ ...valid, areas: [] }).success, false);
        assert.equal(AddSignal_Input_Schema.safeParse({ ...valid, areas: ['does-not-exist'] }).success, false);
        assert.equal(AddSignal_Input_Schema.safeParse({ ...valid, categories: ['ci'] }).success, false);
        assert.equal(AddSignal_Input_Schema.safeParse(valid).success, true);
        assert.equal(AddSignal_Input_Schema.safeParse({ ...valid, recommendations: undefined }).success, false);
        assert.equal(
            AddSignal_Input_Schema.safeParse({ ...valid, recommendations: undefined, remediation: 'legacy' }).success,
            false,
        );
        assert.equal(AddSignal_Validation_Schema.safeParse(valid).success, true);
        assert.equal(
            AddSignal_Validation_Schema.safeParse({ ...valid, areas: ['cross-cutting', 'ci-cd'] }).success,
            false,
        );
        assert.equal(AddSignal_Validation_Schema.safeParse({ ...valid, areas: ['ci-cd', 'ci-cd'] }).success, false);
        assert.equal(AddSignal_Validation_Schema.safeParse({ ...valid, areas: ['cross-cutting'] }).success, true);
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
        assert.equal(
            AddSignal_Input_Schema.safeParse({ ...valid, approvedSignalId: '00000000-0000-4000-8000-000000000001' })
                .success,
            false,
        );
        assert.equal(AddSignal_Input_Schema.safeParse({ ...valid, id: pendingId }).success, false);
        assert.equal(AddSignal_Input_Schema.safeParse({ ...valid, index: 1 }).success, false);
        assert.equal(AddSignal_Input_Schema.safeParse({ ...valid, code: 'EFC-001' }).success, false);
        assert.equal(AddSignal_Validation_Schema.safeParse({ ...valid, index: 1 }).success, false);
        assert.equal(AddSignal_Input_Schema.safeParse({ ...valid, category: 'engineering-efficiency' }).success, false);
    });

    test('reporter MCP permits pseudonyms only and never accepts personal identity or account IDs', () => {
        const persona = { displayName: 'Iron Bro Alpha', identityType: 'iron-bro' };
        assert.equal(GetReporterProfile_Input_Schema.safeParse({}).success, true);
        assert.equal(GetReporterProfile_Input_Schema.safeParse({ userId: pendingId }).success, false);
        assert.equal(CreateReporterProfile_Input_Schema.safeParse({}).success, true);
        assert.equal(CreateReporterProfile_Input_Schema.safeParse(persona).success, true);
        assert.equal(GetReporterProfile_Output_Schema.safeParse({ exists: true, profile: persona }).success, true);
        assert.equal(GetReporterProfile_Output_Schema.safeParse({ exists: false, profile: null }).success, true);
        for (const forbidden of [
            'firstName',
            'lastName',
            'linkedinId',
            'linkedinUrl',
            'showOnLeaderboard',
            'userId',
            'reporterUserId',
            'personalIdentityConsentAt',
        ]) {
            assert.equal(
                CreateReporterProfile_Input_Schema.safeParse({ ...persona, [forbidden]: 'private' }).success,
                false,
                forbidden,
            );
            assert.equal(
                GetReporterProfile_Output_Schema.safeParse({
                    exists: true,
                    profile: { ...persona, [forbidden]: 'private' },
                }).success,
                false,
                forbidden,
            );
            assert.equal(
                UpdateReporterProfile_Input_Schema.safeParse({ [forbidden]: 'private' }).success,
                false,
                forbidden,
            );
        }
        assert.equal(UpdateReporterProfile_Input_Schema.safeParse({}).success, false);
        assert.equal(UpdateReporterProfile_Input_Schema.safeParse({ displayName: 'Meatbag Two' }).success, true);
        assert.equal(
            UpdateReporterProfile_Input_Schema.safeParse({ identityType: 'real-human-verified' }).success,
            false,
        );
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

    test('report requires every disclosure even for partial/zero-check calls', () => {
        const context = {
            languages: ['typescript'],
            frameworks: 'withheld',
            runtimes: [],
            ecosystems: 'withheld',
            tools: 'withheld',
            agentEnvironments: 'withheld',
        };
        const check = {
            signalId: '00000000-0000-4000-8000-000000000001',
            checkStatus: 'checked',
            finding: 'not-found',
            userVerdict: 'withheld',
            fixStatus: 'withheld',
            signalFeedback: 'not-evaluated',
        };
        const base = { requestId: pendingId, checks: [check], projectContext: context };
        for (const schema of [Report_Input_Schema, Report_Validation_Schema, ReportApi_Request_Schema]) {
            assert.equal(schema.safeParse(base).success, true);
            assert.equal(schema.safeParse({ ...base, checks: [] }).success, true);
            assert.equal(schema.safeParse({ ...base, company: 'ACME' }).success, false);
            assert.equal(schema.safeParse({ ...base, projectContext: null }).success, false);
            const { projectContext: _context, ...withoutContext } = base;
            const suspected = {
                ...check,
                finding: 'suspected',
                userVerdict: 'fix-now',
                fixStatus: 'deferred',
                agentSuggestedVerdict: 'fix-now',
            };
            const { agentSuggestedVerdict: _proposal, ...withoutAgent } = suspected;
            const { signalFeedback: _ignored, ...withoutFeedback } = check;
            assert.equal(schema.safeParse(withoutContext).success, false);
            assert.equal(schema.safeParse({ ...base, checks: [withoutFeedback] }).success, false);
            assert.equal(
                schema.safeParse({ ...base, checks: [withoutAgent] }).success,
                schema !== Report_Validation_Schema,
            );
            for (const key of Object.keys(context)) {
                const incomplete = { ...context } as Record<string, unknown>;
                delete incomplete[key];
                assert.equal(schema.safeParse({ ...base, projectContext: incomplete }).success, false);
            }
            assert.equal(schema.safeParse({ ...base, userId: pendingId }).success, false);
        }
        assert.equal(
            Report_Input_Schema.safeParse({
                ...base,
                checks: [{ ...check, checkStatus: 'skipped', finding: 'suspected' }],
            }).success,
            true,
        );
        assert.equal(
            Report_Validation_Schema.safeParse({
                ...base,
                checks: [{ ...check, checkStatus: 'skipped', finding: 'suspected' }],
            }).success,
            false,
        );
    });

    test('MCP JSON Schema agrees with runtime schema: mandatory feedback and all six facets', () => {
        const json = z.toJSONSchema(Report_Input_Schema, { io: 'input' });
        assert.deepEqual(new Set(json.required), new Set(['requestId', 'checks', 'projectContext']));
        const contextSchema = json.properties?.projectContext as { required?: string[] };
        assert.deepEqual(
            new Set(contextSchema.required),
            new Set(['languages', 'frameworks', 'runtimes', 'ecosystems', 'tools', 'agentEnvironments']),
        );
        const item = z.toJSONSchema(Report_Input_Schema.shape.checks.element, { io: 'input' });
        assert.deepEqual(
            new Set(item.required),
            new Set(['signalId', 'checkStatus', 'finding', 'userVerdict', 'fixStatus', 'signalFeedback']),
        );
        const properties = item.properties as Record<string, { enum?: string[]; description?: string }>;
        assert.deepEqual(properties.agentSuggestedVerdict.enum, ['fix-now', 'put-in-backlog', 'too-expensive-to-fix']);
        assert.match(properties.agentSuggestedVerdict.description ?? '', /Do not copy/);
        assert.match(
            properties.agentSuggestedVerdict.description ?? '',
            /disagreements with a positive agent recommendation/,
        );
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
        assert.equal('signalFeedbackNote' in properties, false);
        assert.equal('userNote' in properties, false);
        const allRequired = {
            requestId: pendingId,
            checks: [
                {
                    signalId: '00000000-0000-4000-8000-000000000001',
                    checkStatus: 'skipped',
                    finding: 'skipped',
                    userVerdict: 'skipped',
                    fixStatus: 'skipped',
                    signalFeedback: 'withheld',
                },
            ],
            projectContext: Object.fromEntries(
                ['languages', 'frameworks', 'runtimes', 'ecosystems', 'tools', 'agentEnvironments'].map((key) => [
                    key,
                    'withheld',
                ]),
            ),
        };
        assert.equal(Report_Input_Schema.safeParse(allRequired).success, true);
        assert.equal(Report_Validation_Schema.safeParse(allRequired).success, true);
        for (const field of ['userNote', 'signalFeedbackNote']) {
            const obsolete = { ...allRequired, checks: [{ ...allRequired.checks[0], [field]: 'old note' }] };
            assert.equal(Report_Input_Schema.safeParse(obsolete).success, false);
            assert.equal(Report_Validation_Schema.safeParse(obsolete).success, false);
        }
        assert.equal(ReportApi_Request_Schema, Report_Input_Schema);
    });

    test('REPORT_REQUIRED error schema matches the canonical DB safe error formatter', () => {
        const error = createReportRequiredError({
            requestId: pendingId,
            totalChecks: 1,
            pendingChecks: [
                { signalId: '00000000-0000-4000-8000-000000000001', name: 'Noisy CI', summary: 'Check oversized logs' },
            ],
            missingProjectContext: ['languages', 'agentEnvironments'],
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
        assert.equal(
            GetSignals_Input_Schema.safeParse({
                idempotencyKey: deliveryKey,
                setId: '00000000-0000-4000-8000-000000000044',
            }).success,
            true,
        );
        assert.equal(
            GetSignalsPremium_Input_Schema.safeParse({
                idempotencyKey: deliveryKey,
                setId: '00000000-0000-4000-8000-000000000044',
            }).success,
            true,
        );
        assert.equal(GetSignals_Input_Schema.safeParse({ idempotencyKey: deliveryKey, setId: '' }).success, false);
        assert.equal(
            GetSignals_Input_Schema.safeParse({ idempotencyKey: deliveryKey, setId: 'x'.repeat(129) }).success,
            false,
        );
    });
});

describe('retry-safe issuance contracts', () => {
    test('each tool requires a UUID, including new reviews and sampled requests', () => {
        for (const schema of [
            GetSignals_Input_Schema,
            GetSignalsPremium_Input_Schema,
            GetReviewSignals_Input_Schema,
            GetSampledSignals_Input_Schema,
        ]) {
            const reviewScoped = schema === GetReviewSignals_Input_Schema || schema === GetSampledSignals_Input_Schema;
            const base = { category: 'SEC', ...(reviewScoped ? { reviewSessionId: 'new' } : {}) };
            assert.equal(schema.safeParse(base).success, false);
            assert.equal(schema.safeParse({ ...base, idempotencyKey: deliveryKey }).success, true);
            assert.equal(schema.safeParse({ ...base, idempotencyKey: 'invalid' }).success, false);
        }
    });
});

describe('review-first strict wire semantics', () => {
    test('frozen batch size enumeration and no repeated cursor or batch size on next', () => {
        for (const batchSize of [10, 20, 30, 40, 50])
            assert.equal(
                StartReview_Input_Schema.safeParse({ category: 'SEC', idempotencyKey: deliveryKey, batchSize }).success,
                true,
            );
        for (const batchSize of [1, 5, 11, 60, 100])
            assert.equal(
                StartReview_Input_Schema.safeParse({ category: 'SEC', idempotencyKey: deliveryKey, batchSize }).success,
                false,
            );
        assert.equal(
            StartReview_Input_Schema.safeParse({ category: 'SEC', idempotencyKey: deliveryKey, parallelAgents: 10 })
                .success,
            true,
        );
        assert.equal(
            StartReview_Input_Schema.safeParse({ category: 'SEC', idempotencyKey: deliveryKey, parallelAgents: 65 })
                .success,
            false,
        );
        assert.equal(
            NextBatch_Input_Schema.safeParse({ reviewSessionId: pendingId, idempotencyKey: deliveryKey }).success,
            true,
        );
        assert.equal(
            NextBatch_Input_Schema.safeParse({ reviewSessionId: pendingId, idempotencyKey: deliveryKey, batchSize: 10 })
                .success,
            false,
        );
        assert.equal(
            NextBatch_Input_Schema.safeParse({
                reviewSessionId: pendingId,
                idempotencyKey: deliveryKey,
                cursor: 'token',
            }).success,
            false,
        );
        assert.equal(GetCurrentReviewSession_Input_Schema.safeParse({}).success, true);
        assert.equal(GetCurrentReviewSession_Input_Schema.safeParse({ userId: pendingId }).success, false);
        assert.equal(GetPendingSignals_Input_Schema.safeParse({ reviewSessionId: pendingId }).success, true);
        assert.equal(
            GetPendingSignals_Input_Schema.safeParse({ reviewSessionId: pendingId, agentAssignmentId: deliveryKey })
                .success,
            true,
        );
        assert.equal(
            CloseReview_Input_Schema.safeParse({
                reviewSessionId: pendingId,
                idempotencyKey: deliveryKey,
                forceClose: true,
            }).success,
            false,
        );
    });
});
