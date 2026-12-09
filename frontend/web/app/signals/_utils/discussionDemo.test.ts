import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createDiscussionDemo } from '../_components/discussionDemo';

const signalId = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';

test('development discussion preview includes threaded, private and deleted examples', () => {
    const result = createDiscussionDemo(signalId);
    assert.equal(result.comments.length, 6);
    assert.equal(result.totalCount, 6);
    assert.equal(result.publicCount, 5);
    assert.equal(result.viewerAuthenticated, true);
    assert.equal(result.nextCursor, null);
    assert.equal(result.revisions.length, 2);
    assert.ok(result.comments.every((comment) => comment.signalId === signalId));
    assert.ok(result.comments.some((comment) => comment.deleted && comment.content === null));
    assert.ok(result.comments.some((comment) => comment.visibility === 'private'));
    const idSet = new Set(result.comments.map((comment) => comment.id));
    assert.ok(result.comments.some((comment) => comment.parentCommentId && idSet.has(comment.parentCommentId)));
    assert.ok(result.comments.some((comment) => comment.parentCommentId && result.comments.some(
        (parent) => parent.id === comment.parentCommentId && parent.parentCommentId !== null,
    )));
});

test('development discussion preview sorts and filters without a backend', () => {
    const initial = createDiscussionDemo(signalId);
    const newest = initial.comments.map((comment) => comment.createdAt);
    assert.deepEqual(newest, [...newest].sort().reverse());

    const oldest = createDiscussionDemo(signalId, 'oldest');
    const chronological = oldest.comments.map((comment) => comment.createdAt);
    assert.deepEqual(chronological, [...chronological].sort());

    const top = createDiscussionDemo(signalId, 'top');
    assert.equal(top.comments[0]?.score, 27);

    const revisionOne = initial.revisions.find((revision) => revision.revisionNumber === 1);
    assert.ok(revisionOne);
    const filtered = createDiscussionDemo(signalId, 'newest', revisionOne.id);
    assert.ok(filtered.comments.length > 0);
    assert.ok(filtered.comments.length < initial.comments.length);
    assert.ok(filtered.comments.every((comment) => comment.signalRevisionId === revisionOne.id));
    assert.equal(filtered.totalCount, filtered.comments.length);
    assert.equal(filtered.nextCursor, null);
});
