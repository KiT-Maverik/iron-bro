import assert from 'node:assert/strict';
import { describe, test } from 'node:test';
import { z } from 'zod';
import { MCP_TOOL_DEFINITIONS } from './tools';
import { GetThresholds_Input_Schema, SetThresholds_Input_Schema, SetThresholds_Validation_Schema } from './thresholds';

const bucket = (parameter: string, value: string, unit: string, threshold: number) => ({
    kind: 'statistic',
    parameter,
    value,
    unit,
    operator: 'gte',
    threshold,
});
const score = (metric: string, operator: string, threshold: number) => ({ kind: 'score', metric, operator, threshold });

describe('account-level threshold policy', () => {
    test('published MCP tool schemas are representable as JSON Schema', () => {
        for (const name of ['get_thresholds', 'set_thresholds'] as const) {
            const tool = MCP_TOOL_DEFINITIONS[name];
            assert.equal(z.toJSONSchema(tool.inputSchema, { io: 'input' }).type, 'object');
            assert.equal(z.toJSONSchema(tool.outputSchema, { io: 'output' }).type, 'object');
        }
        assert.equal(
            GetThresholds_Input_Schema.safeParse({ userId: '11111111-1111-4111-8111-111111111111' }).success,
            false,
        );
        assert.equal(GetThresholds_Input_Schema.safeParse({}).success, true);
    });
    test('valid comparison ranges, signed scores and empty clears', () => {
        const rules = [
            bucket('delivery', 'served', 'count', 10),
            bucket('signalFeedback', 'ok', 'percent', 30),
            score('performanceScore', 'gte', -0.125),
            score('performanceScore', 'lte', 0.75),
            score('weight', 'neq', -3),
            score('concordance', 'gte', 75),
            score('concordance', 'lt', 100),
        ];
        assert.equal(SetThresholds_Validation_Schema.safeParse({ expectedRevision: 0, rules }).success, true);
        assert.equal(SetThresholds_Validation_Schema.safeParse({ expectedRevision: 2, rules: [] }).success, true);
    });
    test('reject mismatched buckets, forbidden percentages and invalid numeric bounds', () => {
        const invalid = [
            bucket('delivery', 'served', 'percent', 30),
            bucket('delivery', 'checked', 'count', 1),
            bucket('signalFeedback', 'not-evaluated', 'percent', 2),
            bucket('signalFeedback', 'withheld', 'percent', 2),
            bucket('checkStatus', 'withheld', 'percent', 1),
            bucket('userNote', 'a-private-note', 'count', 1),
            bucket('finding', 'skipped', 'percent', 101),
            bucket('finding', 'skipped', 'count', -1),
            bucket('finding', 'skipped', 'count', 1.5),
            score('rating', 'gte', Number.POSITIVE_INFINITY),
            score('rating', 'gte', Number.NaN),
            score('concordance', 'lte', -0.001),
            score('concordance', 'gte', 100.001),
            score('concordance', 'gte', Number.NaN),
            score('set.weight', 'gte', 0),
            score('rating', 'between', 1),
            { ...score('rating', 'gte', 1), unit: 'percent' },
        ];
        for (const rule of invalid)
            assert.equal(
                SetThresholds_Validation_Schema.safeParse({ expectedRevision: 0, rules: [rule] }).success,
                false,
                JSON.stringify(rule),
            );
    });
    test('reject duplicate identical rules, invalid revisions, unknown keys and excessive payloads', () => {
        const rule = score('weight', 'gte', 2);
        assert.equal(
            SetThresholds_Validation_Schema.safeParse({ expectedRevision: 0, rules: [rule, rule] }).success,
            false,
        );
        assert.equal(SetThresholds_Validation_Schema.safeParse({ expectedRevision: -1, rules: [] }).success, false);
        assert.equal(
            SetThresholds_Validation_Schema.safeParse({ expectedRevision: 0, rules: [], userId: 'foreign' }).success,
            false,
        );
        assert.equal(
            SetThresholds_Validation_Schema.safeParse({
                expectedRevision: 0,
                rules: Array.from({ length: 65 }, (_, n) => score('rating', 'gte', n)),
            }).success,
            false,
        );
        assert.equal(SetThresholds_Input_Schema.safeParse({ expectedRevision: 0, rules: [rule] }).success, true);
    });
});
