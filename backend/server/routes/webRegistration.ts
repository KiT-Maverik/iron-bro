import { Router, type Request, type Response } from 'express';
import { z } from 'zod';
import { isValidNewPassword, password_Constraints } from '@iron-bro/contracts/constraints';
import { eq } from 'drizzle-orm';
import { Ironbros_Table, ironbroProfileConstraints, ironbroProfileLengthValid, reservedIronbroAliases } from '@iron-bro/db/restricted';
import { db } from '../lib/postgres.js';
import { authenticateMcpService } from './mcp/authenticateMcp.js';
import { requireAuthClientBudget } from './authClientBudget.js';
import { McpHttpError } from '../services/mcp/mcp.errors.js';
import {
    createRegistration,
    getRegistrationStatus,
    getRegistrationVerifiedEmailForWeb,
    getRecoverableRegistrationStatusForWeb,
    sendRegistrationEmailOtp,
    verifyRegistrationEmailOtp,
    startRegistrationX,
    verifyRegistrationX,
    activateRegistrationForWeb,
    acknowledgeRegistrationActivation,
} from '../services/agentIdentity/registrationCore.service.js';
import { authenticateHuman, issueVerifiedMeatbagSessionAfterActivation } from '../services/auth/meatbagAuth.service.js';
import { setInitialRegistrationPassword } from '../services/auth/registrationPassword.service.js';

/** Private, internal-key-authenticated Web adapter. Never mount under MCP. */
export const webRegistrationRouter = Router();
webRegistrationRouter.use('/api/web/registration', authenticateMcpService);
const access = z
    .object({
        registrationId: z.uuid(),
        accessToken: z.string().regex(/^ibr_[A-Za-z0-9_-]{43}$/),
    })
    .strict();
const proof = access.extend({ proof: z.string().regex(/^ibproof_[A-Za-z0-9_-]{43}$/) });
const create = z
    .object({
        alias: z
            .string()
            .min(ironbroProfileConstraints.alias.minLength)
            .max(ironbroProfileConstraints.alias.maxLength)
            .regex(ironbroProfileConstraints.alias.regex),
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
            .optional(),
        email: z.email().max(254),
        idempotencyKey: z.uuid(),
    })
    .strict();
const ironbroAliasCheck = z.object({ alias: create.shape.alias }).strict();
const send = access.extend({ email: z.email().max(254), idempotencyKey: z.uuid() });
const verifyEmail = access.extend({ code: z.string().regex(/^[0-9]{8}$/), idempotencyKey: z.uuid() });
const status = access.extend({
    proof: z
        .string()
        .regex(/^ibproof_[A-Za-z0-9_-]{43}$/)
        .optional(),
});
const verifyX = proof.extend({ postId: z.string().regex(/^[0-9]{10,20}$/), idempotencyKey: z.uuid() });
const activate = proof.extend({ password: z.string().max(password_Constraints.maxLength).refine(isValidNewPassword).optional() });

function registrationUrl(id: string, capability: string) {
    const raw = process.env.IRON_BRO_PUBLIC_ORIGIN ?? '';
    let url: URL;
    try {
        url = new URL(raw);
    } catch {
        throw new McpHttpError(503, 'SERVICE_NOT_CONFIGURED', 'Registration origin unavailable');
    }
    if (url.protocol !== 'https:' || url.pathname !== '/' || url.search || url.hash || url.username || url.password)
        throw new McpHttpError(503, 'SERVICE_NOT_CONFIGURED', 'Registration origin invalid');
    return url.origin + '/register/' + id + '/' + capability;
}
type Action = (raw: unknown, request: Request) => Promise<unknown>;
function endpoint(
    schema: z.ZodType,
    action: Action,
    budget?: 'otp' | 'verify' | 'password',
    ownerAvailabilityCheck = false,
) {
    return async (req: Request, res: Response) => {
        res.set({
            'Cache-Control': 'private, no-store',
            Pragma: 'no-cache',
            'Referrer-Policy': 'no-referrer',
            'X-Robots-Tag': 'noindex, nofollow, noarchive',
            'X-Content-Type-Options': 'nosniff',
        });
        try {
            if (
                (process.env.IRON_BRO_REGISTRATION_ENABLED !== 'true' ||
                    process.env.IRON_BRO_REGISTRATION_EDGE_PROTECTED !== 'true') &&
                !(ownerAvailabilityCheck && req.get('authorization')?.startsWith('Bearer '))
            )
                throw new McpHttpError(503, 'REGISTRATION_DISABLED', 'Registration is not enabled');
            if (budget) await requireAuthClientBudget(req, budget);
            res.json(await action(schema.parse(req.body), req));
        } catch (error) {
            if (error instanceof z.ZodError)
                res.status(400).json({ code: 'INVALID_ARGUMENTS', message: 'Invalid registration request' });
            else if (error instanceof McpHttpError)
                res.status(error.status).json({ code: error.code, message: error.message });
            else {
                // No request data, email, secret or provider response in server logs.
                console.error('Web registration temporarily unavailable');
                res.status(503).json({
                    code: 'REGISTRATION_UNAVAILABLE',
                    message: 'Registration temporarily unavailable',
                });
            }
        }
    };
}
webRegistrationRouter.post(
    '/api/web/registration/create',
    endpoint(
        create,
        async (raw) => {
            const input = create.parse(raw);
            const result = await createRegistration({ ...input, source: 'web' });
            return {
                registrationId: result.registrationId,
                accessToken: result.accessToken,
                activationUrl: registrationUrl(result.registrationId, result.accessToken),
                expiresAt: result.expiresAt,
            };
        },
        'otp',
    ),
);

webRegistrationRouter.post(
    '/api/web/registration/status',
    endpoint(status, async (raw) => {
        const input = status.parse(raw);
        const state = await getRegistrationStatus({
            registrationId: input.registrationId,
            accessToken: input.accessToken,
        });
        let verifiedEmail: string | undefined;
        if (input.proof) {
            try {
                verifiedEmail = (await getRegistrationVerifiedEmailForWeb(input)).email;
            } catch {
                /* stale or foreign browser cookie: keep status non-identifying */
            }
        }
        return {
            step: state.phase,
            alias: state.alias,
            displayName: state.displayName,
            expiresAt: state.expiresAt,
            ...(verifiedEmail ? { verifiedEmail } : {}),
        };
    }),
);

// Only the SSR continuation page calls this after ordinary status returned 404.
// A completed draft remains invisible without its original capability AND OTP proof.
webRegistrationRouter.post(
    '/api/web/registration/recovery/status',
    endpoint(proof, async (raw) => {
        const recovered = await getRecoverableRegistrationStatusForWeb(raw);
        return { ...recovered, step: recovered.phase, phase: undefined };
    }),
);
webRegistrationRouter.post(
    '/api/web/ironbro/alias/check',
    authenticateMcpService,
    endpoint(
        ironbroAliasCheck,
        async (raw, req) => {
            const { alias } = ironbroAliasCheck.parse(raw);
            // A verified owner's current alias is available to that owner.
            // Registration remains anonymous; the optional owner credential can
            // only come from the Next.js BFF's HttpOnly session cookie.
            let ownerId: string | undefined;
            const auth = req.get('authorization');
            if (auth) {
                try {
                    if (!auth.startsWith('Bearer ')) throw new Error('Invalid owner authorization');
                    ownerId = (await authenticateHuman(auth.slice('Bearer '.length))).meatbagId;
                } catch {
                    throw new McpHttpError(401, 'HUMAN_OWNER_REQUIRED', 'Invalid owner session');
                }
            }
            if (reservedIronbroAliases.some((reserved) => reserved === alias)) return { available: false };
            const [existing] = await db
                .select({ ownerMeatbagId: Ironbros_Table.ownerMeatbagId })
                .from(Ironbros_Table)
                .where(eq(Ironbros_Table.alias, alias))
                .limit(1);
            // This is a non-reserving hint. The unique index wins all races.
            return { available: !existing || (ownerId !== undefined && existing.ownerMeatbagId === ownerId) };
        },
        'verify',
        true,
    ),
);
webRegistrationRouter.post(
    '/api/web/registration/email/send',
    endpoint(send, (raw) => sendRegistrationEmailOtp(raw), 'otp'),
);
webRegistrationRouter.post(
    '/api/web/registration/email/verify',
    endpoint(verifyEmail, (raw) => verifyRegistrationEmailOtp(raw), 'verify'),
);
webRegistrationRouter.post(
    '/api/web/registration/x/post',
    endpoint(proof, (raw) => startRegistrationX(raw), 'verify'),
);
webRegistrationRouter.post(
    '/api/web/registration/x/verify',
    endpoint(verifyX, (raw) => verifyRegistrationX(raw), 'verify'),
);
webRegistrationRouter.post(
    '/api/web/registration/activate',
    endpoint(
        activate,
        async (raw) => {
            const input = activate.parse(raw);
            const credentials = {
                registrationId: input.registrationId,
                accessToken: input.accessToken,
                proof: input.proof,
            };
            const result = await activateRegistrationForWeb(credentials);
            const passwordAdded = input.password
                ? await setInitialRegistrationPassword(credentials, input.password)
                : false;
            // The owner is resolved by a verified, completed registration; never accept owner IDs.
            const session = await issueVerifiedMeatbagSessionAfterActivation(credentials);
            return { activated: true, ironbroId: result.ironbroId, apiKey: result.apiKey, passwordAdded, session };
        },
        'verify',
    ),
);
webRegistrationRouter.post(
    '/api/web/registration/ack',
    endpoint(proof, (raw) => acknowledgeRegistrationActivation(raw), 'verify'),
);
