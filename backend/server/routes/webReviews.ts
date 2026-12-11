import { Router, type Request, type Response } from 'express';
import { z } from 'zod';
import { safeDisplayNamePattern } from '@iron-bro/db/safe';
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
    WebReviewSharing_Output_Schema,
    type WebMe_Output,
    WebAccess_Output_Schema,
    ReviewProfileSetOptions_Output_Schema,
    ReviewProfileTechnologyOptions_Query_Schema,
    ReviewProfileTechnologyOptions_Output_Schema,
    WebReviewProgress_Output_Schema,
    WebCurrentReviewProgress_Output_Schema,
    ListOwnedSignalSets_Input_Schema,
    ListOwnedSignalSets_Output_Schema,
    SaveOwnedSignalSet_Input_Schema,
    SaveOwnedSignalSet_Output_Schema,
    DeleteOwnedSignalSet_Output_Schema,
    OwnedSignalSetSignals_Input_Schema,
    OwnedSignalSetSignals_Output_Schema,
} from '@iron-bro/contracts/api';
import {
    getReviewProfiles,
    saveReviewProfile,
    listReviewProfileSetOptions,
    listReviewProfileTechnologyOptions,
} from '../services/mcp/reviewProfile.service.js';
import {
    getPrivateSets,
    savePrivateSet,
    deletePrivateSet,
    listOwnedSignalSets,
    saveOwnedSignalSet,
    deleteOwnedSignalSet,
    listOwnedSignalSetSignals,
} from '../services/mcp/privateSet.service.js';
import { requireWebSession, requireHumanReviewOwner, type WebAuthenticatedRequest } from './requireWebAuth.js';
import { McpHttpError } from '../services/mcp/mcp.errors.js';
import { exportClosedReviewJson } from '../services/mcp/reviewResults.service.js';

export const webReviewsRouter = Router();
webReviewsRouter.use('/api/web', requireWebSession);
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
        name: z.string().trim().min(1).max(120).regex(safeDisplayNamePattern).nullable().optional(),
        description: z.string().trim().min(1).max(500).regex(safeDisplayNamePattern).nullable().optional(),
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
    '/api/web/reviews/:id',
    endpoint(WebReviewDetail_Output_Schema, async (req) => getReviewDetails(uuid.parse(req.params.id), auth(req))),
);
/** Download is owner-bound by web session; never cache, share or serve an open review. */
webReviewsRouter.get(
    '/api/web/reviews/:id/export',
    requireHumanReviewOwner,
    async (req: WebAuthenticatedRequest, res: Response) => {
        res.set('Cache-Control', 'private, no-store, max-age=0');
        res.set('Pragma', 'no-cache');
        res.set('X-Content-Type-Options', 'nosniff');
        try {
            const id = uuid.parse(req.params.id);
            const payload = await exportClosedReviewJson(id, auth(req));
            res.set('Content-Type', 'application/json; charset=utf-8');
            res.set('Content-Disposition', 'attachment; filename="ironbro-review-' + id + '.json"');
            res.send(payload);
        } catch (error) {
            if (error instanceof z.ZodError)
                res.status(400).json({ code: 'INVALID_ARGUMENTS', message: 'Invalid review identifier' });
            else if (error instanceof McpHttpError)
                res.status(error.status).json({ code: error.code, message: error.message });
            else {
                console.error('Review export unavailable');
                res.status(500).json({ code: 'INTERNAL_ERROR', message: 'Review export unavailable' });
            }
        }
    },
);

webReviewsRouter.patch(
    '/api/web/reviews/:id',
    requireHumanReviewOwner,
    endpoint(WebReviewDetail_Output_Schema, async (req) =>
        updateReviewDetails(uuid.parse(req.params.id), auth(req), metadataSchema.parse(req.body)),
    ),
);
webReviewsRouter.post(
    '/api/web/reviews/:id/complete',
    requireHumanReviewOwner,
    endpoint(GetReviewSession_Output_Schema, async (req) =>
        completeReviewSession({ reviewSessionId: uuid.parse(req.params.id) }, auth(req)),
    ),
);
const closeBody = z.object({ idempotencyKey: z.uuid() }).strict();
const closeOwnerReview = async (req: WebAuthenticatedRequest) =>
    closeReviewSession(uuid.parse(req.params.id), auth(req), closeBody.parse(req.body).idempotencyKey);
webReviewsRouter.post(
    '/api/web/reviews/:id/close',
    requireHumanReviewOwner,
    endpoint(GetReviewSession_Output_Schema, closeOwnerReview),
);
// Old web path has the exact same warning gate; it cannot bypass deliberate close consent.
webReviewsRouter.post(
    '/api/web/reviews/:id/cancel',
    requireHumanReviewOwner,
    endpoint(GetReviewSession_Output_Schema, closeOwnerReview),
);
webReviewsRouter.post(
    '/api/web/reviews/:id/share',
    requireHumanReviewOwner,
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
webReviewsRouter.get(
    '/api/web/profile-technology-options',
    endpoint(ReviewProfileTechnologyOptions_Output_Schema, async (req) => {
        const { facet, query } = ReviewProfileTechnologyOptions_Query_Schema.parse(req.query);
        return listReviewProfileTechnologyOptions(facet, query);
    }),
);
webReviewsRouter.get(
    '/api/web/profile-set-options',
    requireHumanReviewOwner,
    endpoint(ReviewProfileSetOptions_Output_Schema, async (req) => listReviewProfileSetOptions(auth(req))),
);
webReviewsRouter.post(
    '/api/web/profiles',
    requireHumanReviewOwner,
    endpoint(SaveReviewProfile_Output_Schema, async (req) =>
        saveReviewProfile(SaveReviewProfile_Input_Schema.parse(req.body), auth(req)),
    ),
);
webReviewsRouter.get(
    '/api/web/private-sets',
    requireHumanReviewOwner,
    endpoint(GetPrivateSets_Output_Schema, async (req) =>
        getPrivateSets(GetPrivateSets_Input_Schema.parse(req.query), auth(req)),
    ),
);
webReviewsRouter.post(
    '/api/web/private-sets',
    requireHumanReviewOwner,
    endpoint(SavePrivateSet_Output_Schema, async (req) =>
        savePrivateSet(SavePrivateSet_Input_Schema.parse(req.body), auth(req)),
    ),
);
webReviewsRouter.delete(
    '/api/web/private-sets/:id',
    requireHumanReviewOwner,
    endpoint(DeletePrivateSet_Output_Schema, async (req) =>
        deletePrivateSet({ setId: uuid.parse(req.params.id) }, auth(req)),
    ),
);

/** Owner-only management of both visibility modes; public catalog uses separate read-only routes. */
webReviewsRouter.get(
    '/api/web/owned-sets',
    requireHumanReviewOwner,
    endpoint(ListOwnedSignalSets_Output_Schema, async (req) =>
        listOwnedSignalSets(ListOwnedSignalSets_Input_Schema.parse(req.query), auth(req)),
    ),
);
webReviewsRouter.post(
    '/api/web/owned-sets',
    requireHumanReviewOwner,
    endpoint(SaveOwnedSignalSet_Output_Schema, async (req) =>
        saveOwnedSignalSet(SaveOwnedSignalSet_Input_Schema.parse(req.body), auth(req)),
    ),
);
webReviewsRouter.delete(
    '/api/web/owned-sets/:id',
    requireHumanReviewOwner,
    endpoint(DeleteOwnedSignalSet_Output_Schema, async (req) =>
        deleteOwnedSignalSet(uuid.parse(req.params.id), auth(req)),
    ),
);

/** Owner-bound private/public member reads, unlike visitor SignalCatalog which may read public sets only. */
webReviewsRouter.get(
    '/api/web/owned-sets/:id/signals',
    requireHumanReviewOwner,
    endpoint(OwnedSignalSetSignals_Output_Schema, async (req) =>
        listOwnedSignalSetSignals(
            OwnedSignalSetSignals_Input_Schema.parse({ ...req.query, setId: uuid.parse(req.params.id) }),
            auth(req),
        ),
    ),
);
