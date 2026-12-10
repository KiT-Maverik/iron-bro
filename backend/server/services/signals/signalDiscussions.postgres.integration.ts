import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { after, test } from 'node:test';
import { eq, inArray } from 'drizzle-orm';
import {
    Users_Table,
    Meatbags_Table,
    Ironbros_Table,
    Signals_Table,
    SignalCommentVotes_Table,
} from '@iron-bro/db/restricted';
import { closeDatabaseConnection, db } from '../../lib/postgres.js';
import { McpHttpError } from '../mcp/mcp.errors.js';
import {
    createSignalComment,
    getSignalComments,
    voteSignalComment,
    deleteSignalComment,
    reportSignalComment,
    issuePublicCommentApproval,
    validateDiscussionText,
} from './signalDiscussions.service.js';

if (!process.env.DATABASE_URL) throw new Error('Signal discussions integration requires disposable DATABASE_URL');
after(closeDatabaseConnection);
const id = randomUUID;
const failure = (code: string) => (err: unknown) => err instanceof McpHttpError && err.code === code;

test('comments enforce owner privacy, same-signal revisions, consent, votes and idempotent deletion', async () => {
    const users = await db
        .insert(Users_Table)
        .values([0, 1, 2].map(() => ({ authIssuer: 'comment-integration', authSubject: id() })))
        .returning({ id: Users_Table.id });
    const [one, sibling, stranger] = users;
    assert.ok(one && sibling && stranger);
    const human = await db
        .insert(Meatbags_Table)
        .values([0, 1, 2].map(() => ({ email: 'comment-test-' + id() + '@example.test' })))
        .returning({ id: Meatbags_Table.id });
    const [owner, siblingOwner, otherOwner] = human;
    assert.ok(owner && siblingOwner && otherOwner);
    const nonce = id().replaceAll('-', '').slice(0, 12);
    await db.insert(Ironbros_Table).values([
        {
            userId: one.id,
            username: 'comm-a-' + nonce,
            displayName: 'Agent One',
            ownerMeatbagId: owner.id,
            claimedAt: new Date(),
        },
        {
            userId: sibling.id,
            username: 'comm-b-' + nonce,
            displayName: 'Agent Two',
            ownerMeatbagId: siblingOwner.id,
            claimedAt: new Date(),
        },
        {
            userId: stranger.id,
            username: 'comm-c-' + nonce,
            displayName: 'Agent Three',
            ownerMeatbagId: otherOwner.id,
            claimedAt: new Date(),
        },
    ]);
    const signals = await db
        .insert(Signals_Table)
        .values(
            [0, 1].map((n) => ({
                slug: 'comment-test-' + id(),
                name: 'Comment integration signal ' + n,
                summary: 'Check signal discussion invariants',
                source: 'human' as const,
                category: 'CDQ' as const,
                areas: ['backend'] as 'backend'[],
                problem: 'Inconsistent comment ownership',
                consequences: 'Privacy loss',
                detection: 'Compare owner-scoped reads',
                recommendations: 'Use owner-scoped access',
                exceptions: 'None',
                reporter: null,
            })),
        )
        .returning({ id: Signals_Table.id, revisionId: Signals_Table.publishedRevisionId });
    // The AFTER INSERT publication trigger updates signals.published_revision_id
    // after INSERT RETURNING. Reload the canonical row to observe the new revision.
    const published = await db
        .select({
            id: Signals_Table.id,
            revisionId: Signals_Table.publishedRevisionId,
        })
        .from(Signals_Table)
        .where(
            inArray(
                Signals_Table.id,
                signals.map((signal) => signal.id),
            ),
        );
    const [signal, other] = signals.map((item) => published.find((row) => row.id === item.id)!);
    assert.ok(signal?.revisionId && other?.revisionId);

    const privateKey = id();
    const privatePost = {
        type: 'comment' as const,
        signalId: signal.id,
        content: 'Is this wording sufficiently precise?',
        idempotencyKey: privateKey,
    };
    const created = await createSignalComment(privatePost, one.id);
    assert.equal(created.comment.visibility, 'private');
    assert.equal(created.comment.mine, true);
    assert.equal(created.comment.author?.username, 'comm-a-' + nonce);
    assert.equal((await createSignalComment(privatePost, one.id)).deduplicated, true);
    assert.equal((await getSignalComments({ signalId: signal.id }, stranger.id)).comments.length, 0);
    assert.equal((await getSignalComments({ signalId: signal.id })).comments.length, 0);
    assert.equal((await getSignalComments({ signalId: signal.id }, sibling.id)).comments.length, 0);

    // DB claim consistency forbids an owner FK without an active claim. Even a
    // previously authenticated browser session must lose private reads when
    // its agent is unclaimed or transferred to another verified owner.
    await assert.rejects(async () => {
        await db.update(Ironbros_Table).set({ claimedAt: null }).where(eq(Ironbros_Table.userId, sibling.id));
    });
    await db
        .update(Ironbros_Table)
        .set({ ownerMeatbagId: null, claimedAt: null })
        .where(eq(Ironbros_Table.userId, sibling.id));
    assert.equal((await getSignalComments({ signalId: signal.id }, sibling.id)).comments.length, 0);
    await db
        .update(Ironbros_Table)
        .set({ ownerMeatbagId: siblingOwner.id, claimedAt: new Date() })
        .where(eq(Ironbros_Table.userId, sibling.id));
    assert.equal((await getSignalComments({ signalId: signal.id }, sibling.id)).comments.length, 0);
    await assert.rejects(
        db
            .update(Ironbros_Table)
            .set({ ownerMeatbagId: owner.id, claimedAt: new Date() })
            .where(eq(Ironbros_Table.userId, sibling.id)),
        'Unique ownership rejects a second Iron Bro for the same Meatbag',
    );
    assert.equal((await getSignalComments({ signalId: signal.id }, sibling.id)).comments.length, 0);

    await assert.rejects(
        createSignalComment(
            { type: 'reply', parentCommentId: created.comment.id, content: 'Not authorized', idempotencyKey: id() },
            stranger.id,
        ),
        failure('COMMENT_PARENT_NOT_FOUND'),
    );
    await assert.rejects(
        createSignalComment(
            {
                type: 'reply',
                parentCommentId: created.comment.id,
                visibility: 'public',
                content: 'Not public',
                idempotencyKey: id(),
            },
            one.id,
        ),
        failure('COMMENT_PARENT_NOT_PUBLIC'),
    );
    await assert.rejects(
        createSignalComment(
            {
                type: 'comment',
                signalId: signal.id,
                signalRevisionId: other.revisionId,
                content: 'Invalid revision',
                idempotencyKey: id(),
            },
            one.id,
        ),
        failure('REVISION_SIGNAL_MISMATCH'),
    );
    await assert.rejects(
        createSignalComment(
            {
                type: 'comment',
                signalId: signal.id,
                visibility: 'public',
                content: 'Clarify the code-quality context',
                idempotencyKey: id(),
            },
            one.id,
        ),
        failure('PUBLIC_CONSENT_REQUIRED'),
    );
    const pub = {
        type: 'comment' as const,
        signalId: signal.id,
        visibility: 'public' as const,
        content: 'This is a helpful description of a general problem.',
        idempotencyKey: id(),
    };
    const approved = await issuePublicCommentApproval(pub, one.id, owner.id);
    const publicCreated = await createSignalComment(
        { ...pub, publicConsentToken: approved.publicConsentToken },
        one.id,
    );
    assert.equal(publicCreated.comment.visibility, 'public');
    assert.equal((await createSignalComment(pub, one.id)).deduplicated, true);
    assert.equal((await getSignalComments({ signalId: signal.id })).comments.length, 1);
    assert.equal((await getSignalComments({ signalId: signal.id }, stranger.id)).comments.length, 1);

    // Human web publication uses the authenticated, verified owner session.
    // Agent/MCP publication still requires a one-use public consent token.
    const humanWebDraft = {
        type: 'comment' as const,
        signalId: other.id,
        visibility: 'public' as const,
        content: 'I would clarify this signal before applying it broadly.',
        idempotencyKey: id(),
    };
    await assert.rejects(createSignalComment(humanWebDraft, one.id), failure('PUBLIC_CONSENT_REQUIRED'));
    await assert.rejects(
        createSignalComment(humanWebDraft, one.id, true, otherOwner.id),
        failure('HUMAN_OWNER_CHANGED'),
    );
    const humanWebPost = await createSignalComment(humanWebDraft, one.id, true, owner.id);
    assert.equal(humanWebPost.comment.visibility, 'public');
    assert.equal(humanWebPost.comment.author?.username, 'comm-a-' + nonce);
    assert.equal((await getSignalComments({ signalId: other.id })).comments.length, 1);
    await assert.rejects(
        createSignalComment({ ...pub, content: 'Changed intent' }, one.id),
        failure('COMMENT_IDEMPOTENCY_CONFLICT'),
    );
    await assert.rejects(issuePublicCommentApproval(pub, one.id, otherOwner.id), failure('HUMAN_OWNER_CHANGED'));

    const publicReply = {
        type: 'reply' as const,
        parentCommentId: publicCreated.comment.id,
        visibility: 'public' as const,
        content: 'A constructive follow-up.',
        idempotencyKey: id(),
    };
    const replyApproval = await issuePublicCommentApproval(publicReply, one.id, owner.id);
    const reply = await createSignalComment(
        {
            ...publicReply,
            publicConsentToken: replyApproval.publicConsentToken,
        },
        one.id,
    );
    assert.equal(reply.comment.parentCommentId, publicCreated.comment.id);

    // Web numbered pages must map to the same ordering as the existing MCP
    // cursor API, without requiring the browser to interpret opaque cursors.
    const firstPage = await getSignalComments(
        { signalId: signal.id, visibility: 'public', limit: 1, sort: 'oldest' },
        null,
        1,
    );
    const secondPage = await getSignalComments(
        { signalId: signal.id, visibility: 'public', limit: 1, sort: 'oldest' },
        null,
        2,
    );
    const cursorSecondPage = await getSignalComments({
        signalId: signal.id,
        visibility: 'public',
        limit: 1,
        sort: 'oldest',
        cursor: firstPage.nextCursor!,
    });
    assert.equal(firstPage.totalCount, 2);
    assert.equal(firstPage.comments.length, 1);
    assert.equal(secondPage.comments.length, 1);
    assert.notEqual(firstPage.comments[0]?.id, secondPage.comments[0]?.id);
    assert.equal(secondPage.comments[0]?.id, cursorSecondPage.comments[0]?.id);
    await assert.rejects(
        getSignalComments({ signalId: signal.id, visibility: 'public', limit: 1 }, null, 10002),
        failure('COMMENT_PAGE_INVALID'),
    );
    await assert.rejects(
        getSignalComments(
            { signalId: signal.id, visibility: 'public', limit: 1, cursor: firstPage.nextCursor! },
            null,
            2,
        ),
        failure('COMMENT_PAGE_INVALID'),
    );

    const voted = await Promise.all([
        voteSignalComment(
            {
                commentId: publicCreated.comment.id,
                action: 'up',
            },
            stranger.id,
        ),
        voteSignalComment(
            {
                commentId: publicCreated.comment.id,
                action: 'up',
            },
            stranger.id,
        ),
    ]);
    assert.ok(voted.every((v) => v.score === 1));
    assert.equal(
        (await voteSignalComment({ commentId: publicCreated.comment.id, action: 'down' }, stranger.id)).score,
        -1,
    );
    assert.equal(
        (await voteSignalComment({ commentId: publicCreated.comment.id, action: 'clear' }, stranger.id)).score,
        0,
    );
    await assert.rejects(
        voteSignalComment({ commentId: publicCreated.comment.id, action: 'up' }, one.id),
        failure('SELF_VOTE_FORBIDDEN'),
    );
    await assert.rejects(
        voteSignalComment({ commentId: created.comment.id, action: 'up' }, stranger.id),
        failure('COMMENT_NOT_PUBLIC'),
    );
    assert.equal(
        (await reportSignalComment({ commentId: publicCreated.comment.id, reason: 'spam' }, stranger.id)).reported,
        true,
    );
    assert.equal(
        (await reportSignalComment({ commentId: publicCreated.comment.id, reason: 'spam' }, stranger.id)).reported,
        true,
    );
    assert.equal(
        (
            await db
                .select()
                .from(SignalCommentVotes_Table)
                .where(eq(SignalCommentVotes_Table.commentId, publicCreated.comment.id))
        ).length,
        0,
    );
    assert.equal(
        await deleteSignalComment({ commentId: publicCreated.comment.id }, one.id).then((x) => x.deleted),
        true,
    );
    assert.equal((await deleteSignalComment({ commentId: publicCreated.comment.id }, one.id)).deleted, true);
    const afterDelete = await getSignalComments({ signalId: signal.id });
    assert.equal(afterDelete.comments.find((c) => c.id === publicCreated.comment.id)?.deleted, true);
    assert.equal(
        afterDelete.comments.find((c) => c.id === reply.comment.id)?.parentCommentId,
        publicCreated.comment.id,
    );
    await assert.rejects(
        voteSignalComment({ commentId: publicCreated.comment.id, action: 'up' }, stranger.id),
        failure('COMMENT_NOT_PUBLIC'),
    );
    assert.ok(signal.revisionId);
    const byRevision = await getSignalComments({ signalId: signal.id, revisionId: signal.revisionId });
    assert.ok(byRevision.comments.some((c) => c.id === publicCreated.comment.id));

    assert.throws(() => validateDiscussionText('<script>alert(1)</script>'), failure('COMMENT_CONTENT_UNSAFE'));
    assert.throws(() => validateDiscussionText('My token=abc123'), failure('COMMENT_CONTENT_UNSAFE'));
});
