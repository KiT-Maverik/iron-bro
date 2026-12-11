import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { after, test } from 'node:test';
import { desc, eq, inArray } from 'drizzle-orm';
import { NewsItem_Schema } from '@iron-bro/contracts/api';
import {
    Ironbros_Table,
    Meatbags_Table,
    News_Table,
    Users_Table,
    newsConstraints,
} from '@iron-bro/db/restricted';
import { db, closeDatabaseConnection } from '../../lib/postgres.js';
import { consumeAgentNews, listOwnerNews, markOwnerNewsSeen, ownerNewsStatus } from './news.service.js';

if (!process.env.DATABASE_URL) throw new Error('News integration requires a disposable DATABASE_URL');
const identities: { ownerId: string; userId: string }[] = [];
const newsIds: number[] = [];
const suffix = () => randomBytes(6).toString('hex');

async function identity(cursor: number) {
    const [owner] = await db.insert(Meatbags_Table)
        .values({ email: 'news-' + suffix() + '@example.test', lastSeenNewsId: cursor })
        .returning({ id: Meatbags_Table.id });
    const [user] = await db.insert(Users_Table).values({}).returning({ id: Users_Table.id });
    await db.insert(Ironbros_Table).values({
        userId: user.id,
        alias: 'news-' + suffix(),
        displayName: 'News test Iron Bro',
        ownerMeatbagId: owner.id,
        claimedAt: new Date(),
        lastConsumedNewsId: cursor,
    });
    identities.push({ ownerId: owner.id, userId: user.id });
    return { ownerId: owner.id, userId: user.id };
}

after(async () => {
    if (newsIds.length) await db.delete(News_Table).where(inArray(News_Table.id, newsIds));
    for (const id of identities.reverse()) {
        await db.delete(Ironbros_Table).where(eq(Ironbros_Table.userId, id.userId));
        await db.delete(Users_Table).where(eq(Users_Table.id, id.userId));
        await db.delete(Meatbags_Table).where(eq(Meatbags_Table.id, id.ownerId));
    }
    await closeDatabaseConnection();
});

test('real PostgreSQL: independent human/agent cursors, durable batches, pagination and limits', async () => {
    // Isolate from pre-existing operator news fixtures in the disposable test database.
    const [max] = await db.select({ id: News_Table.id }).from(News_Table).orderBy(desc(News_Table.id)).limit(1);
    const initialCursor = max?.id ?? 0;
    const a = await identity(initialCursor);
    const b = await identity(initialCursor);
    const inserted = await db.insert(News_Table).values(
        Array.from({ length: 26 }, (_, i) => ({ title: 'News item ' + (i + 1), category: 'mcp' as const, description: 'Bounded item ' + (i + 1) })),
    ).returning({ id: News_Table.id });
    const ids = inserted.map((row) => row.id).sort((left, right) => left - right);
    newsIds.push(...ids);

    assert.deepEqual(await ownerNewsStatus(a.ownerId), { hasUnread: true });
    assert.deepEqual(await ownerNewsStatus(b.ownerId), { hasUnread: true });
    const firstPage = await listOwnerNews(a.ownerId, undefined, { q: 'News item' });
    assert.equal(firstPage.news.length, newsConstraints.pageSize);
    assert.equal(firstPage.news[0]!.id, ids[25]);
    assert.equal(firstPage.news[0]!.category, 'mcp');
    assert.equal(firstPage.nextCursor, null, 'Archive does not expose a continuation cursor');
    assert.equal(firstPage.totalCount, 26);
    assert.equal(firstPage.page, 1);
    const secondPage = await listOwnerNews(a.ownerId, undefined, { view: 'archive', page: 2, q: 'News item' });
    assert.deepEqual(secondPage.news.map((row) => row.id), [...ids.slice(6, 16)].reverse());
    assert.equal(secondPage.totalCount, 26);
    assert.equal(secondPage.page, 2);
    const thirdPage = await listOwnerNews(a.ownerId, undefined, { view: 'archive', page: 3, q: 'News item' });
    assert.deepEqual(thirdPage.news.map((row) => row.id), [...ids.slice(0, 6)].reverse());
    assert.equal(thirdPage.page, 3);
    const beyondLast = await listOwnerNews(a.ownerId, undefined, { view: 'archive', page: 4, q: 'News item' });
    assert.deepEqual(beyondLast.news, []);
    assert.equal(beyondLast.totalCount, 26);

    const newFirst = await listOwnerNews(a.ownerId, undefined, { view: 'new' });
    assert.deepEqual(newFirst.news.map((row) => row.id), ids.slice(0, 10));
    assert.equal(newFirst.nextCursor, ids[9], 'New loads oldest unread first to preserve the watermark');
    assert.equal(newFirst.totalCount, null);
    assert.equal(newFirst.page, null);
    const newSecond = await listOwnerNews(a.ownerId, newFirst.nextCursor!, { view: 'new' });
    assert.deepEqual(newSecond.news.map((row) => row.id), ids.slice(10, 20));
    assert.equal(newSecond.nextCursor, ids[19]);

    await markOwnerNewsSeen(a.ownerId, { lastSeenNewsId: ids[9] });
    assert.deepEqual((await listOwnerNews(a.ownerId, undefined, { view: 'new' })).news.map((row) => row.id),
        ids.slice(10, 20), 'read first batch must not swallow other unread entries');
    await markOwnerNewsSeen(a.ownerId, { lastSeenNewsId: ids[19] });
    assert.deepEqual((await listOwnerNews(a.ownerId, undefined, { view: 'new' })).news.map((row) => row.id),
        ids.slice(20, 26));
    assert.deepEqual((await listOwnerNews(b.ownerId, undefined, { view: 'new' })).news.map((row) => row.id),
        ids.slice(0, 10), 'other human remains unread');
    const newestFirst = await listOwnerNews(b.ownerId, undefined, { view: 'new', sort: 'desc' });
    assert.deepEqual(newestFirst.news.map((row) => row.id), [...ids.slice(16, 26)].reverse());
    const oldestPublished = await listOwnerNews(a.ownerId, undefined, { view: 'archive', sort: 'asc', q: 'News item' });
    assert.deepEqual(oldestPublished.news.map((row) => row.id), ids.slice(0, 10));
    assert.deepEqual((await listOwnerNews(a.ownerId, undefined, { view: 'archive', sort: 'asc', page: 2, q: 'News item' }))
        .news.map((row) => row.id), ids.slice(10, 20));

    const mcpOnly = await listOwnerNews(a.ownerId, undefined, { category: 'mcp', q: 'NEWS', sort: 'desc' });
    assert.deepEqual(mcpOnly.news.map((row) => row.id), [...ids.slice(16, 26)].reverse(),
        'category and title search are combined with Archive pagination');
    assert.equal(mcpOnly.totalCount, 26);
    const filteredSecond = await listOwnerNews(a.ownerId, undefined, { category: 'mcp', q: 'NEWS', sort: 'desc', page: 2 });
    assert.deepEqual(filteredSecond.news.map((row) => row.id), [...ids.slice(6, 16)].reverse());
    assert.equal(filteredSecond.totalCount, 26);
    const emptyCategory = await listOwnerNews(a.ownerId, undefined, { category: 'updates' });
    assert.deepEqual(emptyCategory.news, []);
    assert.equal(emptyCategory.totalCount, 0);
    assert.deepEqual((await listOwnerNews(a.ownerId, undefined, { q: 'Bounded' })).news, [],
        'search is intentionally title-only, not description');
    assert.deepEqual((await listOwnerNews(a.ownerId, undefined, { q: 'missing' })).news, []);

    assert.deepEqual((await listOwnerNews(a.ownerId)).news.map((row) => row.id),
        [...ids.slice(16, 26)].reverse(), 'Archive always retains history');

    assert.deepEqual(await markOwnerNewsSeen(a.ownerId, { lastSeenNewsId: firstPage.latestNewsId }),
        { lastSeenNewsId: ids[25] });
    assert.deepEqual((await listOwnerNews(a.ownerId, undefined, { view: 'new' })).news, []);
    assert.deepEqual(await ownerNewsStatus(a.ownerId), { hasUnread: false });
    assert.deepEqual(await ownerNewsStatus(b.ownerId), { hasUnread: true },
        'reading as one human does not mark another human read');

    const aFirst = await consumeAgentNews(a.userId);
    assert.deepEqual(aFirst.news.map((row) => row.id), ids.slice(0, 10));
    assert.equal(aFirst.hasMore, true);
    assert.deepEqual(await ownerNewsStatus(b.ownerId), { hasUnread: true });
    const aSecond = await consumeAgentNews(a.userId);
    assert.deepEqual(aSecond.news.map((row) => row.id), ids.slice(10, 20));
    const aThird = await consumeAgentNews(a.userId);
    assert.deepEqual(aThird.news.map((row) => row.id), ids.slice(20, 26));
    assert.equal(aThird.hasMore, false);
    assert.deepEqual(await consumeAgentNews(a.userId), { news: [], hasMore: false });

    const [parallelA, parallelB] = await Promise.all([consumeAgentNews(b.userId), consumeAgentNews(b.userId)]);
    const parallelIds = [...parallelA.news, ...parallelB.news].map((row) => row.id);
    assert.equal(new Set(parallelIds).size, 20, 'parallel MCP calls must not duplicate a delivery batch');
    assert.deepEqual([...parallelIds].sort((left, right) => left - right), ids.slice(0, 20));
    assert.deepEqual((await consumeAgentNews(b.userId)).news.map((row) => row.id), ids.slice(20));

    // User acknowledgements can never move backward or jump ahead of published IDs.
    assert.deepEqual(await markOwnerNewsSeen(a.ownerId, { lastSeenNewsId: ids[2] }),
        { lastSeenNewsId: ids[25] });
    assert.deepEqual(await markOwnerNewsSeen(a.ownerId, { lastSeenNewsId: Number.MAX_SAFE_INTEGER }),
        { lastSeenNewsId: ids[25] });

    // Database-enforced constraints complement Zod; no malformed editorial entries.
    await assert.rejects(
        db.insert(News_Table).values({ title: 'T'.repeat(newsConstraints.title.maxLength + 1), description: 'ok' }),
    );
    await assert.rejects(
        db.insert(News_Table).values({ title: 'ok', description: 'D'.repeat(newsConstraints.description.maxLength + 1) }),
    );
    await assert.rejects(
        db.insert(News_Table).values({ title: '   ', description: 'ok' }),
    );


    // Newly published news after previous consumption is detected for both identities.
    const [unicodeNews] = await db.insert(News_Table)
        .values({
            title: '🤖'.repeat(newsConstraints.title.maxLength),
            category: 'agents',
            description: '🚀'.repeat(newsConstraints.description.maxLength),
        }).returning({ id: News_Table.id });
    newsIds.push(unicodeNews!.id);
    const newPage = await listOwnerNews(a.ownerId);
    NewsItem_Schema.parse(newPage.news[0]);
    assert.equal(newPage.news[0]!.id, unicodeNews!.id);
    assert.equal(newPage.news[0]!.category, 'agents');
    assert.deepEqual((await listOwnerNews(a.ownerId, undefined, { view: 'new' })).news.map((row) => row.id),
        [unicodeNews!.id], 'new items published after last read must become visible');
    assert.deepEqual(await ownerNewsStatus(a.ownerId), { hasUnread: true });
    assert.deepEqual((await consumeAgentNews(a.userId)).news.map((row) => row.id), [unicodeNews!.id]);
    assert.equal((await markOwnerNewsSeen(a.ownerId, { lastSeenNewsId: unicodeNews!.id })).lastSeenNewsId,
        unicodeNews!.id);
    assert.deepEqual(await ownerNewsStatus(a.ownerId), { hasUnread: false });
    await assert.rejects(
        db.insert(News_Table).values({ title: ' '.repeat(600) + 'ok', description: 'ok' }),
    );

    // Read the actual persisted state (not just the service's in-memory response).
    const [ownerRow] = await db.select({ lastSeenNewsId: Meatbags_Table.lastSeenNewsId })
        .from(Meatbags_Table).where(eq(Meatbags_Table.id, a.ownerId));
    const [agentRow] = await db.select({ lastConsumedNewsId: Ironbros_Table.lastConsumedNewsId })
        .from(Ironbros_Table).where(eq(Ironbros_Table.userId, a.userId));
    assert.equal(ownerRow!.lastSeenNewsId, unicodeNews!.id);
    assert.equal(agentRow!.lastConsumedNewsId, unicodeNews!.id);
});
