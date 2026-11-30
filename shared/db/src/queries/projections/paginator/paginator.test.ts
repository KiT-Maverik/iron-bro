import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { entitiesQty_Projection } from './paginator.utils';

describe('Projections', () => {
    describe('entitiesQty_Projection', () => {
        test('returns object with entitiesQty', () => {
            assert.ok(entitiesQty_Projection);
            assert.ok('entitiesQty' in entitiesQty_Projection);
        });

        test('entitiesQty returns SQL', () => {
            assert.ok(entitiesQty_Projection.entitiesQty);
        });

        test('has correct structure', () => {
            assert.equal(Object.keys(entitiesQty_Projection).length, 1);
            assert.ok('entitiesQty' in entitiesQty_Projection);
        });

        test('returns stable object', () => {
            const first = entitiesQty_Projection;
            const second = entitiesQty_Projection;

            assert.equal(Object.keys(first).length, Object.keys(second).length);
        });
    });
});
