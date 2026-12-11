import assert from 'node:assert/strict';
import { test } from 'node:test';
import { reviewProfileConstraints } from '@iron-bro/db/safe';
import { SaveReviewProfileApi_Request_Schema } from '../api/mcp.js';
import { ReviewProfileConfig_Schema, SaveReviewProfile_Input_Schema } from './reviewProfiles.js';

test('saved review batch defaults use the canonical strict 10/20/30/40/50 enum', () => {
    for (const defaultBatchSize of [10, 20, 30, 40, 50]) {
        assert.equal(ReviewProfileConfig_Schema.parse({ defaultBatchSize }).defaultBatchSize, defaultBatchSize);
    }
    for (const defaultBatchSize of [0, 1, 9, 11, 25, 51, 10.5, '10', null]) {
        assert.equal(ReviewProfileConfig_Schema.safeParse({ defaultBatchSize }).success, false, String(defaultBatchSize));
    }
});

test('one batch-size preference is shared by review and read-only signal retrieval', () => {
    const parsed = ReviewProfileConfig_Schema.parse({ defaultBatchSize: 30 });
    assert.equal(parsed.defaultBatchSize, 30);
    assert.equal(ReviewProfileConfig_Schema.safeParse({ defaultSize: 8 }).success, false);
    assert.equal(ReviewProfileConfig_Schema.safeParse({ defaultSize: 10 }).success, false);
});

test('Review Profile name and description lengths use DB constraints through MCP and HTTP', () => {
    const limits = reviewProfileConstraints;
    assert.equal(SaveReviewProfileApi_Request_Schema, SaveReviewProfile_Input_Schema);

    const base = { name: 'X', description: null, config: {} };
    const valid = [
        base,
        { ...base, name: 'x'.repeat(limits.name.maxLength) },
        { ...base, description: 'x'.repeat(limits.description.minLength) },
        { ...base, description: 'x'.repeat(limits.description.maxLength) },
        { ...base, description: undefined },
    ];
    for (const input of valid) {
        assert.equal(SaveReviewProfile_Input_Schema.safeParse(input).success, true);
        assert.equal(SaveReviewProfileApi_Request_Schema.safeParse(input).success, true);
    }

    const invalid = [
        { ...base, name: '' },
        { ...base, name: ' '.repeat(limits.name.minLength) },
        { ...base, name: 'x'.repeat(limits.name.maxLength + 1) },
        { ...base, description: '' },
        { ...base, description: ' ' },
        { ...base, description: 'x'.repeat(limits.description.maxLength + 1) },
    ];
    for (const input of invalid) {
        assert.equal(SaveReviewProfile_Input_Schema.safeParse(input).success, false);
        assert.equal(SaveReviewProfileApi_Request_Schema.safeParse(input).success, false);
    }
});

test('profiles accept multiple categories, review areas and Signal Set IDs', () => {
    const ids = ['00000000-0000-4000-8000-000000000011', '00000000-0000-4000-8000-000000000022'];
    const config = {
        categories: ['SEC', 'PRF'],
        areas: ['frontend', 'backend', 'api'],
        setIds: ids,
        architectureStyles: ['microservices'],
        projectContext: { languages: ['typescript', 'javascript'] },
    };
    assert.deepEqual(ReviewProfileConfig_Schema.parse(config), config);
    assert.equal(SaveReviewProfile_Input_Schema.safeParse({ name: 'Full stack', config }).success, true);
    for (const field of ['category', 'area', 'setId']) {
        assert.equal(ReviewProfileConfig_Schema.safeParse({ [field]: 'SEC' }).success, false, field);
    }
    assert.equal(ReviewProfileConfig_Schema.safeParse({ categories: ['NOPE'] }).success, false);
    assert.equal(ReviewProfileConfig_Schema.safeParse({ areas: ['NOPE'] }).success, false);
    assert.equal(ReviewProfileConfig_Schema.safeParse({ setIds: ['not-uuid'] }).success, false);
    assert.equal(ReviewProfileConfig_Schema.safeParse({ setIds: Array.from({ length: 51 }, () => ids[0]) }).success, false);
});
