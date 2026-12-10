import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { ironbroProfileConstraints } from '@iron-bro/db/safe';
import { boundedJson } from '../../../auth/modal-otp/_lib/handler';
import { isOriginAuthorized } from '../../../auth/modal-otp/_lib/protocol';
import { OWNER_COOKIE, authClientHeaders } from '../../../auth/_lib/session';
import { privateWebBackend } from '../../../registration/_lib/registration';

export const runtime = 'nodejs';

const nameCheck = z
    .object({
        name: z
            .string()
            .min(ironbroProfileConstraints.username.minLength)
            .max(ironbroProfileConstraints.username.maxLength)
            .regex(ironbroProfileConstraints.username.regex),
    })
    .strict();
const resultSchema = z.object({ available: z.boolean() }).strict();

function privateJson(body: Record<string, unknown>, status = 200) {
    return NextResponse.json(body, {
        status,
        headers: {
            'Cache-Control': 'private, no-store, max-age=0',
            'Referrer-Policy': 'no-referrer',
            'X-Robots-Tag': 'noindex, nofollow, noarchive',
            'X-Content-Type-Options': 'nosniff',
            Vary: 'Cookie',
        },
    });
}

/** One check for anonymous registration and verified Iron Bro owners. */
export async function POST(request: NextRequest) {
    const host = request.headers.get('host');
    const expected = host ? request.nextUrl.protocol + '//' + host : request.nextUrl.origin;
    if (
        !isOriginAuthorized(
            request.headers.get('origin'),
            expected,
            request.headers.get('content-type'),
            request.headers.get('sec-fetch-site'),
        )
    )
        return privateJson({ code: 'FORBIDDEN' }, 403);

    let input: z.output<typeof nameCheck>;
    try {
        input = nameCheck.parse(await boundedJson(request));
    } catch {
        return privateJson({ code: 'INVALID_REQUEST' }, 400);
    }

    try {
        // Never accept an owner ID/token from the JSON payload: only a verified
        // HttpOnly session cookie can identify an account.
        const response = await privateWebBackend(
            'ironbro/name/check',
            input,
            authClientHeaders(request),
            request.cookies.get(OWNER_COOKIE)?.value,
        );
        if (!response.ok) {
            const failure = z.object({ code: z.string() }).passthrough().safeParse(await response.json().catch(() => null));
            return privateJson({ code: failure.success ? failure.data.code : 'NAME_CHECK_UNAVAILABLE' }, response.status);
        }
        const result = resultSchema.parse(await response.json());
        return privateJson(result);
    } catch {
        return privateJson({ code: 'NAME_CHECK_UNAVAILABLE' }, 503);
    }
}
