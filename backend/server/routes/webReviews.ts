import { Router, type Request, type Response } from 'express';
import { z } from 'zod';
import { signalReporterConstraints } from '@iron-bro/db/safe';
import {
    SaveReviewProfile_Input_Schema,
    SavePrivateSet_Input_Schema,
    GetReviewProfiles_Input_Schema,
    GetPrivateSets_Input_Schema,
} from '@iron-bro/contracts/mcp';
import {
    listReviewHistory,
    getReviewDetails,
    updateReviewDetails,
    updateReviewSharing,
    cancelReview,
    compareReviews,
    hasActivePremium,
} from '../services/webReview.service.js';
import { completeReviewSession } from '../services/mcp/reviewSession.service.js';
import { listReviewProfileSignals } from '../services/signals/reviewProfileSignals.service.js';
import { SearchReviewProfileSignals_Input_Schema, type WebMe_Output } from '@iron-bro/contracts/api';
import { getReviewProfiles, saveReviewProfile } from '../services/mcp/reviewProfile.service.js';
import { getPrivateSets, savePrivateSet, deletePrivateSet } from '../services/mcp/privateSet.service.js';
import { requireWebSession, type WebAuthenticatedRequest } from './requireWebAuth.js';
import { McpHttpError } from '../services/mcp/mcp.errors.js';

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

const endpoint =
    <Output>(operation: (req: WebAuthenticatedRequest) => Promise<Output>) =>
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
    endpoint(async (req) =>
        listReviewProfileSignals(SearchReviewProfileSignals_Input_Schema.parse(req.body), auth(req)),
    ),
);
webReviewsRouter.get(
    '/api/web/me',
    endpoint(
        async (req) =>
            ({
                premium: await hasActivePremium(auth(req)),
            }) satisfies WebMe_Output,
    ),
);
webReviewsRouter.get(
    '/api/web/reviews',
    endpoint(async (req) => listReviewHistory(auth(req), historyQuery.parse(req.query))),
);
webReviewsRouter.get(
    '/api/web/reviews/compare',
    endpoint(async (req) => {
        const query = z.object({ left: uuid, right: uuid }).strict().parse(req.query);
        return compareReviews(auth(req), query.left, query.right);
    }),
);
webReviewsRouter.get(
    '/api/web/reviews/:id',
    endpoint(async (req) => getReviewDetails(uuid.parse(req.params.id), auth(req))),
);
webReviewsRouter.patch(
    '/api/web/reviews/:id',
    endpoint(async (req) => updateReviewDetails(uuid.parse(req.params.id), auth(req), metadataSchema.parse(req.body))),
);
webReviewsRouter.post(
    '/api/web/reviews/:id/complete',
    endpoint(async (req) => completeReviewSession({ reviewSessionId: uuid.parse(req.params.id) }, auth(req))),
);
webReviewsRouter.post(
    '/api/web/reviews/:id/cancel',
    endpoint(async (req) => cancelReview(uuid.parse(req.params.id), auth(req))),
);
webReviewsRouter.post(
    '/api/web/reviews/:id/share',
    endpoint(async (req) =>
        updateReviewSharing(uuid.parse(req.params.id), auth(req), sharingSchema.parse(req.body).action),
    ),
);

webReviewsRouter.get(
    '/api/web/profiles',
    endpoint(async (req) => getReviewProfiles(GetReviewProfiles_Input_Schema.parse(req.query), auth(req))),
);
webReviewsRouter.post(
    '/api/web/profiles',
    endpoint(async (req) => saveReviewProfile(SaveReviewProfile_Input_Schema.parse(req.body), auth(req))),
);
webReviewsRouter.get(
    '/api/web/private-sets',
    endpoint(async (req) => getPrivateSets(GetPrivateSets_Input_Schema.parse(req.query), auth(req))),
);
webReviewsRouter.post(
    '/api/web/private-sets',
    endpoint(async (req) => savePrivateSet(SavePrivateSet_Input_Schema.parse(req.body), auth(req))),
);
webReviewsRouter.delete(
    '/api/web/private-sets/:id',
    endpoint(async (req) => deletePrivateSet({ setId: uuid.parse(req.params.id) }, auth(req))),
);
