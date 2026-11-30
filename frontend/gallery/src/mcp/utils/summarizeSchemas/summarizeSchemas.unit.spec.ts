import { describe, expect, it } from '@jest/globals';
import { z } from 'zod';

import { summarizeSchemas } from './summarizeSchemas.utils';

describe('summarizeSchemas', () => {
    it('builds recursive summary for nested object schemas', () => {
        const RootSchema = z
            .object({
                meta: z
                    .object({
                        flag: z.boolean().describe('flag field'),
                    })
                    .describe('meta object'),
                title: z.string().min(1).describe('title field'),
                optionalValue: z.number().optional(),
            })
            .describe('root object');

        const [summary] = summarizeSchemas([{ name: 'RootSchema', schema: RootSchema }]);
        const titleField = summary.fields?.find((field) => field.name === 'title');
        const metaField = summary.fields?.find((field) => field.name === 'meta');
        const optionalField = summary.fields?.find((field) => field.name === 'optionalValue');

        expect(summary.name).toBe('RootSchema');
        expect(summary.type).toBe('object');
        expect(summary.description).toBe('root object');
        expect(titleField?.validators.some((validator) => validator.startsWith('min('))).toBe(true);
        expect(metaField?.fields?.find((field) => field.name === 'flag')?.description).toBe('flag field');
        expect(optionalField?.validators).toContain('optional');
    });

    it('summarizes array, union, and record schema nodes with nested validators', () => {
        const RootSchema = z.object({
            dictionary: z.record(z.string(), z.number().int().gte(0)),
            tags: z.array(z.enum(['new', 'legacy'])).nullable(),
            unionValue: z.union([z.literal('A'), z.number().positive()]),
        });

        const [summary] = summarizeSchemas([{ name: 'ComplexSchema', schema: RootSchema }]);
        const dictionaryField = summary.fields?.find((field) => field.name === 'dictionary');
        const tagsField = summary.fields?.find((field) => field.name === 'tags');
        const unionField = summary.fields?.find((field) => field.name === 'unionValue');

        expect(dictionaryField?.type).toBe('record');
        expect(dictionaryField?.key?.type).toBe('string');
        expect(dictionaryField?.value?.validators).toEqual(expect.arrayContaining(['int', 'gte(0)']));

        expect(tagsField?.validators).toContain('nullable');
        expect(tagsField?.items?.validators.some((validator) => validator.startsWith('enum('))).toBe(true);

        expect(unionField?.options).toHaveLength(2);
        expect(unionField?.options?.[0]?.validators.some((validator) => validator.startsWith('literal('))).toBe(true);
    });

    it('marks circular references for recursive schemas', () => {
        type Tree = {
            name: string;
            children?: Tree[];
        };

        const TreeSchema: z.ZodType<Tree> = z.lazy(() =>
            z.object({
                children: z.array(TreeSchema).optional(),
                name: z.string(),
            }),
        );

        const [summary] = summarizeSchemas([{ name: 'TreeSchema', schema: TreeSchema }]);
        const childrenField = summary.fields?.find((field) => field.name === 'children');

        expect(childrenField?.items?.circularReference).toBe(true);
    });

    it('should summarize tuple schemas with per-index validators and preserve tuple item order in output', () => {
        const TupleSchema = z.tuple([z.string().min(1), z.number().int()]);

        const [summary] = summarizeSchemas([{ name: 'TupleSchema', schema: TupleSchema }]);

        expect(summary.options?.[0]?.type).toBe('string');
        expect(summary.options?.[1]?.type).toBe('number');
        expect(summary.options?.[0]?.validators).toContain('min(1)');
        expect(summary.options?.[1]?.validators).toContain('int');
    });

    it('should summarize intersection schemas by preserving both sides in composed options output', () => {
        const IntersectionSchema = z.intersection(
            z.object({ leftOnly: z.string() }),
            z.object({ rightOnly: z.number() }),
        );

        const [summary] = summarizeSchemas([{ name: 'IntersectionSchema', schema: IntersectionSchema }]);

        expect(summary.left?.type).toBe('object');
        expect(summary.right?.type).toBe('object');
        expect(summary.left?.fields?.[0]?.name).toBe('leftOnly');
        expect(summary.right?.fields?.[0]?.name).toBe('rightOnly');
    });

    it('should keep unknown schema node types serializable in summary output without throwing', () => {
        const CustomSchema = z.custom<{ id: string }>();

        const [summary] = summarizeSchemas([{ name: 'CustomSchema', schema: CustomSchema }]);

        expect(summary.name).toBe('CustomSchema');
        expect(typeof summary.type).toBe('string');
        expect(Array.isArray(summary.validators)).toBe(true);
    });

    it('should unwrap default/catch wrappers and resolve function-based fallback values into validators', () => {
        const WrappedSchema = z.object({
            value: z
                .string()
                .default(() => 'fallback-default')
                .catch(() => 'fallback-catch'),
        });

        const [summary] = summarizeSchemas([{ name: 'WrappedSchema', schema: WrappedSchema }]);
        const valueField = summary.fields?.find((field) => field.name === 'value');

        expect(valueField?.validators).toEqual(
            expect.arrayContaining(['default("fallback-default")', 'catch("fallback-catch")']),
        );
    });

    it('should summarize discriminated union options and preserve branch-specific field details', () => {
        const DiscriminatedSchema = z.discriminatedUnion('kind', [
            z.object({ kind: z.literal('alpha'), title: z.string().min(1) }),
            z.object({ count: z.number().int(), kind: z.literal('beta') }),
        ]);

        const [summary] = summarizeSchemas([{ name: 'DiscriminatedSchema', schema: DiscriminatedSchema }]);

        expect(summary.options).toHaveLength(2);
        expect(summary.options?.[0]?.fields?.some((field) => field.name === 'title')).toBe(true);
        expect(summary.options?.[1]?.fields?.some((field) => field.name === 'count')).toBe(true);
    });

    it('should map additional validator checks including max, lt/lte, and string-format fallback markers', () => {
        const ExtendedChecksSchema = z.object({
            email: z.string().email().max(255),
            score: z.number().lte(100).lt(101),
        });

        const [summary] = summarizeSchemas([{ name: 'ExtendedChecksSchema', schema: ExtendedChecksSchema }]);
        const emailField = summary.fields?.find((field) => field.name === 'email');
        const scoreField = summary.fields?.find((field) => field.name === 'score');

        expect(emailField?.validators).toEqual(expect.arrayContaining(['email', 'max(255)']));
        expect(scoreField?.validators).toEqual(expect.arrayContaining(['lte(100)', 'lt(101)']));
    });

    it('should serialize custom validator arguments for function, unknown objects, and fallback check kinds', () => {
        const CustomChecksSchema = z.string();
        const cyclicValue: { self?: unknown } = {};
        cyclicValue.self = cyclicValue;

        (CustomChecksSchema as unknown as { _def: { checks: unknown[] } })._def.checks = [
            {},
            { def: { check: 'string_format' } },
            { def: { check: 'number_format', format: 'float32' } },
            { def: { check: 'number_format' } },
            { def: { check: 'custom_check', fn: () => undefined, payload: cyclicValue } },
            { def: { check: '', ignored: true } },
        ];

        const [summary] = summarizeSchemas([{ name: 'CustomChecksSchema', schema: CustomChecksSchema }]);

        expect(summary.validators).toEqual(
            expect.arrayContaining([
                'stringFormat',
                'numberFormat("float32")',
                'numberFormat',
                'custom_check([Function], [Unknown])',
            ]),
        );
    });

    it('should keep summarization stable when wrapper metadata is incomplete or schema kind is inferred from constructor', () => {
        const OptionalSchema = z.string().optional();
        const OptionalDef = OptionalSchema as unknown as { _def: { innerType?: unknown } };
        delete OptionalDef._def.innerType;

        const InferredKindSchema = z.custom<{ id: string }>();
        const InferredDef = InferredKindSchema as unknown as { _def: { type?: unknown } };
        delete InferredDef._def.type;

        const [optionalSummary, inferredSummary] = summarizeSchemas([
            { name: 'OptionalSchema', schema: OptionalSchema },
            { name: 'InferredKindSchema', schema: InferredKindSchema },
        ]);

        expect(optionalSummary.validators).toContain('optional');
        expect(typeof inferredSummary.type).toBe('string');
    });

    it('should support object-shape function and union option maps while tolerating malformed option payloads', () => {
        const ShapeFunctionSchema = z.object({ value: z.string() });
        Object.defineProperty(ShapeFunctionSchema, 'shape', {
            value: () => ({ value: z.string() }),
        });

        const EmptyShapeSchema = z.object({ value: z.string() });
        Object.defineProperty(EmptyShapeSchema, 'shape', {
            value: 42,
        });

        const UnionSchema = z.union([z.literal('A'), z.literal('B')]);
        const UnionDef = UnionSchema as unknown as { _def: { options: unknown } };
        UnionDef._def.options = new Map<string, z.ZodTypeAny>([
            ['a', z.literal('A')],
            ['b', z.literal('B')],
        ]);

        const MalformedOptionsSchema = z.union([z.string(), z.number()]);
        const MalformedDef = MalformedOptionsSchema as unknown as { _def: { options: unknown } };
        MalformedDef._def.options = { unsupported: true };

        const [shapeSummary, emptyShapeSummary, unionSummary, malformedSummary] = summarizeSchemas([
            { name: 'ShapeFunctionSchema', schema: ShapeFunctionSchema },
            { name: 'EmptyShapeSchema', schema: EmptyShapeSchema },
            { name: 'UnionSchema', schema: UnionSchema },
            { name: 'MalformedOptionsSchema', schema: MalformedOptionsSchema },
        ]);

        expect(shapeSummary.fields?.[0]?.name).toBe('value');
        expect(emptyShapeSummary.fields).toBeUndefined();
        expect(unionSummary.options).toHaveLength(2);
        expect(malformedSummary.options).toEqual([]);
    });
});
