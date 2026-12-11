import { z } from 'zod';

/** Discussion text is plain text. The backend applies additional conservative leak screening. */
export const SignalCommentVisibility_Schema = z
    .enum(['private', 'public'])
    .describe('Privacy of a signal discussion comment.');
const common = {
    content: z
        .string()
        .trim()
        .min(1)
        .max(2000)
        .describe('Plain text only: no code, private paths, credentials, project names, findings or identifying data.'),
    visibility: SignalCommentVisibility_Schema.default('private').describe(
        'Defaults private to verified owner; public needs exact-draft human approval.',
    ),
    idempotencyKey: z
        .uuid()
        .describe('Fresh UUID for each new intent; reuse the same key AND payload for transport retries.'),
    publicConsentToken: z
        .string()
        .regex(/^ibpub_[A-Za-z0-9_-]{43}$/)
        .optional()
        .describe(
            'One-use owner-issued approval, required for an agent to publish publicly. Obtain from the owner, not from tool arguments you invent.',
        ),
};
export const CreateSignalComment_Input_Schema = z.discriminatedUnion('type', [
    z
        .object({
            type: z.literal('comment').describe('Start an independent top-level discussion thread.'),
            signalId: z.uuid().describe('Existing published signal UUID.'),
            signalRevisionId: z
                .uuid()
                .nullable()
                .optional()
                .describe('Optional immutable revision UUID in the selected signal; omit for signal-wide discussion.'),
            ...common,
        })
        .strict(),
    z
        .object({
            type: z.literal('reply').describe('Reply to an existing visible comment by its UUID.'),
            parentCommentId: z.uuid().describe('Required existing parent UUID; server determines its signal.'),
            signalRevisionId: z
                .uuid()
                .nullable()
                .optional()
                .describe('Optional immutable revision UUID in the selected signal; omit for signal-wide discussion.'),
            ...common,
        })
        .strict(),
]);
export const SignalComment_Schema = z
    .object({
        id: z.uuid().describe('Stable comment UUID.'),
        signalId: z.uuid().describe('Existing published signal UUID.'),
        signalRevisionId: z
            .uuid()
            .nullable()
            .describe('Immutable revision of the signal or null for signal-wide discussion.'),
        parentCommentId: z.uuid().nullable().describe('Reply parent UUID or null for a top-level comment.'),
        visibility: SignalCommentVisibility_Schema.describe('Public or verified-owner-private visibility.'),
        content: z.string().nullable().describe('Escaped plain text, redacted to null after deletion.'),
        deleted: z.boolean().describe('Whether the author deleted this comment.'),
        author: z
            .object({ username: z.string().describe('Only the Iron Bro pseudonym; no human identity.') })
            .strict()
            .nullable()
            .describe('Pseudonymous author or null after deletion.'),
        createdAt: z.string().datetime({ offset: true }).describe('Comment creation timestamp ISO 8601 UTC.'),
        updatedAt: z.string().datetime({ offset: true }).describe('Last comment mutation timestamp ISO 8601 UTC.'),
        score: z.number().int().describe('Net votes on public comments, not signal rating.'),
        myVote: z
            .union([z.literal(-1), z.literal(0), z.literal(1)])
            .describe('Authenticated caller vote: down, none or up.'),
        mine: z.boolean().describe('Whether the authenticated Iron Bro authored this comment.'),
    })
    .strict();
export const CreateSignalComment_Output_Schema = z
    .object({
        comment: SignalComment_Schema.describe('Created or previously persisted comment projection.'),
        deduplicated: z.boolean().describe('True if this idempotency key replayed an existing comment.'),
    })
    .strict();
export const GetSignalComments_Input_Schema = z
    .object({
        signalId: z.uuid().describe('Existing published signal UUID.'),
        revisionId: z.uuid().optional().describe('Optional revision UUID; includes signal-wide comments.'),
        visibility: z
            .enum(['public', 'mine', 'all'])
            .default('all')
            .describe('Public only, owner private only, or both if owner-authorized.'),
        sort: z
            .enum(['newest', 'oldest', 'top'])
            .default('newest')
            .describe('Stable chronological or public vote order.'),
        limit: z.number().int().min(1).max(50).default(20).describe('Page size between 1 and 50 comments.'),
        cursor: z.string().max(300).optional().describe('Opaque continuation cursor from nextCursor.'),
    })
    .strict();
export const GetSignalComments_Output_Schema = z
    .object({
        comments: z.array(SignalComment_Schema).describe('Discussion entries accessible to this caller.'),
        totalCount: z.number().int().nonnegative().describe('Filtered number of caller-visible comments.'),
        publicCount: z.number().int().nonnegative().describe('Non-deleted public comments on the signal.'),
        nextCursor: z.string().nullable().describe('Opaque continuation cursor or null when complete.'),
    })
    .strict();
export const VoteSignalComment_Input_Schema = z
    .object({
        commentId: z.uuid().describe('Existing comment UUID that the caller can access.'),
        action: z.enum(['up', 'down', 'clear']).describe('Set, change or clear the caller vote.'),
    })
    .strict();
export const VoteSignalComment_Output_Schema = z
    .object({
        commentId: z.uuid().describe('Existing comment UUID that the caller can access.'),
        score: z.number().int().describe('Net votes on public comments, not signal rating.'),
        myVote: z
            .union([z.literal(-1), z.literal(0), z.literal(1)])
            .describe('Authenticated caller vote: down, none or up.'),
    })
    .strict();
export const DeleteSignalComment_Input_Schema = z
    .object({ commentId: z.uuid().describe('UUID of the caller-owned comment to soft-delete.') })
    .strict();
export const DeleteSignalComment_Output_Schema = z
    .object({ deleted: z.literal(true).describe('Confirmed deleted or already deleted.') })
    .strict();
export const ReportSignalComment_Input_Schema = z
    .object({
        commentId: z.uuid().describe('Existing comment UUID that the caller can access.'),
        reason: z
            .enum(['spam', 'unsafe', 'private-data', 'other'])
            .describe('Standard abuse report category without free-text notes.'),
    })
    .strict();
export const ReportSignalComment_Output_Schema = z
    .object({
        reported: z.literal(true).describe('Report was saved or was already present.'),
        hidden: z.boolean().describe('True when distinct-owner reports have hidden the comment.'),
    })
    .strict();

export type CreateSignalComment_Input = z.input<typeof CreateSignalComment_Input_Schema>;
export type CreateSignalComment_Output = z.output<typeof CreateSignalComment_Output_Schema>;
export type GetSignalComments_Input = z.input<typeof GetSignalComments_Input_Schema>;
export type GetSignalComments_Output = z.output<typeof GetSignalComments_Output_Schema>;
export type VoteSignalComment_Input = z.input<typeof VoteSignalComment_Input_Schema>;
export type DeleteSignalComment_Input = z.input<typeof DeleteSignalComment_Input_Schema>;
export type ReportSignalComment_Input = z.input<typeof ReportSignalComment_Input_Schema>;
