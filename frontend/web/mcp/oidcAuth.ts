import { createPublicKey, verify, type JsonWebKey } from 'node:crypto';
import type { AuthInfo } from '@modelcontextprotocol/server';
import { z } from 'zod';

export const MCP_REQUIRED_SCOPE = 'ironbro:mcp';

const jwtHeader = z
    .object({
        alg: z.literal('RS256'),
        kid: z.string().min(1).max(128),
        typ: z.string().optional(),
    })
    .passthrough();
const jwtClaims = z
    .object({
        iss: z.string().url(),
        sub: z.string().min(1).max(512),
        aud: z.union([z.string(), z.array(z.string()).min(1)]),
        azp: z.string().optional(),
        client_id: z.string().optional(),
        scope: z.string().optional(),
        scp: z.array(z.string()).optional(),
        iat: z.number().int().positive(),
        nbf: z.number().int().optional(),
        exp: z.number().int().positive(),
    })
    .passthrough();
const jwksSchema = z.object({
    keys: z
        .array(
            z
                .object({
                    kty: z.literal('RSA'),
                    kid: z.string().min(1),
                    n: z.string().min(1),
                    e: z.string().min(1),
                    alg: z.literal('RS256').optional(),
                    use: z.literal('sig').optional(),
                })
                .passthrough(),
        )
        .max(32),
});
type Jwk = z.output<typeof jwksSchema>['keys'][number];
let cached: { source: string; until: number; refreshedAt: number; keys: Jwk[] } | undefined;

function trustedIssuer(): string | null {
    const issuer = process.env.IRON_BRO_MCP_OIDC_ISSUER;
    if (!issuer) return null;
    try {
        const url = new URL(issuer);
        if (url.protocol !== 'https:' || url.username || url.password || url.hash || url.search) return null;
        return issuer;
    } catch {
        return null;
    }
}

/** Missing configuration is a closed service, never a development identity override. */
export function mcpOAuthConfigured(): boolean {
    return Boolean(
        trustedIssuer() &&
        process.env.IRON_BRO_MCP_OIDC_AUDIENCE &&
        (process.env.IRON_BRO_MCP_OIDC_JWKS_URI || process.env.IRON_BRO_MCP_OIDC_JWKS_JSON) &&
        process.env.IRON_BRO_BACKEND_URL &&
        (process.env.IRON_BRO_INTERNAL_API_KEY?.length ?? 0) >= 32,
    );
}

async function loadKeys(force = false): Promise<Jwk[]> {
    const inline = process.env.IRON_BRO_MCP_OIDC_JWKS_JSON;
    const uri = process.env.IRON_BRO_MCP_OIDC_JWKS_URI;
    const source = inline ? 'inline:' + inline : 'https:' + uri;
    const now = Date.now();
    if (cached?.source === source && cached.until > now && (!force || now - cached.refreshedAt < 5000)) {
        return cached.keys;
    }
    let raw: unknown;
    if (inline) {
        raw = JSON.parse(inline);
    } else {
        const url = new URL(uri ?? '');
        if (url.protocol !== 'https:' || url.username || url.password || url.hash)
            throw Error('OIDC JWKS not configured');
        const result = await fetch(url, {
            redirect: 'error',
            cache: 'no-store',
            signal: AbortSignal.timeout(3000),
            headers: { accept: 'application/json' },
        });
        if (!result.ok || Number(result.headers.get('content-length') ?? 0) > 65536)
            throw Error('OIDC JWKS unavailable');
        const body = await result.text();
        if (body.length > 65536) throw Error('OIDC JWKS too large');
        raw = JSON.parse(body);
    }
    const keys = jwksSchema.parse(raw).keys;
    cached = { source, until: now + 60_000, refreshedAt: now, keys };
    return keys;
}

async function verifyJwt(raw: string) {
    if (raw.length > 12_000) return null;
    const parts = raw.split('.');
    if (parts.length !== 3 || parts.some((part) => !/^[A-Za-z0-9_-]+$/.test(part))) return null;
    try {
        const [encodedHeader, encodedClaims, encodedSignature] = parts as [string, string, string];
        const header = jwtHeader.parse(JSON.parse(Buffer.from(encodedHeader, 'base64url').toString('utf8')));
        const claims = jwtClaims.parse(JSON.parse(Buffer.from(encodedClaims, 'base64url').toString('utf8')));
        const audience = process.env.IRON_BRO_MCP_OIDC_AUDIENCE!;
        const issuer = trustedIssuer();
        const now = Math.floor(Date.now() / 1000);
        const audiences = typeof claims.aud === 'string' ? [claims.aud] : claims.aud;
        // azp/client_id identify the calling OAuth client, NOT this resource server.
        // A multi-audience access token needs an explicitly approved client. If
        // both identity claims are present, they must agree. The resource itself
        // is checked independently against aud.
        const clientId = claims.azp ?? claims.client_id;
        const approvedClients = (process.env.IRON_BRO_MCP_OIDC_ALLOWED_CLIENT_IDS ?? '')
            .split(',')
            .map((value) => value.trim())
            .filter(Boolean);
        if (
            !issuer ||
            claims.iss !== issuer ||
            !audiences.includes(audience) ||
            (claims.azp !== undefined && claims.client_id !== undefined && claims.azp !== claims.client_id) ||
            (audiences.length > 1 && !clientId) ||
            (clientId !== undefined && !approvedClients.includes(clientId)) ||
            claims.iat > now + 5 ||
            claims.exp <= now ||
            (claims.nbf !== undefined && claims.nbf > now + 5) ||
            claims.exp <= claims.iat ||
            claims.exp - claims.iat > 3600
        )
            return null;

        let matches = (await loadKeys()).filter((key) => key.kid === header.kid);
        if (!matches.length) matches = (await loadKeys(true)).filter((key) => key.kid === header.kid);
        if (matches.length !== 1) return null;
        const key = createPublicKey({ key: matches[0] as JsonWebKey, format: 'jwk' });
        if (
            !verify(
                'RSA-SHA256',
                Buffer.from(encodedHeader + '.' + encodedClaims),
                key,
                Buffer.from(encodedSignature, 'base64url'),
            )
        )
            return null;
        return claims;
    } catch {
        return null;
    }
}

/**
 * Signed access tokens prove issuer + subject; the backend alone provisions UUIDs.
 * The private HTTP key never becomes a public MCP authorization credential.
 */
async function provisionAccount(issuer: string, subject: string): Promise<string | null> {
    const baseUrl = process.env.IRON_BRO_BACKEND_URL;
    const serviceKey = process.env.IRON_BRO_INTERNAL_API_KEY;
    if (!baseUrl || !serviceKey) return null;
    try {
        const url = new URL('/api/mcp/auth/resolve', baseUrl);
        if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password) return null;
        const response = await fetch(url, {
            method: 'POST',
            cache: 'no-store',
            signal: AbortSignal.timeout(4000),
            headers: {
                'content-type': 'application/json',
                'x-ironbro-internal-key': serviceKey,
            },
            body: JSON.stringify({ issuer, subject }),
        });
        if (!response.ok) return null;
        const body = z
            .object({ userId: z.uuid() })
            .strict()
            .parse(await response.json());
        return body.userId;
    } catch {
        return null;
    }
}

/** For the mcp-handler v2 withMcpAuth callback, never accept cookies or UUID headers. */
export async function verifyMcpBearerToken(_request: Request, bearerToken?: string): Promise<AuthInfo | undefined> {
    if (!bearerToken || !mcpOAuthConfigured()) return undefined;
    const claims = await verifyJwt(bearerToken);
    if (!claims) return undefined;

    const scopes = [...new Set([...(claims.scope?.split(/\s+/) ?? []), ...(claims.scp ?? [])].filter(Boolean))];
    const auth = {
        token: bearerToken,
        scopes,
        clientId: claims.client_id ?? claims.azp ?? 'verified-oidc-client',
    };
    // Preserve the 403 insufficient-scope challenge without creating an account.
    if (!scopes.includes(MCP_REQUIRED_SCOPE)) return auth;
    const userId = await provisionAccount(claims.iss, claims.sub);
    if (!userId) return undefined;
    return { ...auth, extra: { userId } };
}
