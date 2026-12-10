import type { CreateSignalComment_Input } from '@iron-bro/contracts/mcp';

export type DiscussionVisibility = 'private' | 'public';
export type DiscussionSort = 'newest' | 'oldest' | 'top';
export type DiscussionComment = {
    id: string;
    signalId: string;
    signalRevisionId: string | null;
    parentCommentId: string | null;
    visibility: DiscussionVisibility;
    content: string | null;
    deleted: boolean;
    author: { username: string } | null;
    createdAt: string;
    updatedAt: string;
    score: number;
    myVote: -1 | 0 | 1;
    mine: boolean;
};
export type DiscussionRevision = { id: string; revisionNumber: number; publishedAt: string };
export type DiscussionResponse = {
    comments: DiscussionComment[];
    totalCount: number;
    publicCount: number;
    nextCursor: string | null;
    revisions: DiscussionRevision[];
    viewerAuthenticated: boolean;
};
export type DiscussionThreadEntry = { comment: DiscussionComment; depth: number };
export type PendingDiscussionApproval = {
    payload: CreateSignalComment_Input;
    challengeId: string;
    agentApproval: boolean;
};
export type DiscussionCommentHandlers = {
    reply: (comment: DiscussionComment) => void;
    vote: (comment: DiscussionComment, action: 'up' | 'down' | 'clear') => void;
    remove: (comment: DiscussionComment) => void;
    report: (comment: DiscussionComment) => void;
};
/** Same 40-item page size as the live browser and server-side first-page request. */
export const DISCUSSION_PAGE_SIZE = 40;
