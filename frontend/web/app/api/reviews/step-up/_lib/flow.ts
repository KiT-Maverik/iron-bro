import 'server-only';

import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'node:crypto';
import { deflateRawSync, inflateRawSync } from 'node:zlib';
import { z } from 'zod';

export const FLOW_COOKIE = 'ironbro_stepup_flow';
export const FLOW_SECONDS = 180;
export type StepUpAction = 'security-grant' | 'identity-create' | 'identity-update' | 'identity-read';
export type StepUpFlow = {
    action: StepUpAction;
    payload: Record<string, unknown>;
    state: string;
    verifier: string;
    clientId: string;
    issuer: string;
    tokenEndpoint: string;
    redirectUri: string;
    createdAt: number;
};

const flowSchema = z
    .object({
        action: z.enum(['security-grant', 'identity-create', 'identity-update', 'identity-read']),
        payload: z.record(z.string(), z.unknown()),
        state: z.string().regex(/^[a-f0-9]{64}$/),
        verifier: z.string().regex(/^[A-Za-z0-9_-]{43}$/),
        clientId: z.string().min(1),
        issuer: z.url(),
        tokenEndpoint: z.url(),
        redirectUri: z.url(),
        createdAt: z.number().int().positive(),
    })
    .strict();

function secret(): Buffer {
    const encoded = process.env.IRON_BRO_WEB_STEPUP_KEY ?? '';
    const key = Buffer.from(encoded, 'base64url');
    if (key.length !== 32 || key.toString('base64url') !== encoded) {
        throw new Error('Web step-up encryption is not configured');
    }
    return key;
}

export const makeState = () => randomBytes(32).toString('hex');
export const makeVerifier = () => randomBytes(32).toString('base64url');
export const challengeFor = (verifier: string) => createHash('sha256').update(verifier).digest('base64url');

export function sealFlow(flow: StepUpFlow): string {
    const iv = randomBytes(12);
    const cipher = createCipheriv('aes-256-gcm', secret(), iv);
    // Up to 100 UUIDs can be selected for one security grant. Raw JSON would
    // exceed browsers' ~4 KB per-cookie limit after authenticated encryption.
    // Compress only this short-lived, server-validated flow before AES-GCM.
    const raw = Buffer.from(JSON.stringify(flowSchema.parse(flow)), 'utf8');
    if (raw.length > 16_384) throw new Error('Step-up flow too large');
    const ciphertext = Buffer.concat([cipher.update(deflateRawSync(raw)), cipher.final()]);
    return [iv, cipher.getAuthTag(), ciphertext].map((part) => part.toString('base64url')).join('.');
}

/** Treat cookies as attacker-controlled. Reject corrupt, old and future-issued flows. */
export function openFlow(encoded: string | undefined, now = Date.now()): StepUpFlow | null {
    if (!encoded || encoded.length > 5000) return null;
    try {
        const chunks = encoded.split('.');
        if (chunks.length !== 3) return null;
        const [iv, tag, ciphertext] = chunks.map((part) => Buffer.from(part!, 'base64url'));
        if (iv!.length !== 12 || tag!.length !== 16 || !ciphertext!.length) return null;
        const decipher = createDecipheriv('aes-256-gcm', secret(), iv!);
        decipher.setAuthTag(tag!);
        const compressed = Buffer.concat([decipher.update(ciphertext!), decipher.final()]);
        // A forged cookie cannot be decompressed without first passing GCM
        // authentication. Bound output to prevent decompression bombs.
        const plain = inflateRawSync(compressed, { maxOutputLength: 16_384 }).toString('utf8');
        const result = flowSchema.safeParse(JSON.parse(plain));
        if (!result.success) return null;
        if (result.data.createdAt > now + 5000 || now - result.data.createdAt >= FLOW_SECONDS * 1000) return null;
        return result.data;
    } catch {
        return null;
    }
}

function trustedHttps(raw: string): URL {
    const url = new URL(raw);
    if (url.protocol !== 'https:' || url.username || url.password || url.hash) {
        throw new Error('Untrusted OpenID provider URL');
    }
    return url;
}

/** Discovery comes only from the pinned issuer; never use a caller-supplied URL. */
export async function discoverProvider(
    issuer: string,
): Promise<{ authorizationEndpoint: string; tokenEndpoint: string }> {
    const pinned = process.env.IRON_BRO_STEPUP_OIDC_ISSUER;
    if (!pinned || issuer !== pinned) throw new Error('Untrusted OpenID issuer');
    const origin = trustedHttps(issuer);
    const url = new URL(origin.pathname.replace(/\/$/, '') + '/.well-known/openid-configuration', origin.origin);
    const response = await fetch(url, {
        redirect: 'error',
        cache: 'no-store',
        signal: AbortSignal.timeout(4000),
        headers: { accept: 'application/json' },
    });
    if (!response.ok || Number(response.headers.get('content-length') ?? 0) > 16384)
        throw new Error('OpenID discovery unavailable');
    const raw = await response.text();
    if (raw.length > 16384) throw new Error('OpenID discovery unavailable');
    const discovery = z
        .object({
            issuer: z.string(),
            authorization_endpoint: z.string(),
            token_endpoint: z.string(),
            code_challenge_methods_supported: z.array(z.string()).optional(),
        })
        .parse(JSON.parse(raw));
    if (
        discovery.issuer !== issuer ||
        (discovery.code_challenge_methods_supported && !discovery.code_challenge_methods_supported.includes('S256'))
    ) {
        throw new Error('OpenID provider does not support secure reauthentication');
    }
    return {
        authorizationEndpoint: trustedHttps(discovery.authorization_endpoint).toString(),
        tokenEndpoint: trustedHttps(discovery.token_endpoint).toString(),
    };
}
