import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { after, test } from 'node:test';
import { eq } from 'drizzle-orm';
import { Ironbros_Table, Meatbags_Table, ReviewSessions_Table, Users_Table } from '@iron-bro/db/restricted';
import { db, closeDatabaseConnection } from '../../lib/postgres.js';
import { listOwnedReviews } from './accountKeys.service.js';

if (!process.env.DATABASE_URL) throw new Error('Review history integration requires a disposable DATABASE_URL');

const made: { owner: string; user: string }[] = [];
async function identity() {
    const [owner] = await db.insert(Meatbags_Table)
        .values({ email: 'reviews-' + randomBytes(8).toString('hex') + '@example.test' })
        .returning({ id: Meatbags_Table.id });
    const [user] = await db.insert(Users_Table).values({}).returning({ id: Users_Table.id });
    await db.insert(Ironbros_Table).values({
        userId: user.id,
        ownerMeatbagId: owner.id,
        alias: 'review-' + randomBytes(6).toString('hex'),
        displayName: 'Review Test',
        claimedAt: new Date(),
    });
    made.push({ owner: owner.id, user: user.id });
    return { owner: owner.id, user: user.id };
}

after(async () => {
    for (const { owner, user } of made.reverse()) {
        await db.delete(ReviewSessions_Table).where(eq(ReviewSessions_Table.userId, user));
        await db.delete(Ironbros_Table).where(eq(Ironbros_Table.userId, user));
        await db.delete(Users_Table).where(eq(Users_Table.id, user));
        await db.delete(Meatbags_Table).where(eq(Meatbags_Table.id, owner));
    }
    await closeDatabaseConnection();
});

test('review history filters before pagination, supports name/date ASC/DESC and is owner scoped', async () => {
    const a = await identity();
    const b = await identity();
    const base = Date.now() - 1_000_000;
    await db.insert(ReviewSessions_Table).values(
        Array.from({ length: 53 }, (_, i) => ({
            userId: a.user,
            name: 'Item ' + String(i).padStart(3, '0'),
            createdTier: 'premium' as const,
            status: 'completed' as const,
            closedAt: new Date(base + i * 1000),
            completedAt: new Date(base + i * 1000),
            createdAt: new Date(base + i * 1000),
            selectionSnapshot: {},
        })),
    );
    const [open] = await db.insert(ReviewSessions_Table).values({
        userId: a.user,
        name: 'Open review',
        createdTier: 'premium',
        selectionSnapshot: {},
        createdAt: new Date(base + 60_000),
    }).returning({ id: ReviewSessions_Table.id });
    const [foreign] = await db.insert(ReviewSessions_Table).values({
        userId: b.user,
        name: 'Foreign review',
        createdTier: 'premium',
        selectionSnapshot: {},
    }).returning({ id: ReviewSessions_Table.id });

    const first = await listOwnedReviews(a.owner);
    assert.equal(first.reviews.length, 50);
    assert.ok(first.nextCursor);
    assert.ok(!first.reviews.some((row) => row.reviewSessionId === foreign.id));

    const second = await listOwnedReviews(a.owner, undefined, first.nextCursor!);
    assert.equal(second.reviews.length, 4);
    assert.equal(second.nextCursor, null);
    assert.equal(new Set([...first.reviews, ...second.reviews].map((row) => row.reviewSessionId)).size, 54);

    const onlyOpen = await listOwnedReviews(a.owner, undefined, undefined, { status: 'open' });
    assert.deepEqual(onlyOpen.reviews.map((r) => r.reviewSessionId), [open.id]);

    const completedFirst = await listOwnedReviews(a.owner, undefined, undefined, { status: 'completed' });
    assert.equal(completedFirst.reviews.length, 50);
    assert.ok(completedFirst.reviews.every((r) => r.status === 'completed'));
    const completedNext = await listOwnedReviews(a.owner, undefined, completedFirst.nextCursor!, { status: 'completed' });
    assert.equal(completedNext.reviews.length, 3);
    assert.equal(completedNext.nextCursor, null);

    const cancelledEmpty = await listOwnedReviews(a.owner, undefined, undefined, { status: 'cancelled' });
    assert.deepEqual(cancelledEmpty.reviews, []);
    assert.equal(cancelledEmpty.nextCursor, null);

    const nameAsc = await listOwnedReviews(a.owner, undefined, undefined, { sortBy: 'name', order: 'asc' });
    assert.equal(nameAsc.reviews[0]?.name, 'Item 000');
    assert.equal(nameAsc.reviews[49]?.name, 'Item 049');
    const nameNext = await listOwnedReviews(a.owner, undefined, nameAsc.nextCursor!, {
        sortBy: 'name', order: 'asc',
    });
    assert.deepEqual(nameNext.reviews.map((row) => row.name), [
        'Item 050', 'Item 051', 'Item 052', 'Open review',
    ]);

    const oldestFirst = await listOwnedReviews(a.owner, undefined, undefined, { order: 'asc' });
    assert.equal(oldestFirst.reviews[0]?.name, 'Item 000');

});
