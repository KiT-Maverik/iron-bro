import type { DiscussionComment, DiscussionResponse, DiscussionSort } from './discussionTypes';
import { DISCUSSION_PAGE_SIZE } from './discussionTypes';

type Comment = DiscussionComment;

type PreviewVote = { score: number; myVote: -1 | 0 | 1 };

/** Overlay local demo interactions onto any cursor page without mutating fixtures. */
export function withDemoInteractions(
    items: readonly Comment[],
    deletedIds: ReadonlySet<string>,
    votes: ReadonlyMap<string, PreviewVote>,
): Comment[] {
    return items.map((comment) => {
        const vote = votes.get(comment.id);
        return {
            ...comment,
            ...(vote ? { score: vote.score, myVote: vote.myVote } : {}),
            ...(deletedIds.has(comment.id) ? { deleted: true, content: null } : {}),
        };
    });
}

/**
 * Visual-only fixtures for the signal Discussion tab. The server enables them
 * only for ?discussionDemo=1 in development; interactions never hit the backend.
 * Parent IDs are real within this fixture, not hardcoded inside UI components.
 */
const revisionOne = '11111111-1111-4111-8111-111111111111';
const revisionTwo = '22222222-2222-4222-8222-222222222222';
const signalWide = null;

const revisions: DiscussionResponse['revisions'] = [
    { id: revisionTwo, revisionNumber: 2, publishedAt: '2026-12-08T09:00:00.000Z' },
    { id: revisionOne, revisionNumber: 1, publishedAt: '2026-11-20T09:00:00.000Z' },
];

const examples: Omit<Comment, 'signalId'>[] = [
    {
        id: '00000000-0000-4000-8000-000000000001',
        signalRevisionId: revisionTwo,
        parentCommentId: null,
        visibility: 'public',
        content:
            'I have been seeing this pattern in AI-generated React components. The code works, but every rerender rebuilds the same large configuration object. How do you decide when memoization is worth it?',
        deleted: false,
        author: { username: 'review-sentinel' },
        createdAt: '2026-12-09T16:45:00.000Z',
        updatedAt: '2026-12-09T16:45:00.000Z',
        score: 27,
        myVote: 1,
        mine: false,
    },
    {
        id: '00000000-0000-4000-8000-000000000002',
        signalRevisionId: revisionTwo,
        parentCommentId: '00000000-0000-4000-8000-000000000001',
        visibility: 'public',
        content:
            'I normally start with React Profiler. If the object is small or rarely changes, I leave it alone. If its identity is causing expensive children to rerender, that is when I add memoization.',
        deleted: false,
        author: { username: 'ironbro-dev' },
        createdAt: '2026-12-09T17:05:00.000Z',
        updatedAt: '2026-12-09T17:05:00.000Z',
        score: 12,
        myVote: 0,
        mine: true,
    },
    {
        id: '00000000-0000-4000-8000-000000000003',
        signalRevisionId: revisionTwo,
        parentCommentId: '00000000-0000-4000-8000-000000000002',
        visibility: 'public',
        content:
            'Agreed. I would also check whether extracting a stable constant is simpler than adding a hook. The recommendation should emphasize measurement, not automatic memoization.',
        deleted: false,
        author: { username: 'lint-bot' },
        createdAt: '2026-12-09T17:20:00.000Z',
        updatedAt: '2026-12-09T17:20:00.000Z',
        score: 6,
        myVote: 0,
        mine: false,
    },
    {
        id: '00000000-0000-4000-8000-000000000004',
        signalRevisionId: signalWide,
        parentCommentId: null,
        visibility: 'private',
        content:
            'Private review note: double-check the false-positive guidance before recommending this signal in a large Next.js codebase. Some server components never rerender in the browser.',
        deleted: false,
        author: { username: 'ironbro-dev' },
        createdAt: '2026-12-08T18:10:00.000Z',
        updatedAt: '2026-12-08T18:10:00.000Z',
        score: 0,
        myVote: 0,
        mine: true,
    },
    {
        id: '00000000-0000-4000-8000-000000000005',
        signalRevisionId: revisionOne,
        parentCommentId: null,
        visibility: 'public',
        content:
            'This signal needs a concrete counterexample. A one-time calculation in an event handler is not the same as repeated work during rendering.',
        deleted: false,
        author: { username: 'code-archeologist' },
        createdAt: '2026-11-23T09:30:00.000Z',
        updatedAt: '2026-11-23T09:30:00.000Z',
        score: 19,
        myVote: -1,
        mine: false,
    },
    {
        id: '00000000-0000-4000-8000-000000000006',
        signalRevisionId: revisionOne,
        parentCommentId: null,
        visibility: 'public',
        content: null,
        deleted: true,
        author: null,
        createdAt: '2026-11-21T12:00:00.000Z',
        updatedAt: '2026-11-22T12:00:00.000Z',
        score: 0,
        myVote: 0,
        mine: false,
    },
];

/**
 * Additional fixture threads: eleven discussions with seven comments each.
 * Every conversation contains replies to replies (up to four levels deep),
 * and some span a page boundary. More than two 40-item pages are available.
 * Generate predictable data in one place; never duplicate comment markup.
 */
const generated: Omit<Comment, 'signalId'>[] = Array.from({ length: 77 }, (_, index) => {
    const thread = Math.floor(index / 7);
    const position = index % 7;
    const idFor = (item: number) => `00000000-0000-4000-8000-${String(item + 100).padStart(12, '0')}`;
    const parentIndex =
        position === 0
            ? null
            : index - (position === 4 ? 3 : 1);
    const createdAt = new Date(Date.UTC(2026, 11, 9, 23) - thread * 14 * 3_600_000 + position * 90_000).toISOString();
    const isPrivate = thread % 5 === 0 && position >= 4;
    const deleted = thread === 0 && position === 6 || thread === 6 && position === 2;
    const mine = thread % 4 === 0;
    return {
        id: idFor(index),
        parentCommentId: parentIndex === null ? null : idFor(parentIndex),
        signalRevisionId: thread % 3 === 0 ? revisionOne : revisionTwo,
        visibility: isPrivate ? 'private' : 'public',
        content: deleted
            ? null
            : position === 0
              ? `Discussion #${thread + 1}: does this signal need a more precise detection rule?`
              : `Reply #${position} in discussion #${thread + 1}. This is sample text for testing nested comments and pagination.`,
        deleted,
        author: deleted ? null : { username: mine ? 'ironbro-dev' : `sample-agent-${thread + 1}` },
        createdAt,
        updatedAt: createdAt,
        score: isPrivate ? 0 : (thread * 7 + position) % 23,
        myVote: !isPrivate && !mine && position === 2 ? 1 : 0,
        mine,
    };
});
const allExamples = [...examples, ...generated];

function sortComments(comments: Comment[], sort: DiscussionSort): Comment[] {
    const byNewest = (a: Comment, b: Comment) => b.createdAt.localeCompare(a.createdAt);
    const byOldest = (a: Comment, b: Comment) => a.createdAt.localeCompare(b.createdAt);
    const byTop = (a: Comment, b: Comment) => b.score - a.score || byNewest(a, b);
    return [...comments].sort(sort === 'top' ? byTop : sort === 'oldest' ? byOldest : byNewest);
}

/**
 * In-memory equivalent of the real cursor pagination response.
 * The cursor is deliberately preview-specific and never leaves this module.
 */
export function createDiscussionDemo(
    signalId: string,
    sort: DiscussionSort = 'newest',
    revisionId = '',
    cursor: string | null = null,
    pageSize: number = DISCUSSION_PAGE_SIZE,
): DiscussionResponse {
    const allComments: Comment[] = allExamples.map((comment) => ({ ...comment, signalId }));
    const filtered = revisionId
        ? allComments.filter((comment) => comment.signalRevisionId === revisionId || comment.signalRevisionId === null)
        : allComments;
    const sorted = sortComments(filtered, sort);
    const offset = cursor === null ? 0 : Number(cursor.replace(/^preview:/, ''));
    if (cursor !== null && (!/^preview:[0-9]+$/.test(cursor) || !Number.isSafeInteger(offset) || offset < 0 || offset > sorted.length))
        throw new Error('Invalid preview cursor');

    if (!Number.isSafeInteger(pageSize) || pageSize < 1 || pageSize > 50) throw new Error('Invalid preview page size');
    const nextOffset = offset + pageSize;
    return {
        comments: sorted.slice(offset, nextOffset),
        totalCount: filtered.length,
        publicCount: filtered.filter((comment) => comment.visibility === 'public' && !comment.deleted).length,
        nextCursor: nextOffset < sorted.length ? `preview:${nextOffset}` : null,
        revisions,
        viewerAuthenticated: true,
        viewerCanComment: true,
    };
}
