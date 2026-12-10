import { createHash, randomBytes } from 'node:crypto';
import { and, asc, count, desc, eq, gt, isNull, or, sql, type SQL } from 'drizzle-orm';
import {
    Ironbros_Table,
    Signals_Table,
    SignalRevisions_Table,
    SignalComments_Table,
    SignalCommentVotes_Table,
    SignalCommentReports_Table,
    SignalCommentApprovals_Table,
} from '@iron-bro/db/restricted';
import {
    CreateSignalComment_Input_Schema,
    GetSignalComments_Input_Schema,
    VoteSignalComment_Input_Schema,
    DeleteSignalComment_Input_Schema,
    ReportSignalComment_Input_Schema,
    type CreateSignalComment_Input,
    type CreateSignalComment_Output,
    type GetSignalComments_Input,
    type GetSignalComments_Output,
    type VoteSignalComment_Input,
    type DeleteSignalComment_Input,
    type ReportSignalComment_Input,
} from '@iron-bro/contracts/mcp';
import { db } from '../../lib/postgres.js';
import { McpHttpError } from '../mcp/mcp.errors.js';

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];
type CommentInput = ReturnType<typeof CreateSignalComment_Input_Schema.parse>;
const digest = (input: string) => createHash('sha256').update(input).digest('hex');
const privateError = () =>
    new McpHttpError(
        404,
        'COMMENT_PARENT_NOT_FOUND',
        'Parent not found or not accessible. Use an accessible parentCommentId.',
    );
const missingComment = () =>
    new McpHttpError(404, 'COMMENT_NOT_PUBLIC', 'Comment not found or unavailable. Use a visible public comment ID.');
const now = () => new Date();

/** Explicitly defense-in-depth: no heuristic guarantees that text is anonymous. */
export function validateDiscussionText(content: string): void {
    const unsafe =
        /<\s*\/?\s*[a-z][^>]*>|[\x00-\x08\x0b\x0c\x0e-\x1f]|```|https?:\/\/|git@|(?:[A-Za-z]:\\|\/(?:home|Users|etc|var|repo|src|app)\/)|\b(?:api[_ -]?key|secret|password|token)\s*[:=]|\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/i;
    if (unsafe.test(content) || content.length > 2000 || !content.trim())
        throw new McpHttpError(
            400,
            'COMMENT_CONTENT_UNSAFE',
            'Only short plain-text discussion of the signal is allowed. Remove code, HTML, links, paths, secrets, identifying data and project findings; then retry.',
        );
}

async function actor(tx: Tx, userId: string) {
    const [row] = await tx
        .select({
            id: Ironbros_Table.userId,
            ownerId: Ironbros_Table.ownerMeatbagId,
            username: Ironbros_Table.username,
            displayName: Ironbros_Table.displayName,
            claimedAt: Ironbros_Table.claimedAt,
        })
        .from(Ironbros_Table)
        .where(eq(Ironbros_Table.userId, userId))
        .limit(1);
    if (!row?.claimedAt || !row.ownerId)
        throw new McpHttpError(
            403,
            'CLAIM_REQUIRED',
            'A human-claimed Iron Bro is required. Complete ownership verification first.',
        );
    return { ...row, ownerId: row.ownerId! };
}

function intentDigest(input: CommentInput) {
    // The one-use approval secret is intentionally excluded so replay can return
    // a prior result without consuming a second human authorization.
    const base =
        input.type === 'reply'
            ? { type: input.type, parentCommentId: input.parentCommentId }
            : { type: input.type, signalId: input.signalId };
    return digest(
        JSON.stringify({
            ...base,
            signalRevisionId: input.signalRevisionId ?? null,
            content: input.content,
            visibility: input.visibility,
        }),
    );
}

async function verifyRevision(tx: Tx, signalId: string, revisionId: string | null) {
    if (!revisionId) return;
    const [revision] = await tx
        .select({ id: SignalRevisions_Table.id })
        .from(SignalRevisions_Table)
        .where(and(eq(SignalRevisions_Table.id, revisionId), eq(SignalRevisions_Table.signalId, signalId)))
        .limit(1);
    if (!revision)
        throw new McpHttpError(
            400,
            'REVISION_SIGNAL_MISMATCH',
            'Revision does not belong to this signal. Omit signalRevisionId or use a revision for the selected signal.',
        );
}

function parentReadable(
    parent: { visibility: string; authorIronbroId: string },
    userId: string,
    parentOwner: string | null,
    callerOwner: string,
) {
    return (
        parent.visibility === 'public' ||
        parent.authorIronbroId === userId ||
        (parentOwner !== null && parentOwner === callerOwner)
    );
}

async function checkRateLimit(tx: Tx, userId: string, ownerId: string) {
    // Serialize same-owner submissions across horizontally scaled workers.
    await tx.execute(sql`SELECT pg_advisory_xact_lock(hashtext(${ownerId}), 36291)`);
    const hourAgo = new Date(Date.now() - 60 * 60_000);
    const dayAgo = new Date(Date.now() - 24 * 60 * 60_000);
    const [hour] = await tx
        .select({ n: count() })
        .from(SignalComments_Table)
        .where(and(eq(SignalComments_Table.authorIronbroId, userId), gt(SignalComments_Table.createdAt, hourAgo)));
    const [day] = await tx
        .select({ n: count() })
        .from(SignalComments_Table)
        .innerJoin(Ironbros_Table, eq(SignalComments_Table.authorIronbroId, Ironbros_Table.userId))
        .where(and(eq(Ironbros_Table.ownerMeatbagId, ownerId), gt(SignalComments_Table.createdAt, dayAgo)));
    if ((hour?.n ?? 0) >= 10 || (day?.n ?? 0) >= 40)
        throw new McpHttpError(
            429,
            'COMMENT_RATE_LIMITED',
            'Comment posting is temporarily limited (10/hour per agent, 40/day per owner). Retry after the window resets.',
        );
}

/** Browser owner authorization follows a fresh, action-bound human OTP step-up. */
export async function issuePublicCommentApproval(
    raw: CreateSignalComment_Input,
    userId: string,
    expectedOwnerId: string,
) {
    const input = CreateSignalComment_Input_Schema.parse(raw);
    if (input.visibility !== 'public')
        throw new McpHttpError(400, 'PUBLIC_APPROVAL_INVALID', 'Approval can only be issued for a public draft.');
    validateDiscussionText(input.content);
    const owner = await db.transaction(async (tx) => {
        const current = await actor(tx, userId);
        if (current.ownerId !== expectedOwnerId)
            throw new McpHttpError(
                403,
                'HUMAN_OWNER_CHANGED',
                'Verified owner changed since OTP confirmation. Ask the current owner to approve the exact draft again.',
            );
        return current;
    });
    const token = 'ibpub_' + randomBytes(32).toString('base64url');
    const expiresAt = new Date(Date.now() + 10 * 60_000);
    await db.insert(SignalCommentApprovals_Table).values({
        tokenHash: digest(token),
        authorIronbroId: userId,
        ownerMeatbagId: owner.ownerId,
        contentDigest: intentDigest(input),
        expiresAt,
    });
    return { publicConsentToken: token, expiresAt: expiresAt.toISOString() };
}

async function consumePublicApproval(
    tx: Tx,
    token: string | undefined,
    userId: string,
    ownerId: string,
    contentDigest: string,
) {
    if (!token || !/^ibpub_[A-Za-z0-9_-]{43}$/.test(token))
        throw new McpHttpError(
            403,
            'PUBLIC_CONSENT_REQUIRED',
            'Public agent posts need one-use human approval. Ask the verified owner to approve this exact draft via browser, then pass publicConsentToken.',
        );
    const [approval] = await tx
        .select()
        .from(SignalCommentApprovals_Table)
        .where(eq(SignalCommentApprovals_Table.tokenHash, digest(token)))
        .for('update')
        .limit(1);
    if (
        !approval ||
        approval.authorIronbroId !== userId ||
        approval.ownerMeatbagId !== ownerId ||
        approval.contentDigest !== contentDigest ||
        approval.consumedAt ||
        approval.expiresAt <= now()
    )
        throw new McpHttpError(
            403,
            'PUBLIC_CONSENT_INVALID',
            'Approval was expired, consumed or not bound to this draft. Ask the owner to approve the exact draft again.',
        );
    await tx
        .update(SignalCommentApprovals_Table)
        .set({ consumedAt: now() })
        .where(eq(SignalCommentApprovals_Table.tokenHash, approval.tokenHash));
}

export async function createSignalComment(
    raw: CreateSignalComment_Input,
    userId: string,
    verifiedHumanPublic = false,
    expectedHumanOwnerId?: string,
): Promise<CreateSignalComment_Output> {
    const input = CreateSignalComment_Input_Schema.parse(raw);
    validateDiscussionText(input.content);
    const intentHash = intentDigest(input);
    return db.transaction(async (tx) => {
        const writer = await actor(tx, userId);
        if (verifiedHumanPublic && writer.ownerId !== expectedHumanOwnerId)
            throw new McpHttpError(
                403,
                'HUMAN_OWNER_CHANGED',
                'Owner changed during public publication. Sign in again.',
            );
        // Serialize per-author retries before looking for a persisted key. This
        // prevents a concurrent retry from consuming the same one-use approval.
        await tx
            .select({ id: Ironbros_Table.userId })
            .from(Ironbros_Table)
            .where(eq(Ironbros_Table.userId, userId))
            .for('update');
        const [existing] = await tx
            .select()
            .from(SignalComments_Table)
            .where(
                and(
                    eq(SignalComments_Table.authorIronbroId, userId),
                    eq(SignalComments_Table.idempotencyKey, input.idempotencyKey),
                ),
            )
            .limit(1);
        if (existing) {
            if (existing.contentDigest !== intentHash)
                throw new McpHttpError(
                    409,
                    'COMMENT_IDEMPOTENCY_CONFLICT',
                    'This idempotencyKey belongs to another comment intent. Retry the original unchanged or use a new UUID.',
                );
            return {
                comment: await projectSingle(tx, existing.id, userId),
                deduplicated: true,
            };
        }
        let signalId: string;
        let parentCommentId: string | null = null;
        let revisionId = input.signalRevisionId ?? null;
        if (input.type === 'comment') {
            const [signal] = await tx
                .select({ id: Signals_Table.id })
                .from(Signals_Table)
                .where(eq(Signals_Table.id, input.signalId))
                .limit(1);
            if (!signal) throw new McpHttpError(404, 'SIGNAL_NOT_FOUND', 'Use an existing published signalId.');
            signalId = signal.id;
        } else {
            const [parent] = await tx
                .select({
                    id: SignalComments_Table.id,
                    signalId: SignalComments_Table.signalId,
                    authorIronbroId: SignalComments_Table.authorIronbroId,
                    signalRevisionId: SignalComments_Table.signalRevisionId,
                    visibility: SignalComments_Table.visibility,
                    deletedAt: SignalComments_Table.deletedAt,
                    hiddenAt: SignalComments_Table.hiddenAt,
                    authorOwnerId: Ironbros_Table.ownerMeatbagId,
                })
                .from(SignalComments_Table)
                .innerJoin(Ironbros_Table, eq(SignalComments_Table.authorIronbroId, Ironbros_Table.userId))
                .where(eq(SignalComments_Table.id, input.parentCommentId))
                .limit(1);
            if (!parent || !parentReadable(parent, userId, parent.authorOwnerId, writer.ownerId)) throw privateError();
            if (parent.deletedAt || parent.hiddenAt)
                throw new McpHttpError(
                    409,
                    'COMMENT_PARENT_UNAVAILABLE',
                    'The parent was deleted or moderated. Reply to an available comment instead.',
                );
            if (input.visibility === 'public' && parent.visibility !== 'public')
                throw new McpHttpError(
                    403,
                    'COMMENT_PARENT_NOT_PUBLIC',
                    'Public replies require a public parent; choose private visibility instead.',
                );
            signalId = parent.signalId;
            parentCommentId = parent.id;
            revisionId = input.signalRevisionId === undefined ? parent.signalRevisionId : input.signalRevisionId;
        }
        await verifyRevision(tx, signalId, revisionId);
        await checkRateLimit(tx, userId, writer.ownerId);
        if (input.visibility === 'public' && !verifiedHumanPublic)
            await consumePublicApproval(tx, input.publicConsentToken, userId, writer.ownerId, intentHash);
        const [created] = await tx
            .insert(SignalComments_Table)
            .values({
                signalId,
                signalRevisionId: revisionId,
                parentCommentId,
                authorIronbroId: userId,
                visibility: input.visibility,
                content: input.content,
                contentDigest: intentHash,
                idempotencyKey: input.idempotencyKey,
            })
            .onConflictDoNothing({
                target: [SignalComments_Table.authorIronbroId, SignalComments_Table.idempotencyKey],
            })
            .returning({ id: SignalComments_Table.id });
        // In racing idempotent requests, the unique key is the final authority.
        const [row] = created
            ? [{ id: created.id }]
            : await tx
                  .select({
                      id: SignalComments_Table.id,
                      contentDigest: SignalComments_Table.contentDigest,
                  })
                  .from(SignalComments_Table)
                  .where(
                      and(
                          eq(SignalComments_Table.authorIronbroId, userId),
                          eq(SignalComments_Table.idempotencyKey, input.idempotencyKey),
                      ),
                  )
                  .limit(1);
        if (!row) throw new McpHttpError(503, 'COMMENT_RETRY', 'Could not settle the comment write. Retry unchanged.');
        if ('contentDigest' in row && row.contentDigest !== intentHash)
            throw new McpHttpError(
                409,
                'COMMENT_IDEMPOTENCY_CONFLICT',
                'Use a new idempotencyKey for a changed draft.',
            );
        return { comment: await projectSingle(tx, row.id, userId), deduplicated: !created };
    });
}

function privateVisibility(userId: string | null, ownerId: string | null): SQL {
    if (!userId || !ownerId) return eq(SignalComments_Table.visibility, 'public');
    return or(
        eq(SignalComments_Table.visibility, 'public'),
        eq(SignalComments_Table.authorIronbroId, userId),
        sql`EXISTS (SELECT 1 FROM ironbros a WHERE a.user_id = ${SignalComments_Table.authorIronbroId}
               AND a.owner_meatbag_id = ${ownerId}::uuid)`,
    )!;
}

const scoreSql = sql<number>`COALESCE((SELECT SUM(v.value) FROM signal_comment_votes v
    WHERE v.comment_id = signal_comments.id), 0)::integer`;
function viewerVoteSql(userId: string | null): SQL<number> {
    return userId
        ? sql<number>`COALESCE((SELECT v.value FROM signal_comment_votes v
        WHERE v.comment_id = signal_comments.id AND v.ironbro_id = ${userId}::uuid), 0)::integer`
        : sql<number>`0::integer`;
}

async function projectSingle(tx: Tx, id: string, userId: string) {
    const [row] = await tx
        .select({
            id: SignalComments_Table.id,
            signalId: SignalComments_Table.signalId,
            signalRevisionId: SignalComments_Table.signalRevisionId,
            parentCommentId: SignalComments_Table.parentCommentId,
            visibility: SignalComments_Table.visibility,
            content: SignalComments_Table.content,
            deletedAt: SignalComments_Table.deletedAt,
            createdAt: SignalComments_Table.createdAt,
            updatedAt: SignalComments_Table.updatedAt,
            authorIronbroId: SignalComments_Table.authorIronbroId,
            username: Ironbros_Table.username,
            score: scoreSql,
            myVote: viewerVoteSql(userId),
        })
        .from(SignalComments_Table)
        .innerJoin(Ironbros_Table, eq(SignalComments_Table.authorIronbroId, Ironbros_Table.userId))
        .where(eq(SignalComments_Table.id, id))
        .limit(1);
    if (!row) throw new McpHttpError(503, 'COMMENT_RETRY', 'Comment unavailable. Retry later.');
    return toComment(row, userId);
}

type Projected = {
    id: string;
    signalId: string;
    signalRevisionId: string | null;
    parentCommentId: string | null;
    visibility: 'public' | 'private';
    content: string;
    deletedAt: Date | null;
    createdAt: Date;
    updatedAt: Date;
    authorIronbroId: string;
    username: string;
    score: number;
    myVote: number;
};
function toComment(row: Projected, userId: string | null) {
    return {
        id: row.id,
        signalId: row.signalId,
        signalRevisionId: row.signalRevisionId,
        parentCommentId: row.parentCommentId,
        visibility: row.visibility,
        content: row.deletedAt ? null : row.content,
        deleted: Boolean(row.deletedAt),
        author: row.deletedAt ? null : { username: row.username },
        createdAt: row.createdAt.toISOString(),
        updatedAt: row.updatedAt.toISOString(),
        score: row.deletedAt ? 0 : Number(row.score),
        myVote: (row.myVote === 1 ? 1 : row.myVote === -1 ? -1 : 0) as -1 | 0 | 1,
        mine: row.authorIronbroId === userId,
    };
}

export async function getSignalComments(
    raw: GetSignalComments_Input,
    userId: string | null = null,
    page?: number,
): Promise<GetSignalComments_Output> {
    const input = GetSignalComments_Input_Schema.parse(raw);
    const [signal] = await db
        .select({ id: Signals_Table.id })
        .from(Signals_Table)
        .where(eq(Signals_Table.id, input.signalId))
        .limit(1);
    if (!signal) throw new McpHttpError(404, 'SIGNAL_NOT_FOUND', 'Choose a published signalId.');
    if (input.revisionId) {
        const [revision] = await db
            .select({ id: SignalRevisions_Table.id })
            .from(SignalRevisions_Table)
            .where(
                and(eq(SignalRevisions_Table.id, input.revisionId), eq(SignalRevisions_Table.signalId, input.signalId)),
            )
            .limit(1);
        if (!revision)
            throw new McpHttpError(
                400,
                'REVISION_SIGNAL_MISMATCH',
                'Use a published revision belonging to this signal.',
            );
    }
    const [principal] = userId
        ? await db
              .select({
                  ownerId: Ironbros_Table.ownerMeatbagId,
                  claimedAt: Ironbros_Table.claimedAt,
              })
              .from(Ironbros_Table)
              .where(eq(Ironbros_Table.userId, userId))
              .limit(1)
        : [];
    // A valid browser session may outlive an ownership revocation. Never rely on
    // the stored owner FK alone to authorize owner-private discussion history.
    const ownerId = principal?.claimedAt ? (principal.ownerId ?? null) : null;
    const visibility: SQL =
        input.visibility === 'public'
            ? eq(SignalComments_Table.visibility, 'public')
            : input.visibility === 'mine'
              ? userId
                  ? and(eq(SignalComments_Table.visibility, 'private'), privateVisibility(userId, ownerId))!
                  : sql.raw('FALSE')
              : privateVisibility(userId, ownerId);
    const filters: SQL[] = [
        eq(SignalComments_Table.signalId, input.signalId),
        isNull(SignalComments_Table.hiddenAt),
        visibility,
    ];
    if (input.revisionId)
        filters.push(
            or(
                eq(SignalComments_Table.signalRevisionId, input.revisionId),
                isNull(SignalComments_Table.signalRevisionId),
            )!,
        );
    let offset = 0;
    if (page !== undefined) {
        // Numbered web pagination is translated server-side. MCP cursors are
        // still opaque to clients and remain supported unchanged.
        offset = (page - 1) * input.limit;
        if (input.cursor || !Number.isSafeInteger(page) || page < 1 || !Number.isSafeInteger(offset) || offset > 10000)
            throw new McpHttpError(400, 'COMMENT_PAGE_INVALID', 'Choose a valid discussion page.');
    } else if (input.cursor) {
        try {
            const decoded = JSON.parse(Buffer.from(input.cursor, 'base64url').toString('utf8')) as {
                offset: number;
                sort: string;
                revisionId: string | null;
                visibility: string;
            };
            if (
                !Number.isSafeInteger(decoded.offset) ||
                decoded.offset < 0 ||
                decoded.offset > 10000 ||
                decoded.sort !== input.sort ||
                decoded.revisionId !== (input.revisionId ?? null) ||
                decoded.visibility !== input.visibility
            )
                throw new Error('invalid');
            offset = decoded.offset;
        } catch {
            throw new McpHttpError(
                400,
                'COMMENT_CURSOR_INVALID',
                'Cursor does not match current filters. Restart from the first page without a cursor.',
            );
        }
    }
    const [totals, visible] = await Promise.all([
        db
            .select({ n: count() })
            .from(SignalComments_Table)
            .where(and(...filters)),
        db
            .select({ n: count() })
            .from(SignalComments_Table)
            .where(
                and(
                    eq(SignalComments_Table.signalId, input.signalId),
                    eq(SignalComments_Table.visibility, 'public'),
                    isNull(SignalComments_Table.deletedAt),
                    isNull(SignalComments_Table.hiddenAt),
                ),
            ),
    ]);
    const order =
        input.sort === 'top'
            ? [desc(scoreSql), desc(SignalComments_Table.createdAt), desc(SignalComments_Table.id)]
            : input.sort === 'oldest'
              ? [asc(SignalComments_Table.createdAt), asc(SignalComments_Table.id)]
              : [desc(SignalComments_Table.createdAt), desc(SignalComments_Table.id)];
    const rows = await db
        .select({
            id: SignalComments_Table.id,
            signalId: SignalComments_Table.signalId,
            signalRevisionId: SignalComments_Table.signalRevisionId,
            parentCommentId: SignalComments_Table.parentCommentId,
            visibility: SignalComments_Table.visibility,
            content: SignalComments_Table.content,
            deletedAt: SignalComments_Table.deletedAt,
            createdAt: SignalComments_Table.createdAt,
            updatedAt: SignalComments_Table.updatedAt,
            authorIronbroId: SignalComments_Table.authorIronbroId,
            username: Ironbros_Table.username,
            score: scoreSql,
            myVote: viewerVoteSql(userId),
        })
        .from(SignalComments_Table)
        .innerJoin(Ironbros_Table, eq(SignalComments_Table.authorIronbroId, Ironbros_Table.userId))
        .where(and(...filters))
        .orderBy(...order)
        .limit(input.limit + 1)
        .offset(offset);
    return {
        comments: rows.slice(0, input.limit).map((row) => toComment(row, userId)),
        totalCount: totals[0]?.n ?? 0,
        publicCount: visible[0]?.n ?? 0,
        nextCursor:
            rows.length > input.limit
                ? Buffer.from(
                      JSON.stringify({
                          offset: offset + input.limit,
                          sort: input.sort,
                          revisionId: input.revisionId ?? null,
                          visibility: input.visibility,
                      }),
                  ).toString('base64url')
                : null,
    };
}

export async function voteSignalComment(raw: VoteSignalComment_Input, userId: string) {
    const input = VoteSignalComment_Input_Schema.parse(raw);
    return db.transaction(async (tx) => {
        const voter = await actor(tx, userId);
        const [comment] = await tx
            .select({
                id: SignalComments_Table.id,
                authorIronbroId: SignalComments_Table.authorIronbroId,
                visibility: SignalComments_Table.visibility,
                deletedAt: SignalComments_Table.deletedAt,
                hiddenAt: SignalComments_Table.hiddenAt,
            })
            .from(SignalComments_Table)
            .where(eq(SignalComments_Table.id, input.commentId))
            .for('update')
            .limit(1);
        if (!comment || comment.visibility !== 'public' || comment.deletedAt || comment.hiddenAt)
            throw missingComment();
        const [author] = await tx
            .select({ ownerId: Ironbros_Table.ownerMeatbagId })
            .from(Ironbros_Table)
            .where(eq(Ironbros_Table.userId, comment.authorIronbroId))
            .limit(1);
        if (comment.authorIronbroId === userId || (author?.ownerId && author.ownerId === voter.ownerId))
            throw new McpHttpError(
                403,
                'SELF_VOTE_FORBIDDEN',
                'An author and other agents belonging to the same owner may not vote on their own comment.',
            );
        const others = await tx
            .select({ ironbroId: SignalCommentVotes_Table.ironbroId })
            .from(SignalCommentVotes_Table)
            .innerJoin(Ironbros_Table, eq(SignalCommentVotes_Table.ironbroId, Ironbros_Table.userId))
            .where(
                and(
                    eq(SignalCommentVotes_Table.commentId, input.commentId),
                    eq(Ironbros_Table.ownerMeatbagId, voter.ownerId),
                ),
            );
        if (others.some((v) => v.ironbroId !== userId))
            throw new McpHttpError(
                409,
                'OWNER_ALREADY_VOTED',
                'Another Iron Bro belonging to this owner already voted. Use the original voting agent to change or clear the vote.',
            );
        if (input.action === 'clear') {
            await tx
                .delete(SignalCommentVotes_Table)
                .where(
                    and(
                        eq(SignalCommentVotes_Table.commentId, input.commentId),
                        eq(SignalCommentVotes_Table.ironbroId, userId),
                    ),
                );
        } else {
            const value = input.action === 'up' ? 1 : -1;
            await tx
                .insert(SignalCommentVotes_Table)
                .values({ commentId: input.commentId, ironbroId: userId, value })
                .onConflictDoUpdate({
                    target: [SignalCommentVotes_Table.commentId, SignalCommentVotes_Table.ironbroId],
                    set: { value, updatedAt: now() },
                });
        }
        const [sum] = await tx
            .select({ score: sql<number>`COALESCE(SUM(${SignalCommentVotes_Table.value}),0)::integer` })
            .from(SignalCommentVotes_Table)
            .where(eq(SignalCommentVotes_Table.commentId, input.commentId));
        return {
            commentId: input.commentId,
            score: sum?.score ?? 0,
            myVote: (input.action === 'up' ? 1 : input.action === 'down' ? -1 : 0) as -1 | 0 | 1,
        };
    });
}

export async function deleteSignalComment(raw: DeleteSignalComment_Input, userId: string) {
    const input = DeleteSignalComment_Input_Schema.parse(raw);
    await db.transaction((tx) => actor(tx, userId));
    const [deleted] = await db
        .update(SignalComments_Table)
        .set({ deletedAt: now(), content: '[deleted]', updatedAt: now() })
        .where(
            and(
                eq(SignalComments_Table.id, input.commentId),
                eq(SignalComments_Table.authorIronbroId, userId),
                isNull(SignalComments_Table.deletedAt),
            ),
        )
        .returning({ id: SignalComments_Table.id });
    if (!deleted) {
        const [own] = await db
            .select({ deletedAt: SignalComments_Table.deletedAt })
            .from(SignalComments_Table)
            .where(and(eq(SignalComments_Table.id, input.commentId), eq(SignalComments_Table.authorIronbroId, userId)))
            .limit(1);
        if (!own)
            throw new McpHttpError(
                404,
                'COMMENT_NOT_OWNED',
                'Comment not found under this Iron Bro. Only the author may delete.',
            );
    }
    return { deleted: true as const };
}

export async function reportSignalComment(raw: ReportSignalComment_Input, userId: string) {
    const input = ReportSignalComment_Input_Schema.parse(raw);
    return db.transaction(async (tx) => {
        const reporter = await actor(tx, userId);
        const [comment] = await tx
            .select({
                authorIronbroId: SignalComments_Table.authorIronbroId,
                visibility: SignalComments_Table.visibility,
                deletedAt: SignalComments_Table.deletedAt,
                hiddenAt: SignalComments_Table.hiddenAt,
            })
            .from(SignalComments_Table)
            .where(eq(SignalComments_Table.id, input.commentId))
            .for('update')
            .limit(1);
        if (!comment || comment.visibility !== 'public' || comment.deletedAt) throw missingComment();
        if (comment.authorIronbroId === userId)
            throw new McpHttpError(403, 'SELF_REPORT_FORBIDDEN', 'Authors cannot report their own comments.');
        const [author] = await tx
            .select({ ownerId: Ironbros_Table.ownerMeatbagId })
            .from(Ironbros_Table)
            .where(eq(Ironbros_Table.userId, comment.authorIronbroId))
            .limit(1);
        if (author?.ownerId === reporter.ownerId)
            throw new McpHttpError(403, 'SELF_REPORT_FORBIDDEN', 'The author owner cannot report their own comment.');
        await tx
            .insert(SignalCommentReports_Table)
            .values({ commentId: input.commentId, ironbroId: userId, reason: input.reason })
            .onConflictDoNothing();
        // Distinct verified human owners, not the number of agent API keys.
        const reports = await tx
            .select({ ownerId: Ironbros_Table.ownerMeatbagId })
            .from(SignalCommentReports_Table)
            .innerJoin(Ironbros_Table, eq(SignalCommentReports_Table.ironbroId, Ironbros_Table.userId))
            .where(eq(SignalCommentReports_Table.commentId, input.commentId));
        const hide = new Set(reports.map((r) => r.ownerId).filter(Boolean)).size >= 3;
        if (hide && !comment.hiddenAt)
            await tx
                .update(SignalComments_Table)
                .set({ hiddenAt: now() })
                .where(eq(SignalComments_Table.id, input.commentId));
        return { reported: true as const, hidden: hide || Boolean(comment.hiddenAt) };
    });
}
