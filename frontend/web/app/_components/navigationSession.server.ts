import 'server-only';

import { cookies } from 'next/headers';
import { identityFromSessionResponse, type NavigationIdentity } from './navigationState';
import { resolveNavigationIdentity } from './navigationSessionResolver';

/**
 * These are #248's cookie names, with __Host- prefixes on HTTPS production.
 * The human cookie MUST be verified against the owner-only /me route; an agent
 * session must never be accepted as a human owner session.
 *
 * Keep these in sync with #248's api/auth/_lib/session.ts until the integration
 * branch has landed and can expose a shared server-only resolver.
 */
const ownerCookie = process.env.NODE_ENV === 'production'
    ? '__Host-ironbro_meatbag_session' : 'ironbro_meatbag_session';
const agentCookie = process.env.NODE_ENV === 'production'
    ? '__Host-ironbro_agent_session' : 'ironbro_agent_session';

async function verifySession(path: string, bearer: string, kind: 'human' | 'agent'): Promise<boolean> {
    const backend = process.env.IRON_BRO_BACKEND_URL;
    if (!backend) return false;
    try {
        const response = await fetch(new URL(path, backend), {
            headers: { accept: 'application/json', authorization: `Bearer ${bearer}` },
            cache: 'no-store',
            redirect: 'error',
            signal: AbortSignal.timeout(3000),
        });
        if (!response.ok) return false;
        const payload: unknown = await response.json();
        return identityFromSessionResponse(payload, kind) === kind;
    } catch {
        return false;
    }
}

/** SSR identity comes only from an active server-verified #248 web session. */
export async function getNavigationIdentity(): Promise<NavigationIdentity> {
    const jar = await cookies();
    return resolveNavigationIdentity(
        { human: jar.get(ownerCookie)?.value, agent: jar.get(agentCookie)?.value },
        (kind, token) => verifySession(
            kind === 'human' ? '/api/web/owner/me' : '/api/web/agent/me', token, kind,
        ),
    );
}
