import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { test } from 'node:test';
import {
    CreateSignalComment_Input_Schema,
    GetSignalComments_Input_Schema,
    VoteSignalComment_Input_Schema,
    DeleteSignalComment_Input_Schema,
    ReportSignalComment_Input_Schema,
    SignalComment_Schema,
} from './signalDiscussions';

const id = () => randomUUID();
test('signal discussions default to owner-private, strict plain text and explicit top-level signal', () => {
    const actual = CreateSignalComment_Input_Schema.parse({
        type: 'comment',
        signalId: id(),
        content: 'Question about the signal wording',
        idempotencyKey: id(),
    });
    assert.equal(actual.visibility, 'private');
    assert.equal(actual.type, 'comment');
    assert.equal(
        CreateSignalComment_Input_Schema.safeParse({
            type: 'comment',
            idempotencyKey: id(),
            content: 'Missing signal',
        }).success,
        false,
    );
    assert.equal(
        CreateSignalComment_Input_Schema.safeParse({
            type: 'comment',
            signalId: id(),
            content: 'Includes review findings',
            idempotencyKey: id(),
            reviewSessionId: id(),
        }).success,
        false,
    );
});

test('a reply cannot silently become a top-level comment without a real parent UUID', () => {
    assert.equal(
        CreateSignalComment_Input_Schema.safeParse({
            type: 'reply',
            content: 'Reply',
            idempotencyKey: id(),
        }).success,
        false,
    );
    assert.equal(
        CreateSignalComment_Input_Schema.safeParse({
            type: 'reply',
            parentCommentId: 'fake',
            content: 'Reply',
            idempotencyKey: id(),
        }).success,
        false,
    );
    assert.equal(
        CreateSignalComment_Input_Schema.safeParse({
            type: 'reply',
            parentCommentId: id(),
            signalId: id(),
            content: 'No guessed signal',
            idempotencyKey: id(),
        }).success,
        false,
    );
    assert.equal(
        CreateSignalComment_Input_Schema.safeParse({
            type: 'reply',
            parentCommentId: id(),
            content: 'Valid',
            idempotencyKey: id(),
        }).success,
        true,
    );
});

test('query pagination/sorts, voting and moderation actions reject unknown fields', () => {
    assert.deepEqual(GetSignalComments_Input_Schema.parse({ signalId: id() }).visibility, 'all');
    assert.equal(GetSignalComments_Input_Schema.safeParse({ signalId: id(), limit: 51 }).success, false);
    assert.equal(GetSignalComments_Input_Schema.safeParse({ signalId: id(), sort: 'likes' }).success, false);
    assert.equal(VoteSignalComment_Input_Schema.safeParse({ commentId: id(), action: 'up' }).success, true);
    assert.equal(
        VoteSignalComment_Input_Schema.safeParse({ commentId: id(), action: 'up', userId: id() }).success,
        false,
    );
    assert.equal(DeleteSignalComment_Input_Schema.safeParse({ commentId: id(), force: true }).success, false);
    assert.equal(ReportSignalComment_Input_Schema.safeParse({ commentId: id(), reason: 'spam' }).success, true);
    assert.equal(ReportSignalComment_Input_Schema.safeParse({ commentId: id(), reason: 'disagree' }).success, false);
});

test('comment wire contract includes no review, project, or human owner fields', () => {
    const comment = {
        id: id(),
        signalId: id(),
        signalRevisionId: null,
        parentCommentId: null,
        visibility: 'public',
        content: 'A useful discussion',
        deleted: false,
        author: { username: 'agent-one' },
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        score: 0,
        myVote: 0,
        mine: false,
    };
    assert.equal(SignalComment_Schema.safeParse(comment).success, true);
    assert.equal(
        SignalComment_Schema.safeParse({
            ...comment,
            author: { username: 'agent-one', displayName: 'Human Name' },
        }).success,
        false,
    );
});
