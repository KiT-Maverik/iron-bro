import assert from 'node:assert/strict';
import { after, test } from 'node:test';
import { POST } from '../app/api/mcp/route';

const previousEnv = { ...process.env };
const originalFetch = globalThis.fetch;
const userIds = {
    alpha: '11111111-1111-4111-8111-111111111111',
    beta: '22222222-2222-4222-8222-222222222222',
};
const keys = {
    alpha: 'ibak_' + Buffer.alloc(32, 1).toString('base64url'),
    beta: 'ibak_' + Buffer.alloc(32, 2).toString('base64url'),
};
const calls: Array<{ path: string; owner: string | null }> = [];

function configure() {
    process.env.IRON_BRO_BACKEND_URL = 'http://127.0.0.1:4000';
    process.env.IRON_BRO_INTERNAL_API_KEY = '0123456789abcdef0123456789abcdef';
    calls.length = 0;
    globalThis.fetch = async (input, init) => {
        const path = new URL(String(input)).pathname;
        const headers = new Headers(init?.headers);
        calls.push({ path, owner: headers.get('x-ironbro-user-id') });
        if (path === '/api/mcp/auth/verify-key') {
            const key = JSON.parse(String(init?.body)).key;
            const name = Object.keys(keys).find((x) => keys[x as keyof typeof keys] === key) as
                keyof typeof keys | undefined;
            if (!name) return Response.json({ code: 'UNAUTHORIZED' }, { status: 401 });
            return Response.json({
                userId: userIds[name],
                ironbroId: userIds[name],
                scopes: ['ironbro:mcp'],
                claimed: true,
            });
        }
        if (path === '/api/mcp/sets') return Response.json({ sets: [] });
        throw Error('Unexpected private API path ' + path);
    };
}
after(() => {
    for (const key of Object.keys(process.env)) if (!(key in previousEnv)) delete process.env[key];
    Object.assign(process.env, previousEnv);
    globalThis.fetch = originalFetch;
});
async function rpc(method: string, params: unknown, key?: string) {
    const response = await POST(
        new Request('https://ironbro.transport.test/api/mcp', {
            method: 'POST',
            headers: {
                'content-type': 'application/json',
                accept: 'application/json, text/event-stream',
                'mcp-protocol-version': '2025-06-18',
                ...(key ? { authorization: 'Bearer ' + key } : {}),
            },
            body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
        }),
    );
    const body = await response.text();
    const frames = body
        .split(/\r?\n/)
        .filter((line) => line.trimStart().startsWith('data:'))
        .map((line) => {
            try {
                return JSON.parse(line.trimStart().slice(5).trim());
            } catch {
                return null;
            }
        })
        .filter(Boolean);
    return { status: response.status, events: frames.length ? frames : [JSON.parse(body)] };
}
test('MCP refuses missing, malformed, revoked or unknown credentials', async () => {
    configure();
    assert.equal((await rpc('tools/list', {})).status, 401);
    assert.equal((await rpc('tools/list', {}, 'abc.def.ghi')).status, 401);
    assert.equal((await rpc('tools/list', {}, 'ibak_' + Buffer.alloc(32, 3).toString('base64url'))).status, 401);
    assert.equal(
        calls.some((x) => x.path.includes('resolve')),
        false,
    );
});
test('two verified Iron Bros retain separate backend principal UUIDs', async () => {
    configure();
    for (const name of ['alpha', 'beta'] as const) {
        const result = await rpc('tools/call', { name: 'get_sets', arguments: {} }, keys[name]);
        assert.equal(result.status, 200);
        assert.ok(result.events.some((x) => x.result && !x.result.isError));
        assert.ok(calls.some((x) => x.path === '/api/mcp/sets' && x.owner === userIds[name]));
    }
});
