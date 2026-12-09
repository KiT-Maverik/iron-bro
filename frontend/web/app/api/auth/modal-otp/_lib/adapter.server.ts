import 'server-only';

/**
 * Minimal server-only #248 compatibility adapter, not another OTP backend.
 * On #231 integration, import authBackend/OWNER_COOKIE/AGENT_COOKIE and
 * setSessionCookie from api/auth/_lib/session.ts (#248), removing this shim.
 * The protocol and secure JSON routes can remain independent.
 */
export const OWNER_COOKIE =
    process.env.NODE_ENV === 'production' ? '__Host-ironbro_meatbag_session' : 'ironbro_meatbag_session';
export const AGENT_COOKIE =
    process.env.NODE_ENV === 'production' ? '__Host-ironbro_agent_session' : 'ironbro_agent_session';

export async function authBackend(path: string, body: unknown, token?: string): Promise<Response> {
    const backend = process.env.IRON_BRO_BACKEND_URL;
    if (!backend) throw new Error('Auth backend unavailable');
    return fetch(new URL(path, backend), {
        method: 'POST',
        headers: {
            'content-type': 'application/json',
            ...(token ? { authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(body),
        redirect: 'error',
        cache: 'no-store',
        signal: AbortSignal.timeout(8_000),
    });
}

