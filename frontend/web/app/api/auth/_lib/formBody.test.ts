import { test } from 'node:test';
import assert from 'node:assert/strict';
import { AuthBodyError, parseBoundedForm, sameOriginForm } from './formBody.js';

function request(value: string, headers?: Record<string, string>) {
    return new Request('http://localhost/api/auth/login/email-start', {
        method: 'POST',
        body: value,
        headers: { 'content-type': 'application/x-www-form-urlencoded', ...headers },
    });
}
test('accept bounded HTML form and reject duplicate security-sensitive fields', async () => {
    const valid = await parseBoundedForm(request('email=me%40example.test'));
    assert.equal(valid.get('email'), 'me@example.test');
    await assert.rejects(
        parseBoundedForm(request('email=a&email=b')),
        (e: unknown) => e instanceof AuthBodyError && e.status === 400,
    );
    await assert.rejects(
        parseBoundedForm(request('email=a', { 'content-type': 'multipart/form-data' })),
        (e: unknown) => e instanceof AuthBodyError && e.status === 415,
    );
});
test('POST stream without Content-Length cannot evade 8 KiB parser limit', async () => {
    const chunks = [new TextEncoder().encode('email='), new Uint8Array(9000).fill(65)];
    const body = new ReadableStream<Uint8Array>({
        pull(controller) {
            if (chunks.length) controller.enqueue(chunks.shift()!);
            else controller.close();
        },
    });
    const streamed = new Request('http://localhost/api/auth/login/email-start', {
        method: 'POST',
        headers: { 'content-type': 'application/x-www-form-urlencoded' },
        body,
        duplex: 'half',
    } as RequestInit & { duplex: 'half' });
    assert.equal(streamed.headers.get('content-length'), null);
    await assert.rejects(parseBoundedForm(streamed), (e: unknown) => e instanceof AuthBodyError && e.status === 413);
});
test('enforces exact same-origin on auth mutations', () => {
    const url = { origin: 'https://ironbro.dev' };
    assert.equal(sameOriginForm({ nextUrl: url, headers: new Headers() }), false);
    assert.equal(sameOriginForm({ nextUrl: url, headers: new Headers({ origin: 'https://attacker.test' }) }), false);
    assert.equal(sameOriginForm({ nextUrl: url, headers: new Headers({ origin: 'https://ironbro.dev' }) }), true);
    assert.equal(
        sameOriginForm({
            nextUrl: { origin: 'http://localhost:3000' },
            headers: new Headers({ host: '127.0.0.1:3101', origin: 'http://127.0.0.1:3101' }),
        }),
        true,
    );
    assert.equal(
        sameOriginForm({
            nextUrl: { origin: 'http://localhost:3000' },
            headers: new Headers({ host: '127.0.0.1:3101', origin: 'http://evil.test' }),
        }),
        false,
    );
    assert.equal(
        sameOriginForm({
            nextUrl: url,
            headers: new Headers({ origin: 'https://ironbro.dev', 'sec-fetch-site': 'same-site' }),
        }),
        false,
    );
});
