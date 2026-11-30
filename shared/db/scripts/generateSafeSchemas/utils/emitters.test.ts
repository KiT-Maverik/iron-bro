import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import {
    emitArraySchema,
    emitEnumSchema,
    emitNumberSchema,
    emitObjectSchema,
    emitPipeSchema,
    emitRecordSchema,
    emitStringSchema,
    emitUnionSchema,
} from './emitters.utils';
import type { SchemaMetadata, UnknownRecord } from './types';

const toCheck = (definition: UnknownRecord) => ({ _zod: { def: definition } });

describe('Scripts', () => {
    describe('generateSafeSchemas', () => {
        describe('Utils', () => {
            describe('emitStringSchema', () => {
                test('emits uuid strings with min and max checks', () => {
                    const result = emitStringSchema(
                        {},
                        {
                            type: 'string',
                            format: 'uuid',
                            checks: [
                                toCheck({ check: 'min_length', minimum: 3 }),
                                toCheck({ check: 'max_length', maximum: 5 }),
                            ],
                        },
                        undefined,
                    );

                    assert.equal(result, 'z.uuid().min(3).max(5)');
                });

                test('applies normalize metadata before regex checks', () => {
                    const metadata: SchemaMetadata = {
                        artRefinement: {
                            kind: 'normalize',
                            transform: { trim: true, lowercase: true },
                        },
                    };

                    const result = emitStringSchema(
                        {},
                        {
                            type: 'string',
                            checks: [
                                toCheck({ check: 'overwrite' }),
                                toCheck({ check: 'overwrite' }),
                                toCheck({ check: 'string_format', format: 'regex', pattern: /abc/ }),
                            ],
                        },
                        metadata,
                    );

                    assert.equal(result, 'z.string().trim().toLowerCase().regex(new RegExp("abc", ""))');
                });

                test('emits validateAs refinement when metadata is present', () => {
                    const metadata: SchemaMetadata = {
                        artRefinement: {
                            kind: 'validateAs',
                            refinement: {
                                type: 'string',
                                minLength: 2,
                            },
                        },
                    };

                    const result = emitStringSchema(
                        {},
                        {
                            type: 'string',
                            checks: [toCheck({ check: 'custom' })],
                        },
                        metadata,
                    );

                    assert.match(result, /^z\.string\(\)\.refine\(/);
                    assert.match(result, /candidate\.length >= 2/);
                });

                test('throws for unsupported custom string refinements without metadata', () => {
                    assert.throws(
                        () =>
                            emitStringSchema(
                                {},
                                {
                                    type: 'string',
                                    checks: [toCheck({ check: 'custom' })],
                                },
                                undefined,
                            ),
                        /Unsupported custom string refinement without validateAs metadata/,
                    );
                });

                test('emits email strings', () => {
                    const result = emitStringSchema(
                        {},
                        {
                            type: 'string',
                            format: 'email',
                        },
                        undefined,
                    );

                    assert.equal(result, 'z.email()');
                });

                test('emits url strings', () => {
                    const result = emitStringSchema(
                        {},
                        {
                            type: 'string',
                            format: 'url',
                        },
                        undefined,
                    );

                    assert.equal(result, 'z.url()');
                });

                test('emits uuid strings without checks', () => {
                    const result = emitStringSchema(
                        {},
                        {
                            type: 'string',
                            format: 'uuid',
                        },
                        undefined,
                    );

                    assert.equal(result, 'z.uuid()');
                });

                test('emits string with unsupported check type throws error', () => {
                    assert.throws(
                        () =>
                            emitStringSchema(
                                {},
                                {
                                    type: 'string',
                                    checks: [toCheck({ check: 'unsupported_check' })],
                                },
                                undefined,
                            ),
                        /Unsupported string check/,
                    );
                });

                test('throws when overwrite check found without normalize metadata', () => {
                    assert.throws(
                        () =>
                            emitStringSchema(
                                {},
                                {
                                    type: 'string',
                                    checks: [toCheck({ check: 'overwrite' })],
                                },
                                undefined,
                            ),
                        /Found Zod overwrite check without normalize metadata/,
                    );
                });

                test('throws when overwrite check count mismatches normalize transform count', () => {
                    const metadata: SchemaMetadata = {
                        artRefinement: {
                            kind: 'normalize',
                            transform: { trim: true, lowercase: true },
                        },
                    };

                    assert.throws(
                        () =>
                            emitStringSchema(
                                {},
                                {
                                    type: 'string',
                                    checks: [toCheck({ check: 'overwrite' })],
                                },
                                metadata,
                            ),
                        /normalize metadata describes 2 transform\(s\), but Zod contains 1 overwrite check\(s\)/,
                    );
                });

                test('throws when validateAs has multiple checks', () => {
                    const metadata: SchemaMetadata = {
                        artRefinement: {
                            kind: 'validateAs',
                            refinement: {
                                type: 'string',
                                minLength: 2,
                            },
                        },
                    };

                    assert.throws(
                        () =>
                            emitStringSchema(
                                {},
                                {
                                    type: 'string',
                                    checks: [toCheck({ check: 'custom' }), toCheck({ check: 'min_length' })],
                                },
                                metadata,
                            ),
                        /validateAs must compile to exactly one custom Zod check/,
                    );
                });

                test('emits string with string_format email', () => {
                    const result = emitStringSchema(
                        {},
                        {
                            type: 'string',
                            checks: [toCheck({ check: 'string_format', format: 'email' })],
                        },
                        undefined,
                    );

                    assert.equal(result, 'z.string()');
                });

                test('emits string with regex and overwrite checks', () => {
                    const metadata: SchemaMetadata = {
                        artRefinement: {
                            kind: 'normalize',
                            transform: { trim: true },
                        },
                    };

                    const result = emitStringSchema(
                        {},
                        {
                            type: 'string',
                            checks: [
                                toCheck({ check: 'overwrite' }),
                                toCheck({ check: 'string_format', format: 'regex', pattern: /^test/ }),
                            ],
                        },
                        metadata,
                    );

                    assert.match(result, /trim/);
                    assert.match(result, /regex/);
                });
            });

            describe('emitNumberSchema', () => {
                test('emits min max and int checks', () => {
                    const result = emitNumberSchema({
                        type: 'number',
                        checks: [
                            toCheck({ check: 'greater_than', value: 1, inclusive: true }),
                            toCheck({ check: 'less_than', value: 10, inclusive: false }),
                            toCheck({ check: 'number_format', format: 'int' }),
                        ],
                    });

                    assert.equal(result, 'z.number().min(1).lt(10).int()');
                });

                test('emits number with only max check', () => {
                    const result = emitNumberSchema({
                        type: 'number',
                        checks: [toCheck({ check: 'less_than', value: 100, inclusive: true })],
                    });

                    assert.equal(result, 'z.number().max(100)');
                });

                test('throws for unsupported number check', () => {
                    assert.throws(
                        () =>
                            emitNumberSchema({
                                type: 'number',
                                checks: [toCheck({ check: 'unsupported_check' })],
                            }),
                        /Unsupported number check/,
                    );
                });

                test('emits number with gte check', () => {
                    const result = emitNumberSchema({
                        type: 'number',
                        checks: [toCheck({ check: 'greater_than', value: 0, inclusive: true })],
                    });

                    assert.equal(result, 'z.number().min(0)');
                });

                test('emits number with gt check', () => {
                    const result = emitNumberSchema({
                        type: 'number',
                        checks: [toCheck({ check: 'greater_than', value: 0, inclusive: false })],
                    });

                    assert.equal(result, 'z.number().gt(0)');
                });

                test('emits number with safeint format', () => {
                    const result = emitNumberSchema({
                        type: 'number',
                        checks: [toCheck({ check: 'number_format', format: 'safeint' })],
                    });

                    assert.equal(result, 'z.number().int()');
                });

                test('emits number with lt (exclusive) check', () => {
                    const result = emitNumberSchema({
                        type: 'number',
                        checks: [toCheck({ check: 'less_than', value: 10, inclusive: false })],
                    });

                    assert.equal(result, 'z.number().lt(10)');
                });

                test('emits number with multiple constraints combined', () => {
                    const result = emitNumberSchema({
                        type: 'number',
                        checks: [
                            toCheck({ check: 'greater_than', value: 5, inclusive: true }),
                            toCheck({ check: 'less_than', value: 20, inclusive: false }),
                        ],
                    });

                    assert.equal(result, 'z.number().min(5).lt(20)');
                });

                test('emits number with only unsupported format', () => {
                    assert.throws(
                        () =>
                            emitNumberSchema({
                                type: 'number',
                                checks: [toCheck({ check: 'number_format', format: 'unsupported' })],
                            }),
                        /Unsupported number check/,
                    );
                });
            });

            describe('emitArraySchema', () => {
                test('emits array with min and max checks', () => {
                    const result = emitArraySchema(
                        {
                            type: 'array',
                            element: { type: 'string' },
                            checks: [
                                toCheck({ check: 'min_length', minimum: 1 }),
                                toCheck({ check: 'max_length', maximum: 3 }),
                            ],
                        },
                        undefined,
                        () => 'z.string()',
                    );

                    assert.equal(result, 'z.array(z.string()).min(1).max(3)');
                });

                test('appends noDuplicates refinement from metadata', () => {
                    const result = emitArraySchema(
                        {
                            type: 'array',
                            element: { type: 'string' },
                            checks: [toCheck({ check: 'custom' })],
                        },
                        {
                            artRefinement: {
                                kind: 'noDuplicates',
                                refinement: { type: 'array', noDuplicates: true },
                            },
                        },
                        () => 'z.string()',
                    );

                    assert.match(result, /Array items must be unique/);
                });

                test('throws when custom array checks exist without noDuplicates metadata', () => {
                    assert.throws(
                        () =>
                            emitArraySchema(
                                {
                                    type: 'array',
                                    element: { type: 'string' },
                                    checks: [toCheck({ check: 'custom' })],
                                },
                                undefined,
                                () => 'z.string()',
                            ),
                        /Found custom array refinement without noDuplicates metadata/,
                    );
                });
            });

            describe('emitEnumSchema', () => {
                test('emits non-empty string enum', () => {
                    assert.equal(emitEnumSchema({ entries: { A: 'a', B: 'b' } }), 'z.enum(["a","b"] as const)');
                });

                test('throws for empty enums', () => {
                    assert.throws(() => emitEnumSchema({ entries: {} }), /Only non-empty string enums are supported/);
                });
            });

            describe('emitObjectSchema', () => {
                test('emits strict object with fields', () => {
                    const result = emitObjectSchema(
                        {
                            shape: {
                                foo: { type: 'string' },
                                'bar-baz': { type: 'number' },
                            },
                        },
                        (schema) => ((schema as UnknownRecord).type === 'string' ? 'z.string()' : 'z.number()'),
                    );

                    assert.equal(result, 'z.object({\n    foo: z.string(),\n    "bar-baz": z.number()\n}).strict()');
                });

                test('emits strict empty object', () => {
                    assert.equal(
                        emitObjectSchema({ shape: {} }, () => 'z.string()'),
                        'z.object({}).strict()',
                    );
                });
            });

            describe('emitUnionSchema', () => {
                test('emits union of all options', () => {
                    const result = emitUnionSchema({ options: [{ type: 'string' }, { type: 'number' }] }, (schema) =>
                        (schema as UnknownRecord).type === 'string' ? 'z.string()' : 'z.number()',
                    );

                    assert.equal(result, 'z.union([\n    z.string(),\n    z.number()\n])');
                });
            });

            describe('emitRecordSchema', () => {
                test('emits record with key and value schemas', () => {
                    const result = emitRecordSchema(
                        { keyType: { type: 'string' }, valueType: { type: 'number' } },
                        (schema) => ((schema as UnknownRecord).type === 'string' ? 'z.string()' : 'z.number()'),
                    );

                    assert.equal(result, 'z.record(z.string(), z.number())');
                });
            });

            describe('emitPipeSchema', () => {
                test('emits pipe expression with override metadata on input side', () => {
                    const result = emitPipeSchema(
                        {
                            in: { type: 'string' },
                            out: { type: 'number' },
                        },
                        {
                            artRefinement: {
                                kind: 'normalize',
                                transform: { trim: true },
                            },
                        },
                        (_schema, metadataOverride) => {
                            if (metadataOverride?.artRefinement?.kind === 'normalize') {
                                return 'z.string().trim()';
                            }

                            return 'z.number()';
                        },
                    );

                    assert.equal(result, 'z.string().trim().pipe(z.number())');
                });

                test('throws when noDuplicates metadata is attached to pipe schema', () => {
                    assert.throws(
                        () =>
                            emitPipeSchema(
                                {
                                    in: { type: 'string' },
                                    out: { type: 'number' },
                                },
                                {
                                    artRefinement: {
                                        kind: 'noDuplicates',
                                        refinement: { type: 'array', noDuplicates: true },
                                    },
                                },
                                () => 'z.string()',
                            ),
                        /noDuplicates metadata is not valid on a pipe schema/,
                    );
                });
            });
        });
    });
});
