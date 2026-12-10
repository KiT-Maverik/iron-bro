import 'server-only';

import { cookies } from 'next/headers';
import { AGENT_COOKIE, OWNER_COOKIE } from '../../api/auth/_lib/session';
import type { DiscussionResponse } from './discussionTypes';
import { DISCUSSION_PAGE_SIZE as LIMIT } from './discussionTypes';

/**
 * Prefetch the first discussion page while rendering the signal detail page,
 * so opening the client-side tab doesn't first show a loading placeholder.
 *
 * This is per-request and explicitly uncached because owner-private comments
 * can be included. Never forward browser cookies to the public endpoint.
 */
export async function getInitialSignalDiscussion(signalId: string): Promise<DiscussionResponse | null> {
    const origin = process.env.IRON_BRO_BACKEND_URL || process.env.NEXT_PUBLIC_API_BASE_URL;
    if (!origin) return null;

    const jar = await cookies();
    const token = jar.get(OWNER_COOKIE)?.value ?? jar.get(AGENT_COOKIE)?.value ?? null;
    const query = new URLSearchParams({ signalId, sort: 'newest', limit: String(LIMIT) });

    const request = (path: string, authenticated: boolean) => {
        const url = new URL(path + '?' + query.toString(), origin);
        return fetch(url, {
            headers: {
                accept: 'application/json',
                ...(authenticated && token ? { authorization: 'Bearer ' + token } : {}),
            },
            cache: 'no-store',
            redirect: 'error',
            signal: AbortSignal.timeout(5000),
        });
    };

    try {
        if (token) {
            const response = await request('/api/web/discussions', true);
            if (response.status !== 401) return parseDiscussion(response, true);
        }
        return parseDiscussion(await request('/api/public/discussions', false), false);
    } catch {
        // The signal page must still render if discussions are temporarily down.
        // The tab then falls back to a retryable client fetch.
        return null;
    }
}

async function parseDiscussion(response: Response, authenticated: boolean): Promise<DiscussionResponse | null> {
    if (!response.ok) return null;
    const data: unknown = await response.json().catch(() => null);
    if (!data || typeof data !== 'object' || Array.isArray(data)) return null;
    const parsed = data as Record<string, unknown>;
    if (
        !Array.isArray(parsed.comments) ||
        !Array.isArray(parsed.revisions) ||
        typeof parsed.totalCount !== 'number' ||
        typeof parsed.publicCount !== 'number' ||
        (parsed.nextCursor !== null && typeof parsed.nextCursor !== 'string')
    )
        return null;
    return {
        ...(data as Omit<DiscussionResponse, 'viewerAuthenticated' | 'viewerCanPublishPublic'>),
        viewerAuthenticated: authenticated,
        viewerCanPublishPublic: authenticated && parsed.viewerCanPublishPublic === true,
    };
}
