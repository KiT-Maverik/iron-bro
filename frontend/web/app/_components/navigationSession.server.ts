import 'server-only';

import { cache } from 'react';
import { cookies } from 'next/headers';
import type { NavigationIdentity } from './navigationState';
import { resolveNavigationIdentity } from './navigationSessionResolver';
import { verifyNavigationSession } from './navigationSessionTransport';

/**
 * Temporary mirror of #248 cookie names. #231 integration will import them
 * from the canonical server-only #248 session helper.
 */
const ownerCookie =
    process.env.NODE_ENV === 'production' ? '__Host-ironbro_meatbag_session' : 'ironbro_meatbag_session';
const agentCookie = process.env.NODE_ENV === 'production' ? '__Host-ironbro_agent_session' : 'ironbro_agent_session';

/**
 * React cache is per SSR request/render, not a global authorization cache.
 * cookies() forces dynamic private rendering and avoids cross-user cache bleed.
 */
export const getNavigationIdentity = cache(async (): Promise<NavigationIdentity> => {
    const jar = await cookies();
    return resolveNavigationIdentity(
        { human: jar.get(ownerCookie)?.value, agent: jar.get(agentCookie)?.value },
        (kind, token) => verifyNavigationSession(kind, token, process.env.IRON_BRO_BACKEND_URL),
    );
});
