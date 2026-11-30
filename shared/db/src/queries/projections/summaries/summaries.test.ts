import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { artSummary_Projection, productSummary_Projection } from './summaries.utils';

describe('Projections', () => {
    describe('artSummary_Projection', () => {
        test('contains required fields', () => {
            assert.ok(artSummary_Projection);
            assert.ok('id' in artSummary_Projection);
            assert.ok('description' in artSummary_Projection);
            assert.ok('title' in artSummary_Projection);
            assert.ok('style' in artSummary_Projection);
            assert.ok('tags' in artSummary_Projection);
            assert.ok('previewUrl' in artSummary_Projection);
        });

        test('has exactly 6 fields', () => {
            const keys = Object.keys(artSummary_Projection);
            assert.equal(keys.length, 6);
        });

        test('returns column references', () => {
            assert.ok(artSummary_Projection.id);
            assert.ok(artSummary_Projection.title);
            assert.ok(artSummary_Projection.description);
        });
    });

    describe('productSummary_Projection', () => {
        test('contains required fields', () => {
            assert.ok(productSummary_Projection);
            assert.ok('id' in productSummary_Projection);
            assert.ok('title' in productSummary_Projection);
            assert.ok('description' in productSummary_Projection);
            assert.ok('productType' in productSummary_Projection);
        });

        test('has exactly 4 fields', () => {
            const keys = Object.keys(productSummary_Projection);
            assert.equal(keys.length, 4);
        });

        test('returns column references', () => {
            assert.ok(productSummary_Projection.id);
            assert.ok(productSummary_Projection.title);
            assert.ok(productSummary_Projection.description);
            assert.ok(productSummary_Projection.productType);
        });

        test('is separate object from artSummary_Projection', () => {
            assert.notEqual(artSummary_Projection, productSummary_Projection);
        });
    });
});
