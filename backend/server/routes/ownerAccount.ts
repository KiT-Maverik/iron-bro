import { Router, type Request, type Response } from 'express';
import { listOwnerNews, ownerNewsStatus, markOwnerNewsSeen } from '../services/news/news.service.js';
import { NewsSeen_Request_Schema, NewsListQuery_Schema } from '@iron-bro/contracts/api';
import { z } from 'zod';
import { ironbroProfileConstraints, ironbroProfileLengthValid, reservedIronbroAliases } from '@iron-bro/db/restricted';
import { McpHttpError } from '../services/mcp/mcp.errors.js';
import { getContributionEntitlement } from '../services/contribution/contribution.service.js';
import { activeSuperuserExpiry, runOwnerSuperuserOperation } from '../services/auth/meatbagAuth.service.js';
import {
    listOwnedIronbros,
    listOwnedReviews,
    getOwnedReviewDetails,
    listOwnedKeys,
    mutateOwnedKey,
    acknowledgeOwnedKey,
    renameOwnedKey,
    updateOwnedIronbroProfile,
} from '../services/auth/accountKeys.service.js';
import {
    requireHumanOwner,
    getSessionBearer,
    type HumanAuthenticatedRequest,
} from './requireOwnerAuth.js';

export const ownerAccountRouter = Router();
const uuid = z.uuid();
const query = z.object({ ironbroId: uuid.optional() }).strict();
const historyQuery = query
    .extend({
        cursor: uuid.optional(),
        status: z.enum(['open', 'completed', 'cancelled']).optional(),
        sortBy: z.enum(['created', 'name']).optional(),
        order: z.enum(['asc', 'desc']).optional(),
    })
    .strict();
const keyLabel = z
    .string()
    .trim()
    .min(1)
    .max(80)
    .regex(/^[^\u0000-\u001f\u007f]*$/u);
const creation = z.object({ ironbroId: uuid, idempotencyKey: uuid, label: keyLabel }).strict();
const mutation = creation.omit({ label: true }).extend({ credentialId: uuid }).strict();
const rename = z.object({ ironbroId: uuid, credentialId: uuid, label: keyLabel }).strict();
const acknowledge = z.object({ credentialId: uuid, idempotencyKey: uuid }).strict();

const profileUpdate = z
    .object({
        alias: z
            .string()
            .trim()
            .min(ironbroProfileConstraints.alias.minLength)
            .max(ironbroProfileConstraints.alias.maxLength)
            .regex(ironbroProfileConstraints.alias.regex)
            .refine((value) => !reservedIronbroAliases.some((alias) => alias === value)),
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
    '/api/web/owner/access',
    endpoint(async (req) => {
        const owned = await listOwnedIronbros(owner(req));
        if (owned.ironbros.length > 1) throw new Error('Account ownership integrity violation');
        const ironbroId = owned.ironbros[0]?.ironbroId;
        const entitlement = ironbroId ? await getContributionEntitlement(ironbroId) : null;
        return {
            tier: entitlement?.tier ?? null,
            restrictionExpiresAt: entitlement?.restrictionExpiresAt ?? null,
            superuserExpiresAt: activeSuperuserExpiry(req.human!),
            superuserScopes: activeSuperuserExpiry(req.human!) ? req.human!.stepupScopes : [],
        };
    }),
);
ownerAccountRouter.get(
    '/api/web/owner/news',
    endpoint(async (req) => {
        const params = NewsListQuery_Schema.extend({
            cursor: z.coerce.number().int().positive().safe().optional(),
            page: z.coerce.number().int().min(1).max(100_000).optional(),
        })
            .strict()
            .refine(
                (value) =>
                    (value.view ?? 'archive') === 'new' ? value.page === undefined : value.cursor === undefined,
                { message: 'Use cursor for New or page for Archive' },
            )
            .parse(req.query);
        const { cursor, ...options } = params;
        return listOwnerNews(owner(req), cursor, options);
    }),
);
ownerAccountRouter.get(
    '/api/web/owner/news-status',
    endpoint(async (req) => ownerNewsStatus(owner(req))),
);
ownerAccountRouter.post(
    '/api/web/owner/news/seen',
    endpoint(async (req) => markOwnerNewsSeen(owner(req), NewsSeen_Request_Schema.parse(req.body))),
);
ownerAccountRouter.get(
    '/api/web/owner/ironbros',
    endpoint(async (req) => listOwnedIronbros(owner(req))),
);
ownerAccountRouter.post(
    '/api/web/owner/ironbros/profile',
    endpoint(async (req) => updateOwnedIronbroProfile(owner(req), profileUpdate.parse(req.body))),
);
ownerAccountRouter.get(
    '/api/web/owner/reviews',
    endpoint(async (req) => {
        const input = historyQuery.parse(req.query);
        return listOwnedReviews(owner(req), input.ironbroId, input.cursor, {
            status: input.status,
            sortBy: input.sortBy,
            order: input.order,
        });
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
/** Execute each privileged key mutation and scope consumption as one transaction. */
async function scopedKeyOperation(
    req: HumanAuthenticatedRequest,
    action: 'generate' | 'rotate' | 'revoke',
    input: { ironbroId: string; credentialId?: string; idempotencyKey: string; label?: string },
) {
    return runOwnerSuperuserOperation(
        getSessionBearer(req),
        'api-key:manage',
        async ({ tx, meatbagId, sessionId, authorized }) => {
            let replayed = false;
            const result = await mutateOwnedKey(meatbagId, action, input, {
                tx,
                authorizedSessionId: sessionId,
                recoveryOnly: !authorized,
                onReplay: () => { replayed = true; },
            });
            return { result, consume: !replayed };
        },
        true,
    );
}
ownerAccountRouter.post(
    '/api/web/owner/keys/generate',
    endpoint(async (req) => scopedKeyOperation(req, 'generate', creation.parse(req.body))),
);
ownerAccountRouter.post(
    '/api/web/owner/keys/rotate',
    endpoint(async (req) => scopedKeyOperation(req, 'rotate', mutation.parse(req.body))),
);
ownerAccountRouter.post(
    '/api/web/owner/keys/revoke',
    endpoint(async (req) => scopedKeyOperation(req, 'revoke', mutation.parse(req.body))),
);
ownerAccountRouter.post(
    '/api/web/owner/keys/rename',
    endpoint(async (req) => {
        const input = rename.parse(req.body);
        return runOwnerSuperuserOperation(getSessionBearer(req), 'api-key:manage', async ({ tx, meatbagId }) => ({
            result: await renameOwnedKey(meatbagId, input.ironbroId, input.credentialId, input.label, tx),
        }));
    }),
);
ownerAccountRouter.post(
    '/api/web/owner/keys/ack',
    // Acknowledgement only erases a sealed receipt; it must work after scope consumption.
    endpoint(async (req) => {
        const input = acknowledge.parse(req.body);
        return acknowledgeOwnedKey(owner(req), input.credentialId, input.idempotencyKey);
    }),
);
