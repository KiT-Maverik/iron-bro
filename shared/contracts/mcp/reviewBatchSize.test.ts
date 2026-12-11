import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { ReviewBatchSize_Schema } from './reviewBatchSize.js';

test('review batch size is a numeric enum with no coercion, clamping or rounding', () => {
    for (const size of [10, 20, 30, 40, 50]) assert.equal(ReviewBatchSize_Schema.parse(size), size);
    for (const invalid of [0, 1, 9, 11, 25, 51, 10.5, '10', '50', null, -10, Number.NaN]) {
        assert.equal(ReviewBatchSize_Schema.safeParse(invalid).success, false, String(invalid));
    }
});
