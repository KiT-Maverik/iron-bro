import { Router, type Response } from 'express';
import { z } from 'zod';
import { requireHumanReviewOwner, type WebAuthenticatedRequest } from './requireWebAuth.js';
import { McpHttpError } from '../services/mcp/mcp.errors.js';
import { runOwnerSuperuserOperation } from '../services/auth/meatbagAuth.service.js';
import { createSecurityGrant, getEligibleSecurityGrantSignals } from '../services/security/securityGrant.service.js';
import {
    listSafeguardPolicies,
    updateSafeguardPolicy,
    updateSafeguardPolicies,
} from '../services/security/safeguardPolicy.service.js';
import { getReviewSession } from '../services/mcp/reviewSession.service.js';
import {
    issueReviewAnonymizationConsent,
    getAnonymizationPreference,
    updateAnonymizationPreference,
} from '../services/mcp/reviewAnonymization.service.js';
import {
    WebSafeguardPolicy_UpdateRequest_Schema,
    WebSafeguardPolicies_BatchUpdateRequest_Schema,
    WebSafeguardPolicies_Response_Schema,
    WebAnonymizationPreference_UpdateRequest_Schema,
    WebAnonymizationPreference_Response_Schema,
    ReviewAnonymizationConsent_Request_Schema,
    ReviewAnonymizationConsent_Response_Schema,
} from '@iron-bro/contracts/api';
import {
    currentVerifiedHumanOwnerId,
    type StepUpAction,
    type StepUpContext,
    ensureStepUpSupported,
    completeHumanStepUp,
    issueHumanStepUpChallenge,
    requireHumanStepUp,
} from '../services/security/humanStepUp.service.js';
export const webSecurityGrantRouter = Router();
/**
 * Authorization bearer is obtained exclusively from the HttpOnly web session
 * by the first-party Next.js server. No cookie authentication, no CORS and no
 * GET mutation: cross-site form submissions cannot mint a token.
 */
webSecurityGrantRouter.use('/api/web/security', requireHumanReviewOwner);
webSecurityGrantRouter.use('/api/web/privacy/anonymization', requireHumanReviewOwner);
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
            action: z.literal('safeguard-update'),
            payload: WebSafeguardPolicy_UpdateRequest_Schema,
        })
        .strict(),
    z
        .object({
            action: z.literal('safeguards-update'),
            payload: WebSafeguardPolicies_BatchUpdateRequest_Schema,
        })
        .strict(),
    z
        .object({
            action: z.literal('anonymization-update'),
            payload: WebAnonymizationPreference_UpdateRequest_Schema,
        })
        .strict(),
    z.object({ action: z.literal('review-anonymize'), payload: ReviewAnonymizationConsent_Request_Schema }).strict(),
]);
const webSessionBearer = (req: WebAuthenticatedRequest): string =>
    (req.get('authorization') ?? '').replace(/^Bearer /, '');
const stepUpToken = (req: WebAuthenticatedRequest): string | undefined =>
    req.get('x-ironbro-human-stepup') || undefined;

async function securityStepUpContext(
    req: WebAuthenticatedRequest,
    action: StepUpAction,
    payload: unknown,
): Promise<StepUpContext> {
    const humanOwnerId = await currentVerifiedHumanOwnerId(req.webUserId!);
    return {
        userId: req.webUserId!,
        sessionBearer: webSessionBearer(req),
        action,
        payload,
        identityVersion: 0,
        humanOwnerId,
    };
}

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
            if (error instanceof z.ZodError) {
                // Field-specific, stable codes without echoing rejected values,
                // keys, tokens or arbitrary payload paths.
                const invalidField = (field: string) =>
                    error.issues.some((issue) => issue.path[issue.path.length - 1] === field);
                const policyInput = req.path === '/api/web/security/safeguards' || req.path.includes('/step-up-');
                const code =
                    policyInput && invalidField('category')
                        ? 'INVALID_CATEGORY'
                        : policyInput &&
                            (invalidField('requireHumanApproval') || invalidField('expectedRequireHumanApproval'))
                          ? 'INVALID_POLICY_VALUE'
                          : 'INVALID_ARGUMENTS';
                const message =
                    code === 'INVALID_CATEGORY'
                        ? 'Use a valid three-letter signal catalog category, such as SEC or CDQ.'
                        : code === 'INVALID_POLICY_VALUE'
                          ? 'Set requireHumanApproval and expectedRequireHumanApproval to booleans from the current policy.'
                          : policyInput
                            ? 'Invalid safeguard action or payload; check required fields and remove unknown fields.'
                            : 'Invalid authorization scope; supply a pending requestId and nonempty unique signalIds.';
                res.status(400).json({ code, message });
            } else if (error instanceof McpHttpError)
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
        if (action === 'safeguard-update' || action === 'safeguards-update' || action === 'anonymization-update') {
            // Validate the verified human owns this Iron Bro before issuing the OTP.
            await listSafeguardPolicies(req.webUserId!);
        }
        if (action === 'review-anonymize') {
            const review = await getReviewSession(payload, req.webUserId!);
            if (review.review.status === 'open')
                throw new McpHttpError(
                    409,
                    'REVIEW_NOT_CLOSED',
                    'Close the review with close_review before irreversible anonymization.',
                );
        }
        if (action === 'security-grant') {
            const { signals } = await getEligibleSecurityGrantSignals(payload.requestId, req.webUserId!);
            const available = new Set(signals.map((item) => item.signalId));
            if (payload.signalIds.some((id) => !available.has(id)))
                throw new McpHttpError(
                    409,
                    'AUTHORIZATION_SCOPE_INVALID',
                    'Only pending safeguarded checks may be authorized',
                );
        }
        return issueHumanStepUpChallenge(await securityStepUpContext(req, action, payload));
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
        return completeHumanStepUp(challengeId, code, await securityStepUpContext(req, action, payload));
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
        const context = await securityStepUpContext(req, 'security-grant', payload);
        await requireHumanStepUp(stepUpToken(req), context);
        return createSecurityGrant(payload.requestId, payload.signalIds, req.webUserId!, context.humanOwnerId!);
    }),
);

/** Stable contract for #242. A web/MCP-derived bearer alone cannot change settings. */
webSecurityGrantRouter.get(
    '/api/web/security/safeguards',
    endpoint(async (req) => WebSafeguardPolicies_Response_Schema.parse(await listSafeguardPolicies(req.webUserId!))),
);
webSecurityGrantRouter.put(
    '/api/web/security/safeguards',
    endpoint(async (req) => {
        const batchPayload =
            req.body && typeof req.body === 'object' && 'updates' in req.body
                ? WebSafeguardPolicies_BatchUpdateRequest_Schema.parse(req.body)
                : null;
        const singlePayload = batchPayload ? null : WebSafeguardPolicy_UpdateRequest_Schema.parse(req.body);
        return runOwnerSuperuserOperation(webSessionBearer(req), 'reviews:safeguards', async ({ tx }) => {
            const humanOwnerId = await currentVerifiedHumanOwnerId(req.webUserId!);
            const updated = batchPayload
                ? await updateSafeguardPolicies(req.webUserId!, batchPayload, humanOwnerId, tx)
                : await updateSafeguardPolicy(req.webUserId!, singlePayload!, humanOwnerId, tx);
            return { result: WebSafeguardPolicies_Response_Schema.parse(updated) };
        });
    }),
);

/** Canonical owner Privacy contract from merged #242. */
webSecurityGrantRouter.get(
    '/api/web/privacy/anonymization',
    endpoint(async (req) => {
        await ensureStepUpSupported(req.webUserId!);
        return WebAnonymizationPreference_Response_Schema.parse(await getAnonymizationPreference(req.webUserId!));
    }),
);
webSecurityGrantRouter.put(
    '/api/web/privacy/anonymization',
    endpoint(async (req) => {
        const payload = WebAnonymizationPreference_UpdateRequest_Schema.parse(req.body);
        return runOwnerSuperuserOperation(webSessionBearer(req), 'reviews:anonymization', async ({ tx }) => {
            const humanOwnerId = await currentVerifiedHumanOwnerId(req.webUserId!);
            return {
                result: WebAnonymizationPreference_Response_Schema.parse(
                    await updateAnonymizationPreference(req.webUserId!, payload, humanOwnerId, tx),
                ),
            };
        });
    }),
);
webSecurityGrantRouter.post(
    '/api/web/security/anonymization/consents',
    endpoint(async (req) => {
        const payload = ReviewAnonymizationConsent_Request_Schema.parse(req.body);
        await ensureStepUpSupported(req.webUserId!);
        const context = await securityStepUpContext(req, 'review-anonymize', payload);
        await requireHumanStepUp(stepUpToken(req), context);
        return ReviewAnonymizationConsent_Response_Schema.parse(
            await issueReviewAnonymizationConsent(payload.reviewSessionId, req.webUserId!, context.humanOwnerId!),
        );
    }),
);
