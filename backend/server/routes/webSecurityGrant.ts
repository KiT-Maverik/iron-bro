import { Router, type Response } from 'express';
import { z } from 'zod';
import { requireWebSession, type WebAuthenticatedRequest } from './requireWebAuth.js';
import { McpHttpError } from '../services/mcp/mcp.errors.js';
import { createSecurityGrant, getEligibleSecurityGrantSignals } from '../services/security/securityGrant.service.js';
import {
    currentIdentityVersion,
    ensureStepUpSupported,
    completeHumanStepUp,
    issueHumanStepUpChallenge,
    requireHumanStepUp,
} from '../services/security/humanStepUp.service.js';
import {
    WebReporterProfile_CreateRequest_Schema,
    WebReporterProfile_UpdateRequest_Schema,
} from '@iron-bro/contracts/api';

export const webSecurityGrantRouter = Router();
/**
 * Authorization bearer is obtained exclusively from the HttpOnly web session
 * by the first-party Next.js server. No cookie authentication, no CORS and no
 * GET mutation: cross-site form submissions cannot mint a token.
 */
webSecurityGrantRouter.use('/api/web/security', requireWebSession);
// Human security approval and OTP challenges require the verified owner.
// A restricted agent browser session must never authorize protected reports.
webSecurityGrantRouter.use('/api/web/security', (req, res, next) => {
    if ((req as WebAuthenticatedRequest).webPrincipalType !== 'human') {
        res.status(403).json({ code: 'HUMAN_OWNER_REQUIRED', message: 'Verified owner sign-in required' });
        return;
    }
    next();
});
const grantRequest = z
    .object({
        requestId: z.uuid(),
        signalIds: z.array(z.uuid()).min(1).max(100),
    })
    .strict()
    .refine((input) => new Set(input.signalIds).size === input.signalIds.length);

const stepUpChallengeRequest = z.discriminatedUnion('action', [
    z
        .object({
            action: z.literal('security-grant'),
            payload: grantRequest,
        })
        .strict(),
    z
        .object({
            action: z.literal('identity-read'),
            payload: z.object({}).strict(),
        })
        .strict(),
    z
        .object({
            action: z.literal('identity-create'),
            payload: WebReporterProfile_CreateRequest_Schema,
        })
        .strict(),
    z
        .object({
            action: z.literal('identity-update'),
            payload: WebReporterProfile_UpdateRequest_Schema,
        })
        .strict(),
]);
const webSessionBearer = (req: WebAuthenticatedRequest): string =>
    (req.get('authorization') ?? '').replace(/^Bearer /, '');
const stepUpToken = (req: WebAuthenticatedRequest): string | undefined =>
    req.get('x-ironbro-human-stepup') || undefined;

const endpoint =
    (operation: (req: WebAuthenticatedRequest) => Promise<unknown>) =>
    async (req: WebAuthenticatedRequest, res: Response) => {
        res.set('Cache-Control', 'private, no-store');
        res.set('Pragma', 'no-cache');
        res.set('Referrer-Policy', 'no-referrer');
        res.set('X-Robots-Tag', 'noindex, nofollow, noarchive');
        res.set('Content-Security-Policy', "default-src 'none'; frame-ancestors 'none'");
        try {
            res.json(await operation(req));
        } catch (error) {
            if (error instanceof z.ZodError)
                res.status(400).json({ code: 'INVALID_ARGUMENTS', message: 'Invalid authorization scope' });
            else if (error instanceof McpHttpError)
                res.status(error.status).json({ code: error.code, message: error.message });
            else {
                // Never log request headers, body, JWTs, SQL parameters or error objects.
                console.error('Security grant service unavailable');
                res.status(503).json({ code: 'SERVICE_UNAVAILABLE', message: 'Security authorization unavailable' });
            }
        }
    };

webSecurityGrantRouter.post(
    '/api/web/security/step-up-challenges',
    endpoint(async (req) => {
        const { action, payload } = stepUpChallengeRequest.parse(req.body);
        await ensureStepUpSupported(req.webUserId!);
        if (action === 'security-grant') {
            const { signals } = await getEligibleSecurityGrantSignals(payload.requestId, req.webUserId!);
            const available = new Set(signals.map((item) => item.signalId));
            if (payload.signalIds.some((id) => !available.has(id)))
                throw new McpHttpError(
                    409,
                    'AUTHORIZATION_SCOPE_INVALID',
                    'Only pending security checks may be authorized',
                );
        }
        return issueHumanStepUpChallenge({
            userId: req.webUserId!,
            sessionBearer: webSessionBearer(req),
            action,
            payload,
            identityVersion: await currentIdentityVersion(req.webUserId!),
        });
    }),
);

webSecurityGrantRouter.post(
    '/api/web/security/step-up-verify',
    endpoint(async (req) => {
        const challengeId = z.uuid().parse(req.body?.challengeId);
        const code = z
            .string()
            .regex(/^[0-9]{8}$/)
            .parse(req.body?.code);
        // The verification envelope also contains challengeId and code; validate
        // the embedded action and payload against the exact original challenge contract.
        const { action, payload } = stepUpChallengeRequest.parse({
            action: req.body?.action,
            payload: req.body?.payload,
        });
        await ensureStepUpSupported(req.webUserId!);
        return completeHumanStepUp(challengeId, code, {
            userId: req.webUserId!,
            sessionBearer: webSessionBearer(req),
            action,
            payload,
            identityVersion: await currentIdentityVersion(req.webUserId!),
        });
    }),
);

webSecurityGrantRouter.get(
    '/api/web/security/authorizations/:requestId',
    endpoint((req) => getEligibleSecurityGrantSignals(z.uuid().parse(req.params.requestId), req.webUserId!)),
);
webSecurityGrantRouter.post(
    '/api/web/security/authorizations',
    endpoint(async (req) => {
        const payload = grantRequest.parse(req.body);
        const version = await currentIdentityVersion(req.webUserId!);
        await requireHumanStepUp(stepUpToken(req), {
            userId: req.webUserId!,
            sessionBearer: webSessionBearer(req),
            action: 'security-grant',
            payload,
            identityVersion: version,
        });
        return createSecurityGrant(payload.requestId, payload.signalIds, req.webUserId!, version);
    }),
);
