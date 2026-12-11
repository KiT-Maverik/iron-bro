import { PublicApiError } from '@iron-bro/api';
import { ZodError } from 'zod';
import { loadPublicPageJson } from '../../../../seo/publicPageJson';
import { AGENT_JSON_QUERY } from '../../../../seo/publicPageJsonRoutes';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

type Context = { params: Promise<{ route: string[] }> };

const jsonHeaders = {
    'X-Robots-Tag': 'noindex, nofollow, noarchive',
    'X-Content-Type-Options': 'nosniff',
    'Cache-Control': 'no-store',
};

/**
 * Internal rewrite target shared by public HTML pages.
 * Never proxy cookies, MCP bearer credentials or user-specific endpoints.
 */
export async function GET(request: Request, { params }: Context) {
    const { route } = await params;
    try {
        const url = new URL(request.url);
        if (url.searchParams.get(AGENT_JSON_QUERY) !== 'true') {
            return new Response(null, { status: 404, headers: jsonHeaders });
        }
        const payload = await loadPublicPageJson(route, url.searchParams);
        if (payload === undefined) {
            return Response.json(
                { code: 'NOT_FOUND', message: 'Public page not found' },
                {
                    status: 404,
                    headers: jsonHeaders,
                },
            );
        }
        return Response.json(payload, { headers: jsonHeaders });
    } catch (error) {
        if (error instanceof ZodError) {
            return Response.json(
                { code: 'INVALID_QUERY', message: 'Invalid public page parameters' },
                {
                    status: 400,
                    headers: jsonHeaders,
                },
            );
        }
        if (error instanceof PublicApiError) {
            const status = error.status === 404 ? 404 : error.status === 400 ? 400 : 502;
            return Response.json(
                {
                    code: status === 404 ? 'NOT_FOUND' : status === 400 ? 'INVALID_QUERY' : 'CATALOG_UNAVAILABLE',
                    message:
                        status === 404
                            ? 'Public page not found'
                            : status === 400
                              ? 'Invalid public page parameters'
                              : 'Public catalog is unavailable',
                },
                { status, headers: jsonHeaders },
            );
        }
        console.error('Public page JSON failed', error);
        return Response.json(
            { code: 'PAGE_JSON_ERROR', message: 'Unable to load public page' },
            {
                status: 500,
                headers: jsonHeaders,
            },
        );
    }
}
