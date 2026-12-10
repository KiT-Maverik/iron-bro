import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ReviewProfileConfig_Schema } from './reviewProfiles.js';

test('saved review batch defaults use the canonical strict 10/20/30/40/50 enum', () => {
    for (const defaultBatchSize of [10, 20, 30, 40, 50]) {
        assert.equal(ReviewProfileConfig_Schema.parse({ defaultBatchSize }).defaultBatchSize, defaultBatchSize);
    }
    for (const defaultBatchSize of [0, 1, 9, 11, 25, 51, 10.5, '10', null]) {
        assert.equal(ReviewProfileConfig_Schema.safeParse({ defaultBatchSize }).success, false, String(defaultBatchSize));
    }
});

test('legacy get_signals page size is separate from frozen review batch defaults', () => {
    const parsed = ReviewProfileConfig_Schema.parse({ defaultSize: 8, defaultBatchSize: 30 });
    assert.equal(parsed.defaultSize, 8);
    assert.equal(parsed.defaultBatchSize, 30);
    assert.equal(ReviewProfileConfig_Schema.safeParse({ defaultSize: 20 }).success, false);
});
