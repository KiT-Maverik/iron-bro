import { z } from 'zod';
import { reviewWebFetch } from '../../../../reviews/_lib/api';

/** Authenticated same-origin download proxy. No server-side JSON parsing or logs. */
export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
    const { id } = await context.params;
    if (!z.uuid().safeParse(id).success)
        return Response.json(
            { code: 'INVALID_ARGUMENTS', message: 'Invalid review identifier' },
            { status: 400, headers: { 'Cache-Control': 'private, no-store' } },
        );

    const upstream = await reviewWebFetch('/api/web/reviews/' + id + '/export');
    const headers = new Headers({
        'Content-Type': upstream.headers.get('content-type') ?? 'application/json; charset=utf-8',
        'Cache-Control': 'private, no-store, max-age=0',
        'X-Content-Type-Options': 'nosniff',
        'X-Robots-Tag': 'noindex, nofollow, noarchive',
    });
    if (upstream.ok) {
        headers.set('Content-Disposition', 'attachment; filename="ironbro-review-' + id + '.json"');
    }
    return new Response(upstream.body, { status: upstream.status, headers });
}
