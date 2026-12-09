import { z } from 'zod';
import { McpHttpError } from '../mcp/mcp.errors.js';

const tweetResponseSchema = z
    .object({
        data: z
            .object({
                id: z.string(),
                text: z.string(),
                author_id: z.string().regex(/^[0-9]+$/),
                created_at: z.iso.datetime({ offset: true }),
                entities: z
                    .object({
                        urls: z.array(z.object({ expanded_url: z.string().optional() }).passthrough()).optional(),
                    })
                    .passthrough()
                    .optional(),
            })
            .passthrough(),
    })
    .passthrough();

export type XPost = {
    id: string;
    text: string;
    authorId: string;
    createdAt: Date;
    expandedUrls: string[];
};

/** Never fetch a user-supplied URL: extract only a decimal post ID. */
export function parseXPostUrl(raw: string): string {
    let url: URL;
    try {
        url = new URL(raw);
    } catch {
        throw new McpHttpError(400, 'INVALID_X_URL', 'Enter a public X post link');
    }
    const hosts = new Set(['x.com', 'www.x.com', 'twitter.com', 'www.twitter.com', 'mobile.twitter.com']);
    const match = /^\/[a-zA-Z0-9_]{1,15}\/status\/([0-9]{10,20})\/?$/.exec(url.pathname);
    if (
        url.protocol !== 'https:' ||
        !hosts.has(url.hostname.toLowerCase()) ||
        url.port ||
        url.username ||
        url.password ||
        !match
    )
        throw new McpHttpError(400, 'INVALID_X_URL', 'Enter a public X post link');
    return match[1]!;
}

export function getXAccountHandle(): string | null {
    const value = (process.env.IRON_BRO_X_ACCOUNT_HANDLE ?? '').replace(/^@/, '');
    if (!value) throw new McpHttpError(503, 'SERVICE_NOT_CONFIGURED', 'Official X account handle is required');
    if (!/^[A-Za-z0-9_]{1,15}$/.test(value))
        throw new McpHttpError(503, 'SERVICE_NOT_CONFIGURED', 'X account handle is invalid');
    return value;
}

/** The marketing copy is fixed; only the claim code is unique. */
export function buildXClaimPost(challenge: string): string {
    const handle = getXAccountHandle();
    return [
        'My AI coding agent is officially an Iron Bro. 🤖',
        '',
        'Less AI slop. Better code.',
        '',
        ...(handle ? ['@' + handle] : []),
        'https://ironbro.dev',
        '',
        'Claim code: ' + challenge,
    ].join('\n');
}

/** Uses exactly one official X post-lookup request. Never search timelines. */
export async function fetchXPost(postId: string, fetcher: typeof fetch = fetch): Promise<XPost> {
    if (!/^[0-9]{10,20}$/.test(postId))
        throw new McpHttpError(400, 'INVALID_X_POST_ID', 'Enter a valid decimal X post ID');
    const bearer = process.env.IRON_BRO_X_BEARER_TOKEN;
    if (!bearer) throw new McpHttpError(503, 'SERVICE_NOT_CONFIGURED', 'X post verification is not configured');
    let response: Response;
    try {
        const url = new URL('https://api.x.com/2/tweets/' + postId);
        url.searchParams.set('tweet.fields', 'author_id,created_at,entities');
        response = await fetcher(url, {
            cache: 'no-store',
            redirect: 'error',
            signal: AbortSignal.timeout(5000),
            headers: { authorization: 'Bearer ' + bearer, accept: 'application/json' },
        });
    } catch {
        throw new McpHttpError(503, 'X_UNAVAILABLE', 'X verification is temporarily unavailable');
    }
    if (response.status === 404)
        throw new McpHttpError(422, 'X_POST_UNAVAILABLE', 'The X post is unavailable or not public');
    // X may use 403 for Developer App entitlement/billing failures.
    if (response.status === 403)
        throw new McpHttpError(503, 'X_ENTITLEMENT_REQUIRED', 'X API access or paid entitlement is unavailable');
    if (response.status === 429) throw new McpHttpError(503, 'X_RATE_LIMITED', 'X API is rate limited; retry later');
    if (!response.ok) throw new McpHttpError(503, 'X_UNAVAILABLE', 'X verification is temporarily unavailable');
    const parsed = tweetResponseSchema.safeParse(await response.json().catch(() => null));
    if (!parsed.success || parsed.data.data.id !== postId)
        throw new McpHttpError(503, 'X_INVALID_RESPONSE', 'X returned an unexpected response');
    const data = parsed.data.data;
    return {
        id: data.id,
        text: data.text,
        authorId: data.author_id,
        createdAt: new Date(data.created_at),
        expandedUrls: data.entities?.urls?.flatMap((item) => (item.expanded_url ? [item.expanded_url] : [])) ?? [],
    };
}

/**
 * Match the complete canonical marketing post, not arbitrary text fragments.
 * X may rewrite the site URL to t.co, but only a provider-returned entity
 * expanding to the exact approved HTTPS site can justify that substitution.
 * The official @mention must occupy its own complete line.
 */
export function matchesXClaimPost(post: XPost, challenge: string): boolean {
    if (!/^IB-[0-9A-F]{16}$/.test(challenge)) return false;
    const expected = buildXClaimPost(challenge).split('\n');
    const actual = post.text.replace(/\r\n/g, '\n').split('\n');
    if (actual.length !== expected.length) return false;
    for (let line = 0; line < expected.length; line++) {
        if (line !== 5 && actual[line] !== expected[line]) return false;
    }
    if (actual[5] === 'https://ironbro.dev') return true;
    if (!/^https:\/\/t\.co\/[A-Za-z0-9]+$/.test(actual[5] ?? '')) return false;
    return post.expandedUrls.some((value) => {
        try {
            const url = new URL(value);
            return (
                url.protocol === 'https:' &&
                url.hostname === 'ironbro.dev' &&
                !url.port &&
                !url.username &&
                !url.password &&
                url.pathname === '/' &&
                !url.search &&
                !url.hash
            );
        } catch {
            return false;
        }
    });
}
