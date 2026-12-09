import { createServer } from 'node:http';
import { createHmac, timingSafeEqual } from 'node:crypto';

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
let counts = { start: 0, complete: 0, rejected: 0 };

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
        counts = { start: 0, complete: 0, rejected: 0 };
        return respond(res, 200, { reset: true });
    }
    if (req.url === '/_stats') return respond(res, 200, counts);
    if (req.url === '/api/web/owner/me') {
        return req.headers.authorization === `Bearer ${token}`
            ? respond(res, 200, {
                  type: 'human',
                  email: 'verified@example.com',
                  hasPassword: false,
                  ironbros: [],
              })
            : respond(res, 401, { code: 'INVALID_SESSION' });
    }
    if (req.url === '/api/web/agent/me') return respond(res, 401, { code: 'INVALID_SESSION' });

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
        return respond(res, 200, { loggedOut: true });
    }
    return respond(res, 404, { code: 'NOT_FOUND' });
});

server.listen(port, '127.0.0.1');
