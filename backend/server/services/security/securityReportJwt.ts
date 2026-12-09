import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import { z } from 'zod';

/**
 * Stateless one-hour owner authorization. This is a narrowly scoped report
 * capability, not authentication and not a certificate that a finding is true.
 * Keys are base64url-encoded random values of at least 32 bytes. The active
 * key ID is rotated independently of retained verifier keys.
 */
const ISSUER = 'iron-bro';
const AUDIENCE = 'iron-bro:security-report';
export const SECURITY_GRANT_TTL_SECONDS = 60 * 60;
const headerSchema = z
    .object({
        alg: z.literal('HS256'),
        typ: z.literal('JWT'),
        kid: z.string().regex(/^[a-zA-Z0-9_-]{1,40}$/),
    })
    .strict();
const claimSchema = z
    .object({
        v: z.literal(2),
        iss: z.literal(ISSUER),
        aud: z.literal(AUDIENCE),
        sub: z.uuid(),
        requestId: z.uuid(),
        signalIds: z.array(z.uuid()).min(1).max(100),
        ownerBinding: z.string().regex(/^[a-f0-9]{64}$/),
        iat: z.number().int().positive(),
        exp: z.number().int().positive(),
    })
    .strict();
export type SecurityGrantClaims = z.infer<typeof claimSchema>;

/** Prevents capabilities surviving transfer to a different verified human owner. */
export function securityOwnerBinding(userId: string, humanOwnerId: string): string {
    return createHash('sha256')
        .update(userId + ':' + humanOwnerId)
        .digest('hex');
}

function keyRing(): Record<string, Buffer> {
    let parsed: unknown;
    try {
        parsed = JSON.parse(process.env.IRON_BRO_SECURITY_JWT_KEYS ?? '{}');
    } catch {
        throw new Error('Security grant signing is unavailable');
    }
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
        throw new Error('Security grant signing is unavailable');
    }
    const ring: Record<string, Buffer> = {};
    for (const [kid, encoded] of Object.entries(parsed)) {
        if (!/^[a-zA-Z0-9_-]{1,40}$/.test(kid) || typeof encoded !== 'string') {
            throw new Error('Security grant signing is unavailable');
        }
        const key = Buffer.from(encoded, 'base64url');
        if (key.length < 32 || key.toString('base64url') !== encoded) {
            throw new Error('Security grant signing is unavailable');
        }
        ring[kid] = key;
    }
    return ring;
}
const mac = (data: string, key: Buffer) => createHmac('sha256', key).update(data, 'utf8').digest();

export function issueSecurityGrant(
    scope: {
        userId: string;
        requestId: string;
        signalIds: string[];
        ownerBinding: string;
    },
    now = Date.now(),
): { token: string; expiresAt: string } {
    const kid = process.env.IRON_BRO_SECURITY_JWT_ACTIVE_KID ?? '';
    const key = keyRing()[kid];
    if (!key) throw new Error('Security grant signing is unavailable');
    const iat = Math.floor(now / 1000);
    const claims = claimSchema.parse({
        v: 2,
        iss: ISSUER,
        aud: AUDIENCE,
        sub: scope.userId,
        requestId: scope.requestId,
        signalIds: [...new Set(scope.signalIds)].sort(),
        ownerBinding: scope.ownerBinding,
        iat,
        exp: iat + SECURITY_GRANT_TTL_SECONDS,
    });
    const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT', kid })).toString('base64url');
    const payload = Buffer.from(JSON.stringify(claims)).toString('base64url');
    const signed = header + '.' + payload;
    return {
        token: signed + '.' + mac(signed, key).toString('base64url'),
        expiresAt: new Date(claims.exp * 1000).toISOString(),
    };
}

/** Never throw, log or echo an untrusted token or claim into an error response. */
export function verifySecurityGrant(token: string | undefined, now = Date.now()): SecurityGrantClaims | null {
    if (!token || token.length > 4096) return null;
    try {
        const parts = token.split('.');
        if (parts.length !== 3 || parts.some((part) => !/^[A-Za-z0-9_-]+$/.test(part))) return null;
        const [head, body, signature] = parts;
        const header = headerSchema.safeParse(JSON.parse(Buffer.from(head!, 'base64url').toString('utf8')));
        if (!header.success) return null;
        const key = keyRing()[header.data.kid];
        if (!key) return null;
        const expected = mac(head + '.' + body, key);
        const actual = Buffer.from(signature!, 'base64url');
        if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) return null;
        const parsed = claimSchema.safeParse(JSON.parse(Buffer.from(body!, 'base64url').toString('utf8')));
        if (!parsed.success) return null;
        const claims = parsed.data;
        const seconds = Math.floor(now / 1000);
        if (
            claims.iat > seconds + 30 ||
            claims.exp <= seconds ||
            claims.exp - claims.iat !== SECURITY_GRANT_TTL_SECONDS ||
            new Set(claims.signalIds).size !== claims.signalIds.length
        )
            return null;
        return claims;
    } catch {
        return null;
    }
}
