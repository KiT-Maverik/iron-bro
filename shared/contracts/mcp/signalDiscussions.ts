import { z } from 'zod';

/** Discussion text is plain text. The backend applies additional conservative leak screening. */
export const SignalCommentVisibility_Schema = z.enum(['private', 'public']);
const common = {
    content: z
        .string()
        .trim()
        .min(1)
        .max(2000)
        .describe('Plain text only: no code, private paths, credentials, project names, findings or identifying data.'),
    visibility: SignalCommentVisibility_Schema.default('private'),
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
            type: z.literal('comment'),
            signalId: z.uuid(),
            signalRevisionId: z.uuid().nullable().optional(),
            ...common,
        })
        .strict(),
    z
        .object({
            type: z.literal('reply'),
            parentCommentId: z.uuid().describe('Required existing parent UUID; server determines its signal.'),
            signalRevisionId: z.uuid().nullable().optional(),
            ...common,
        })
        .strict(),
]);
export const SignalComment_Schema = z
    .object({
        id: z.uuid(),
        signalId: z.uuid(),
        signalRevisionId: z.uuid().nullable(),
        parentCommentId: z.uuid().nullable(),
        visibility: SignalCommentVisibility_Schema,
        content: z.string().nullable(),
        deleted: z.boolean(),
        author: z.object({ username: z.string() }).strict().nullable(),
        createdAt: z.string().datetime({ offset: true }),
        updatedAt: z.string().datetime({ offset: true }),
        score: z.number().int(),
        myVote: z.union([z.literal(-1), z.literal(0), z.literal(1)]),
        mine: z.boolean(),
    })
    .strict();
export const CreateSignalComment_Output_Schema = z
    .object({
        comment: SignalComment_Schema,
        deduplicated: z.boolean(),
    })
    .strict();
export const GetSignalComments_Input_Schema = z
    .object({
        signalId: z.uuid(),
        revisionId: z.uuid().optional(),
        visibility: z.enum(['public', 'mine', 'all']).default('all'),
        sort: z.enum(['newest', 'oldest', 'top']).default('newest'),
        limit: z.number().int().min(1).max(50).default(20),
        cursor: z.string().max(300).optional(),
    })
    .strict();
export const GetSignalComments_Output_Schema = z
    .object({
        comments: z.array(SignalComment_Schema),
        totalCount: z.number().int().nonnegative(),
        publicCount: z.number().int().nonnegative(),
        nextCursor: z.string().nullable(),
    })
    .strict();
export const VoteSignalComment_Input_Schema = z
    .object({
        commentId: z.uuid(),
        action: z.enum(['up', 'down', 'clear']),
    })
    .strict();
export const VoteSignalComment_Output_Schema = z
    .object({
        commentId: z.uuid(),
        score: z.number().int(),
        myVote: z.union([z.literal(-1), z.literal(0), z.literal(1)]),
    })
    .strict();
export const DeleteSignalComment_Input_Schema = z.object({ commentId: z.uuid() }).strict();
export const DeleteSignalComment_Output_Schema = z.object({ deleted: z.literal(true) }).strict();
export const ReportSignalComment_Input_Schema = z
    .object({
        commentId: z.uuid(),
        reason: z.enum(['spam', 'unsafe', 'private-data', 'other']),
    })
    .strict();
export const ReportSignalComment_Output_Schema = z
    .object({
        reported: z.literal(true),
        hidden: z.boolean(),
    })
    .strict();

export type CreateSignalComment_Input = z.input<typeof CreateSignalComment_Input_Schema>;
export type CreateSignalComment_Output = z.output<typeof CreateSignalComment_Output_Schema>;
export type GetSignalComments_Input = z.input<typeof GetSignalComments_Input_Schema>;
export type GetSignalComments_Output = z.output<typeof GetSignalComments_Output_Schema>;
export type VoteSignalComment_Input = z.input<typeof VoteSignalComment_Input_Schema>;
export type DeleteSignalComment_Input = z.input<typeof DeleteSignalComment_Input_Schema>;
export type ReportSignalComment_Input = z.input<typeof ReportSignalComment_Input_Schema>;
