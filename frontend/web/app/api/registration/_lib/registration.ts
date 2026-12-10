import 'server-only';
import { z } from 'zod';
import { cookies } from 'next/headers';

export const registrationAccess = z
    .object({
        registrationId: z.uuid(),
        accessToken: z.string().regex(/^ibr_[A-Za-z0-9_-]{43}$/),
    })
    .strict();
export const registrationProof = z.string().regex(/^ibproof_[A-Za-z0-9_-]{43}$/);
export const registrationStatus = z
    .object({
        step: z.enum(['email', 'email_code', 'x', 'activation']),
        username: z.string(),
        displayName: z.string(),
        expiresAt: z.iso.datetime(),
        verifiedEmail: z.email().optional(),
        recovery: z.literal(true).optional(),
    })
    .strict();
export function proofCookieName(registrationId: string) {
    return (process.env.NODE_ENV === 'production' ? '__Host-' : '') + 'ironbro_registration_proof_' + registrationId;
}
export async function webProof(registrationId: string) {
    const value = (await cookies()).get(proofCookieName(registrationId))?.value;
    return value && registrationProof.safeParse(value).success ? value : undefined;
}
/** Next BFF -> Express over private service boundary; never echo keys in logs. */
export async function privateWebBackend(
    path: string,
    body: unknown,
    clientHeaders?: Record<string, string>,
    ownerToken?: string,
): Promise<Response> {
    const host = process.env.IRON_BRO_BACKEND_URL;
    const secret = process.env.IRON_BRO_INTERNAL_API_KEY;
    if (!host || !secret || secret.length < 32) throw new Error('Private backend unavailable');
    return fetch(new URL('/api/web/' + path, host), {
        method: 'POST',
        headers: {
            'content-type': 'application/json',
            'x-ironbro-internal-key': secret,
            ...(clientHeaders ?? {}),
            ...(ownerToken ? { authorization: 'Bearer ' + ownerToken } : {}),
        },
        body: JSON.stringify(body),
        cache: 'no-store',
        redirect: 'error',
        signal: AbortSignal.timeout(12000),
    });
}

/** Registration-only adapter; name availability has its own /ironbro/name/check path. */
export function registrationBackend(
    path: string,
    body: unknown,
    clientHeaders?: Record<string, string>,
): Promise<Response> {
    return privateWebBackend('registration/' + path, body, clientHeaders);
}
