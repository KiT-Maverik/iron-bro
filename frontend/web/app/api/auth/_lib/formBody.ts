export function sameOriginForm(request: { headers: Headers; nextUrl: { origin: string } }): boolean {
    const host = request.headers.get('host');
    const expected = host ? `${new URL(request.nextUrl.origin).protocol}//${host}` : request.nextUrl.origin;
    return (
        request.headers.get('origin') === expected &&
        !['cross-site', 'same-site'].includes(request.headers.get('sec-fetch-site') ?? '')
    );
}

export class AuthBodyError extends Error {
    constructor(public status: number) {
        super('Invalid or oversized authentication form');
    }
}
/** Streamed-byte cap cannot be bypassed with chunked/missing Content-Length. */
export async function parseBoundedForm(request: Pick<Request, 'headers' | 'body'>): Promise<URLSearchParams> {
    if (request.headers.get('content-type')?.split(';', 1)[0].trim() !== 'application/x-www-form-urlencoded')
        throw new AuthBodyError(415);
    if (!request.body) return new URLSearchParams();
    const reader = request.body.getReader();
    const parts: Uint8Array[] = [];
    let length = 0;
    try {
        while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            length += value.byteLength;
            if (length > 8192) {
                await reader.cancel();
                throw new AuthBodyError(413);
            }
            parts.push(value);
        }
    } finally {
        reader.releaseLock();
    }
    const form = new URLSearchParams(
        new TextDecoder('utf-8', { fatal: true }).decode(
            Buffer.concat(
                parts.map((part) => Buffer.from(part)),
                length,
            ),
        ),
    );
    for (const key of form.keys()) {
        if (form.getAll(key).length !== 1) throw new AuthBodyError(400);
    }
    return form;
}
