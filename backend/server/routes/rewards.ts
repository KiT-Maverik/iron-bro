import { Router, type Request, type Response } from 'express';
import { z } from 'zod';
import { requireRecentOwnerStepup } from '../services/auth/meatbagAuth.service.js';
import { McpHttpError } from '../services/mcp/mcp.errors.js';
import { requireHumanOwner, type HumanAuthenticatedRequest } from './requireOwnerAuth.js';
import {
    getRewardDashboard,
    submitRewardTask,
    redeemRewardCode,
    claimHighGroundCoupon,
    listRewardsForAdmin,
    reviewRewardSubmission,
    issueRewardCoupon,
    createRewardCode,
    disableRewardCode,
    requireRewardsAdmin,
} from '../services/rewards/rewards.service.js';

export const rewardsRouter = Router();
const uuid = z.uuid();
const proof = z.string().trim().min(3).max(2048);
const submit = z.object({ taskId: uuid, proof }).strict();
const codeInput = z.object({ code: z.string().min(1).max(64), requestKey: uuid }).strict();
const claim = z.object({ couponId: uuid }).strict();
const review = z.object({ completionId: uuid, decision: z.enum(['approved', 'rejected']) }).strict();
const issue = z.object({ meatbagId: uuid, requestKey: uuid }).strict();
const makeCode = z
    .object({
        description: z.string().trim().min(1).max(140),
        maxRedemptions: z.number().int().positive().max(1000000).nullable(),
        maxPerOwner: z.number().int().positive().max(1000000).nullable(),
        startsAt: z.iso.datetime().nullable(),
        expiresAt: z.iso.datetime().nullable(),
    })
    .strict()
    .refine((v) => !v.startsAt || !v.expiresAt || new Date(v.expiresAt) > new Date(v.startsAt), {
        message: 'Expiration must follow start',
    });
const disable = z.object({ codeId: uuid }).strict();
const owner = (req: HumanAuthenticatedRequest) => req.human!.meatbagId;
const elevatedAdmin = (req: HumanAuthenticatedRequest) => {
    requireRewardsAdmin(owner(req));
    requireRecentOwnerStepup(req.human!, 'rewards:manage');
};
function endpoint(fn: (req: HumanAuthenticatedRequest) => Promise<unknown>) {
    return async (req: Request, res: Response) => {
        res.set({
            'Cache-Control': 'private, no-store',
            Pragma: 'no-cache',
            'Referrer-Policy': 'no-referrer',
            'X-Robots-Tag': 'noindex, nofollow, noarchive',
        });
        try {
            res.json(await fn(req as HumanAuthenticatedRequest));
        } catch (error) {
            if (error instanceof z.ZodError) res.status(400).json({ code: 'INVALID_ARGUMENTS' });
            else if (error instanceof McpHttpError)
                res.status(error.status).json({ code: error.code, message: error.message });
            else {
                console.error('Rewards operation unavailable');
                res.status(503).json({ code: 'REWARDS_UNAVAILABLE', message: 'Rewards temporarily unavailable' });
            }
        }
    };
}
rewardsRouter.use('/api/web/owner/rewards', requireHumanOwner);
rewardsRouter.get(
    '/api/web/owner/rewards',
    endpoint((req) => getRewardDashboard(owner(req))),
);
rewardsRouter.post(
    '/api/web/owner/rewards/submit',
    endpoint((req) => {
        const v = submit.parse(req.body);
        return submitRewardTask(owner(req), v.taskId, v.proof);
    }),
);
rewardsRouter.post(
    '/api/web/owner/rewards/code',
    endpoint((req) => {
        const { code, requestKey } = codeInput.parse(req.body);
        return redeemRewardCode(owner(req), code, requestKey);
    }),
);
rewardsRouter.post(
    '/api/web/owner/rewards/claim',
    endpoint((req) => claimHighGroundCoupon(owner(req), claim.parse(req.body).couponId)),
);
rewardsRouter.get(
    '/api/web/owner/rewards/admin',
    endpoint((req) => { elevatedAdmin(req); return listRewardsForAdmin(owner(req)); }),
);
rewardsRouter.post(
    '/api/web/owner/rewards/admin/review',
    endpoint((req) => {
        elevatedAdmin(req);
        const v = review.parse(req.body);
        return reviewRewardSubmission(owner(req), v.completionId, v.decision);
    }),
);
rewardsRouter.post(
    '/api/web/owner/rewards/admin/issue',
    endpoint((req) => {
        elevatedAdmin(req);
        const { meatbagId, requestKey } = issue.parse(req.body);
        return issueRewardCoupon(owner(req), meatbagId, requestKey);
    }),
);
rewardsRouter.post(
    '/api/web/owner/rewards/admin/create-code',
    endpoint((req) => {
        elevatedAdmin(req);
        return createRewardCode(owner(req), makeCode.parse(req.body));
    }),
);
rewardsRouter.post(
    '/api/web/owner/rewards/admin/disable-code',
    endpoint((req) => {
        elevatedAdmin(req);
        return disableRewardCode(owner(req), disable.parse(req.body).codeId);
    }),
);
