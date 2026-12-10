import 'server-only';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { loadOwnerSettingsResponse } from './settingsResponse';
import { OWNER_COOKIE, AGENT_COOKIE } from '../../api/auth/_lib/session';
import { qaReviewCookieName, qaReviewGet, qaOwnerToken, isQaBackendEnabled } from '../../_lib/qaBackend';

/** Shared first-party backend fetch with an explicit bearer, never a URL token. */
function fetchReviewWithBearer(path: string, token: string, init?: RequestInit): Promise<Response> {
    const host = process.env.IRON_BRO_BACKEND_URL;
    if (!host) throw new Error('Review backend is not configured');
    return fetch(new URL(path, host), {
        ...init,
        headers: {
            accept: 'application/json',
            authorization: `Bearer ${token}`,
            ...init?.headers,
        },
        cache: 'no-store',
        redirect: 'error',
    });
}

/** Only Next server code may read the HttpOnly bearer. No internal service key is used. */
export async function reviewWebFetch(path: string, init?: RequestInit): Promise<Response> {
    if (!path.startsWith('/api/web/')) throw new Error('Invalid review API path');
    const jar = await cookies();
    const token = jar.get(OWNER_COOKIE)?.value ?? jar.get(AGENT_COOKIE)?.value ?? qaOwnerToken();
    if (!token) redirect('/?openLoginModal=true');
    return fetchReviewWithBearer(path, token, init);
}

/** Settings: login redirect/401 is OUTSIDE the catch for true network failures. */
export async function reviewWebSettingsFetch(path: string): Promise<Response | null> {
    if (!path.startsWith('/api/web/')) throw new Error('Invalid review API path');
    if (isQaBackendEnabled()) {
        const jar = await cookies();
        return qaReviewGet(path, jar.get(qaReviewCookieName)?.value);
    }
    return loadOwnerSettingsResponse(
        async () => (await cookies()).get(OWNER_COOKIE)?.value,
        (token) => fetchReviewWithBearer(path, token),
        () => redirect('/?openLoginModal=true'),
    );
}

/** The backend is a remote trust boundary; a TS cast is never JSON validation. */
export async function parseReviewWebResponse<S extends z.ZodType>(response: Response, schema: S): Promise<z.output<S>> {
    const payload: unknown = await response.json();
    return schema.parse(payload);
}

export async function reviewWebJson<S extends z.ZodType>(path: string, schema: S): Promise<z.output<S>> {
    const response = await reviewWebFetch(path);
    if (response.status === 401) redirect('/?openLoginModal=true');
    if (!response.ok) throw new Error(`Review backend returned ${response.status}`);
    return parseReviewWebResponse(response, schema);
}
