import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ReviewProfileConfig_Schema, parseStoredReviewProfileConfig } from './reviewProfiles.js';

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

test('historical stored 1–10 profile page sizes are ignored rather than rejecting owned profiles', () => {
    assert.deepEqual(parseStoredReviewProfileConfig({ defaultSize: 8, category: 'SEC' }), { category: 'SEC' });
    assert.deepEqual(parseStoredReviewProfileConfig({ defaultSize: 10, defaultBatchSize: 30 }), { defaultBatchSize: 30 });
    assert.equal(ReviewProfileConfig_Schema.safeParse({ defaultBatchSize: 30, unexpected: true }).success, false);
});
