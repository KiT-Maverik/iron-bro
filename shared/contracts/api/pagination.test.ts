import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
    PaginationLimit_Schema,
    PaginationPage_Schema,
    PaginationOffset_Schema,
    PagePaginationQuery_Schema,
    OffsetPaginationQuery_Schema,
} from './pagination';

test('shared pagination query schemas resolve defaults for page and offset modes', () => {
    assert.deepEqual(PagePaginationQuery_Schema.parse({}), { limit: 20 });
    assert.deepEqual(OffsetPaginationQuery_Schema.parse({}), { limit: 20, offset: 0 });
    assert.deepEqual(PagePaginationQuery_Schema.parse({ limit: '8', page: '3' }), { limit: 8, page: 3 });
    assert.deepEqual(OffsetPaginationQuery_Schema.parse({ limit: '8', offset: '16' }), {
        limit: 8,
        offset: 16,
    });
});

test('shared pagination values reject invalid ranges and query parameters', () => {
    for (const invalid of [0, -1, 51, 'invalid']) {
        assert.equal(PaginationLimit_Schema.safeParse(invalid).success, false);
    }
    for (const invalid of [0, -1, 10001, 1.5]) {
        assert.equal(PaginationPage_Schema.safeParse(invalid).success, false);
    }
    for (const invalid of [-1, 10001, 1.5]) {
        assert.equal(PaginationOffset_Schema.safeParse(invalid).success, false);
    }
    assert.equal(PagePaginationQuery_Schema.safeParse({ page: 1, offset: 0 }).success, false);
    assert.equal(OffsetPaginationQuery_Schema.safeParse({ offset: 0, page: 1 }).success, false);
});
