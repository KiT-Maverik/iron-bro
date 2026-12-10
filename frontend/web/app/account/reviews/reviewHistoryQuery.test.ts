import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
    nextReviewHistoryPage,
    parseReviewHistoryQuery,
    previousReviewHistoryPage,
    reviewHistoryHref,
} from './reviewHistoryQuery';

const a = '11111111-1111-4111-8111-111111111111';
const b = '22222222-2222-4222-8222-222222222222';

test('review history has sane defaults and validates cursors', () => {
    assert.deepEqual(parseReviewHistoryQuery({}), {
        onlyOpen: false, sortBy: 'created', order: 'desc', cursor: undefined, trail: [],
    });
    assert.equal(parseReviewHistoryQuery({ cursor: 'javascript:alert(1)' }).cursor, undefined);
    assert.deepEqual(parseReviewHistoryQuery({ cursor: a, trail: 'broken' }).trail, ['start']);
});

test('next and previous cursor links preserve filters and order', () => {
    const filters = parseReviewHistoryQuery({ onlyOpen: 'true', sortBy: 'name', order: 'asc' });
    const page2 = nextReviewHistoryPage(filters, a);
    const page3 = nextReviewHistoryPage(page2, b);
    assert.deepEqual(page3.trail, ['start', a]);
    assert.equal(previousReviewHistoryPage(page3).cursor, a);
    assert.deepEqual(previousReviewHistoryPage(page2), filters);
    const href = reviewHistoryHref(page3);
    const parsedUrl = new URL(href, 'https://example.test');
    assert.equal(parsedUrl.searchParams.get('onlyOpen'), 'true');
    assert.equal(parsedUrl.searchParams.get('sortBy'), 'name');
    assert.equal(parsedUrl.searchParams.get('order'), 'asc');
    assert.equal(parsedUrl.searchParams.get('cursor'), b);
    assert.equal(parsedUrl.searchParams.get('trail'), 'start,' + a);
});
