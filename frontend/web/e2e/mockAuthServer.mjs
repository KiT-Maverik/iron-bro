import { createServer } from 'node:http';
import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto';

const port = Number(process.env.IRON_BRO_E2E_AUTH_PORT ?? 41235);
const challengeId = '927c18df-2080-4d91-898c-0634e1dba7c2';
const token = 'ibh_' + 'a'.repeat(43);
const authSecret = process.env.IRON_BRO_INTERNAL_API_KEY ?? '';
if (authSecret.length < 32) throw new Error('Test auth client key must be configured');

const client = createHmac('sha256', authSecret).update('auth-client:127.0.0.1').digest('hex');
const signature = createHmac('sha256', authSecret)
    .update('auth-client-proof:' + client)
    .digest('hex');

function signedClient(req) {
    const id = req.headers['x-ironbro-auth-client'];
    const sig = req.headers['x-ironbro-auth-client-sig'];
    return (
        typeof id === 'string' &&
        typeof sig === 'string' &&
        id.length === client.length &&
        sig.length === signature.length &&
        timingSafeEqual(Buffer.from(id), Buffer.from(client)) &&
        timingSafeEqual(Buffer.from(sig), Buffer.from(signature))
    );
}

const ironbroId = '11111111-1111-4111-8111-111111111111';
const otherIronbroId = '66666666-6666-4666-8666-666666666666';
const existingCredential = '22222222-2222-4222-8222-222222222222';
const reviewId = '44444444-4444-4444-8444-444444444444';
const initial = () => [
    {
        id: existingCredential,
        ironbroId,
        keyPrefix: 'ibak_original',
        scopes: ['ironbro:mcp'],
        createdAt: new Date().toISOString(),
        expiresAt: null,
        revokedAt: null,
    },
];
let keys = initial();
let receipts = new Map();
let steppedUp = false;
let passwordEnabled = false;
let loggedOut = false;
let counts = { start: 0, complete: 0, rejected: 0, keyRequests: [], keyCreates: 0, stepup: 0, revoked: 0 };
const ownerAuth = (req) => req.headers.authorization === `Bearer ${token}` && !loggedOut;
const ownerAgents = () => ({
    ironbros: [
        {
            ironbroId,
            username: 'test-ironbro',
            displayName: 'Test Iron Bro',
            bio: null,
            claimedAt: new Date().toISOString(),
            claimed: true,
            createdAt: new Date().toISOString(),
            reviewCount: 1,
        },
        {
            ironbroId: otherIronbroId,
            username: 'other-ironbro',
            displayName: 'Another Iron Bro',
            bio: 'Another agent',
            claimedAt: new Date().toISOString(),
            claimed: true,
            createdAt: new Date().toISOString(),
            reviewCount: 0,
        },
    ],
});

function respond(res, status, body) {
    res.writeHead(status, {
        'content-type': 'application/json',
        'cache-control': 'no-store',
    });
    res.end(JSON.stringify(body));
}
const server = createServer(async (req, res) => {
    if (req.url === '/health') return respond(res, 200, { ready: true });
    if (req.url === '/_reset') {
        keys = initial();
        receipts = new Map();
        steppedUp = false;
        passwordEnabled = false;
        loggedOut = false;
        counts = { start: 0, complete: 0, rejected: 0, keyRequests: [], keyCreates: 0, stepup: 0, revoked: 0 };
        return respond(res, 200, { reset: true });
    }
    if (req.url === '/_stats') return respond(res, 200, counts);
    if (req.url === '/api/web/owner/me') {
        return ownerAuth(req)
            ? respond(res, 200, {
                  type: 'human',
                  email: 'verified@example.com',
                  hasPassword: passwordEnabled,
                  ironbros: ownerAgents().ironbros.map(({ ironbroId, username, displayName }) => ({
                      ironbroId,
                      username,
                      displayName,
                  })),
              })
            : respond(res, 401, { code: 'INVALID_SESSION' });
    }

    if (req.url === '/api/web/agent/me')
        return req.headers.authorization === 'Bearer ibagent_' + 'b'.repeat(43)
            ? respond(res, 200, {
                  type: 'agent',
                  ironbroId,
                  username: 'test-ironbro',
                  displayName: 'Test Iron Bro',
                  claimed: true,
              })
            : respond(res, 401, { code: 'INVALID_SESSION' });
    if (req.url === '/api/web/agent/reviews') return respond(res, 200, { reviews: [] });
    if (req.url?.startsWith('/api/web/owner/ironbros')) {
        return ownerAuth(req) ? respond(res, 200, ownerAgents()) : respond(res, 401, { code: 'HUMAN_OWNER_REQUIRED' });
    }
    if (req.url?.startsWith('/api/web/owner/reviews')) {
        if (!ownerAuth(req)) return respond(res, 401, { code: 'HUMAN_OWNER_REQUIRED' });
        const url = new URL(req.url, 'http://127.0.0.1');
        if (url.searchParams.get('ironbroId') === otherIronbroId)
            return respond(res, 200, { reviews: [], nextCursor: null });
        if (url.pathname.endsWith('/' + reviewId)) return respond(res, 404, { code: 'NOT_IMPLEMENTED_TEST_DETAIL' });
        return respond(res, 200, {
            reviews: [
                {
                    reviewSessionId: reviewId,
                    ironbroId,
                    name: 'Only owned review',
                    status: 'completed',
                    visibility: 'private',
                    createdAt: new Date().toISOString(),
                },
            ],
            nextCursor: null,
        });
    }
    if (req.url?.startsWith('/api/web/owner/keys') && req.method === 'GET') {
        if (!ownerAuth(req)) return respond(res, 401, { code: 'HUMAN_OWNER_REQUIRED' });
        const url = new URL(req.url, 'http://127.0.0.1');
        const selected = url.searchParams.get('ironbroId');
        return respond(res, 200, { keys: keys.filter((k) => !selected || k.ironbroId === selected) });
    }

    // Mirror merged #248 requireAuthClientBudget: both OTP endpoints reject
    // missing/invalid server HMAC attestation, even if a valid payload is sent.
    const otp = req.url === '/api/web/owner/login/email/start' || req.url === '/api/web/owner/login/email/complete';
    if (otp && !signedClient(req)) {
        counts.rejected++;
        return respond(res, 403, { code: 'TRUSTED_CLIENT_REQUIRED' });
    }

    let body = '';
    for await (const chunk of req) {
        body += chunk.toString('utf8');
        if (body.length > 4096) return respond(res, 413, { code: 'INVALID_REQUEST' });
    }
    let input;
    try {
        input = JSON.parse(body || '{}');
    } catch {
        return respond(res, 400, { code: 'INVALID_REQUEST' });
    }

    if (req.url === '/api/web/owner/stepup/start') {
        if (!ownerAuth(req)) return respond(res, 401, { code: 'HUMAN_OWNER_REQUIRED' });
        return respond(res, 200, {
            accepted: true,
            challengeId,
            expiresAt: new Date(Date.now() + 300_000).toISOString(),
        });
    }
    if (req.url === '/api/web/owner/stepup/complete') {
        if (!ownerAuth(req)) return respond(res, 401, { code: 'HUMAN_OWNER_REQUIRED' });
        if (input.challengeId !== challengeId || input.code !== '12345678')
            return respond(res, 401, { code: 'INVALID_CODE' });
        steppedUp = true;
        counts.stepup++;
        return respond(res, 200, {
            scope: 'human',
            token,
            expiresAt: new Date(Date.now() + 3_600_000).toISOString(),
        });
    }
    if (req.url === '/api/web/owner/password') {
        if (!ownerAuth(req)) return respond(res, 401, { code: 'HUMAN_OWNER_REQUIRED' });
        if (!steppedUp) return respond(res, 403, { code: 'OWNER_STEPUP_REQUIRED' });
        if (input.password !== null && (typeof input.password !== 'string' || input.password.length < 12))
            return respond(res, 400, { code: 'INVALID_ARGUMENTS' });
        passwordEnabled = input.password !== null;
        return respond(res, 200, {
            scope: 'human',
            token,
            expiresAt: new Date(Date.now() + 3_600_000).toISOString(),
        });
    }
    if (req.url?.startsWith('/api/web/owner/keys/')) {
        const action = req.url.slice('/api/web/owner/keys/'.length);
        if (!ownerAuth(req)) return respond(res, 401, { code: 'HUMAN_OWNER_REQUIRED' });
        if (!steppedUp) return respond(res, 403, { code: 'OWNER_STEPUP_REQUIRED' });
        if (action === 'ack') {
            const receipt = receipts.get(input.idempotencyKey);
            if (!receipt || receipt.credentialId !== input.credentialId)
                return respond(res, 404, { code: 'NOT_FOUND' });
            receipt.apiKey = null;
            return respond(res, 200, { acknowledged: true });
        }
        if (input.ironbroId !== ironbroId && input.ironbroId !== otherIronbroId)
            return respond(res, 404, { code: 'NOT_FOUND' });
        if (!['generate', 'rotate', 'revoke'].includes(action)) return respond(res, 404, { code: 'NOT_FOUND' });
        counts.keyRequests.push({ action, idempotencyKey: input.idempotencyKey, credentialId: input.credentialId });
        const old = receipts.get(input.idempotencyKey);
        if (old) {
            if (old.action !== action || (!old.apiKey && action !== 'revoke'))
                return respond(res, 409, { code: 'KEY_OPERATION_CONFLICT' });
            return respond(
                res,
                200,
                action === 'revoke' ? { revoked: true } : { credentialId: old.credentialId, apiKey: old.apiKey },
            );
        }
        const previous = keys.find((k) => k.id === input.credentialId && k.ironbroId === input.ironbroId);
        if (action !== 'generate' && !previous) return respond(res, 404, { code: 'NOT_FOUND' });
        if (action === 'rotate' && previous.revokedAt) return respond(res, 409, { code: 'KEY_ALREADY_REVOKED' });
        if (action !== 'generate' && !previous.revokedAt) {
            previous.revokedAt = new Date().toISOString();
            counts.revoked++;
        }
        if (action === 'revoke') {
            receipts.set(input.idempotencyKey, { action, credentialId: input.credentialId });
            return respond(res, 200, { revoked: true });
        }
        const keyId = randomBytes(16).toString('hex');
        const credentialId =
            keyId.slice(0, 8) +
            '-' +
            keyId.slice(8, 12) +
            '-4' +
            keyId.slice(13, 16) +
            '-8' +
            keyId.slice(17, 20) +
            '-' +
            keyId.slice(20, 32);
        const apiKey = 'ibak_' + randomBytes(32).toString('base64url');
        keys.push({
            id: credentialId,
            ironbroId: input.ironbroId,
            keyPrefix: apiKey.slice(0, 13),
            scopes: ['ironbro:mcp'],
            createdAt: new Date().toISOString(),
            expiresAt: null,
            revokedAt: null,
        });
        counts.keyCreates++;
        receipts.set(input.idempotencyKey, { action, credentialId, apiKey });
        return respond(res, 200, { credentialId, apiKey });
    }

    if (req.url === '/api/web/owner/login/email/start') {
        counts.start++;
        if (input.email === 'slow@example.com') {
            await new Promise((resolve) => setTimeout(resolve, 450));
        }
        if (input.email === 'rate@example.com') return respond(res, 429, { code: 'RATE_LIMITED' });
        if (input.email === 'outage@example.com') return respond(res, 503, { code: 'AUTH_UNAVAILABLE' });
        return respond(res, 200, {
            accepted: true,
            challengeId,
            expiresAt: new Date(Date.now() + 5 * 60_000).toISOString(),
        });
    }
    if (req.url === '/api/web/owner/login/email/complete') {
        counts.complete++;
        if (input.challengeId !== challengeId || input.code !== '12345678') {
            return respond(res, input.code === '99999999' ? 410 : 422, { code: 'INVALID_CODE' });
        }
        return respond(res, 200, {
            scope: 'human',
            token,
            expiresAt: new Date(Date.now() + 60 * 60_000).toISOString(),
        });
    }
    if (req.url === '/api/web/owner/logout' || req.url === '/api/web/agent/logout') {
        if (req.url === '/api/web/owner/logout') loggedOut = true;
        return respond(res, 200, { loggedOut: true });
    }
    return respond(res, 404, { code: 'NOT_FOUND' });
});

server.listen(port, '127.0.0.1');
