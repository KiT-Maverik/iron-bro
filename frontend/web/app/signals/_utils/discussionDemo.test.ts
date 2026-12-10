import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createDiscussionDemo, withDemoInteractions } from '../_components/discussionDemo';
import { flattenDiscussionThreads } from '../_components/discussionThreads';
import { DISCUSSION_PAGE_SIZE } from '../_components/discussionTypes';

const signalId = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';

function readAll(sort: 'newest' | 'oldest' | 'top' = 'newest', revisionId = '') {
    const pages = [];
    let cursor: string | null = null;
    do {
        const page = createDiscussionDemo(signalId, sort, revisionId, cursor);
        pages.push(page);
        cursor = page.nextCursor;
        assert.ok(pages.length <= 10, 'pagination terminates');
    } while (cursor);
    return pages;
}

test('preview has 83 comments across three real-size cursor pages without duplicates', () => {
    const pages = readAll();
    assert.equal(pages.length, 3);
    assert.deepEqual(pages.map((page) => page.comments.length), [40, 40, 3]);
    assert.equal(pages[0]?.nextCursor, 'preview:40');
    assert.equal(pages[1]?.nextCursor, 'preview:80');
    assert.equal(pages[2]?.nextCursor, null);
    const comments = pages.flatMap((page) => page.comments);
    assert.equal(new Set(comments.map((comment) => comment.id)).size, 83);
    assert.ok(comments.every((comment) => comment.signalId === signalId));
    assert.ok(pages.every((page) => page.totalCount === 83));
    assert.equal(pages[0]?.viewerAuthenticated, true);
    assert.equal(pages[0]?.viewerCanPublishPublic, true);
    assert.equal(pages[0]?.revisions.length, 2);
});

test('preview exercises deep nested replies, private notes, votes and deletion', () => {
    const comments = readAll().flatMap((page) => page.comments);
    const byId = new Map(comments.map((comment) => [comment.id, comment]));
    assert.ok(comments.some((comment) => comment.deleted && comment.content === null));
    assert.ok(comments.some((comment) => comment.visibility === 'private' && comment.mine));
    assert.ok(comments.some((comment) => comment.myVote !== 0));
    assert.ok(comments.some((comment) => comment.parentCommentId && byId.has(comment.parentCommentId)));
    assert.ok(
        comments.some((comment) =>
            comment.parentCommentId &&
            byId.get(comment.parentCommentId)?.parentCommentId !== null &&
            byId.get(comment.parentCommentId)?.parentCommentId !== undefined,
        ),
        'reply to a reply',
    );
    const flattened = flattenDiscussionThreads(comments);
    assert.equal(flattened.length, comments.length);
    assert.ok(flattened.some((entry) => entry.depth >= 4), 'nested deeper than three levels');
    assert.equal(new Set(flattened.map((entry) => entry.comment.id)).size, comments.length);
});

test('all sort orders and revision filters keep paging consistent', () => {
    const first = createDiscussionDemo(signalId);
    const newest = readAll('newest').flatMap((page) => page.comments);
    assert.deepEqual(
        newest.map((comment) => comment.createdAt),
        [...newest].map((comment) => comment.createdAt).sort().reverse(),
    );
    const oldest = readAll('oldest').flatMap((page) => page.comments);
    assert.deepEqual(
        oldest.map((comment) => comment.createdAt),
        [...oldest].map((comment) => comment.createdAt).sort(),
    );
    assert.equal(createDiscussionDemo(signalId, 'top').comments[0]?.score, 27);

    const revTwo = first.revisions.find((revision) => revision.revisionNumber === 2);
    assert.ok(revTwo);
    const filteredPages = readAll('newest', revTwo.id);
    assert.ok(filteredPages.length > 1, 'revision filter is also paginated');
    const filtered = filteredPages.flatMap((page) => page.comments);
    assert.ok(filtered.every((comment) => !comment.signalRevisionId || comment.signalRevisionId === revTwo.id));
    assert.equal(filtered.length, filteredPages[0]?.totalCount);
    assert.ok(filteredPages.every((page) => page.comments.length <= DISCUSSION_PAGE_SIZE));
});

test('invalid preview cursors are rejected; page-size matches live API', () => {
    assert.equal(DISCUSSION_PAGE_SIZE, 40);
    assert.throws(() => createDiscussionDemo(signalId, 'newest', '', 'not-a-cursor'));
    assert.throws(() => createDiscussionDemo(signalId, 'newest', '', 'preview:-1'));
    assert.throws(() => createDiscussionDemo(signalId, 'newest', '', 'preview:100000'));
});

test('standalone orphan replies are still rendered when parents are on another page', () => {
    const page = createDiscussionDemo(signalId);
    const flat = flattenDiscussionThreads(page.comments);
    assert.equal(flat.length, page.comments.length);
    assert.equal(new Set(flat.map((entry) => entry.comment.id)).size, flat.length);
});

test('preview deletion and voting overlay apply across pages without mutating fixtures', () => {
    const initial = readAll().flatMap((page) => page.comments);
    const own = initial.find((comment) => comment.mine && !comment.deleted);
    const votable = initial.find((comment) => !comment.mine && !comment.deleted && comment.visibility === 'public');
    assert.ok(own);
    assert.ok(votable);

    const deletedIds = new Set([own.id]);
    const updatedVote = { score: votable.score + 1 - votable.myVote, myVote: 1 as const };
    const votes = new Map([[votable.id, updatedVote]]);
    const updated = withDemoInteractions(initial, deletedIds, votes);

    assert.equal(updated.find((comment) => comment.id === own.id)?.deleted, true);
    assert.equal(updated.find((comment) => comment.id === own.id)?.content, null);
    assert.equal(updated.find((comment) => comment.id === votable.id)?.score, updatedVote.score);
    assert.equal(updated.find((comment) => comment.id === votable.id)?.myVote, 1);
    assert.equal(own.deleted, false, 'fixture is never modified');
    assert.equal(votable.score, initial.find((comment) => comment.id === votable.id)?.score);

    const anotherOrder = readAll('oldest').flatMap((page) => page.comments);
    const afterSort = withDemoInteractions(anotherOrder, deletedIds, votes);
    assert.equal(afterSort.find((comment) => comment.id === own.id)?.deleted, true);
    assert.equal(afterSort.find((comment) => comment.id === votable.id)?.myVote, 1);
});
