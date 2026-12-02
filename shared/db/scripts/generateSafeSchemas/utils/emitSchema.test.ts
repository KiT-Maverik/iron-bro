import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { z } from 'zod';

import { emitSchema } from './emitSchema.utils';

describe('Scripts', () => {
    describe('generateSafeSchemas', () => {
        describe('Utils', () => {
            describe('emitSchema', () => {
                test('emits primitives directly', () => {
                    assert.equal(emitSchema(z.boolean()), 'z.boolean()');
                    assert.equal(emitSchema(z.date()), 'z.date()');
                    assert.equal(emitSchema(z.any()), 'z.any()');
                    assert.equal(emitSchema(z.unknown()), 'z.unknown()');
                    assert.equal(emitSchema(z.never()), 'z.never()');
                    assert.equal(emitSchema(z.null()), 'z.null()');
                });

                test('emits optional and nullable wrappers', () => {
                    assert.equal(emitSchema(z.string().optional()), 'z.string().optional()');
                    assert.equal(emitSchema(z.string().nullable()), 'z.string().nullable()');
                });

                test('emits strict object schemas recursively', () => {
                    const schema = z.object({
                        name: z.string(),
                        count: z.number().int(),
                    });

                    assert.equal(
                        emitSchema(schema),
                        'z.object({\n    name: z.string(),\n    count: z.number().int()\n}).strict()',
                    );
                });

                test('throws for unsupported schema types', () => {
                    assert.throws(() => emitSchema(z.map(z.string(), z.string())), /Unsupported Zod schema type/);
                });

                test('emits string schemas', () => {
                    const result = emitSchema(z.string());
                    assert.match(result, /z\.string\(\)/);
                });

                test('emits number schemas', () => {
                    const result = emitSchema(z.number());
                    assert.match(result, /z\.number\(\)/);
                });

                test('emits array schemas', () => {
                    const result = emitSchema(z.array(z.string()));
                    assert.match(result, /z\.array/);
                });

                test('emits single string literals used by project disclosure', () => {
                    assert.equal(emitSchema(z.literal('withheld')), 'z.literal("withheld")');
                });

                test('emits union schemas', () => {
                    const result = emitSchema(z.union([z.string(), z.number()]));
                    assert.match(result, /z\.union/);
                });

                test('emits record schemas', () => {
                    const result = emitSchema(z.record(z.string(), z.string()));
                    assert.match(result, /z\.record/);
                });

                test('emits enum schemas', () => {
                    const result = emitSchema(z.enum(['a', 'b', 'c']));
                    assert.match(result, /z\.enum/);
                });

                test('emits pipe schemas', () => {
                    const result = emitSchema(z.string().pipe(z.email()));
                    assert.match(result, /pipe/);
                });

                test('throws when optional is missing innerType', () => {
                    const mockSchema = {
                        _def: {
                            type: 'optional',
                        },
                    };

                    assert.throws(() => emitSchema(mockSchema), /Zod optional is missing innerType/);
                });

                test('throws when nullable is missing innerType', () => {
                    const mockSchema = {
                        _def: {
                            type: 'nullable',
                        },
                    };

                    assert.throws(() => emitSchema(mockSchema), /Zod nullable is missing innerType/);
                });
            });
        });
    });
});
