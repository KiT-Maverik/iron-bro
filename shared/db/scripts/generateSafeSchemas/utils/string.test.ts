import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { applyNormalize, emitValidateAsPredicate } from './string.utils';
import type { StringRefinementMetadata } from './types';

describe('Scripts', () => {
    describe('generateSafeSchemas', () => {
        describe('Utils', () => {
            describe('applyNormalize', () => {
                test('returns original expression when no transforms are enabled', () => {
                    assert.equal(applyNormalize('z.string()', {}), 'z.string()');
                });

                test('appends trim lowercase and uppercase transforms in order', () => {
                    assert.equal(
                        applyNormalize('z.string()', { trim: true, lowercase: true, uppercase: true }),
                        'z.string().trim().toLowerCase().toUpperCase()',
                    );
                });
            });

            describe('emitValidateAsPredicate', () => {
                test('returns predicate that always accepts when no checks are configured', () => {
                    const refinement: StringRefinementMetadata = {
                        type: 'string',
                    };

                    assert.equal(
                        emitValidateAsPredicate(refinement),
                        '((value) => {\n    let candidate = value;\n    return true;\n})',
                    );
                });

                test('includes normalization steps before conditions', () => {
                    const refinement: StringRefinementMetadata = {
                        type: 'string',
                        minLength: 2,
                        validateAs: {
                            trim: true,
                            lowercase: true,
                        },
                    };

                    const result = emitValidateAsPredicate(refinement);

                    assert.match(result, /candidate = candidate\.trim\(\);/);
                    assert.match(result, /candidate = candidate\.toLowerCase\(\);/);
                    assert.match(result, /candidate\.length >= 2/);
                });

                test('includes enum regex and email validation checks', () => {
                    const refinement: StringRefinementMetadata = {
                        type: 'string',
                        enum: ['a', 'b'],
                        regex: /^[ab]$/,
                        format: 'email',
                    };

                    const result = emitValidateAsPredicate(refinement);

                    assert.match(result, /\["a","b"\]\.includes\(candidate\)/);
                    assert.match(result, /new RegExp\("\^\[ab\]\$", ""\)\.test\(candidate\)/);
                    assert.match(result, /z\.email\(\)\.safeParse\(candidate\)\.success/);
                });

                test('includes url validation check when requested', () => {
                    const refinement: StringRefinementMetadata = {
                        type: 'string',
                        format: 'url',
                    };

                    assert.match(emitValidateAsPredicate(refinement), /z\.url\(\)\.safeParse\(candidate\)\.success/);
                });

                test('includes uppercase transformation in validateAs', () => {
                    const refinement: StringRefinementMetadata = {
                        type: 'string',
                        validateAs: {
                            uppercase: true,
                        },
                    };

                    const result = emitValidateAsPredicate(refinement);

                    assert.match(result, /candidate = candidate\.toUpperCase\(\);/);
                });

                test('includes maxLength validation check', () => {
                    const refinement: StringRefinementMetadata = {
                        type: 'string',
                        maxLength: 100,
                    };

                    const result = emitValidateAsPredicate(refinement);

                    assert.match(result, /candidate\.length <= 100/);
                });
            });
        });
    });
});
