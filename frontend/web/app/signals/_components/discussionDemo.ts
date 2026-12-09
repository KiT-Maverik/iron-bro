import type { DiscussionResponse } from './SignalDiscussions';

type Comment = DiscussionResponse['comments'][number];
type Sort = 'newest' | 'oldest' | 'top';

/**
 * Visual-only fixtures for the signal Discussion tab.
 * The server enables these only for ?discussionDemo=1 in development.
 * No demo IDs are ever submitted to the backend.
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

function sortComments(comments: Comment[], sort: Sort): Comment[] {
    const byNewest = (a: Comment, b: Comment) => b.createdAt.localeCompare(a.createdAt);
    const byOldest = (a: Comment, b: Comment) => a.createdAt.localeCompare(b.createdAt);
    const byTop = (a: Comment, b: Comment) => b.score - a.score || byNewest(a, b);
    return [...comments].sort(sort === 'top' ? byTop : sort === 'oldest' ? byOldest : byNewest);
}

export function createDiscussionDemo(
    signalId: string,
    sort: Sort = 'newest',
    revisionId = '',
): DiscussionResponse {
    const allComments: Comment[] = examples.map((comment) => ({ ...comment, signalId }));
    const filtered = revisionId ? allComments.filter((comment) => comment.signalRevisionId === revisionId) : allComments;
    return {
        comments: sortComments(filtered, sort),
        totalCount: filtered.length,
        publicCount: filtered.filter((comment) => comment.visibility === 'public').length,
        nextCursor: null,
        revisions,
        viewerAuthenticated: true,
    };
}
