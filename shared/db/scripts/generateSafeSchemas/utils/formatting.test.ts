import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { countTransforms, emitRegExp, indent, propertyKey, quote } from './formatting.utils';

describe('Scripts', () => {
    describe('generateSafeSchemas', () => {
        describe('Utils', () => {
            describe('quote', () => {
                test('serializes plain strings with quotes', () => {
                    assert.equal(quote('hello'), '"hello"');
                });

                test('escapes inner quotes', () => {
                    assert.equal(quote('he"llo'), '"he\\"llo"');
                });
            });

            describe('propertyKey', () => {
                test('returns identifier as-is when it is valid', () => {
                    assert.equal(propertyKey('validName'), 'validName');
                });

                test('quotes keys with dashes', () => {
                    assert.equal(propertyKey('invalid-key'), '"invalid-key"');
                });

                test('quotes keys that start with a digit', () => {
                    assert.equal(propertyKey('1field'), '"1field"');
                });
            });

            describe('indent', () => {
                test('prefixes every line with the requested spaces', () => {
                    assert.equal(indent('a\nb', 2), '  a\n  b');
                });

                test('keeps empty lines indented too', () => {
                    assert.equal(indent('a\n\nb', 2), '  a\n  \n  b');
                });
            });

            describe('emitRegExp', () => {
                test('emits source and flags through RegExp constructor', () => {
                    assert.equal(emitRegExp(/foo+/gi), 'new RegExp("foo+", "gi")');
                });
            });

            describe('countTransforms', () => {
                test('returns zero when no transform flags are set', () => {
                    assert.equal(countTransforms({}), 0);
                });

                test('counts all enabled transform flags', () => {
                    assert.equal(countTransforms({ trim: true, lowercase: true, uppercase: true }), 3);
                });

                test('counts only enabled flags', () => {
                    assert.equal(countTransforms({ trim: true, uppercase: true }), 2);
                });
            });
        });
    });
});
