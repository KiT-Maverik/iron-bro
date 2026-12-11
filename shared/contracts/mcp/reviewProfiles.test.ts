import assert from 'node:assert/strict';
import { test } from 'node:test';
import { reviewProfileConstraints, signalConstraints } from '@iron-bro/db/safe';
import { SaveReviewProfileApi_Request_Schema } from '../api/mcp.js';
import { MULTI_SELECT_FILTER_THRESHOLD, ReadReviewProfileConfig_Schema, ReviewProfileConfig_Schema, SaveReviewProfile_Input_Schema } from './reviewProfiles.js';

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

test('saved technology facets enforce the shared maximum in MCP and HTTP while preserving withheld', () => {
    const facets = ['languages', 'frameworks', 'runtimes', 'ecosystems', 'tools', 'agentEnvironments'] as const;
    const atLimit = Array.from({ length: MULTI_SELECT_FILTER_THRESHOLD }, (_, index) => 'custom-' + index);
    const tooMany = [...atLimit, 'one-more'];
    for (const facet of facets) {
        const valid = { projectContext: { [facet]: atLimit } };
        const invalid = { projectContext: { [facet]: tooMany } };
        assert.equal(ReviewProfileConfig_Schema.safeParse(valid).success, true, facet);
        assert.equal(ReviewProfileConfig_Schema.safeParse(invalid).success, false, facet);
        assert.equal(SaveReviewProfile_Input_Schema.safeParse({ name: 'Profile', config: valid }).success, true, facet);
        assert.equal(SaveReviewProfileApi_Request_Schema.safeParse({ name: 'Profile', config: invalid }).success, false, facet);
        assert.equal(ReviewProfileConfig_Schema.safeParse({ projectContext: { [facet]: 'withheld' } }).success, true, facet);
    }
});

test('one five-choice threshold governs categories, areas, Signal Sets and every technology facet', () => {
    assert.equal(MULTI_SELECT_FILTER_THRESHOLD, 5);
    const choices = [
        ['categories', signalConstraints.category.enum.slice(0, 6)],
        ['areas', signalConstraints.areas.items.enum.slice(0, 6)],
        ['setIds', Array.from({ length: 6 }, (_, i) => `00000000-0000-4000-8000-${String(i + 1).padStart(12, '0')}`)],
    ] as const;
    for (const [key, values] of choices) {
        const valid = { [key]: values.slice(0, MULTI_SELECT_FILTER_THRESHOLD) };
        const invalid = { [key]: [...values] };
        assert.equal(ReviewProfileConfig_Schema.safeParse(valid).success, true, key);
        assert.equal(ReviewProfileConfig_Schema.safeParse(invalid).success, false, key);
        assert.equal(SaveReviewProfile_Input_Schema.safeParse({ name: 'Limits', config: invalid }).success, false, key);
        assert.equal(ReadReviewProfileConfig_Schema.safeParse(invalid).success, true,
            'Previous saved choices remain readable: ' + key);
    }
    const architectureAtLimit = { architectureStyles: Array.from({ length: MULTI_SELECT_FILTER_THRESHOLD }, (_, i) => 'style-' + i) };
    const architectureTooMany = { architectureStyles: [...architectureAtLimit.architectureStyles, 'style-5'] };
    assert.equal(ReviewProfileConfig_Schema.safeParse(architectureAtLimit).success, true);
    assert.equal(ReviewProfileConfig_Schema.safeParse(architectureTooMany).success, false);
    assert.equal(SaveReviewProfile_Input_Schema.safeParse({ name: 'Limits', config: architectureTooMany }).success, false);
    assert.equal(ReadReviewProfileConfig_Schema.safeParse(architectureTooMany).success, true);
    const previousTechnology = { projectContext: { frameworks: Array.from({ length: 6 }, (_, i) => 'framework-' + i) } };
    assert.equal(ReviewProfileConfig_Schema.safeParse(previousTechnology).success, false);
    assert.equal(ReadReviewProfileConfig_Schema.safeParse(previousTechnology).success, true);
});
