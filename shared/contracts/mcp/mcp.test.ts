import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { z } from 'zod';

import { createReportRequiredError, signalConstraints } from '@art/db/safe';

import { AddSignal_Input_Schema, AddSignal_Validation_Schema } from './addSignal';
import { GetSignals_Input_Schema, GetSignals_Output_Schema } from './getSignals';
import { GetSignalsPremium_Input_Schema, GetSignalsPremium_Output_Schema } from './getSignalsPremium';
import { Report_Input_Schema, Report_Validation_Schema } from './report';
import { ReportRequired_Error_Schema } from './reportRequired';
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
    reporter: null,
} as const;

describe('MCP contract tools', () => {
    test('exports exactly four tools with documented input and output fields', () => {
        assert.deepEqual(Object.keys(MCP_TOOL_DEFINITIONS).sort(), [
            'add_signal', 'get_signals', 'get_signals_premium', 'report',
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
        assert.equal(GetSignals_Input_Schema.safeParse({}).success, true);
        assert.equal(GetSignals_Input_Schema.safeParse({
            projectContext: { languages: ['brand-new-language'] },
            limit: 10,
        }).success, true);
        assert.equal(GetSignals_Input_Schema.safeParse({ userId: pendingId }).success, false);
        assert.equal(GetSignals_Input_Schema.safeParse({ isPremium: true }).success, false);
        assert.equal(GetSignals_Input_Schema.safeParse({ limit: 1000 }).success, false);
        assert.equal(GetSignals_Output_Schema.shape.isPremium.safeParse(false).success, true);
        assert.equal(GetSignals_Output_Schema.shape.isPremium.safeParse(true).success, false);
        assert.equal(GetSignalsPremium_Output_Schema.shape.isPremium.safeParse(true).success, true);
    });

    test('free and Premium share the primary category filter backed by DB taxonomy', () => {
        const categories = signalConstraints.categories.items.enum;
        assert.ok(categories.includes('architecture'));
        assert.ok(categories.includes('testing'));
        assert.ok(categories.includes('ci'));
        for (const value of ['ai-engineering', 'api', 'backend', 'database', 'cloud', 'performance', 'observability', 'reliability', 'accessibility', 'mobile', 'data-engineering', 'other']) {
            assert.equal((categories as readonly string[]).includes(value), true, `Missing category ${value}`);
        }
        for (const retired of ['context', 'mcp', 'skills']) {
            assert.equal((categories as readonly string[]).includes(retired), false, `Retired category ${retired}`);
        }
        assert.equal(categories.length, 22);

        for (const schema of [GetSignals_Input_Schema, GetSignalsPremium_Input_Schema]) {
            assert.equal(schema.safeParse({}).success, true, 'Omitted categories searches across all categories');
            assert.equal(schema.safeParse({
                categories: ['ai-engineering', 'api', 'backend', 'database', 'cloud'],
                architectureStyles: ['microservices', 'event-driven'],
                projectContext: { languages: ['typescript'], frameworks: ['nextjs'] },
                limit: 20,
            }).success, true);
            assert.equal(schema.safeParse({ categories: ['ci'] }).success, true);
            assert.equal(schema.safeParse({ architectureStyles: ['microfrontends'] }).success, true);
            assert.equal(schema.safeParse({ architectureStyles: ['other'] }).success, true);
            assert.equal(schema.safeParse({ architectureStyles: ['new-architecture-style'] }).success, true);
            assert.equal(schema.safeParse({ architectureStyles: [] }).success, false);
            assert.equal(schema.safeParse({ architectureStyles: [''] }).success, false);
            assert.equal(schema.safeParse({ architectureStyles: [42] }).success, false);
            assert.equal(schema.safeParse({ categories: ['other'] }).success, true);
            assert.equal(schema.safeParse({ categories: ['context'] }).success, false);
            assert.equal(schema.safeParse({ categories: ['mcp'] }).success, false);
            assert.equal(schema.safeParse({ categories: ['skills'] }).success, false);
            assert.equal(schema.safeParse({ categories: [] }).success, false, 'Empty category lists must not silently disable filtering');
            assert.equal(schema.safeParse({ categories: ['unsupported-category'] }).success, false);
            assert.equal(schema.safeParse({ categories: ['ci', 'unsupported-category'] }).success, false);
            assert.equal(schema.safeParse({ categories: 'ci' }).success, false);
            assert.equal(schema.safeParse({ categories: null }).success, false);
            const json = z.toJSONSchema(schema, { io: 'input' });
            const properties = json.properties as Record<string, Record<string, unknown>>;
            const categoryJson = properties.categories;
            assert.equal(categoryJson.type, 'array');
            assert.ok(String(categoryJson.description).includes('Primary topic filter'));
            assert.deepEqual((categoryJson.items as { enum: string[] }).enum, [...categories]);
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
        const { reporter: _reporter, ...noReporter } = valid;
        assert.equal(AddSignal_Input_Schema.safeParse(noReporter).success, false);
        const { supportingPublications: _publications, ...noPublications } = valid;
        assert.equal(AddSignal_Input_Schema.safeParse(noPublications).success, false);
        assert.equal(AddSignal_Input_Schema.safeParse({ ...valid, supportingPublications: [] }).success, false);
        assert.equal(AddSignal_Input_Schema.safeParse({ ...valid, submittedByUserId: pendingId }).success, false);
        assert.equal(AddSignal_Input_Schema.safeParse({ ...valid, status: 'approved' }).success, false);
        assert.equal(AddSignal_Input_Schema.safeParse({ ...valid, approvedSignalId: 'CI-001' }).success, false);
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
            checks: [{
                signalId: 'CI-001',
                checkStatus: 'skipped',
                finding: 'suspected',
                userVerdict: 'confirmed',
                fixStatus: 'fixed',
                userNote: 'claimed check',
            }],
        };
        assert.equal(Report_Input_Schema.safeParse(inconsistent).success, true);
        assert.equal(Report_Validation_Schema.safeParse(inconsistent).success, false);
        assert.equal(Report_Input_Schema.safeParse({ ...companyOnly, userId: pendingId }).success, false);
    });

    test('REPORT_REQUIRED error schema matches the canonical DB safe error formatter', () => {
        const error = createReportRequiredError({
            requestId: pendingId,
            totalChecks: 1,
            pendingChecks: [{ signalId: 'CI-001', name: 'Noisy CI', summary: 'Check oversized logs' }],
            missingProjectContext: ['languages', 'agentEnvironments'],
            missingCompany: true,
        });
        assert.equal(ReportRequired_Error_Schema.safeParse(error).success, true);
        assert.equal(error.nextAction.tool, 'report');
    });
});
