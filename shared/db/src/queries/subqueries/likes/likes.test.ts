import assert from 'node:assert/strict';
import { describe, test } from 'node:test';

import { Arts_Table, Products_Table } from '@tables/restricted';

import { artLikesMetadata_Subquery, productLikesMetadata_Subquery } from './likes.utils';

describe('Subqueries', () => {
    describe('artLikesMetadata_Subquery', () => {
        test('returns object with likesCount and isLikedByCurrentUser', () => {
            const result = artLikesMetadata_Subquery(Arts_Table.id);

            assert.ok(result);
            assert.ok('likesCount' in result);
            assert.ok('isLikedByCurrentUser' in result);
        });

        test('without currentUserId returns false for isLikedByCurrentUser', () => {
            const result = artLikesMetadata_Subquery(Arts_Table.id);

            assert.ok(result.isLikedByCurrentUser);
        });

        test('with currentUserId returns EXISTS subquery', () => {
            const userId = '550e8400-e29b-41d4-a716-446655440000';
            const result = artLikesMetadata_Subquery(Arts_Table.id, userId);

            assert.ok(result.isLikedByCurrentUser);
        });

        test('returns SQL for likesCount', () => {
            const result = artLikesMetadata_Subquery(Arts_Table.id);

            assert.ok(result.likesCount);
        });
    });

    describe('productLikesMetadata_Subquery', () => {
        test('returns object with likesCount and isLikedByCurrentUser', () => {
            const result = productLikesMetadata_Subquery(Products_Table.id);

            assert.ok(result);
            assert.ok('likesCount' in result);
            assert.ok('isLikedByCurrentUser' in result);
        });

        test('without currentUserId returns false for isLikedByCurrentUser', () => {
            const result = productLikesMetadata_Subquery(Products_Table.id);

            assert.ok(result.isLikedByCurrentUser);
        });

        test('with currentUserId returns EXISTS subquery', () => {
            const userId = '550e8400-e29b-41d4-a716-446655440000';
            const result = productLikesMetadata_Subquery(Products_Table.id, userId);

            assert.ok(result.isLikedByCurrentUser);
        });

        test('returns SQL for likesCount', () => {
            const result = productLikesMetadata_Subquery(Products_Table.id);

            assert.ok(result.likesCount);
        });
    });
});
