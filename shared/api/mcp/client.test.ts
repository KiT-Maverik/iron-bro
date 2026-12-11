import assert from 'node:assert/strict';
import { test } from 'node:test';
import { z } from 'zod';
import { postMcpApi, McpApiError } from './client';
const context = {
    baseUrl: 'https://backend.example/',
    serviceToken: 'secret',
    userId: '11111111-1111-4111-8111-111111111111',
};
test('transport forwards server identity and validates HTTP response', async () => {
    const fake: typeof fetch = async (url, init) => {
        assert.equal(url, 'https://backend.example/api/mcp/signals');
        assert.equal(init?.method, 'POST');
        assert.equal((init?.headers as Record<string, string>)['x-ironbro-internal-key'], 'secret');
        assert.equal((init?.headers as Record<string, string>)['x-ironbro-user-id'], context.userId);
        return new Response(JSON.stringify({ value: 123 }), { status: 200 });
    };
    assert.deepEqual(await postMcpApi(context, '/api/mcp/signals', {}, z.object({ value: z.number() }), fake), {
        value: 123,
    });
});
test('backend errors are not converted to successful deliveries', async () => {
    const fake: typeof fetch = async () =>
        new Response(
            JSON.stringify({
                code: 'REPORT_REQUIRED',
                message: 'Complete report',
                details: { pendingRequestId: 'x' },
            }),
            { status: 409 },
        );
    await assert.rejects(
        postMcpApi(context, '/api/mcp/signals', {}, z.object({ value: z.number() }), fake),
        (error: unknown) => error instanceof McpApiError && error.code === 'REPORT_REQUIRED',
    );
});
