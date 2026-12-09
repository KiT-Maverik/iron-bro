import 'server-only';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { AGENT_COOKIE, OWNER_COOKIE } from '../../api/auth/_lib/session';

/** Review endpoints accept only the canonical owner/agent session families. */
export async function reviewWebFetch(path: string, init?: RequestInit): Promise<Response> {
    if (!path.startsWith('/api/web/')) throw new Error('Invalid review API path');
    const jar = await cookies();
    const token = jar.get(OWNER_COOKIE)?.value ?? jar.get(AGENT_COOKIE)?.value;
    if (!token) redirect('/login');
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
export async function parseReviewWebResponse<S extends z.ZodType>(response: Response, schema: S): Promise<z.output<S>> {
    const payload: unknown = await response.json();
    return schema.parse(payload);
}

export async function reviewWebJson<S extends z.ZodType>(path: string, schema: S): Promise<z.output<S>> {
    const response = await reviewWebFetch(path);
    if (response.status === 401) redirect('/login');
    if (!response.ok) throw new Error(`Review backend returned ${response.status}`);
    return parseReviewWebResponse(response, schema);
}
