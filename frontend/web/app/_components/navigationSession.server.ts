import 'server-only';

import { cookies } from 'next/headers';
import { identityFromSessionResponse, type NavigationIdentity } from './navigationState';

/**
 * Integration seam owned by Child 4 (#248).
 * A new human/limited-agent web session must be carried by this HttpOnly cookie;
 * the old review-login cookie is NOT proof of a verified Meatbag account.
 *
 * Backend GET /api/web/auth/current must validate the revocable session and
 * return { authenticated: true, principalType: 'human' | 'agent' }. It must never accept an ibak_
 * credential as owner-wide authentication. POST login handlers are owned by #248.
 */
export async function getNavigationIdentity(): Promise<NavigationIdentity> {
    const token = (await cookies()).get('ironbro_web_session')?.value;
    if (!token) return 'anonymous';
    const backend = process.env.IRON_BRO_BACKEND_URL;
    if (!backend) return 'anonymous';

    try {
        const response = await fetch(new URL('/api/web/auth/current', backend), {
            headers: { accept: 'application/json', authorization: `Bearer ${token}` },
            cache: 'no-store',
            redirect: 'error',
            signal: AbortSignal.timeout(3000),
        });
        if (!response.ok) return 'anonymous';
        const payload: unknown = await response.json();
        return identityFromSessionResponse(payload);
    } catch {
        // Fail closed: never trust a client-side identity or an expired cookie.
        return 'anonymous';
    }
}
