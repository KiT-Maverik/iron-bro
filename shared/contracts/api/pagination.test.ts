import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
    DEFAULT_PAGE_SIZE,
    PAGINATION_PAGE_SIZES,
    PaginationLimit_Schema,
    PaginationPageSizeEnum_Schema,
    PaginationPageSize_Schema,
    PaginationPage_Schema,
    PaginationOffset_Schema,
    PagePaginationQuery_Schema,
    OffsetPaginationQuery_Schema,
} from './pagination';

test('shared page sizes are one numeric Zod enum derived from a shared constant', () => {
    assert.deepEqual(PAGINATION_PAGE_SIZES, [4, 8, 12, 24]);
    assert.equal(DEFAULT_PAGE_SIZE, 8);
    for (const size of PAGINATION_PAGE_SIZES) {
        assert.equal(PaginationPageSizeEnum_Schema.parse(size), size);
        assert.equal(PaginationPageSize_Schema.parse(String(size)), size);
    }
    assert.equal(PaginationPageSizeEnum_Schema.safeParse(10).success, false);
    for (const invalid of [undefined, '', '10', '10000', 'oops', ['12'], -1]) {
        assert.equal(PaginationPageSize_Schema.parse(invalid), DEFAULT_PAGE_SIZE);
    }
});

test('shared pagination query schemas default to eight for missing and invalid limits', () => {
    assert.deepEqual(PagePaginationQuery_Schema.parse({}), { limit: DEFAULT_PAGE_SIZE });
    assert.deepEqual(OffsetPaginationQuery_Schema.parse({}), { limit: DEFAULT_PAGE_SIZE, offset: 0 });
    assert.deepEqual(PagePaginationQuery_Schema.parse({ limit: '8', page: '3' }), { limit: 8, page: 3 });
    assert.deepEqual(OffsetPaginationQuery_Schema.parse({ limit: '8', offset: '16' }), {
        limit: 8,
        offset: 16,
    });
    for (const limit of [undefined, '', 'oops', 0, -1, '8.5', '10000', Infinity, [12, 24]]) {
        assert.equal(PaginationLimit_Schema.parse(limit), DEFAULT_PAGE_SIZE);
        assert.equal(PagePaginationQuery_Schema.parse({ limit }).limit, DEFAULT_PAGE_SIZE);
        assert.equal(OffsetPaginationQuery_Schema.parse({ limit }).limit, DEFAULT_PAGE_SIZE);
    }
});

test('HTTP pagination only accepts enum-defined limits and rejects unbounded work by falling back', () => {
    for (const value of PAGINATION_PAGE_SIZES) {
        assert.equal(PaginationLimit_Schema.parse(value), value);
        assert.equal(PaginationLimit_Schema.parse(String(value)), value);
    }
    for (const invalid of [1, 10, 20, 50, 51, 10000, 'abc']) {
        assert.equal(PaginationLimit_Schema.parse(invalid), DEFAULT_PAGE_SIZE);
        assert.equal(PagePaginationQuery_Schema.parse({ limit: invalid }).limit, DEFAULT_PAGE_SIZE);
        assert.equal(OffsetPaginationQuery_Schema.parse({ limit: invalid }).limit, DEFAULT_PAGE_SIZE);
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
