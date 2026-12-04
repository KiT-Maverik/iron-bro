import 'server-only';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { z } from 'zod';

export const REVIEW_SESSION_COOKIE = 'ironbro_review_session';

/** Only Next server code may read the HttpOnly bearer. No internal service key is used. */
export async function reviewWebFetch(path: string, init?: RequestInit): Promise<Response> {
    if (!path.startsWith('/api/web/')) throw new Error('Invalid review API path');
    const token = (await cookies()).get(REVIEW_SESSION_COOKIE)?.value;
    if (!token) redirect('/reviews/login');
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

/** The backend is a remote trust boundary; a TS cast is never JSON validation. */
export async function parseReviewWebResponse<S extends z.ZodType>(
    response: Response,
    schema: S,
): Promise<z.output<S>> {
    const payload: unknown = await response.json();
    return schema.parse(payload);
}

export async function reviewWebJson<S extends z.ZodType>(path: string, schema: S): Promise<z.output<S>> {
    const response = await reviewWebFetch(path);
    if (response.status === 401) redirect('/reviews/login');
    if (!response.ok) throw new Error(`Review backend returned ${response.status}`);
    return parseReviewWebResponse(response, schema);
}
