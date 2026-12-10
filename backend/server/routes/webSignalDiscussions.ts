import { Router, type Response } from 'express';
import { z } from 'zod';
import { asc, eq } from 'drizzle-orm';
import { Signals_Table, SignalRevisions_Table } from '@iron-bro/db/restricted';
import {
    CreateSignalComment_Input_Schema,
    GetSignalComments_Input_Schema,
    VoteSignalComment_Input_Schema,
    DeleteSignalComment_Input_Schema,
    ReportSignalComment_Input_Schema,
} from '@iron-bro/contracts/mcp';
import { db } from '../lib/postgres.js';
import {
    getSignalComments,
    createSignalComment,
    voteSignalComment,
    deleteSignalComment,
    reportSignalComment,
    issuePublicCommentApproval,
} from '../services/signals/signalDiscussions.service.js';
import {
    currentVerifiedHumanOwnerId,
    completeHumanStepUp,
    issueHumanStepUpChallenge,
    requireHumanStepUp,
    type StepUpContext,
} from '../services/security/humanStepUp.service.js';
import { requireWebSession, requireHumanReviewOwner, type WebAuthenticatedRequest } from './requireWebAuth.js';
import { McpHttpError } from '../services/mcp/mcp.errors.js';

const getQuery = GetSignalComments_Input_Schema.omit({ visibility: true, limit: true })
    .extend({
        limit: z.coerce.number().int().min(1).max(50).default(20),
    })
    .strict();
const humanRequest = z
    .object({
        payload: CreateSignalComment_Input_Schema,
    })
    .strict();
const stepUpVerify = humanRequest
    .extend({
        challengeId: z.uuid(),
        code: z.string().regex(/^[0-9]{8}$/),
    })
    .strict();

function respond(operation: (req: WebAuthenticatedRequest) => Promise<unknown>) {
    return async (req: WebAuthenticatedRequest, res: Response) => {
        res.set('Cache-Control', 'private, no-store');
        res.set('X-Robots-Tag', 'noindex, nofollow, noarchive');
        try {
            res.json(await operation(req));
        } catch (error) {
            if (error instanceof z.ZodError)
                res.status(400).json({
                    code: 'INVALID_ARGUMENTS',
                    message:
                        'Check the signal/revision/parent IDs, required variant and bounded plain-text fields. Remove unknown fields before retrying.',
                });
            else if (error instanceof McpHttpError)
                res.status(error.status).json({ code: error.code, message: error.message });
            else {
                // Log only an error class and a diagnostic PostgreSQL SQLSTATE, never
                // query parameters, comment bodies, credentials or SQL text.
                const typed = error as { name?: unknown; code?: unknown; cause?: { code?: unknown } };
                const sqlState = typed?.cause?.code ?? typed?.code;
                console.error('Signal discussion API unavailable', {
                    errorType: typeof typed?.name === 'string' ? typed.name : typeof error,
                    sqlState: typeof sqlState === 'string' && /^[A-Z0-9]{5}$/.test(sqlState) ? sqlState : undefined,
                });
                res.status(503).json({
                    code: 'DISCUSSIONS_UNAVAILABLE',
                    message: 'Discussion API is temporarily unavailable. Retry later.',
                });
            }
        }
    };
}

async function listRevisions(signalId: string) {
    const [signal] = await db
        .select({ id: Signals_Table.id })
        .from(Signals_Table)
        .where(eq(Signals_Table.id, signalId))
        .limit(1);
    if (!signal) throw new McpHttpError(404, 'SIGNAL_NOT_FOUND', 'Choose a published signalId.');
    return db
        .select({
            id: SignalRevisions_Table.id,
            revisionNumber: SignalRevisions_Table.revisionNumber,
            publishedAt: SignalRevisions_Table.publishedAt,
        })
        .from(SignalRevisions_Table)
        .where(eq(SignalRevisions_Table.signalId, signalId))
        .orderBy(asc(SignalRevisions_Table.revisionNumber));
}

export const publicSignalDiscussionsRouter = Router();
publicSignalDiscussionsRouter.get(
    '/api/public/discussions',
    respond(async (req) => {
        const input = getQuery.parse(req.query);
        const [discussion, revisions] = await Promise.all([
            getSignalComments({ ...input, visibility: 'public' }),
            listRevisions(input.signalId),
        ]);
        return { ...discussion, revisions, viewerCanPublishPublic: false };
    }),
);

export const webSignalDiscussionsRouter = Router();
webSignalDiscussionsRouter.use('/api/web/discussions', requireWebSession);
webSignalDiscussionsRouter.get(
    '/api/web/discussions',
    respond(async (req) => {
        const input = getQuery.parse(req.query);
        const [discussion, revisions] = await Promise.all([
            getSignalComments({ ...input, visibility: 'all' }, req.webUserId!),
            listRevisions(input.signalId),
        ]);
        return { ...discussion, revisions, viewerCanPublishPublic: Boolean(req.human) };
    }),
);

const humanContext = async (req: WebAuthenticatedRequest, payload: unknown): Promise<StepUpContext> => ({
    userId: req.webUserId!,
    sessionBearer: (req.get('authorization') ?? '').replace(/^Bearer /, ''),
    action: 'comment-public',
    payload,
    identityVersion: 0,
    humanOwnerId: await currentVerifiedHumanOwnerId(req.webUserId!),
});

webSignalDiscussionsRouter.post(
    '/api/web/discussions/step-up-challenges',
    requireHumanReviewOwner,
    respond(async (req) => {
        const { payload } = humanRequest.parse(req.body);
        if (payload.visibility !== 'public')
            throw new McpHttpError(400, 'PUBLIC_APPROVAL_INVALID', 'Only public posts need human approval.');
        return issueHumanStepUpChallenge(await humanContext(req, payload));
    }),
);
webSignalDiscussionsRouter.post(
    '/api/web/discussions/step-up-verify',
    requireHumanReviewOwner,
    respond(async (req) => {
        const { payload, challengeId, code } = stepUpVerify.parse(req.body);
        if (payload.visibility !== 'public')
            throw new McpHttpError(400, 'PUBLIC_APPROVAL_INVALID', 'Only public posts need human approval.');
        return completeHumanStepUp(challengeId, code, await humanContext(req, payload));
    }),
);
webSignalDiscussionsRouter.post(
    '/api/web/discussions/approve',
    requireHumanReviewOwner,
    respond(async (req) => {
        const payload = CreateSignalComment_Input_Schema.parse(req.body);
        if (payload.visibility !== 'public')
            throw new McpHttpError(400, 'PUBLIC_APPROVAL_INVALID', 'Only public drafts can be approved.');
        const context = await humanContext(req, payload);
        await requireHumanStepUp(req.get('x-ironbro-human-stepup') || undefined, context);
        return issuePublicCommentApproval(payload, req.webUserId!, context.humanOwnerId!);
    }),
);
webSignalDiscussionsRouter.post(
    '/api/web/discussions/create',
    (req, res, next) => {
        // No agent-scoped session may initiate a public disclosure, even with an OTP.
        if (req.body && typeof req.body === 'object' && req.body.visibility === 'public')
            return requireHumanReviewOwner(req, res, next);
        next();
    },
    respond(async (req) => {
        const payload = CreateSignalComment_Input_Schema.parse(req.body);
        // The existing verified human owner session is sufficient for direct
        // browser publication. Agent sessions must never inherit this permission:
        // they still require the one-use public approval path in the MCP service.
        const humanOwnerId =
            payload.visibility === 'public' ? await currentVerifiedHumanOwnerId(req.webUserId!) : undefined;
        if (payload.visibility === 'public' && (!req.human || req.human.meatbagId !== humanOwnerId))
            throw new McpHttpError(403, 'HUMAN_OWNER_REQUIRED', 'Sign in as the verified human owner to publish.');
        return createSignalComment(payload, req.webUserId!, Boolean(humanOwnerId), humanOwnerId);
    }),
);
webSignalDiscussionsRouter.post(
    '/api/web/discussions/vote',
    respond(async (req) => voteSignalComment(VoteSignalComment_Input_Schema.parse(req.body), req.webUserId!)),
);
webSignalDiscussionsRouter.post(
    '/api/web/discussions/delete',
    respond(async (req) => deleteSignalComment(DeleteSignalComment_Input_Schema.parse(req.body), req.webUserId!)),
);
webSignalDiscussionsRouter.post(
    '/api/web/discussions/report',
    respond(async (req) => reportSignalComment(ReportSignalComment_Input_Schema.parse(req.body), req.webUserId!)),
);
