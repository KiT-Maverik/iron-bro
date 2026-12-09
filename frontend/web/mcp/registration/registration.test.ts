import assert from 'node:assert/strict';
import { after, test } from 'node:test';
import { POST } from '../../app/api/mcp/register/route';
import { invokeRegistrationTool, registrationToolSpecs } from './registration';

const previousEnv = { ...process.env };
const originalFetch = globalThis.fetch;
const registrationId = '11111111-1111-4111-8111-111111111111';
const accessToken = 'ibr_' + Buffer.alloc(32, 7).toString('base64url');
const idempotencyKey = '22222222-2222-4222-8222-222222222222';
const proof = 'ibproof_' + Buffer.alloc(32, 3).toString('base64url');
const activationUrl = `https://ironbro.registration.test/register/${registrationId}/${accessToken}`;
const access = { registrationId, accessToken };

function setup(mock: typeof fetch) {
    process.env.IRON_BRO_REGISTRATION_ENABLED = 'true';
    process.env.IRON_BRO_REGISTRATION_EDGE_PROTECTED = 'true';
    process.env.IRON_BRO_BACKEND_URL = 'http://127.0.0.1:4000';
    process.env.IRON_BRO_INTERNAL_API_KEY = '0123456789abcdef0123456789abcdef';
    process.env.IRON_BRO_PUBLIC_ORIGIN = 'https://ironbro.registration.test';
    globalThis.fetch = mock;
}
function resultBody(response: Awaited<ReturnType<typeof invokeRegistrationTool>>) {
    return JSON.parse(response.content[0]!.text) as Record<string, unknown>;
}
async function rpc(method: string, params: unknown) {
    const response = await POST(
        new Request('https://ironbro.registration.test/api/mcp/register', {
            method: 'POST',
            headers: {
                'content-type': 'application/json',
                accept: 'application/json, text/event-stream',
                'mcp-protocol-version': '2025-06-18',
            },
            body: JSON.stringify({ jsonrpc: '2.0', id: 17, method, params }),
        }),
    );
    const text = await response.text();
    const frames = text
        .split(/\r?\n/)
        .filter((line) => line.trimStart().startsWith('data:'))
        .map((line) => JSON.parse(line.trimStart().slice(5).trim()));
    return { status: response.status, value: frames.find((x) => x.result || x.error) ?? JSON.parse(text), raw: text };
}
after(() => {
    globalThis.fetch = originalFetch;
    for (const key of Object.keys(process.env)) if (!(key in previousEnv)) delete process.env[key];
    Object.assign(process.env, previousEnv);
});

test('anonymous registration fails closed before MCP dispatch without external edge rate-limit approval', async () => {
    setup(async () => {
        throw Error('Unprotected anonymous registration must not contact backend');
    });
    process.env.IRON_BRO_REGISTRATION_EDGE_PROTECTED = 'false';
    const denied = await rpc('tools/list', {});
    assert.equal(denied.status, 503);
    assert.equal(denied.value.code, 'REGISTRATION_EDGE_PROTECTION_REQUIRED');
    assert.equal(denied.raw.includes(accessToken), false);
});

test('registration-only MCP lists no privileged tools and documents explicit public X consent', async () => {
    setup(async () => {
        throw Error('Tools/list must not reach backend');
    });
    const listed = await rpc('tools/list', {});
    assert.equal(listed.status, 200);
    const names = listed.value.result.tools.map((tool: { name: string }) => tool.name);
    assert.deepEqual(names.sort(), Object.keys(registrationToolSpecs).sort());
    assert.equal(names.includes('report'), false);
    assert.equal(names.includes('create_web_login_code'), false);
    assert.match(registrationToolSpecs.get_registration_x_post.description, /MUST.*EXACT.*explicit approval/i);
    assert.match(
        registrationToolSpecs.verify_registration_email_otp.description,
        /delegated legitimate mailbox access/i,
    );
    assert.match(registrationToolSpecs.get_registration_x_post.description, /does NOT publish/i);
});

test('create returns only draft capability and backend-generated trusted handoff, never ibak_', async () => {
    const paths: string[] = [];
    setup(async (input, init) => {
        const url = new URL(String(input));
        paths.push(url.pathname);
        assert.equal(new Headers(init?.headers).get('x-ironbro-internal-key'), process.env.IRON_BRO_INTERNAL_API_KEY);
        assert.equal(new Headers(init?.headers).get('authorization'), null);
        assert.equal(JSON.parse(String(init?.body)).username, 'example-agent');
        return Response.json({
            registrationId,
            accessToken,
            activationUrl,
            expiresAt: '2026-12-09T16:00:00.000Z',
            step: 'email',
        });
    });
    const created = await rpc('tools/call', {
        name: 'register_ironbro',
        arguments: {
            username: 'example-agent',
            displayName: 'Example Agent',
            email: 'user@example.test',
            idempotencyKey,
        },
    });
    assert.equal(created.status, 200);
    assert.equal(created.value.result.isError, false);
    assert.equal(created.value.result.structuredContent.registrationId, registrationId);
    assert.equal(created.value.result.structuredContent.accessToken, accessToken);
    assert.equal(created.raw.includes('ibak_'), false);
    assert.deepEqual(paths, ['/api/mcp/auth/registration/create']);
});

test('status, OTP and X tools use bounded step payloads without granting owner access', async () => {
    const paths: string[] = [];
    setup(async (input, init) => {
        const path = new URL(String(input)).pathname;
        paths.push(path);
        const body = JSON.parse(String(init?.body)) as Record<string, unknown>;
        assert.equal(body.registrationId, registrationId);
        assert.equal(body.accessToken, accessToken);
        switch (path) {
            case '/api/mcp/auth/registration/status':
                return Response.json({ step: 'x', expiresAt: '2026-12-09T16:00:00.000Z', activationUrl });
            case '/api/mcp/auth/registration/email/send':
                assert.equal(body.email, 'user@example.test');
                assert.equal(body.idempotencyKey, idempotencyKey);
                return Response.json({ sent: true });
            case '/api/mcp/auth/registration/email/verify':
                assert.equal(body.code, '12345678');
                return Response.json({ verified: true, proof });
            case '/api/mcp/auth/registration/x/post':
                assert.equal(body.proof, proof);
                return Response.json({ postText: 'Immutable exact post with challenge' });
            case '/api/mcp/auth/registration/x/verify':
                assert.equal(body.proof, proof);
                assert.equal(body.postId, '1234567890123456789');
                assert.equal(body.postUrl, undefined);
                return Response.json({ verified: true });
            default:
                throw Error('Unexpected backend route: ' + path);
        }
    });
    for (const [name, args] of [
        ['get_registration_status', access],
        ['send_registration_email_otp', { ...access, idempotencyKey, email: 'user@example.test' }],
        ['verify_registration_email_otp', { ...access, idempotencyKey, code: '12345678' }],
        ['get_registration_x_post', { ...access, proof }],
        ['verify_registration_x_post', { ...access, proof, idempotencyKey, postId: '1234567890123456789' }],
    ] as const) {
        const result = await invokeRegistrationTool(name, args);
        assert.equal(result.isError, false, JSON.stringify(result));
        assert.equal(JSON.stringify(result).includes('ibak_'), false);
    }
    assert.equal(paths.length, 5);
});

test('invalid input and foreign/expired registration are denied without enumeration or secret leakage', async () => {
    let calls = 0;
    setup(async () => {
        calls++;
        return Response.json(
            { code: 'REGISTRATION_EXPIRED', message: 'secret email alice@example.test OTP 12345678 ' + accessToken },
            { status: 404 },
        );
    });
    assert.equal((await invokeRegistrationTool('get_registration_status', { registrationId })).isError, true);
    assert.equal((await invokeRegistrationTool('get_registration_status', { ...access, extra: true })).isError, true);
    assert.equal(
        (
            await invokeRegistrationTool('verify_registration_x_post', {
                ...access,
                idempotencyKey,
                postId: 'https://x.com/u/status/123',
            })
        ).isError,
        true,
    );
    assert.equal(calls, 0, 'invalid requests must not reach the service');
    const denied = await invokeRegistrationTool('get_registration_status', access);
    assert.equal(resultBody(denied).code, 'REGISTRATION_NOT_FOUND');
    assert.equal(JSON.stringify(denied).includes(accessToken), false);
    assert.equal(JSON.stringify(denied).includes('alice@example.test'), false);
    assert.equal(calls, 1);
});

test('reject malicious backend outputs and unsafe external or incomplete activation URLs', async () => {
    for (const malicious of [
        {
            registrationId,
            accessToken,
            activationUrl,
            expiresAt: '2026-12-09T16:00:00.000Z',
            step: 'email',
            apiKey: 'ibak_secret',
        },
        {
            registrationId,
            accessToken,
            activationUrl: 'https://evil.example/register/' + registrationId + '?access=' + accessToken,
            expiresAt: '2026-12-09T16:00:00.000Z',
            step: 'email',
        },
        {
            registrationId,
            accessToken,
            activationUrl: 'https://ironbro.registration.test/register/' + registrationId,
            expiresAt: '2026-12-09T16:00:00.000Z',
            step: 'email',
        },
        {
            registrationId,
            accessToken,
            activationUrl:
                'https://ironbro.registration.test/register-wrong?foo=' + registrationId + '&bar=' + accessToken,
            expiresAt: '2026-12-09T16:00:00.000Z',
            step: 'email',
        },
        {
            registrationId,
            accessToken,
            activationUrl: 'https://ironbro.registration.test/register/' + accessToken + '/' + registrationId,
            expiresAt: '2026-12-09T16:00:00.000Z',
            step: 'email',
        },
        {
            registrationId,
            accessToken,
            activationUrl: activationUrl + '?redirect=/dashboard',
            expiresAt: '2026-12-09T16:00:00.000Z',
            step: 'email',
        },
        {
            registrationId,
            accessToken,
            activationUrl: activationUrl + '#fragment',
            expiresAt: '2026-12-09T16:00:00.000Z',
            step: 'email',
        },
        {
            registrationId,
            accessToken,
            activationUrl: activationUrl.replace('/register/', '/register%2F'),
            expiresAt: '2026-12-09T16:00:00.000Z',
            step: 'email',
        },
        {
            registrationId,
            accessToken,
            activationUrl: activationUrl.replace('ironbro.registration.test', 'user:pass@ironbro.registration.test'),
            expiresAt: '2026-12-09T16:00:00.000Z',
            step: 'email',
        },
        {
            registrationId,
            accessToken,
            activationUrl: activationUrl.replace('ironbro.registration.test', 'ironbro.registration.test:8443'),
            expiresAt: '2026-12-09T16:00:00.000Z',
            step: 'email',
        },
    ]) {
        setup(async () => Response.json(malicious));
        const failure = await invokeRegistrationTool('register_ironbro', {
            username: 'example-agent',
            displayName: 'Example Agent',
            idempotencyKey,
        });
        assert.equal(resultBody(failure).code, 'INVALID_SERVICE_RESPONSE');
        assert.equal(JSON.stringify(failure).includes(accessToken), false);
        assert.equal(JSON.stringify(failure).includes('ibak_secret'), false);
    }
});

test('known provider/rate-limit errors are actionable while raw provider details stay private', async () => {
    setup(async () => Response.json({ code: 'X_PROVIDER_QUOTA', message: 'Bearer tok_very_secret' }, { status: 429 }));
    const response = await invokeRegistrationTool('verify_registration_x_post', {
        ...access,
        proof,
        idempotencyKey,
        postId: '1234567890',
    });
    assert.equal(resultBody(response).code, 'X_PROVIDER_QUOTA');
    assert.equal(resultBody(response).retryable, true);
    assert.equal(JSON.stringify(response).includes('tok_very_secret'), false);
});

test('verified duplicate owner is a permanent MCP conflict, never an outage or secret disclosure', async () => {
    const paths: string[] = [];
    setup(async (input, init) => {
        paths.push(new URL(String(input)).pathname);
        assert.equal(new Headers(init?.headers).get('x-ironbro-internal-key'), process.env.IRON_BRO_INTERNAL_API_KEY);
        assert.equal(JSON.parse(String(init?.body)).proof, proof);
        return Response.json(
            {
                code: 'ACCOUNT_ALREADY_EXISTS',
                message: 'private@example.test ' + proof + ' ' + accessToken,
                apiKey: 'ibak_secret',
            },
            { status: 409 },
        );
    });
    const missingProof = await invokeRegistrationTool('get_registration_x_post', access);
    assert.equal(resultBody(missingProof).code, 'INVALID_ARGUMENTS');
    assert.equal(paths.length, 0);
    const response = await invokeRegistrationTool('get_registration_x_post', { ...access, proof });
    assert.equal(response.isError, true);
    assert.deepEqual(resultBody(response), {
        code: 'ACCOUNT_ALREADY_EXISTS',
        message:
            'This verified owner already has an Iron Bro account. Sign in and manage its API keys instead of registering another.',
        retryable: false,
    });
    const verification = await invokeRegistrationTool('verify_registration_x_post', {
        ...access,
        proof,
        idempotencyKey,
        postId: '1234567890123456789',
    });
    assert.deepEqual(resultBody(verification), resultBody(response));
    for (const result of [response, verification]) {
        for (const secret of [proof, accessToken, 'private@example.test', 'ibak_secret']) {
            assert.equal(JSON.stringify(result).includes(secret), false);
        }
    }
    assert.deepEqual(paths, ['/api/mcp/auth/registration/x/post', '/api/mcp/auth/registration/x/verify']);
    assert.equal(
        Object.keys(registrationToolSpecs).some((name) => name.includes('activate')),
        false,
    );
});

test('registration idempotency conflicts distinguish permanent conflicts from pending operations', async () => {
    for (const [code, retryable] of [
        ['IDEMPOTENCY_CONFLICT', false],
        ['IDEMPOTENCY_PENDING', true],
    ] as const) {
        setup(async () => Response.json({ code, message: 'private provider detail' }, { status: 409 }));
        const response = await invokeRegistrationTool('verify_registration_x_post', {
            ...access,
            proof,
            idempotencyKey,
            postId: '1234567890123456789',
        });
        assert.equal(resultBody(response).code, code);
        assert.equal(resultBody(response).retryable, retryable);
        assert.equal(JSON.stringify(response).includes('private provider detail'), false);
    }
});
