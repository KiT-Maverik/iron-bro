import assert from 'node:assert/strict';
import { test } from 'node:test';
import { SearchReviewProfileSignals_Input_Schema, SearchReviewProfileSignals_Output_Schema } from './listSignals.js';

const profile = '11111111-1111-4111-8111-111111111111';

test('authenticated profile index accepts typed profile/XOR filters without delivery idempotency fields', () => {
    assert.equal(
        SearchReviewProfileSignals_Input_Schema.safeParse({
            reviewProfileId: profile,
            projectContext: { languages: ['typescript'], frameworks: [] },
        }).success,
        true,
    );
    for (const size of [10, 20, 30, 40, 50]) {
        assert.equal(SearchReviewProfileSignals_Input_Schema.safeParse({ reviewProfileId: profile, size }).success, true);
    }
    for (const size of [1, 8, 11, 25, 51, '10']) {
        assert.equal(SearchReviewProfileSignals_Input_Schema.safeParse({ reviewProfileId: profile, size }).success, false);
    }
    assert.equal(SearchReviewProfileSignals_Input_Schema.safeParse({ reviewProfileId: 'bad' }).success, false);
    assert.equal(
        SearchReviewProfileSignals_Input_Schema.safeParse({ reviewProfileId: profile, userId: profile }).success,
        false,
    );
    assert.equal(
        SearchReviewProfileSignals_Input_Schema.safeParse({ reviewProfileId: profile, idempotencyKey: profile })
            .success,
        false,
    );
});

test('profile index returns only public summaries and conditionally expanded filters', () => {
    assert.equal(SearchReviewProfileSignals_Output_Schema.safeParse({ signals: [], nextCursor: null }).success, true);
    assert.equal(
        SearchReviewProfileSignals_Output_Schema.safeParse({
            signals: [],
            nextCursor: null,
            effectiveFilters: { category: 'SEC', size: 10, projectContext: { languages: ['typescript'] } },
        }).success,
        true,
    );
    assert.equal(
        SearchReviewProfileSignals_Output_Schema.safeParse({
            signals: [],
            nextCursor: null,
            reviewerAccountId: profile,
        }).success,
        false,
    );
});
