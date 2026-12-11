import { identityFromSessionResponse } from './navigationState';

/**
 * Measurable SSR ceiling for unavailable auth backends: ~1.1s regardless of
 * how many distinct owner/agent cookies a request contains.
 * Tune after observing deployed p95 rather than silently allowing 3-6s stalls.
 */
export const NAVIGATION_AUTH_TIMEOUT_MS = 1_100;

/**
 * Server-side verification is mandatory. Backend /me checks signatures,
 * expiration and revocation; JSON shape validation rejects agent→owner
 * escalation or truncated/forged responses.
 */
export async function verifyNavigationSession(
    kind: 'human' | 'agent',
    token: string,
    backend: string | undefined,
    request: typeof fetch = fetch,
    timeoutMs = NAVIGATION_AUTH_TIMEOUT_MS,
): Promise<boolean> {
    if (!backend || !token) return false;
    try {
        const path = kind === 'human' ? '/api/web/owner/me' : '/api/web/agent/me';
        const response = await request(new URL(path, backend), {
            headers: { accept: 'application/json', authorization: `Bearer ${token}` },
            cache: 'no-store',
            redirect: 'error',
            signal: AbortSignal.timeout(timeoutMs),
        });
        if (!response.ok) return false;
        const payload: unknown = await response.json();
        return identityFromSessionResponse(payload, kind) === kind;
    } catch {
        return false;
    }
}
