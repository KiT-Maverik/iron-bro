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
