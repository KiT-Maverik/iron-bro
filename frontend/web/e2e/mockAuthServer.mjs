import { createServer } from 'node:http';
import { createHmac, timingSafeEqual, randomUUID } from 'node:crypto';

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
function newRegistration(phase = 'email') {
    return {
        registrationId: randomUUID(),
        accessToken: 'ibr_' + 'b'.repeat(43),
        phase,
        expiresAt: new Date(Date.now() + 60 * 60_000).toISOString(),
        username: 'example-bro',
        displayName: 'Example Bro',
        email: 'verified@example.com',
        completed: false,
        ack: false,
        xVerifyRequests: 0,
        activationRequests: 0,
    };
}
let registration = newRegistration();
const proof = 'ibproof_' + 'c'.repeat(43);
const key = 'ibak_' + 'd'.repeat(43);
function verifiedAccess(input) {
    return (
        input.registrationId === registration.registrationId &&
        input.accessToken === registration.accessToken &&
        Date.parse(registration.expiresAt) > Date.now() &&
        !registration.ack
    );
}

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
    if (req.url?.startsWith('/_reset_registration')) {
        const url = new URL(req.url, 'http://127.0.0.1:' + port);
        registration = newRegistration(url.searchParams.get('phase') ?? 'email');
        if (url.searchParams.get('expired') === 'true')
            registration.expiresAt = new Date(Date.now() - 1000).toISOString();
        return respond(res, 200, {
            registrationId: registration.registrationId,
            accessToken: registration.accessToken,
        });
    }
    if (req.url === '/_registration_stats') {
        return respond(res, 200, {
            phase: registration.phase,
            xVerifyRequests: registration.xVerifyRequests,
            activationRequests: registration.activationRequests,
        });
    }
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

    if (req.url === '/api/web/registration/create') {
        if (!signedClient(req)) return respond(res, 403, { code: 'TRUSTED_CLIENT_REQUIRED' });
        registration = newRegistration();
        registration.username = input.username;
        registration.displayName = input.displayName;
        registration.email = input.email;
        return respond(res, 200, {
            registrationId: registration.registrationId,
            accessToken: registration.accessToken,
            activationUrl:
                'http://127.0.0.1:3101/register/' + registration.registrationId + '/' + registration.accessToken,
            expiresAt: registration.expiresAt,
        });
    }
    if (req.url === '/api/web/registration/username/check') {
        return respond(res, 200, { available: input.username !== 'taken-name' });
    }
    if (req.url?.startsWith('/api/web/registration/')) {
        if (!verifiedAccess(input)) return respond(res, 404, { code: 'REGISTRATION_NOT_FOUND' });
        const action = req.url.replace('/api/web/registration/', '');
        const advanced = registration.phase === 'x' || registration.phase === 'activation';
        if (action === 'status') {
            if (registration.completed) return respond(res, 404, { code: 'REGISTRATION_NOT_FOUND' });
            return respond(res, 200, {
                step: registration.phase,
                username: registration.username,
                displayName: registration.displayName,
                expiresAt: registration.expiresAt,
                ...(input.proof === proof && advanced ? { verifiedEmail: registration.email } : {}),
            });
        }
        if (action === 'email/send') {
            if (!signedClient(req)) return respond(res, 403, { code: 'TRUSTED_CLIENT_REQUIRED' });
            if (input.email.toLowerCase() !== registration.email)
                return respond(res, 404, { code: 'REGISTRATION_NOT_FOUND' });
            if (registration.phase === 'email') registration.phase = 'email_code';
            return respond(res, 200, { sent: true });
        }
        if (action === 'email/verify') {
            if (input.code !== '12345678') return respond(res, 401, { code: 'EMAIL_VERIFICATION_FAILED' });
            registration.phase = registration.phase === 'activation' ? 'activation' : 'x';
            return respond(res, 200, { verified: true, proof });
        }
        if (action === 'x/post') {
            if (input.proof !== proof) return respond(res, 404, { code: 'REGISTRATION_NOT_FOUND' });
            return respond(res, 200, {
                postText:
                    'My AI coding agent is officially an Iron Bro.\\nLess AI slop. Better code.\\nClaim code: IB-0123456789ABCDEF',
            });
        }
        if (action === 'x/verify') {
            if (input.proof !== proof) return respond(res, 404, { code: 'REGISTRATION_NOT_FOUND' });
            registration.xVerifyRequests++;
            if (!/^[0-9]{10,20}$/.test(input.postId)) return respond(res, 400, { code: 'INVALID_X_POST_ID' });
            registration.phase = 'activation';
            return respond(res, 200, { verified: true });
        }
        if (action === 'activate') {
            registration.activationRequests++;
            if (input.proof !== proof || registration.phase !== 'activation')
                return respond(res, 404, { code: 'REGISTRATION_NOT_FOUND' });
            registration.completed = true;
            return respond(res, 200, {
                activated: true,
                ironbroId: '78bbcb6e-15eb-4b0e-aaf1-477ad837e929',
                apiKey: key,
                passwordAdded: typeof input.password === 'string',
                session: { scope: 'human', token, expiresAt: new Date(Date.now() + 60 * 60_000).toISOString() },
            });
        }
        if (action === 'ack') {
            if (input.proof !== proof || !registration.completed)
                return respond(res, 404, { code: 'REGISTRATION_NOT_FOUND' });
            registration.ack = true;
            return respond(res, 200, { acknowledged: true });
        }
        return respond(res, 404, { code: 'NOT_FOUND' });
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
