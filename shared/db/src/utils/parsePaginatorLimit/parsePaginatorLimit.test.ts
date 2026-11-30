import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { parsePaginatorLimit } from './parsePaginatorLimit.utils';

describe('Utils', () => {
    describe('parsePaginatorLimit', () => {
        test('converts string to number', () => {
            const result = parsePaginatorLimit('12');
            assert.equal(result, 12);
            assert.equal(typeof result, 'number');
        });

        test('converts numeric string 24 to number', () => {
            const result = parsePaginatorLimit('24');
            assert.equal(result, 24);
        });

        test('converts numeric string 48 to number', () => {
            const result = parsePaginatorLimit('48');
            assert.equal(result, 48);
        });

        test('converts numeric string 72 to number', () => {
            const result = parsePaginatorLimit('72');
            assert.equal(result, 72);
        });

        test('converts numeric string 96 to number', () => {
            const result = parsePaginatorLimit('96');
            assert.equal(result, 96);
        });
    });
});
