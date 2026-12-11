import assert from 'node:assert/strict';
import { test } from 'node:test';
import { newsConstraints } from '@iron-bro/db/safe';
import { NewsItem_Schema, NewsList_Schema, NewsListQuery_Schema, NewsSearch_Schema, NewsSeen_Request_Schema, NewsStatus_Schema } from './news';
import { GetNews_Input_Schema, GetNews_Output_Schema } from '../mcp/news';

const item = { id: 1, category: 'info', title: 'Hello Iron Bro', description: 'A brief update', createdAt: '2026-12-11T00:00:00.000Z' };

test('news is concise and strictly validated across human and MCP boundaries', () => {
    assert.ok(NewsItem_Schema.safeParse(item).success);
    assert.equal(NewsItem_Schema.safeParse({ ...item, category: 'unknown' }).success, false);
    assert.equal(NewsItem_Schema.safeParse({ ...item, category: 'mcp' }).success, true);
    assert.ok(
        NewsItem_Schema.safeParse({ ...item, title: 't'.repeat(newsConstraints.title.maxLength + 1) }).success ===
            false,
    );
    assert.ok(
        NewsItem_Schema.safeParse({ ...item, description: 'd'.repeat(newsConstraints.description.maxLength + 1) })
            .success === false,
    );
    assert.ok(NewsItem_Schema.safeParse({ ...item, title: '' }).success === false);
    // PostgreSQL length() counts code points, unlike z.string().max() on emoji.
    assert.ok(NewsItem_Schema.safeParse({
        ...item, title: '🤖'.repeat(newsConstraints.title.maxLength),
        description: '🚀'.repeat(newsConstraints.description.maxLength),
    }).success);
    assert.equal(NewsItem_Schema.safeParse({
        ...item, description: '🚀'.repeat(newsConstraints.description.maxLength + 1),
    }).success, false);
    assert.equal(NewsItem_Schema.safeParse({ ...item, title: ' '.repeat(1000) + 'ok' }).success, false);
    assert.equal(NewsItem_Schema.safeParse({ ...item, description: ' '.repeat(600) }).success, false);

    assert.ok(NewsItem_Schema.safeParse({ ...item, id: Number.MAX_SAFE_INTEGER + 2 }).success === false);
    assert.ok(NewsItem_Schema.safeParse({ ...item, credential: 'must never leak' }).success === false);
});
test('human news pages and status have strict bounded envelopes', () => {
    assert.ok(NewsList_Schema.safeParse({ news: [item], nextCursor: null, latestNewsId: 1, totalCount: 1, page: 1 }).success);
    assert.ok(
        NewsList_Schema.safeParse({ news: Array(newsConstraints.pageSize + 1).fill(item), nextCursor: null, latestNewsId: 1, totalCount: 12, page: 1 }).success === false,
    );
    assert.ok(NewsList_Schema.safeParse({ news: [item], nextCursor: null, latestNewsId: 1, totalCount: null, page: null }).success);
    assert.ok(!NewsList_Schema.safeParse({ news: [item], nextCursor: null, latestNewsId: 1 }).success);
    assert.ok(NewsStatus_Schema.safeParse({ hasUnread: false }).success);
    assert.ok(NewsStatus_Schema.safeParse({ hasUnread: false, email: 'private' }).success === false);
    assert.ok(NewsSeen_Request_Schema.safeParse({ lastSeenNewsId: -1 }).success === false);
});
test('zero-argument MCP news rejects identity injection and limits batches to ten', () => {
    assert.ok(GetNews_Input_Schema.safeParse({}).success);
    assert.ok(GetNews_Input_Schema.safeParse({ ironbroId: 'someone-else' }).success === false);
    assert.ok(GetNews_Output_Schema.safeParse({ news: [item], hasMore: false }).success);
    assert.ok(GetNews_Output_Schema.safeParse({ news: Array(11).fill(item), hasMore: true }).success === false);
});

test('search input rejects SQL metacharacters and allows real language titles', () => {
    for (const valid of ['Updates', 'Iron Bro', 'Оновлення', 'Новини Iron Bro', 'café']) {
        assert.ok(NewsSearch_Schema.safeParse(valid).success, valid);
    }
    for (const invalid of ["' OR 1=1 --", '%', 'a_b', 'x;DROP TABLE news', '<script>', 'foo\\bar', '🤖', '']) {
        assert.ok(!NewsSearch_Schema.safeParse(invalid).success, invalid);
    }
    assert.ok(!NewsSearch_Schema.safeParse('A'.repeat(81)).success);
    assert.ok(NewsListQuery_Schema.safeParse({ view: 'new', category: 'mcp', q: 'Updates', sort: 'desc' }).success);
    assert.ok(!NewsListQuery_Schema.safeParse({ sort: 'random' }).success);
    assert.ok(!NewsListQuery_Schema.safeParse({ q: '%News%' }).success);
    assert.ok(NewsListQuery_Schema.safeParse({ view: 'archive', page: 2, sort: 'desc' }).success);
    assert.ok(!NewsListQuery_Schema.safeParse({ view: 'archive', page: 0 }).success);
    assert.ok(!NewsListQuery_Schema.safeParse({ view: 'archive', page: 100001 }).success);
});
