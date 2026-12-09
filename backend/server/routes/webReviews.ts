import { Router, type Request, type Response } from 'express';
import { z } from 'zod';
import { signalReporterConstraints } from '@iron-bro/db/safe';
import {
    SaveReviewProfile_Input_Schema,
    SavePrivateSet_Input_Schema,
    GetReviewProfiles_Input_Schema,
    GetPrivateSets_Input_Schema,
    GetReviewProfiles_Output_Schema,
    SaveReviewProfile_Output_Schema,
    GetPrivateSets_Output_Schema,
    SavePrivateSet_Output_Schema,
    DeletePrivateSet_Output_Schema,
    GetReviewSession_Output_Schema,
} from '@iron-bro/contracts/mcp';
import {
    listReviewHistory,
    getReviewDetails,
    updateReviewDetails,
    updateReviewSharing,
    compareReviews,
} from '../services/webReview.service.js';
import { completeReviewSession, closeReviewSession } from '../services/mcp/reviewSession.service.js';
import {
    getReviewAssignmentProgress,
    getCurrentReviewAssignmentProgress,
} from '../services/mcp/reviewAssignments.service.js';
import { getContributionEntitlement } from '../services/contribution/contribution.service.js';
import { listReviewProfileSignals } from '../services/signals/reviewProfileSignals.service.js';
import {
    SearchReviewProfileSignals_Input_Schema,
    SearchReviewProfileSignals_Output_Schema,
    WebMe_Output_Schema,
    WebReviewHistory_Output_Schema,
    WebReviewDetail_Output_Schema,
    WebReviewComparison_Output_Schema,
    WebReviewSharing_Output_Schema,
    type WebMe_Output,
    WebAccess_Output_Schema,
    WebReviewProgress_Output_Schema,
    WebCurrentReviewProgress_Output_Schema,
} from '@iron-bro/contracts/api';
import { getReviewProfiles, saveReviewProfile } from '../services/mcp/reviewProfile.service.js';
import { getPrivateSets, savePrivateSet, deletePrivateSet } from '../services/mcp/privateSet.service.js';
import { requireWebSession, type WebAuthenticatedRequest } from './requireWebAuth.js';
import { McpHttpError } from '../services/mcp/mcp.errors.js';
import { currentIdentityVersion, requireHumanStepUp } from '../services/security/humanStepUp.service.js';

import {
    WebReporterProfile_CreateRequest_Schema,
    WebReporterProfile_UpdateRequest_Schema,
    WebReporterProfile_GetResponse_Schema,
    WebReporterProfile_Schema,
} from '@iron-bro/contracts/api';
import {
    getOwnReporterProfileWeb,
    createOwnReporterProfileWeb,
    updateOwnReporterProfileWeb,
} from '../services/reporterProfile/reporterProfile.service.js';

export const webReviewsRouter = Router();
webReviewsRouter.use('/api/web', requireWebSession);
/** An agent browser token reads only its OWN review history and minimal access state.
 * Reporter identity, profile configuration and private sets are owner-only.
 */
webReviewsRouter.use('/api/web', (req, res, next) => {
    const agent = (req as WebAuthenticatedRequest).webPrincipalType === 'agent';
    // Express strips the /api/web mount prefix from req.path inside .use().
    // Authorize using the original request path, excluding only its query.
    const path = req.originalUrl.split('?')[0];
    const allowedRead =
        req.method === 'GET' &&
        (path === '/api/web/me' ||
            path === '/api/web/access' ||
            path === '/api/web/reviews' ||
            path.startsWith('/api/web/reviews/'));
    if (agent && !allowedRead) {
        res.status(403).json({ code: 'HUMAN_OWNER_REQUIRED', message: 'Owner sign-in required' });
        return;
    }
    next();
});
const uuid = z.uuid();
const historyQuery = z
    .object({
        status: z.enum(['open', 'completed', 'cancelled']).optional(),
        reviewProfileId: z.uuid().optional(),
        limit: z.coerce.number().int().min(1).max(50).optional(),
    })
    .strict();
const metadataSchema = z
    .object({
        name: z.string().trim().min(1).max(120).regex(signalReporterConstraints.firstName.regex).nullable().optional(),
        description: z
            .string()
            .trim()
            .min(1)
            .max(500)
            .regex(signalReporterConstraints.firstName.regex)
            .nullable()
            .optional(),
    })
    .strict();
const sharingSchema = z.object({ action: z.enum(['enable', 'rotate', 'disable']) }).strict();

/** Bind successful output to the route's canonical schema at compile time.
 * The schema is never executed on a freshly constructed backend response.
 */
const endpoint =
    <S extends z.ZodType>(_outputSchema: S, operation: (req: WebAuthenticatedRequest) => Promise<z.output<S>>) =>
    async (req: WebAuthenticatedRequest, res: Response) => {
        res.set('Cache-Control', 'private, no-store');
        res.set('X-Robots-Tag', 'noindex, nofollow, noarchive');
        try {
            res.json(await operation(req));
        } catch (error) {
            if (error instanceof z.ZodError) {
                res.status(400).json({ code: 'INVALID_ARGUMENTS', message: 'Invalid review request' });
            } else if (error instanceof McpHttpError) {
                res.status(error.status).json({ code: error.code, message: error.message });
            } else {
                console.error('Authenticated review API failed');
                res.status(500).json({ code: 'INTERNAL_ERROR', message: 'Review service unavailable' });
            }
        }
    };
const auth = (req: WebAuthenticatedRequest) => req.webUserId!;

/** Authenticated HTTP signal-index variant. POST carries nested array/XOR facets as JSON. */
webReviewsRouter.post(
    '/api/web/signals/search',
    endpoint(SearchReviewProfileSignals_Output_Schema, async (req) =>
        listReviewProfileSignals(SearchReviewProfileSignals_Input_Schema.parse(req.body), auth(req)),
    ),
);
webReviewsRouter.get(
    '/api/web/me',
    endpoint(
        WebMe_Output_Schema,
        async (req) =>
            ({
                // Legacy field retained only for clients not yet migrated; no entitlement depends on payment.
                premium: (await getContributionEntitlement(auth(req))).tier === 'the-high-ground',
            }) satisfies WebMe_Output,
    ),
);
webReviewsRouter.get(
    '/api/web/access',
    endpoint(WebAccess_Output_Schema, async (req) => getContributionEntitlement(auth(req))),
);
webReviewsRouter.get(
    '/api/web/reviews/current/progress',
    endpoint(WebCurrentReviewProgress_Output_Schema, async (req) => getCurrentReviewAssignmentProgress(auth(req))),
);
webReviewsRouter.get(
    '/api/web/reviews/:id/progress',
    endpoint(WebReviewProgress_Output_Schema, async (req) => ({
        progress: await getReviewAssignmentProgress(uuid.parse(req.params.id), auth(req)),
    })),
);
webReviewsRouter.get(
    '/api/web/reviews',
    endpoint(WebReviewHistory_Output_Schema, async (req) =>
        listReviewHistory(auth(req), historyQuery.parse(req.query)),
    ),
);
webReviewsRouter.get(
    '/api/web/reviews/compare',
    endpoint(WebReviewComparison_Output_Schema, async (req) => {
        const query = z.object({ left: uuid, right: uuid }).strict().parse(req.query);
        return compareReviews(auth(req), query.left, query.right);
    }),
);
webReviewsRouter.get(
    '/api/web/reviews/:id',
    endpoint(WebReviewDetail_Output_Schema, async (req) => getReviewDetails(uuid.parse(req.params.id), auth(req))),
);
webReviewsRouter.patch(
    '/api/web/reviews/:id',
    endpoint(WebReviewDetail_Output_Schema, async (req) =>
        updateReviewDetails(uuid.parse(req.params.id), auth(req), metadataSchema.parse(req.body)),
    ),
);
webReviewsRouter.post(
    '/api/web/reviews/:id/complete',
    endpoint(GetReviewSession_Output_Schema, async (req) =>
        completeReviewSession({ reviewSessionId: uuid.parse(req.params.id) }, auth(req)),
    ),
);
const closeBody = z.object({ idempotencyKey: z.uuid() }).strict();
const closeOwnerReview = async (req: WebAuthenticatedRequest) =>
    closeReviewSession(uuid.parse(req.params.id), auth(req), closeBody.parse(req.body).idempotencyKey);
webReviewsRouter.post('/api/web/reviews/:id/close', endpoint(GetReviewSession_Output_Schema, closeOwnerReview));
// Old web path has the exact same warning gate; it cannot bypass deliberate close consent.
webReviewsRouter.post('/api/web/reviews/:id/cancel', endpoint(GetReviewSession_Output_Schema, closeOwnerReview));
webReviewsRouter.post(
    '/api/web/reviews/:id/share',
    endpoint(WebReviewSharing_Output_Schema, async (req) =>
        updateReviewSharing(uuid.parse(req.params.id), auth(req), sharingSchema.parse(req.body).action),
    ),
);

webReviewsRouter.get(
    '/api/web/profiles',
    endpoint(GetReviewProfiles_Output_Schema, async (req) =>
        getReviewProfiles(GetReviewProfiles_Input_Schema.parse(req.query), auth(req)),
    ),
);
webReviewsRouter.post(
    '/api/web/profiles',
    endpoint(SaveReviewProfile_Output_Schema, async (req) =>
        saveReviewProfile(SaveReviewProfile_Input_Schema.parse(req.body), auth(req)),
    ),
);
webReviewsRouter.get(
    '/api/web/private-sets',
    endpoint(GetPrivateSets_Output_Schema, async (req) =>
        getPrivateSets(GetPrivateSets_Input_Schema.parse(req.query), auth(req)),
    ),
);
webReviewsRouter.post(
    '/api/web/private-sets',
    endpoint(SavePrivateSet_Output_Schema, async (req) =>
        savePrivateSet(SavePrivateSet_Input_Schema.parse(req.body), auth(req)),
    ),
);
webReviewsRouter.delete(
    '/api/web/private-sets/:id',
    endpoint(DeletePrivateSet_Output_Schema, async (req) =>
        deletePrivateSet({ setId: uuid.parse(req.params.id) }, auth(req)),
    ),
);

// Human-only reporter identity endpoints. Never mount on /api/user or MCP auth.
webReviewsRouter.get(
    '/api/web/reporter-profile',
    endpoint(WebReporterProfile_GetResponse_Schema, async (req) => {
        const proof = req.get('x-ironbro-human-stepup') || undefined;
        if (proof) {
            await requireHumanStepUp(proof, {
                userId: auth(req),
                sessionBearer: (req.get('authorization') ?? '').replace(/^Bearer /, ''),
                action: 'identity-read',
                payload: {},
                identityVersion: await currentIdentityVersion(auth(req)),
            });
        }
        // MCP-derived web sessions may see existence/consent flags, never names.
        return getOwnReporterProfileWeb(auth(req), Boolean(proof));
    }),
);
webReviewsRouter.post(
    '/api/web/reporter-profile',
    endpoint(WebReporterProfile_Schema, async (req) => {
        const payload = WebReporterProfile_CreateRequest_Schema.parse(req.body);
        const needsHumanStepUp =
            ['firstName', 'lastName', 'linkedinId'].some((key) => key in payload) || payload.showOnLeaderboard === true;
        if (needsHumanStepUp) {
            const identityVersion = await currentIdentityVersion(auth(req));
            await requireHumanStepUp(req.get('x-ironbro-human-stepup') || undefined, {
                userId: auth(req),
                sessionBearer: (req.get('authorization') ?? '').replace(/^Bearer /, ''),
                action: 'identity-create',
                payload,
                identityVersion,
            });
        }
        return createOwnReporterProfileWeb(payload, auth(req));
    }),
);
webReviewsRouter.patch(
    '/api/web/reporter-profile',
    endpoint(WebReporterProfile_Schema, async (req) => {
        const payload = WebReporterProfile_UpdateRequest_Schema.parse(req.body);
        let verifiedVersion: number | undefined;
        const needsHumanStepUp =
            ['firstName', 'lastName', 'linkedinId'].some((key) => key in payload) || payload.showOnLeaderboard === true;
        if (needsHumanStepUp) {
            verifiedVersion = await currentIdentityVersion(auth(req));
            await requireHumanStepUp(req.get('x-ironbro-human-stepup') || undefined, {
                userId: auth(req),
                sessionBearer: (req.get('authorization') ?? '').replace(/^Bearer /, ''),
                action: 'identity-update',
                payload,
                identityVersion: verifiedVersion,
            });
        }
        return updateOwnReporterProfileWeb(payload, auth(req), verifiedVersion);
    }),
);
