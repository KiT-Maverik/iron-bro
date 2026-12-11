import { asc, desc, eq, gt, lt, sql } from 'drizzle-orm';
import { Ironbros_Table, Meatbags_Table, News_Table, newsConstraints } from '@iron-bro/db/restricted';
import { NewsSeen_Request_Schema } from '@iron-bro/contracts/api';
import { db } from '../../lib/postgres.js';
import { McpHttpError } from '../mcp/mcp.errors.js';

const notFound = () => new McpHttpError(404, 'ACCOUNT_NOT_FOUND', 'Account not found');
const toItem = (row: typeof News_Table.$inferSelect) => ({
    id: row.id,
    title: row.title,
    category: row.category,
    description: row.description,
    createdAt: row.createdAt.toISOString(),
});

/** Human New and Archive are both bounded, indexed keyset feeds; no total-count scan. */
export async function listOwnerNews(meatbagId: string, cursor?: number, view: 'new' | 'archive' = 'archive') {
    const [owner] = await db
        .select({ lastSeenNewsId: Meatbags_Table.lastSeenNewsId })
        .from(Meatbags_Table)
        .where(eq(Meatbags_Table.id, meatbagId))
        .limit(1);
    if (!owner) throw notFound();
    const [latest] = await db.select({ id: News_Table.id }).from(News_Table).orderBy(desc(News_Table.id)).limit(1);
    const rows = await db
        .select()
        .from(News_Table)
        .where(
            view === 'new'
                ? gt(News_Table.id, Math.max(owner.lastSeenNewsId, cursor ?? 0))
                : cursor === undefined
                  ? undefined
                  : lt(News_Table.id, cursor),
        )
        .orderBy(view === 'new' ? asc(News_Table.id) : desc(News_Table.id))
        .limit(newsConstraints.pageSize + 1);
    const page = rows.slice(0, newsConstraints.pageSize);
    return {
        news: page.map(toItem),
        nextCursor: rows.length > newsConstraints.pageSize ? page[page.length - 1]!.id : null,
        latestNewsId: latest?.id ?? 0,
    };
}

/** The human read marker is independent of the Iron Bro MCP delivery cursor. */
export async function ownerNewsStatus(meatbagId: string) {
    const [owner] = await db
        .select({ cursor: Meatbags_Table.lastSeenNewsId })
        .from(Meatbags_Table)
        .where(eq(Meatbags_Table.id, meatbagId))
        .limit(1);
    if (!owner) throw notFound();
    const [unread] = await db
        .select({ id: News_Table.id })
        .from(News_Table)
        .where(gt(News_Table.id, owner.cursor))
        .limit(1);
    return { hasUnread: Boolean(unread) };
}

/** Monotone, bounded acknowledgement: cannot jump past the currently published news. */
export async function markOwnerNewsSeen(meatbagId: string, payload: unknown) {
    const { lastSeenNewsId } = NewsSeen_Request_Schema.parse(payload);
    const [owner] = await db
        .update(Meatbags_Table)
        .set({
            lastSeenNewsId: sql`GREATEST(${Meatbags_Table.lastSeenNewsId}, LEAST(${lastSeenNewsId}, COALESCE((SELECT max(id) FROM ${News_Table}), 0)))`,
        })
        .where(eq(Meatbags_Table.id, meatbagId))
        .returning({ lastSeenNewsId: Meatbags_Table.lastSeenNewsId });
    if (!owner) throw notFound();
    return { lastSeenNewsId: owner.lastSeenNewsId };
}

/** Serialize delivery for a given Iron Bro so parallel MCP invocations cannot return the same batch. */
export async function consumeAgentNews(ironbroId: string) {
    return db.transaction(async (tx) => {
        const [agent] = await tx
            .select({ cursor: Ironbros_Table.lastConsumedNewsId })
            .from(Ironbros_Table)
            .where(eq(Ironbros_Table.userId, ironbroId))
            .for('update')
            .limit(1);
        if (!agent) throw notFound();
        const rows = await tx
            .select()
            .from(News_Table)
            .where(gt(News_Table.id, agent.cursor))
            .orderBy(asc(News_Table.id))
            .limit(newsConstraints.agentBatchSize + 1);
        const page = rows.slice(0, newsConstraints.agentBatchSize);
        const lastId = page.at(-1)?.id;
        if (lastId !== undefined) {
            await tx
                .update(Ironbros_Table)
                .set({ lastConsumedNewsId: lastId })
                .where(eq(Ironbros_Table.userId, ironbroId));
        }
        return { news: page.map(toItem), hasMore: rows.length > newsConstraints.agentBatchSize };
    });
}
