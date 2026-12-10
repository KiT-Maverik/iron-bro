import { Router, type Request, type Response } from 'express';
import { z } from 'zod';
import { ironbroProfileConstraints, ironbroProfileLengthValid, reservedIronbroUsernames } from '@iron-bro/db/restricted';
import { McpHttpError } from '../services/mcp/mcp.errors.js';
import {
    listOwnedIronbros,
    listOwnedReviews,
    getOwnedReviewDetails,
    listOwnedKeys,
    mutateOwnedKey,
    acknowledgeOwnedKey,
    updateOwnedIronbroProfile,
    checkOwnedIronbroAliasAvailability,
} from '../services/auth/accountKeys.service.js';
import {
    requireHumanOwner,
    requireRecentOwnerStepupMiddleware,
    type HumanAuthenticatedRequest,
} from './requireOwnerAuth.js';

export const ownerAccountRouter = Router();
const uuid = z.uuid();
const query = z.object({ ironbroId: uuid.optional() }).strict();
const historyQuery = query.extend({ cursor: uuid.optional() }).strict();
const creation = z.object({ ironbroId: uuid, idempotencyKey: uuid }).strict();
const mutation = creation.extend({ credentialId: uuid }).strict();
const acknowledge = z.object({ credentialId: uuid, idempotencyKey: uuid }).strict();

const profileUpdate = z
    .object({
        username: z
            .string()
            .trim()
            .min(ironbroProfileConstraints.username.minLength)
            .max(ironbroProfileConstraints.username.maxLength)
            .regex(ironbroProfileConstraints.username.regex)
            .refine((value) => !reservedIronbroUsernames.some((alias) => alias === value)),
        displayName: z
            .string()
            .refine((value) => ironbroProfileLengthValid(value, ironbroProfileConstraints.displayName))
            .transform((value) => value.trim())
            .refine((value) => ironbroProfileLengthValid(value, ironbroProfileConstraints.displayName)),
        bio: z
            .string()
            .refine((value) => ironbroProfileLengthValid(value, ironbroProfileConstraints.bio))
            .transform((value) => value.trim())
            .refine((value) => ironbroProfileLengthValid(value, ironbroProfileConstraints.bio))
            .nullable(),
    })
    .strict();

function endpoint(operation: (req: HumanAuthenticatedRequest) => Promise<unknown>) {
    return async (req: Request, res: Response) => {
        res.set({
            'Cache-Control': 'private, no-store',
            Pragma: 'no-cache',
            'Referrer-Policy': 'no-referrer',
            'X-Robots-Tag': 'noindex, nofollow, noarchive',
            'X-Content-Type-Options': 'nosniff',
        });
        try {
            res.json(await operation(req as HumanAuthenticatedRequest));
        } catch (error) {
            if (error instanceof z.ZodError) {
                res.status(400).json({ code: 'INVALID_ARGUMENTS', message: 'Invalid account request' });
            } else if (error instanceof McpHttpError) {
                res.status(error.status).json({ code: error.code, message: error.message });
            } else {
                // Do not log plaintext key material or request bodies.
                console.error('Account service unavailable');
                res.status(503).json({ code: 'ACCOUNT_UNAVAILABLE', message: 'Account temporarily unavailable' });
            }
        }
    };
}
ownerAccountRouter.use('/api/web/owner', requireHumanOwner);
const owner = (req: HumanAuthenticatedRequest) => req.human!.meatbagId;
ownerAccountRouter.get(
    '/api/web/owner/ironbros',
    endpoint(async (req) => listOwnedIronbros(owner(req))),
);
ownerAccountRouter.post(
    '/api/web/owner/ironbros/profile',
    endpoint(async (req) => updateOwnedIronbroProfile(owner(req), profileUpdate.parse(req.body))),
);
const aliasAvailabilityQuery = z
    .object({ username: profileUpdate.shape.username })
    .strict();
ownerAccountRouter.get(
    '/api/web/owner/ironbros/alias-availability',
    endpoint(async (req) => {
        const { username } = aliasAvailabilityQuery.parse(req.query);
        return checkOwnedIronbroAliasAvailability(owner(req), username);
    }),
);
ownerAccountRouter.get(
    '/api/web/owner/reviews',
    endpoint(async (req) => {
        const input = historyQuery.parse(req.query);
        return listOwnedReviews(owner(req), input.ironbroId, input.cursor);
    }),
);
ownerAccountRouter.get(
    '/api/web/owner/reviews/:id',
    endpoint(async (req) => getOwnedReviewDetails(owner(req), uuid.parse(req.params.id))),
);
ownerAccountRouter.get(
    '/api/web/owner/keys',
    endpoint(async (req) => {
        return listOwnedKeys(owner(req), query.parse(req.query).ironbroId);
    }),
);
ownerAccountRouter.post(
    '/api/web/owner/keys/generate',
    requireRecentOwnerStepupMiddleware,
    endpoint(async (req) => mutateOwnedKey(owner(req), 'generate', creation.parse(req.body))),
);
ownerAccountRouter.post(
    '/api/web/owner/keys/rotate',
    requireRecentOwnerStepupMiddleware,
    endpoint(async (req) => mutateOwnedKey(owner(req), 'rotate', mutation.parse(req.body))),
);
ownerAccountRouter.post(
    '/api/web/owner/keys/revoke',
    requireRecentOwnerStepupMiddleware,
    endpoint(async (req) => mutateOwnedKey(owner(req), 'revoke', mutation.parse(req.body))),
);
ownerAccountRouter.post(
    '/api/web/owner/keys/ack',
    requireRecentOwnerStepupMiddleware,
    endpoint(async (req) => {
        const input = acknowledge.parse(req.body);
        return acknowledgeOwnedKey(owner(req), input.credentialId, input.idempotencyKey);
    }),
);
