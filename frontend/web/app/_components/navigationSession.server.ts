import 'server-only';

import { cache } from 'react';
import { cookies } from 'next/headers';
import { identityFromSessionResponse, type NavigationIdentity } from './navigationState';
import { resolveNavigationIdentity } from './navigationSessionResolver';

/**
 * Match the #248 server-only session cookies until integration can import
 * the canonical constants. Cookie presence is never proof of authentication.
 */
const ownerCookie =
    process.env.NODE_ENV === 'production' ? '__Host-ironbro_meatbag_session' : 'ironbro_meatbag_session';
const agentCookie = process.env.NODE_ENV === 'production' ? '__Host-ironbro_agent_session' : 'ironbro_agent_session';

/** Measured acceptance budget: unavailable/slow identity checks finish ~1s, not 3-6s.
 * Both verifications have independent concurrent deadlines. Keep this consistent
 * with deployment p95; do not persist authorization decisions across requests.
 */
export const NAVIGATION_AUTH_TIMEOUT_MS = 1_100;

async function verifySession(path: string, bearer: string, kind: 'human' | 'agent'): Promise<boolean> {
    const backend = process.env.IRON_BRO_BACKEND_URL;
    if (!backend) return false;
    try {
        const response = await fetch(new URL(path, backend), {
            headers: { accept: 'application/json', authorization: `Bearer ${bearer}` },
            cache: 'no-store',
            redirect: 'error',
            signal: AbortSignal.timeout(NAVIGATION_AUTH_TIMEOUT_MS),
        });
        if (!response.ok) return false;
        const payload: unknown = await response.json();
        return identityFromSessionResponse(payload, kind) === kind;
    } catch {
        // Backend errors, timeouts, invalid and revoked tokens all fail closed.
        return false;
    }
}

/**
 * Server-only, request-scoped memoization prevents duplicate /me requests
 * within one React SSR render. React cache is not an inter-request auth cache.
 * cookies() marks rendering dynamic so identities cannot bleed between users.
 */
export const getNavigationIdentity = cache(async (): Promise<NavigationIdentity> => {
    const jar = await cookies();
    return resolveNavigationIdentity(
        { human: jar.get(ownerCookie)?.value, agent: jar.get(agentCookie)?.value },
        (kind, token) => verifySession(kind === 'human' ? '/api/web/owner/me' : '/api/web/agent/me', token, kind),
    );
});
