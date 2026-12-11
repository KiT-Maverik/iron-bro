import { Router, type Request, type Response } from 'express';
import { z } from 'zod';
import { isValidNewPassword, password_Constraints } from '@iron-bro/contracts/constraints';
import { ownerSuperuserScopes } from '@iron-bro/db/safe';
import {
    beginEmailLogin,
    beginAccountEmailChange,
    completeAccountEmailChange,
    changePassword,
    finishEmailOtp,
    ownerSnapshot,
    revokeOwnerSuperuser,
    revokeSession,
    signInWithPassword,
    startEmailOtp,
} from '../services/auth/meatbagAuth.service.js';
import { McpHttpError } from '../services/mcp/mcp.errors.js';
import {
    getSessionBearer,
    requireHumanOwner,
    requireOwnerSuperuserScopeMiddleware,
    type HumanAuthenticatedRequest,
} from './requireOwnerAuth.js';

import { requireAuthClientBudget } from './authClientBudget.js';

export const meatbagAuthRouter = Router();
const email = z
    .email()
    .max(254)
    .transform((s) => s.trim().toLowerCase());
const bodyEmail = z.object({ email }).strict();
const bodyOtp = z.object({ challengeId: z.uuid(), code: z.string().regex(/^[0-9]{8}$/) }).strict();
const bodyPassword = z.object({ email, password: z.string().min(1).max(password_Constraints.maxLength) }).strict();
const newPassword = z
    .object({
        oldPassword: z.string().max(password_Constraints.maxLength),
        password: z.string().max(password_Constraints.maxLength).refine(isValidNewPassword),
    })
    .strict();
const accountEmail = z
    .email()
    .max(254)
    .transform((value) => value.trim().toLowerCase());
const emailChangeStart = z.object({ email: accountEmail }).strict();
const emailChangeComplete = emailChangeStart
    .extend({ challengeId: z.uuid(), code: z.string().regex(/^[0-9]{8}$/) })
    .strict();
const stepupStart = z
    .object({
        scopes: z
            .array(z.enum(ownerSuperuserScopes))
            .min(1)
            .max(ownerSuperuserScopes.length)
            .refine((items) => new Set(items).size === items.length),
        singleUse: z.boolean().default(false),
    })
    .strict();
type Operation = (req: Request) => Promise<unknown>;

function endpoint(operation: Operation) {
    return async (req: Request, res: Response) => {
        res.set({
            'Cache-Control': 'private, no-store',
            Pragma: 'no-cache',
            'Referrer-Policy': 'no-referrer',
            'X-Robots-Tag': 'noindex, nofollow, noarchive',
            'X-Content-Type-Options': 'nosniff',
        });
        try {
            res.json(await operation(req));
        } catch (error) {
            if (error instanceof z.ZodError) {
                res.status(400).json({ code: 'INVALID_ARGUMENTS', message: 'Invalid sign-in request' });
            } else if (error instanceof McpHttpError) {
                res.status(error.status).json({ code: error.code, message: error.message });
            } else {
                // Never log tokens, passwords, email addresses, OTPs, bodies or error objects.
                console.error('Meatbag authentication unavailable');
                res.status(503).json({ code: 'AUTH_UNAVAILABLE', message: 'Authentication temporarily unavailable' });
            }
        }
    };
}

meatbagAuthRouter.post(
    '/api/web/owner/login/email/start',
    endpoint(async (req) => {
        await requireAuthClientBudget(req, 'otp');
        return beginEmailLogin(bodyEmail.parse(req.body).email);
    }),
);
meatbagAuthRouter.post(
    '/api/web/owner/login/email/complete',
    endpoint(async (req) => {
        await requireAuthClientBudget(req, 'verify');
        const { challengeId, code } = bodyOtp.parse(req.body);
        return finishEmailOtp(challengeId, code, 'login');
    }),
);
meatbagAuthRouter.post(
    '/api/web/owner/login/password',
    endpoint(async (req) => {
        await requireAuthClientBudget(req, 'password');
        const { email: address, password } = bodyPassword.parse(req.body);
        return signInWithPassword(address, password);
    }),
);

meatbagAuthRouter.get(
    '/api/web/owner/me',
    requireHumanOwner,
    endpoint((req) => ownerSnapshot((req as HumanAuthenticatedRequest).human!.meatbagId)),
);
meatbagAuthRouter.post(
    '/api/web/owner/stepup/start',
    requireHumanOwner,
    endpoint(async (req) => {
        const human = (req as HumanAuthenticatedRequest).human!;
        const owner = await ownerSnapshot(human.meatbagId);
        const { scopes, singleUse } = stepupStart.parse(req.body);
        return startEmailOtp(owner.email, 'stepup', human, scopes, singleUse);
    }),
);
meatbagAuthRouter.post(
    '/api/web/owner/stepup/complete',
    requireHumanOwner,
    endpoint((req) => {
        const { challengeId, code } = bodyOtp.parse(req.body);
        return finishEmailOtp(challengeId, code, 'stepup', getSessionBearer(req));
    }),
);
meatbagAuthRouter.post(
    '/api/web/owner/stepup/revoke',
    requireHumanOwner,
    endpoint((req) => revokeOwnerSuperuser(getSessionBearer(req))),
);
meatbagAuthRouter.post(
    '/api/web/owner/password',
    requireHumanOwner,
    requireOwnerSuperuserScopeMiddleware('password:change'),
    endpoint((req) => {
        const { oldPassword, password } = newPassword.parse(req.body);
        return changePassword(getSessionBearer(req), oldPassword, password);
    }),
);
meatbagAuthRouter.post(
    '/api/web/owner/email/start',
    requireHumanOwner,
    requireOwnerSuperuserScopeMiddleware('email:change'),
    endpoint((req) => beginAccountEmailChange(getSessionBearer(req), emailChangeStart.parse(req.body).email)),
);
meatbagAuthRouter.post(
    '/api/web/owner/email/complete',
    requireHumanOwner,
    requireOwnerSuperuserScopeMiddleware('email:change'),
    endpoint((req) => {
        const { email, challengeId, code } = emailChangeComplete.parse(req.body);
        return completeAccountEmailChange(getSessionBearer(req), email, challengeId, code);
    }),
);
meatbagAuthRouter.post(
    '/api/web/owner/logout',
    endpoint(async (req) => {
        await revokeSession(getSessionBearer(req));
        return { loggedOut: true };
    }),
);
