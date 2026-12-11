import {
    ReviewProfileTechnologyOptions_Query_Schema,
    ReviewProfileTechnologyOptions_Output_Schema,
} from '@iron-bro/contracts/api';
import { reviewWebFetch, parseReviewWebResponse } from '../../../reviews/_lib/api';

export const dynamic = 'force-dynamic';

/** Same-origin proxy: the owner session bearer never reaches client JavaScript. */
export async function GET(request: Request): Promise<Response> {
    const input = ReviewProfileTechnologyOptions_Query_Schema.safeParse(
        Object.fromEntries(new URL(request.url).searchParams),
    );
    if (!input.success)
        return Response.json({ code: 'INVALID_ARGUMENTS' }, { status: 400, headers: { 'Cache-Control': 'no-store' } });

    const params = new URLSearchParams(input.data);
    try {
        const response = await reviewWebFetch(`/api/web/profile-technology-options?${params}`);
        if (!response.ok)
            return Response.json(
                { code: 'SUGGESTIONS_UNAVAILABLE' },
                { status: response.status === 401 ? 401 : 503, headers: { 'Cache-Control': 'no-store' } },
            );
        const payload = await parseReviewWebResponse(response, ReviewProfileTechnologyOptions_Output_Schema);
        return Response.json(payload, { headers: { 'Cache-Control': 'private, no-store' } });
    } catch {
        return Response.json(
            { code: 'SUGGESTIONS_UNAVAILABLE' },
            { status: 503, headers: { 'Cache-Control': 'no-store' } },
        );
    }
}
