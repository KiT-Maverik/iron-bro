import { createHash, createHmac, createPublicKey, randomBytes, timingSafeEqual, verify } from 'node:crypto';
import type { JsonWebKey } from 'node:crypto';
import { z } from 'zod';
import { eq } from 'drizzle-orm';
import { Users_Table, ReporterProfiles_Table } from '@iron-bro/db/restricted';
import { db } from '../../lib/postgres.js';
import { McpHttpError } from '../mcp/mcp.errors.js';

/**
 * A web session is NOT human proof: MCP users can mint and exchange web-login
 * codes. Sensitive actions must additionally present a freshly reauthenticated
 * OIDC identity assertion from a trusted issuer, bound to this exact action.
 * These signed nonce challenges contain only opaque hashes; no PII or findings.
 */
export type StepUpAction = 'security-grant' | 'identity-create' | 'identity-update' | 'identity-read';
export interface StepUpContext {
    userId: string;
    sessionBearer: string;
    action: StepUpAction;
    payload: unknown;
    identityVersion: number;
}
const nonceSchema = z
    .object({
        v: z.literal(1),
        jti: z.string().regex(/^[a-f0-9]{32}$/),
        scope: z.string().regex(/^[a-f0-9]{64}$/),
        iat: z.number().int().positive(),
        exp: z.number().int().positive(),
    })
    .strict();
const headerSchema = z
    .object({
        alg: z.literal('RS256'),
        kid: z.string().min(1).max(128),
        typ: z.string().optional(),
    })
    .passthrough();
const tokenSchema = z
    .object({
        iss: z.string().url(),
        sub: z.string().min(1),
        aud: z.union([z.string(), z.array(z.string()).min(1)]),
        azp: z.string().optional(),
        nonce: z.string().min(1).max(1024),
        auth_time: z.number().int().positive(),
        iat: z.number().int().positive(),
        exp: z.number().int().positive(),
    })
    .passthrough();

const error = () => new McpHttpError(403, 'HUMAN_STEP_UP_REQUIRED', 'Fresh owner reauthentication required');

function canonical(input: unknown): string {
    if (Array.isArray(input)) return '[' + input.map(canonical).join(',') + ']';
    if (input && typeof input === 'object') {
        return (
            '{' +
            Object.entries(input)
                .filter(([, value]) => value !== undefined)
                .sort(([a], [b]) => a.localeCompare(b))
                .map(([key, value]) => JSON.stringify(key) + ':' + canonical(value))
                .join(',') +
            '}'
        );
    }
    return JSON.stringify(input);
}
function secret(): Buffer {
    const encoded = process.env.IRON_BRO_STEPUP_CHALLENGE_KEY ?? '';
    const result = Buffer.from(encoded, 'base64url');
    if (result.length < 32 || result.toString('base64url') !== encoded)
        throw new Error('Human step-up verification not configured');
    return result;
}
const digest = (value: string) => createHash('sha256').update(value).digest('hex');
function scope(context: StepUpContext): string {
    // Never serialize the scope's human attributes or request contents into
    // the public OIDC authorization URL; only its hash is in the nonce.
    return digest(
        canonical({
            userId: context.userId,
            sessionDigest: digest(context.sessionBearer),
            action: context.action,
            payload: context.payload,
            identityVersion: context.identityVersion,
        }),
    );
}
const challengeSignature = (encoded: string) => createHmac('sha256', secret()).update(encoded).digest();

export function issueHumanStepUpChallenge(context: StepUpContext, now = Date.now()) {
    const clientId = process.env.IRON_BRO_STEPUP_OIDC_CLIENT_ID;
    const issuer = process.env.IRON_BRO_STEPUP_OIDC_ISSUER;
    if (!clientId || !issuer || !issuer.startsWith('https://'))
        throw new Error('Human step-up verification not configured');
    const iat = Math.floor(now / 1000);
    const claims = nonceSchema.parse({
        v: 1,
        jti: randomBytes(16).toString('hex'),
        scope: scope(context),
        iat,
        exp: iat + 180,
    });
    const encoded = Buffer.from(JSON.stringify(claims)).toString('base64url');
    const nonce = encoded + '.' + challengeSignature(encoded).toString('base64url');
    return {
        nonce,
        issuer,
        clientId,
        maxAge: 0,
        prompt: 'login',
        expiresAt: new Date(claims.exp * 1000).toISOString(),
    };
}
function readChallenge(nonce: string, context: StepUpContext, now: number) {
    try {
        const parts = nonce.split('.');
        if (parts.length !== 2 || parts.some((part) => !/^[A-Za-z0-9_-]+$/.test(part))) return null;
        const [encoded, mac] = parts;
        const signed = challengeSignature(encoded!);
        const provided = Buffer.from(mac!, 'base64url');
        if (signed.length !== provided.length || !timingSafeEqual(signed, provided)) return null;
        const result = nonceSchema.safeParse(JSON.parse(Buffer.from(encoded!, 'base64url').toString('utf8')));
        if (!result.success) return null;
        const claims = result.data;
        const current = Math.floor(now / 1000);
        if (
            claims.exp - claims.iat !== 180 ||
            claims.iat > current + 5 ||
            current >= claims.exp ||
            claims.scope !== scope(context)
        )
            return null;
        return claims;
    } catch {
        return null;
    }
}
type Jwk = {
    kty: string;
    kid: string;
    n?: string;
    e?: string;
    alg?: string;
    use?: string;
};

/** JWKS is trusted deployment configuration (or a pinned HTTPS endpoint), never a caller URL. */
async function trustedKeys(): Promise<Jwk[]> {
    let raw: unknown;
    const configured = process.env.IRON_BRO_STEPUP_OIDC_JWKS_JSON;
    if (configured) raw = JSON.parse(configured);
    else {
        const endpoint = process.env.IRON_BRO_STEPUP_OIDC_JWKS_URI ?? '';
        if (!endpoint.startsWith('https://')) throw new Error('Human step-up JWKS not configured');
        const response = await fetch(endpoint, {
            redirect: 'error',
            cache: 'no-store',
            signal: AbortSignal.timeout(3000),
            headers: { accept: 'application/json' },
        });
        if (!response.ok || Number(response.headers.get('content-length') ?? '0') > 65536)
            throw new Error('Human step-up JWKS unavailable');
        const body = await response.text();
        if (body.length > 65536) throw new Error('Human step-up JWKS too large');
        raw = JSON.parse(body);
    }
    const parsed = z
        .object({
            keys: z
                .array(
                    z
                        .object({
                            kty: z.string(),
                            kid: z.string(),
                            n: z.string().optional(),
                            e: z.string().optional(),
                            alg: z.string().optional(),
                            use: z.string().optional(),
                        })
                        .passthrough(),
                )
                .max(32),
        })
        .parse(raw);
    return parsed.keys;
}

/** Verify a fresh provider-issued ID token; no MCP/session credential can mint this. */
export async function currentIdentityVersion(userId: string): Promise<number> {
    const [profile] = await db
        .select({ updatedAt: ReporterProfiles_Table.updatedAt })
        .from(ReporterProfiles_Table)
        .where(eq(ReporterProfiles_Table.userId, userId))
        .limit(1);
    return profile?.updatedAt.getTime() ?? 0;
}

/** Only OIDC issuers already bound to this internal owner may complete step-up. */
export async function ensureStepUpSupported(userId: string): Promise<void> {
    const [user] = await db
        .select({ authIssuer: Users_Table.authIssuer })
        .from(Users_Table)
        .where(eq(Users_Table.id, userId))
        .limit(1);
    if (!user || user.authIssuer !== process.env.IRON_BRO_STEPUP_OIDC_ISSUER)
        throw new McpHttpError(
            403,
            'HUMAN_STEP_UP_UNAVAILABLE',
            'Interactive reauthentication is not configured for this account',
        );
}

export async function requireHumanStepUp(
    idToken: string | undefined,
    context: StepUpContext,
    now = Date.now(),
): Promise<void> {
    if (!idToken || idToken.length > 12000) throw error();
    try {
        const issuer = process.env.IRON_BRO_STEPUP_OIDC_ISSUER;
        const clientId = process.env.IRON_BRO_STEPUP_OIDC_CLIENT_ID;
        if (!issuer || !clientId || !issuer.startsWith('https://')) throw error();
        const [user] = await db
            .select({
                authIssuer: Users_Table.authIssuer,
                authSubject: Users_Table.authSubject,
            })
            .from(Users_Table)
            .where(eq(Users_Table.id, context.userId))
            .limit(1);
        if (!user || user.authIssuer !== issuer) throw error();
        const segments = idToken.split('.');
        if (segments.length !== 3 || segments.some((part) => !/^[A-Za-z0-9_-]+$/.test(part))) throw error();
        const [protectedPart, payloadPart, signaturePart] = segments;
        const header = headerSchema.parse(JSON.parse(Buffer.from(protectedPart!, 'base64url').toString('utf8')));
        const body = tokenSchema.parse(JSON.parse(Buffer.from(payloadPart!, 'base64url').toString('utf8')));
        const challenge = readChallenge(body.nonce, context, now);
        const seconds = Math.floor(now / 1000);
        const audience = typeof body.aud === 'string' ? [body.aud] : body.aud;
        if (
            !challenge ||
            body.iss !== issuer ||
            body.sub !== user.authSubject ||
            !audience.includes(clientId) ||
            (audience.length > 1 && body.azp !== clientId) ||
            body.iat < challenge.iat - 5 ||
            body.iat > seconds + 5 ||
            body.exp <= seconds ||
            body.auth_time < challenge.iat - 5 ||
            body.auth_time > seconds + 5 ||
            seconds - body.auth_time > 180
        )
            throw error();
        const matches = (await trustedKeys()).filter(
            (key) =>
                key.kid === header.kid &&
                key.kty === 'RSA' &&
                (!key.alg || key.alg === 'RS256') &&
                (!key.use || key.use === 'sig') &&
                key.n &&
                key.e,
        );
        if (matches.length !== 1) throw error();
        const key = createPublicKey({ key: matches[0] as JsonWebKey, format: 'jwk' });
        const valid = verify(
            'RSA-SHA256',
            Buffer.from(protectedPart + '.' + payloadPart),
            key,
            Buffer.from(signaturePart!, 'base64url'),
        );
        if (!valid) throw error();
    } catch {
        // Never include JWT, nonce, OIDC claims, profile data or remote errors.
        throw error();
    }
}
