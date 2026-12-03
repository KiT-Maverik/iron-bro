import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { z } from 'zod';

import {
    getAllDateFieldModifiers,
    getCheckDefinition,
    getChecks,
    getDateFieldModifiers,
    getDateFieldsInObjectSchema,
    getSchemaDefinition,
    getSchemaMetadata,
    isObject,
} from './introspection.utils';

describe('Scripts', () => {
    describe('generateSafeSchemas', () => {
        describe('Utils', () => {
            describe('isObject', () => {
                test('returns true for plain objects', () => {
                    assert.equal(isObject({ a: 1 }), true);
                });

                test('returns false for null', () => {
                    assert.equal(isObject(null), false);
                });

                test('returns false for primitives', () => {
                    assert.equal(isObject('value'), false);
                });
            });

            describe('getSchemaDefinition', () => {
                test('reads a Zod schema definition', () => {
                    const definition = getSchemaDefinition(z.string());
                    assert.equal(definition.type, 'string');
                });

                test('throws for non-objects', () => {
                    assert.throws(() => getSchemaDefinition('nope'), /Expected a Zod schema object/);
                });

                test('throws when definition cannot be read', () => {
                    assert.throws(
                        () => getSchemaDefinition({ _def: 'not an object' }),
                        /Unable to read Zod schema definition/,
                    );
                });

                test('reads definition from def property when _def is missing', () => {
                    const definition = getSchemaDefinition({ def: { type: 'string' } });
                    assert.deepEqual(definition, { type: 'string' });
                });
            });

            describe('getSchemaMetadata', () => {
                test('returns undefined when schema has no meta function', () => {
                    assert.equal(getSchemaMetadata({}), undefined);
                });

                test('returns metadata from schema meta function when object-shaped', () => {
                    const schema = {
                        meta() {
                            return {
                                artRefinement: {
                                    kind: 'normalize',
                                    transform: { trim: true },
                                },
                            };
                        },
                    };

                    assert.deepEqual(getSchemaMetadata(schema), {
                        artRefinement: {
                            kind: 'normalize',
                            transform: { trim: true },
                        },
                    });
                });

                test('returns undefined when meta throws', () => {
                    const schema = {
                        meta() {
                            throw new Error('boom');
                        },
                    };

                    assert.equal(getSchemaMetadata(schema), undefined);
                });

                test('returns undefined when schema is not an object', () => {
                    assert.equal(getSchemaMetadata(null), undefined);
                });

                test('returns undefined when meta is not a function', () => {
                    assert.equal(getSchemaMetadata({ meta: 'not a function' }), undefined);
                });
            });

            describe('getCheckDefinition', () => {
                test('reads _zod.def when present', () => {
                    const check = {
                        _zod: {
                            def: {
                                check: 'min_length',
                                minimum: 3,
                            },
                        },
                    };

                    assert.deepEqual(getCheckDefinition(check), {
                        check: 'min_length',
                        minimum: 3,
                    });
                });

                test('falls back to _def', () => {
                    const check = {
                        _def: {
                            check: 'custom',
                        },
                    };

                    assert.deepEqual(getCheckDefinition(check), { check: 'custom' });
                });

                test('throws when definition cannot be read', () => {
                    assert.throws(() => getCheckDefinition({}), /Unable to read Zod check definition/);
                });

                test('throws for non-object check', () => {
                    assert.throws(() => getCheckDefinition('not a check'), /Expected a Zod check object/);
                });
            });

            describe('getChecks', () => {
                test('returns checks array when present', () => {
                    const checks = [{ a: 1 }];
                    assert.equal(getChecks({ checks }), checks);
                });

                test('returns empty array when checks are absent', () => {
                    assert.deepEqual(getChecks({}), []);
                });
            });

            describe('getDateFieldsInObjectSchema', () => {
                test('returns direct date field names', () => {
                    const schema = z.object({
                        createdAt: z.date(),
                        title: z.string(),
                    });

                    assert.deepEqual(getDateFieldsInObjectSchema(schema), ['createdAt']);
                });

                test('unwraps optional and nullable dates', () => {
                    const schema = z.object({
                        createdAt: z.date().optional(),
                        modifiedAt: z.date().nullable(),
                        title: z.string(),
                    });

                    assert.deepEqual(getDateFieldsInObjectSchema(schema), ['createdAt', 'modifiedAt']);
                });

                test('returns empty array for non-object schemas', () => {
                    assert.deepEqual(getDateFieldsInObjectSchema(z.string()), []);
                });

                test('returns empty array when shape is not an object', () => {
                    const schema = z.object({
                        createdAt: z.date(),
                        title: z.string(),
                    });
                    // Mock the schema definition to have a non-object shape
                    const mockSchema = {
                        _def: {
                            type: 'object',
                            shape: () => 'not an object',
                        },
                    };

                    assert.deepEqual(getDateFieldsInObjectSchema(mockSchema), []);
                });
            });

            describe('getDateFieldModifiers', () => {
                test('returns modifiers for optional nullable date field', () => {
                    const schema = z.object({
                        createdAt: z.date().nullable().optional(),
                    });

                    assert.deepEqual(getDateFieldModifiers(schema, 'createdAt'), {
                        nullable: true,
                        optional: true,
                    });
                });

                test('returns base modifiers for plain date field', () => {
                    const schema = z.object({
                        createdAt: z.date(),
                    });

                    assert.deepEqual(getDateFieldModifiers(schema, 'createdAt'), {
                        nullable: false,
                        optional: false,
                    });
                });

                test('returns null for missing field', () => {
                    const schema = z.object({
                        createdAt: z.date(),
                    });

                    assert.equal(getDateFieldModifiers(schema, 'missing'), null);
                });

                test('returns null when schema is not an object', () => {
                    assert.equal(getDateFieldModifiers(z.string(), 'field'), null);
                });

                test('returns null when there is an error reading schema', () => {
                    const mockSchema = {
                        _def: 'invalid',
                    };

                    assert.equal(getDateFieldModifiers(mockSchema, 'field'), null);
                });

                test('returns modifiers for optional date', () => {
                    const schema = z.object({
                        updatedAt: z.date().optional(),
                    });

                    assert.deepEqual(getDateFieldModifiers(schema, 'updatedAt'), {
                        nullable: false,
                        optional: true,
                    });
                });

                test('returns modifiers for nullable date', () => {
                    const schema = z.object({
                        deletedAt: z.date().nullable(),
                    });

                    assert.deepEqual(getDateFieldModifiers(schema, 'deletedAt'), {
                        nullable: true,
                        optional: false,
                    });
                });
            });

            describe('getAllDateFieldModifiers', () => {
                test('returns modifiers for all detected date fields', () => {
                    const schema = z.object({
                        createdAt: z.date().optional(),
                        modifiedAt: z.date().nullable(),
                        title: z.string(),
                    });

                    assert.deepEqual(getAllDateFieldModifiers(schema), {
                        createdAt: { nullable: false, optional: true },
                        modifiedAt: { nullable: true, optional: false },
                    });
                });
            });
        });
    });
});
