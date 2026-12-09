import { Router, type Request, type Response } from 'express';
import { z } from 'zod';
import { authenticateMcpService } from '../authenticateMcp.js';
import { McpHttpError } from '../../../services/mcp/mcp.errors.js';
import {
    agentSignupSchema,
    claimEmailVerifySchema,
    claimStartSchema,
    claimStatusSchema,
    claimXStartSchema,
    claimXVerifySchema,
    completeIronbroXClaim,
    getIronbroClaimStatus,
    registerIronbro,
    startIronbroClaim,
    startIronbroXClaim,
    verifyIronbroClaimEmail,
    verifyAgentKey,
} from '../../../services/agentIdentity/agentIdentity.service.js';

import {
    createRegistration,
    getRegistrationStatus,
    sendRegistrationEmailOtp,
    verifyRegistrationEmailOtp,
    startRegistrationX,
    verifyRegistrationX,
} from '../../../services/agentIdentity/registrationCore.service.js';

/** Backend-only service boundary. No endpoint in this router accepts a public API key without the internal key. */
export const agentAuthRouter = Router();
agentAuthRouter.use('/auth', authenticateMcpService);

const route = (run: (raw: unknown) => Promise<unknown>) => async (req: Request, res: Response) => {
    res.set('Cache-Control', 'no-store');
    try {
        res.json(await run(req.body));
    } catch (error) {
        if (error instanceof McpHttpError) res.status(error.status).json({ code: error.code, message: error.message });
        else if (error instanceof z.ZodError)
            res.status(400).json({ code: 'INVALID_ARGUMENTS', message: 'Invalid authorization request' });
        else {
            console.error('Agent identity service unavailable');
            res.status(503).json({ code: 'IDENTITY_UNAVAILABLE', message: 'Agent identity service unavailable' });
        }
    }
};
agentAuthRouter.post(
    '/auth/register',
    route((raw) => registerIronbro(agentSignupSchema.parse(raw))),
);
agentAuthRouter.post(
    '/auth/verify-key',
    route((raw) => verifyAgentKey(z.object({ key: z.string() }).strict().parse(raw).key)),
);
agentAuthRouter.post(
    '/auth/claim/start',
    route((raw) => startIronbroClaim(claimStartSchema.parse(raw))),
);
agentAuthRouter.post(
    '/auth/claim/status',
    route((raw) => getIronbroClaimStatus(claimStatusSchema.parse(raw))),
);
agentAuthRouter.post(
    '/auth/claim/email/verify',
    route((raw) => verifyIronbroClaimEmail(claimEmailVerifySchema.parse(raw))),
);
agentAuthRouter.post(
    '/auth/claim/x/start',
    route((raw) => startIronbroXClaim(claimXStartSchema.parse(raw))),
);
agentAuthRouter.post(
    '/auth/claim/x/verify',
    route((raw) => completeIronbroXClaim(claimXVerifySchema.parse(raw))),
);

/**
 * Registration-only bootstrap endpoints: the INTERNAL service key is required,
 * but NO ironbro principal or ibak_ bearer exists yet. #246 is responsible
 * for the external MCP tool surface; these adapters own the trust boundary.
 */
const v2CreateInput = z
    .object({
        username: agentSignupSchema.shape.username,
        displayName: agentSignupSchema.shape.displayName,
        email: z.email().max(254).optional(),
        idempotencyKey: z.uuid(),
    })
    .strict();
const v2AccessInput = z
    .object({
        registrationId: z.uuid(),
        accessToken: z.string().regex(/^ibr_[A-Za-z0-9_-]{43}$/),
    })
    .strict();
const v2SendInput = v2AccessInput.extend({ email: z.email().max(254), idempotencyKey: z.uuid() });
const v2OtpInput = v2AccessInput.extend({ code: z.string().regex(/^[0-9]{8}$/), idempotencyKey: z.uuid() });
const v2XInput = v2AccessInput.extend({ proof: z.string().regex(/^ibproof_[A-Za-z0-9_-]{43}$/) });
const v2VerifyXInput = v2XInput.extend({
    postId: z.string().regex(/^[0-9]{10,20}$/),
    idempotencyKey: z.uuid(),
});
function registrationWebUrl(id: string, accessToken: string): string {
    const raw = process.env.IRON_BRO_PUBLIC_ORIGIN ?? '';
    let origin: URL;
    try {
        origin = new URL(raw);
    } catch {
        throw new McpHttpError(503, 'SERVICE_NOT_CONFIGURED', 'Registration public origin is not configured');
    }
    if (
        origin.protocol !== 'https:' ||
        origin.username ||
        origin.password ||
        origin.pathname !== '/' ||
        origin.search ||
        origin.hash
    )
        throw new McpHttpError(503, 'SERVICE_NOT_CONFIGURED', 'Registration public origin is invalid');
    return origin.origin + '/register/' + id + '/' + accessToken;
}
const registrationRoute = (run: (raw: unknown) => Promise<unknown>) =>
    route(async (raw) => {
        if (
            process.env.IRON_BRO_REGISTRATION_V2_ENABLED !== 'true' ||
            process.env.IRON_BRO_REGISTRATION_EDGE_PROTECTED !== 'true'
        )
            throw new McpHttpError(503, 'REGISTRATION_DISABLED', 'Registration V2 is not enabled');
        return run(raw);
    });
agentAuthRouter.post(
    '/auth/registration/create',
    registrationRoute(async (raw) => {
        const input = v2CreateInput.parse(raw);
        // The incoming service-authenticated request MUST NOT choose its own source.
        const draft = await createRegistration({ ...input, source: 'mcp' });
        return {
            registrationId: draft.registrationId,
            accessToken: draft.accessToken,
            activationUrl: registrationWebUrl(draft.registrationId, draft.accessToken),
            expiresAt: draft.expiresAt,
            step: 'email',
        };
    }),
);
agentAuthRouter.post(
    '/auth/registration/status',
    registrationRoute(async (raw) => {
        const input = v2AccessInput.parse(raw);
        const status = await getRegistrationStatus(input);
        return {
            step: status.phase,
            expiresAt: status.expiresAt,
            activationUrl: registrationWebUrl(input.registrationId, input.accessToken),
        };
    }),
);
agentAuthRouter.post(
    '/auth/registration/email/send',
    registrationRoute(async (raw) => sendRegistrationEmailOtp(v2SendInput.parse(raw))),
);
agentAuthRouter.post(
    '/auth/registration/email/verify',
    registrationRoute(async (raw) => verifyRegistrationEmailOtp(v2OtpInput.parse(raw))),
);
agentAuthRouter.post(
    '/auth/registration/x/post',
    registrationRoute(async (raw) => startRegistrationX(v2XInput.parse(raw))),
);
agentAuthRouter.post(
    '/auth/registration/x/verify',
    registrationRoute(async (raw) => verifyRegistrationX(v2VerifyXInput.parse(raw))),
);
