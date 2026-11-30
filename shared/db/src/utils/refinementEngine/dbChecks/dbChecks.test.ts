import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { Arts_Table } from '@tables/restricted';
import {
    minLength,
    maxLength,
    minValue,
    maxValue,
    enumValues,
    regex,
    minItems,
    maxItems,
    noDuplicates,
    itemMinLength,
    itemMaxLength,
    itemEnumValues,
    itemRegex,
} from './dbChecks.utils';

describe('Utils', () => {
    describe('DB checks', () => {
        describe('minLength', () => {
            test('creates check constraint without trim', () => {
                const constraint = minLength(Arts_Table.title, 10);
                assert.ok(constraint);
            });

            test('creates check constraint with trim', () => {
                const constraint = minLength(Arts_Table.title, 10, true);
                assert.ok(constraint);
            });

            test('accepts any min length value', () => {
                const constraint = minLength(Arts_Table.title, 1);
                assert.ok(constraint);
            });
        });

        describe('maxLength', () => {
            test('creates check constraint without trim', () => {
                const constraint = maxLength(Arts_Table.title, 100);
                assert.ok(constraint);
            });

            test('creates check constraint with trim', () => {
                const constraint = maxLength(Arts_Table.title, 100, true);
                assert.ok(constraint);
            });

            test('accepts any max length value', () => {
                const constraint = maxLength(Arts_Table.title, 1000);
                assert.ok(constraint);
            });
        });

        describe('minValue', () => {
            test('creates check constraint for min value', () => {
                const constraint = minValue(Arts_Table.id as any, 0);
                assert.ok(constraint);
            });

            test('accepts negative min values', () => {
                const constraint = minValue(Arts_Table.id as any, -100);
                assert.ok(constraint);
            });
        });

        describe('maxValue', () => {
            test('creates check constraint for max value', () => {
                const constraint = maxValue(Arts_Table.id as any, 1000);
                assert.ok(constraint);
            });

            test('accepts large max values', () => {
                const constraint = maxValue(Arts_Table.id as any, 999999);
                assert.ok(constraint);
            });
        });

        describe('enumValues', () => {
            test('creates check constraint for enum without trim', () => {
                const constraint = enumValues(Arts_Table.title, ['active', 'inactive']);
                assert.ok(constraint);
            });

            test('creates check constraint for enum with trim', () => {
                const constraint = enumValues(Arts_Table.title, ['active', 'inactive'], true);
                assert.ok(constraint);
            });

            test('handles single enum value', () => {
                const constraint = enumValues(Arts_Table.title, ['only_value']);
                assert.ok(constraint);
            });

            test('handles multiple enum values', () => {
                const constraint = enumValues(Arts_Table.title, ['value1', 'value2', 'value3', 'value4']);
                assert.ok(constraint);
            });

            test('handles enum values with special characters', () => {
                const constraint = enumValues(Arts_Table.title, ["it's", "don't"]);
                assert.ok(constraint);
            });
        });

        describe('regex', () => {
            test('creates check constraint for regex without trim', () => {
                const pattern = /^[a-z]+$/;
                const constraint = regex(Arts_Table.title, pattern);
                assert.ok(constraint);
            });

            test('creates check constraint for regex with trim', () => {
                const pattern = /^[0-9]+$/;
                const constraint = regex(Arts_Table.title, pattern, true);
                assert.ok(constraint);
            });

            test('handles complex regex patterns', () => {
                const pattern = /^[a-zA-Z0-9._%-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
                const constraint = regex(Arts_Table.title, pattern);
                assert.ok(constraint);
            });
        });

        describe('minItems', () => {
            test('creates check constraint for min items', () => {
                const constraint = minItems(Arts_Table.style as any, 1);
                assert.ok(constraint);
            });

            test('accepts various min item counts', () => {
                const constraint = minItems(Arts_Table.style as any, 5);
                assert.ok(constraint);
            });
        });

        describe('maxItems', () => {
            test('creates check constraint for max items', () => {
                const constraint = maxItems(Arts_Table.style as any, 10);
                assert.ok(constraint);
            });

            test('accepts various max item counts', () => {
                const constraint = maxItems(Arts_Table.style as any, 100);
                assert.ok(constraint);
            });
        });

        describe('noDuplicates', () => {
            test('throws error when called', () => {
                assert.throws(() => noDuplicates(), /noDuplicates checks are not supported at the database level/);
            });
        });

        describe('itemMinLength', () => {
            test('throws error when called', () => {
                assert.throws(() => itemMinLength(), /itemMinLength checks are not supported at the database level/);
            });
        });

        describe('itemMaxLength', () => {
            test('throws error when called', () => {
                assert.throws(() => itemMaxLength(), /itemMaxLength checks are not supported at the database level/);
            });
        });

        describe('itemEnumValues', () => {
            test('throws error when called', () => {
                assert.throws(() => itemEnumValues(), /itemEnumValues checks are not supported at the database level/);
            });
        });

        describe('itemRegex', () => {
            test('throws error when called', () => {
                assert.throws(() => itemRegex(), /itemRegex checks are not supported at the database level/);
            });
        });
    });
});
