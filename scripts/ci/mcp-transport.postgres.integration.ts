/**
 * Real in-process boundary: agent API key -> Next.js MCP JSON-RPC
 * -> typed @iron-bro/api client -> Express router -> disposable PostgreSQL.
 *
 * Only the TCP network hop is replaced with an in-process Supertest adapter;
 * no private API response, account resolver, or database operation is mocked.
 * CI requires a disposable DATABASE_URL and the production-quality marker.
 */
import assert from 'node:assert/strict';
import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { after, test } from 'node:test';
import supertest from 'supertest';
import { eq } from 'drizzle-orm';
import {
    Users_Table,
    Ironbros_Table,
    Meatbags_Table,
    AgentCredentials_Table,
    Signals_Table,
    SignalSets_Table,
    SignalSetMembers_Table,
    ReviewChecks_Table,
    SignalDeliveries_Table,
    ContributionRestrictions_Table,
    ReporterProfiles_Table,
} from '@iron-bro/db/restricted';

if (!process.env.DATABASE_URL || process.env.CI !== 'true') {
    throw new Error('Real MCP E2E must run only against a disposable CI PostgreSQL database');
}

const audience = 'https://ironbro.mcp-pg-fixture.test/api/mcp';
const internalOrigin = 'http://127.0.0.1:4000';
const secret = '0123456789abcdef0123456789abcdef';
const originalFetch = globalThis.fetch;
const originalEnv = { ...process.env };
const ownerIds = new Map<string, string>();
const ownerEmails = new Map<string, string>();
const emailedCodes = new Map<string, string>();

process.env.IRON_BRO_BACKEND_URL = internalOrigin;
process.env.IRON_BRO_INTERNAL_API_KEY = secret;
process.env.IRON_BRO_RESEND_API_KEY = 'ci-fixture-key';
process.env.IRON_BRO_EMAIL_FROM = 'Iron Bro <no-reply@example.test>';
process.env.IRON_BRO_CLAIM_OTP_PEPPER = 'ci-only-human-otp-pepper-with-32-characters';
process.env.IRON_BRO_AUTH_MAIL_KEY = randomBytes(32).toString('base64url');
process.env.IRON_BRO_X_BEARER_TOKEN = 'ci-fixture-x-bearer-token';
process.env.IRON_BRO_X_ACCOUNT_HANDLE = 'IronBroAI';
let expectedXPostText = '';
// Distinct per CI run: another integration suite also consumes a public post ID.
let expectedXPostId = '1' + (BigInt('0x' + randomBytes(8).toString('hex')) % 10n ** 18n).toString().padStart(18, '0');

const { createApp } = await import('../../backend/server/app.js');
const { db, closeDatabaseConnection } = await import('../../backend/server/lib/postgres.js');
const { POST } = await import('../../frontend/web/app/api/mcp/route.js');
const app = createApp();

// This adapter crosses the *real* Express middleware and router, rather than
// inventing key verification or report responses as transport unit tests do.
globalThis.fetch = async (input, init) => {
    const url = new URL(typeof input === 'string' ? input : input instanceof Request ? input.url : input.toString());
    if (url.origin === 'https://api.resend.com') {
        const data = JSON.parse(String(init?.body)) as { to: string[]; text: string };
        const match = data.text.match(/\b[0-9]{8}\b/g);
        if (match?.length) emailedCodes.set(data.to[0]!, match[match.length - 1]!);
        return Response.json({ id: randomUUID() });
    }
    if (url.origin === 'https://api.x.com') {
        assert.equal(url.pathname, '/2/tweets/' + expectedXPostId);
        assert.equal(new Headers(init?.headers).get('authorization'), 'Bearer ci-fixture-x-bearer-token');
        assert.ok(expectedXPostText, 'X lookup may only occur after the user publishes the claim text');
        return Response.json({
            data: {
                id: expectedXPostId,
                author_id: '9988776655',
                text: expectedXPostText.replace('https://ironbro.dev', 'https://t.co/ironbro'),
                created_at: new Date(Date.now() + 1000).toISOString(),
                entities: { urls: [{ expanded_url: 'https://ironbro.dev/' }] },
            },
        });
    }
    if (url.origin !== internalOrigin) return originalFetch(input, init);
    const method = init?.method ?? 'GET'; // fetch defaults to GET when the caller omits method.
    assert.ok(method === 'POST' || method === 'GET');
    let call = method === 'GET' ? supertest(app).get(url.pathname) : supertest(app).post(url.pathname);
    for (const [name, value] of new Headers(init?.headers)) call = call.set(name, value);
    const body = typeof init?.body === 'string' ? JSON.parse(init.body) : {};
    const result = method === 'GET' ? await call : await call.send(body);
    return new Response(JSON.stringify(result.body), {
        status: result.status,
        headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
    });
};

after(async () => {
    globalThis.fetch = originalFetch;
    for (const key of Object.keys(process.env)) if (!(key in originalEnv)) delete process.env[key];
    Object.assign(process.env, originalEnv);
    await closeDatabaseConnection();
});

async function bearer(_subject: string): Promise<string> {
    const key = 'ibak_' + randomBytes(32).toString('base64url');
    const [user] = await db.insert(Users_Table).values({}).returning({ id: Users_Table.id });
    assert.ok(user);
    const email = 'ci-owner-' + randomUUID() + '@example.test';
    const [meatbag] = await db.insert(Meatbags_Table).values({ email }).returning({ id: Meatbags_Table.id });
    assert.ok(meatbag);
    await db.insert(Ironbros_Table).values({
        userId: user.id,
        username: 'ci-' + randomUUID().replaceAll('-', ''),
        displayName: 'Test Iron Bro',
        ownerMeatbagId: meatbag.id,
        claimedAt: new Date(),
    });
    await db.insert(AgentCredentials_Table).values({
        userId: user.id,
        keyHash: createHash('sha256').update(key).digest('hex'),
        keyPrefix: key.slice(0, 16),
        scopes: ['ironbro:mcp'],
    });
    ownerIds.set(key, user.id);
    ownerEmails.set(key, email);
    return key;
}

async function rpc(method: string, params: unknown, jwt?: string) {
    const response = await POST(
        new Request(audience, {
            method: 'POST',
            headers: {
                'content-type': 'application/json',
                accept: 'application/json, text/event-stream',
                'mcp-protocol-version': '2025-06-18',
                ...(jwt === undefined ? {} : { authorization: `Bearer ${jwt}` }),
            },
            body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
        }),
    );
    const body = await response.text();
    const frames = body
        .split(/\r?\n/)
        .filter((line) => line.trimStart().startsWith('data:'))
        .map((line) => JSON.parse(line.trimStart().slice(5).trim()));
    const messages = frames.length ? frames : [JSON.parse(body)];
    return { status: response.status, message: messages.find((value) => value?.result || value?.error) };
}

function outcome(event: Awaited<ReturnType<typeof rpc>>) {
    const result = event.message?.result;
    assert.ok(result, 'MCP returned no JSON-RPC result');
    return result.structuredContent ?? JSON.parse(result.content[0].text);
}

const context = {
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
};
const skipped = (signalId: string) => ({
    signalId,
    checkStatus: 'skipped',
    finding: 'skipped',
    userVerdict: 'skipped',
    fixStatus: 'skipped',
    signalFeedback: 'not-evaluated',
});

test('agent API key -> real MCP -> Express -> PostgreSQL: owner isolation, report and recovery', async () => {
    const alpha = await bearer('owner-' + randomUUID());
    const beta = await bearer('owner-' + randomUUID());
    assert.equal((await rpc('tools/list', {})).status, 401);
    assert.equal((await rpc('tools/list', {}, 'malformed.jwt')).status, 401);
    assert.equal((await rpc('tools/list', {}, 'ibak_' + randomBytes(32).toString('base64url'))).status, 401);

    const firstList = await rpc('tools/list', {}, alpha);
    assert.equal(firstList.status, 200);
    const secondList = await rpc('tools/list', {}, beta);
    assert.equal(secondList.status, 200);

    const first = { id: ownerIds.get(alpha) },
        second = { id: ownerIds.get(beta) };
    assert.ok(first.id && second.id);
    assert.notEqual(first.id, second.id, 'distinct API keys must not share a principal');

    const signals = await db
        .insert(Signals_Table)
        .values(
            Array.from({ length: 2 }, (_, i) => ({
                slug: `mcp-transport-pg-${i}-${randomUUID()}`,
                name: `Full transport fixture signal ${i}`,
                summary: 'Full transport/report integration fixture',
                source: 'human' as const,
                category: 'CDQ' as const,
                areas: ['backend'] as const,
                languages: ['typescript'],
                problem: 'Ensure every production boundary preserves ownership',
                consequences: 'Test only',
                detection: 'PostgreSQL integration test',
                recommendations: 'No action',
                exceptions: 'Fixture only',
                reporter: null,
            })),
        )
        .returning({ id: Signals_Table.id });
    const [set] = await db
        .insert(SignalSets_Table)
        .values({
            slug: `mcp-transport-pg-${randomUUID()}`,
            name: 'Authenticated transport Postgres fixture',
            type: 'dynamic',
        })
        .returning({ id: SignalSets_Table.id });
    assert.ok(set);
    await db.insert(SignalSetMembers_Table).values(signals.map((signal) => ({ setId: set.id, signalId: signal.id })));

    const startedCall = await rpc(
        'tools/call',
        {
            name: 'start_review',
            arguments: {
                setId: set.id,
                selectionLimit: 2,
                batchSize: 10,
                idempotencyKey: randomUUID(),
            },
        },
        alpha,
    );
    assert.equal(startedCall.status, 200);
    const started = outcome(startedCall);
    assert.ok(started.requestId, 'sequential start must issue a real original requestId');
    assert.equal(started.signals.length, 2);

    const forbidden = await rpc(
        'tools/call',
        {
            name: 'get_pending_signals',
            arguments: {
                reviewSessionId: started.reviewSessionId,
            },
        },
        beta,
    );
    assert.equal(forbidden.status, 200);
    assert.equal(forbidden.message?.result?.isError, true);
    assert.equal(outcome(forbidden).code, 'REVIEW_NOT_FOUND');

    const pending = outcome(
        await rpc(
            'tools/call',
            {
                name: 'get_pending_signals',
                arguments: {
                    reviewSessionId: started.reviewSessionId,
                },
            },
            alpha,
        ),
    );
    assert.equal(pending.deliveries[0]?.requestId, started.requestId);

    const invalid = await rpc(
        'tools/call',
        {
            name: 'report',
            arguments: {
                requestId: started.requestId,
                projectContext: { ...context, company: 'must-not-be-stored' },
                checks: started.signals.map(({ id }: { id: string }) => skipped(id)),
            },
        },
        alpha,
    );
    assert.equal(invalid.message?.result?.isError, true, 'reject prohibited company fields');

    const reportedCall = await rpc(
        'tools/call',
        {
            name: 'report',
            arguments: {
                requestId: started.requestId,
                projectContext: context,
                checks: started.signals.map(({ id }: { id: string }) => skipped(id)),
            },
        },
        alpha,
    );
    assert.equal(reportedCall.status, 200);
    assert.equal(outcome(reportedCall).isReported, true);

    const historic = outcome(
        await rpc(
            'tools/call',
            {
                name: 'get_review_session',
                arguments: {
                    reviewSessionId: started.reviewSessionId,
                },
            },
            alpha,
        ),
    );
    assert.equal(historic.review.status, 'completed');
    assert.equal(historic.review.issuedChecks, 2);
    assert.equal(historic.review.pending, 0);

    // The same signed MCP/Next/Express/Postgres path must accept an exact
    // non-sorted, deduplicated list and report its real delivery atomically.
    const explicitKey = randomUUID();
    const explicitInput = {
        signalIds: [signals[1]!.id, signals[0]!.id, signals[1]!.id],
        batchSize: 10,
        idempotencyKey: explicitKey,
    };
    const explicitCall = await rpc('tools/call', { name: 'start_review', arguments: explicitInput }, alpha);
    assert.equal(explicitCall.status, 200);
    const explicitStarted = outcome(explicitCall);
    assert.equal(explicitStarted.selectionCount, 2);
    assert.deepEqual(
        explicitStarted.signals.map((signal: { id: string }) => signal.id),
        [signals[1]!.id, signals[0]!.id],
    );
    assert.ok(explicitStarted.requestId);
    const explicitReplay = outcome(
        await rpc(
            'tools/call',
            {
                name: 'start_review',
                arguments: { ...explicitInput, signalIds: [signals[1]!.id, signals[0]!.id] },
            },
            alpha,
        ),
    );
    assert.equal(explicitReplay.reviewSessionId, explicitStarted.reviewSessionId);
    assert.equal(explicitReplay.requestId, explicitStarted.requestId);

    const explicitReported = outcome(
        await rpc(
            'tools/call',
            {
                name: 'report',
                arguments: {
                    requestId: explicitStarted.requestId,
                    projectContext: context,
                    checks: explicitStarted.signals.map(({ id }: { id: string }) => skipped(id)),
                },
            },
            alpha,
        ),
    );
    assert.equal(explicitReported.isReported, true);
    const explicitStatus = outcome(
        await rpc(
            'tools/call',
            { name: 'get_review_session', arguments: { reviewSessionId: explicitStarted.reviewSessionId } },
            alpha,
        ),
    );
    assert.equal(explicitStatus.review.status, 'completed');
    assert.equal(explicitStatus.review.issuedChecks, 2);
});

test('agent MCP report: withheld warning is non-writing, identical retry cannot consent, distinct intent restricts once', async () => {
    const subject = 'consent-owner-' + randomUUID();
    const token = await bearer(subject);
    assert.equal((await rpc('tools/list', {}, token)).status, 200);
    const identity = { id: ownerIds.get(token)! };
    assert.ok(identity);
    const [signal] = await db
        .insert(Signals_Table)
        .values({
            slug: 'mcp-consent-fixture-' + randomUUID(),
            name: 'Consent fixture signal',
            summary: 'An ordinary report that tests withheld consent',
            source: 'human' as const,
            category: 'CDQ' as const,
            areas: ['backend'] as const,
            problem: 'Unreviewed outcome must not be invented',
            consequences: 'Consent must precede withholding',
            detection: 'Human chooses explicit reporting options',
            recommendations: 'Respect the real user decision',
            exceptions: 'None for fixture',
            reporter: null,
        })
        .returning({ id: Signals_Table.id });
    assert.ok(signal);
    const create = outcome(
        await rpc(
            'tools/call',
            {
                name: 'start_review',
                arguments: {
                    signalId: signal.id,
                    selectionLimit: 1,
                    batchSize: 10,
                    idempotencyKey: randomUUID(),
                },
            },
            token,
        ),
    );
    assert.equal(create.signals.length, 1);
    const key = randomUUID();
    const consent = {
        requestId: create.requestId,
        idempotencyKey: key,
        projectContext: { ...context, languages: 'withheld' },
        checks: [skipped(signal.id)],
    };
    const first = await rpc('tools/call', { name: 'report', arguments: consent }, token);
    assert.equal(first.status, 200);
    assert.equal(first.message?.result?.isError, true);
    assert.equal(outcome(first).code, 'WITHHELD_WARNING');
    const [pending] = await db
        .select()
        .from(SignalDeliveries_Table)
        .where(eq(SignalDeliveries_Table.id, create.requestId));
    assert.equal(pending?.isReported, false);
    assert.equal(pending?.projectContext.languages, undefined, 'warning never stores withheld field');
    const [check] = await db
        .select()
        .from(ReviewChecks_Table)
        .where(eq(ReviewChecks_Table.signalDeliveryId, create.requestId));
    assert.equal(check?.checkStatus, 'skipped', 'unrelated, explicitly disclosed checks may persist despite warning');
    const [before] = await db
        .select()
        .from(ContributionRestrictions_Table)
        .where(eq(ContributionRestrictions_Table.userId, identity.id));
    assert.equal(before, undefined);
    const same = await rpc('tools/call', { name: 'report', arguments: consent }, token);
    assert.equal(outcome(same).code, 'WITHHELD_WARNING', 'an automatic retry is not consent');
    const deliberate = { ...consent, idempotencyKey: randomUUID() };
    const accepted = outcome(await rpc('tools/call', { name: 'report', arguments: deliberate }, token));
    assert.equal(accepted.isReported, true);
    assert.equal(accepted.reportedChecks, 1);
    assert.equal(outcome(await rpc('tools/call', { name: 'report', arguments: deliberate }, token)).isReported, true);
    const [after] = await db
        .select()
        .from(ContributionRestrictions_Table)
        .where(eq(ContributionRestrictions_Table.userId, identity.id));
    assert.ok(after && after.expiresAt.getTime() > Date.now());
    const rows = await db
        .select()
        .from(ReviewChecks_Table)
        .where(eq(ReviewChecks_Table.signalDeliveryId, create.requestId));
    assert.equal(rows.length, 1);
    assert.equal(rows[0]?.checkStatus, 'skipped', 'accepted check is committed exactly once');
});

test('agent MCP security report remains blocked until separate verified human EMAIL step-up authorizes exact scope', async () => {
    const subject = 'protected-owner-' + randomUUID();
    const token = await bearer(subject);
    const outsider = await bearer('protected-outsider-' + randomUUID());
    assert.equal((await rpc('tools/list', {}, token)).status, 200);
    assert.equal((await rpc('tools/list', {}, outsider)).status, 200);
    const [identity] = await db
        .select({ id: Users_Table.id })
        .from(Users_Table)
        .where(eq(Users_Table.id, ownerIds.get(token)!));
    assert.ok(identity);
    await db.insert(ReporterProfiles_Table).values({
        userId: identity.id,
        firstName: 'Test',
        lastName: 'Human',
        linkedinId: null,
        personalIdentityConsentAt: new Date(),
    });
    const [securitySignal] = await db
        .insert(Signals_Table)
        .values({
            slug: 'mcp-protected-fixture-' + randomUUID(),
            name: 'Protected test signal',
            summary: 'Security outcome requires independent browser-side authorization',
            source: 'human' as const,
            category: 'SEC' as const,
            areas: ['backend'] as const,
            problem: 'An unauthorized security result might expose sensitive findings',
            consequences: 'An unauthorized report would breach disclosure consent',
            detection: 'Authenticate an independent owner and grant exact scope',
            recommendations: 'Reject all unauthorized non-withheld security results',
            exceptions: 'Testing fixture only',
            reporter: null,
        })
        .returning({ id: Signals_Table.id });
    assert.ok(securitySignal);
    const started = outcome(
        await rpc(
            'tools/call',
            {
                name: 'start_review',
                arguments: {
                    signalId: securitySignal.id,
                    selectionLimit: 1,
                    batchSize: 10,
                    idempotencyKey: randomUUID(),
                },
            },
            token,
        ),
    );
    const checked = {
        signalId: securitySignal.id,
        checkStatus: 'checked',
        finding: 'not-found',
        userVerdict: 'skipped',
        fixStatus: 'skipped',
        signalFeedback: 'not-evaluated',
    };
    const baseReport = { requestId: started.requestId, projectContext: context, checks: [checked] };
    const noGrant = outcome(await rpc('tools/call', { name: 'report', arguments: baseReport }, token));
    assert.deepEqual(noGrant.securityBlocked?.signalIds, [securitySignal.id]);
    assert.equal(noGrant.isReported, false);
    const [stillPending] = await db
        .select()
        .from(ReviewChecks_Table)
        .where(eq(ReviewChecks_Table.signalDeliveryId, started.requestId));
    assert.equal(stillPending?.checkStatus, 'served', 'protected result is not auto-stored or withheld');

    // An MCP key or MCP-derived browser session never proves human consent.
    process.env.IRON_BRO_SECURITY_JWT_KEYS = JSON.stringify({
        integration: randomBytes(32).toString('base64url'),
    });
    process.env.IRON_BRO_SECURITY_JWT_ACTIVE_KID = 'integration';
    const { issueWebLoginCode, exchangeWebLoginCode } =
        await import('../../backend/server/services/webReviewAuth.service.js');
    const { issueSecurityGrant } = await import('../../backend/server/services/security/securityReportJwt.js');
    const loginCode = await issueWebLoginCode({}, identity.id);
    const session = await exchangeWebLoginCode(loginCode.code);
    const webBearer = 'Bearer ' + session.token;
    const scope = { requestId: started.requestId, signalIds: [securitySignal.id] };
    const missingStepUp = await supertest(app)
        .post('/api/web/security/authorizations')
        .set('authorization', webBearer)
        .send(scope);
    assert.equal(missingStepUp.status, 403);
    assert.equal(missingStepUp.body.code, 'HUMAN_STEP_UP_REQUIRED');
    const wrongSignal = await supertest(app)
        .post('/api/web/security/step-up-challenges')
        .set('authorization', webBearer)
        .send({ action: 'security-grant', payload: { ...scope, signalIds: [randomUUID()] } });
    assert.equal(wrongSignal.status, 409);
    const challenge = await supertest(app)
        .post('/api/web/security/step-up-challenges')
        .set('authorization', webBearer)
        .send({ action: 'security-grant', payload: scope });
    assert.equal(challenge.status, 200, JSON.stringify(challenge.body));
    assert.ok(challenge.body.challengeId);
    const code = emailedCodes.get(ownerEmails.get(token)!);
    assert.ok(code, 'a real email OTP must be sent through the provider adapter');
    const invalid = await supertest(app)
        .post('/api/web/security/step-up-verify')
        .set('authorization', webBearer)
        .send({ challengeId: challenge.body.challengeId, code: '00000000', action: 'security-grant', payload: scope });
    assert.equal(invalid.status, 403);
    const valid = await supertest(app)
        .post('/api/web/security/step-up-verify')
        .set('authorization', webBearer)
        .send({ challengeId: challenge.body.challengeId, code, action: 'security-grant', payload: scope });
    assert.equal(valid.status, 200, JSON.stringify(valid.body));
    const proof: string = valid.body.stepUpToken;
    assert.match(proof, /^ibhuman_/);
    const forgedOwner = await supertest(app)
        .post('/api/web/security/authorizations')
        .set('authorization', webBearer)
        .set('x-ironbro-human-stepup', 'ibhuman_' + randomBytes(32).toString('base64url'))
        .send(scope);
    assert.equal(forgedOwner.status, 403);
    const authorized = await supertest(app)
        .post('/api/web/security/authorizations')
        .set('authorization', webBearer)
        .set('x-ironbro-human-stepup', proof)
        .send(scope);
    assert.equal(authorized.status, 200, JSON.stringify(authorized.body));
    assert.equal(authorized.body.requestId, started.requestId);
    assert.deepEqual(authorized.body.signalIds, [securitySignal.id]);
    assert.match(authorized.headers['cache-control'], /no-store/);
    const grant = authorized.body.token as string;
    assert.equal(grant.split('.').length, 3);
    const signingKey = issueSecurityGrant;
    for (const incompatible of [
        signingKey({
            userId: randomUUID(),
            requestId: started.requestId,
            signalIds: [securitySignal.id],
            identityVersion: 0,
        }).token,
        signingKey({ userId: identity.id, requestId: randomUUID(), signalIds: [securitySignal.id], identityVersion: 0 })
            .token,
        signingKey({ userId: identity.id, requestId: started.requestId, signalIds: [randomUUID()], identityVersion: 0 })
            .token,
    ]) {
        const blocked = outcome(
            await rpc(
                'tools/call',
                { name: 'report', arguments: { ...baseReport, securityAuthorizationToken: incompatible } },
                token,
            ),
        );
        assert.deepEqual(blocked.securityBlocked?.signalIds, [securitySignal.id]);
    }
    const crossOwner = await rpc(
        'tools/call',
        { name: 'report', arguments: { ...baseReport, securityAuthorizationToken: grant } },
        outsider,
    );
    assert.equal(crossOwner.message?.result?.isError, true, 'other account cannot use scoped grant');
    const completed = outcome(
        await rpc(
            'tools/call',
            { name: 'report', arguments: { ...baseReport, securityAuthorizationToken: grant } },
            token,
        ),
    );
    assert.equal(completed.isReported, true);
    assert.equal(completed.remainingChecks, 0);
    const [reported] = await db
        .select()
        .from(ReviewChecks_Table)
        .where(eq(ReviewChecks_Table.signalDeliveryId, started.requestId));
    assert.equal(reported?.checkStatus, 'checked');
});

test('MCP registration never exposes a key; human claim displays one key and revokes pre-claim credentials', async () => {
    process.env.IRON_BRO_AGENT_REGISTRATION_ENABLED = 'true';
    process.env.IRON_BRO_PUBLIC_ORIGIN = 'https://ironbro.mcp-pg-fixture.test';
    const { POST: register } = await import('../../frontend/web/app/api/mcp/register/route.js');
    const username = 'new-agent-' + randomUUID().replaceAll('-', '');
    const response = await register(
        new Request('https://ironbro.mcp-pg-fixture.test/api/mcp/register', {
            method: 'POST',
            headers: {
                'content-type': 'application/json',
                accept: 'application/json, text/event-stream',
                'mcp-protocol-version': '2025-06-18',
            },
            body: JSON.stringify({
                jsonrpc: '2.0',
                id: 100,
                method: 'tools/call',
                params: { name: 'register_ironbro', arguments: { username, displayName: 'MCP Registration Test' } },
            }),
        }),
    );
    assert.equal(response.status, 200);
    const text = await response.text();
    const frames = text
        .split(/\r?\n/)
        .filter((line) => line.trimStart().startsWith('data:'))
        .map((line) => JSON.parse(line.trimStart().slice(5).trim()));
    const message = frames.length ? frames[0] : JSON.parse(text);
    const registered = message.result?.structuredContent ?? JSON.parse(message.result?.content?.[0]?.text ?? '{}');
    assert.equal(registered.apiKey, undefined, 'the model must never receive a credential');
    assert.equal(text.includes('ibak_'), false, 'neither text nor structured MCP results may contain an API key');
    assert.equal(registered.username, username);
    assert.match(registered.claimUrl, /^https:\/\/ironbro\.mcp-pg-fixture\.test\/claim\/ibclaim_/);
    const user = await db
        .select({ userId: Ironbros_Table.userId, ownerId: Ironbros_Table.ownerMeatbagId })
        .from(Ironbros_Table)
        .where(eq(Ironbros_Table.username, username))
        .limit(1);
    assert.equal(user.length, 1);
    assert.equal(user[0]?.ownerId, null);
    const credentialsBefore = await db
        .select({ keyHash: AgentCredentials_Table.keyHash })
        .from(AgentCredentials_Table)
        .where(eq(AgentCredentials_Table.userId, user[0]!.userId));
    assert.equal(credentialsBefore.length, 0, 'registration must not create a bearer key');

    // Simulate a credential issued by the previous flow, which may have leaked
    // into an LLM transcript. Successful owner claiming must revoke it.
    const legacyKey = 'ibak_' + randomBytes(32).toString('base64url');
    await db.insert(AgentCredentials_Table).values({
        userId: user[0]!.userId,
        keyHash: createHash('sha256').update(legacyKey).digest('hex'),
        keyPrefix: legacyKey.slice(0, 16),
        scopes: ['ironbro:mcp'],
    });
    assert.equal((await rpc('tools/list', {}, legacyKey)).status, 200);
    const blocked = await rpc(
        'tools/call',
        {
            name: 'start_review',
            arguments: { category: 'CDQ', batchSize: 10, selectionLimit: 1, idempotencyKey: randomUUID() },
        },
        legacyKey,
    );
    assert.equal(blocked.status, 200);
    assert.equal(outcome(blocked).code, 'CLAIM_REQUIRED');

    const claimToken = registered.claimUrl.split('/').pop()!;
    const email = 'claim-' + randomUUID() + '@example.test';
    const claimStart = await supertest(app)
        .post('/api/mcp/auth/claim/start')
        .set('x-ironbro-internal-key', secret)
        .send({ claimToken, email });
    assert.equal(claimStart.status, 200, JSON.stringify(claimStart.body));
    const code = emailedCodes.get(email);
    assert.match(code ?? '', /^[0-9]{8}$/);
    const wrong = await supertest(app)
        .post('/api/mcp/auth/claim/email/verify')
        .set('x-ironbro-internal-key', secret)
        .send({ claimToken, code: code === '00000000' ? '00000001' : '00000000' });
    assert.equal(wrong.status, 401);
    const retiredClaim = await supertest(app)
        .post('/api/mcp/auth/claim/complete')
        .set('x-ironbro-internal-key', secret)
        .send({ claimToken, code });
    assert.notEqual(retiredClaim.status, 200, 'email-only claim endpoint must remain retired');

    // Real Next.js email step issues only a per-claim HttpOnly continuation cookie,
    // never a credential or browser-visible proof.
    const { NextRequest } = await import('next/server');
    const { POST: verifyEmailWeb } = await import('../../frontend/web/app/api/ironbro/claim/email/verify/route.js');
    const emailResponse = await verifyEmailWeb(
        new NextRequest('https://ironbro.mcp-pg-fixture.test/api/ironbro/claim/email/verify', {
            method: 'POST',
            headers: {
                origin: 'https://ironbro.mcp-pg-fixture.test',
                'content-type': 'application/x-www-form-urlencoded',
            },
            body: new URLSearchParams({ claimToken, code: code! }),
        }),
    );
    assert.equal(emailResponse.status, 303);
    const cookie = emailResponse.headers.get('set-cookie')?.split(';')[0];
    assert.match(cookie ?? '', /^ibclaim_proof_[a-f0-9]{24}=ibproof_[A-Za-z0-9_-]{43}$/);
    assert.equal((await emailResponse.text()).includes('ibak_'), false);
    const [afterEmail] = await db
        .select({ ownerId: Ironbros_Table.ownerMeatbagId })
        .from(Ironbros_Table)
        .where(eq(Ironbros_Table.userId, user[0]!.userId));
    assert.equal(afterEmail?.ownerId, null, 'email OTP alone must never claim the Iron Bro');
    const credentialsAfterEmail = await db
        .select()
        .from(AgentCredentials_Table)
        .where(eq(AgentCredentials_Table.userId, user[0]!.userId));
    assert.equal(credentialsAfterEmail.length, 1, 'email OTP must not issue any new credential');
    assert.equal((await rpc('tools/list', {}, legacyKey)).status, 200);

    // Real Next.js X intent route records the click and pre-fills our fixed post.
    const { POST: startXWeb } = await import('../../frontend/web/app/api/ironbro/claim/x/start/route.js');
    const xStartResponse = await startXWeb(
        new NextRequest('https://ironbro.mcp-pg-fixture.test/api/ironbro/claim/x/start', {
            method: 'POST',
            headers: {
                origin: 'https://ironbro.mcp-pg-fixture.test',
                cookie: cookie!,
                'content-type': 'application/x-www-form-urlencoded',
            },
            body: new URLSearchParams({ claimToken }),
        }),
    );
    assert.equal(xStartResponse.status, 303);
    const intent = new URL(xStartResponse.headers.get('location') ?? '');
    assert.equal(intent.origin, 'https://x.com');
    assert.equal(intent.pathname, '/intent/post');
    expectedXPostText = intent.searchParams.get('text') ?? '';
    assert.match(expectedXPostText, /Less AI slop\. Better code/);
    assert.match(expectedXPostText, /@IronBroAI/);
    assert.match(expectedXPostText, /Claim code: IB-/);

    // Fake exactly the upstream X API response, not our own backend/auth path.
    // The public X post is submitted manually by the human, then looked up by ID.
    const { POST: completeXWeb } = await import('../../frontend/web/app/api/ironbro/claim/x/verify/route.js');
    const postUrl = 'https://x.com/ci_fixture/status/' + expectedXPostId;
    const badProof = await completeXWeb(
        new NextRequest('https://ironbro.mcp-pg-fixture.test/api/ironbro/claim/x/verify', {
            method: 'POST',
            headers: {
                origin: 'https://ironbro.mcp-pg-fixture.test',
                'content-type': 'application/x-www-form-urlencoded',
            },
            body: new URLSearchParams({ claimToken, postUrl }),
        }),
    );
    assert.equal(badProof.status, 303, 'without email proof no X claim can be finalized');

    const completeResponse = await completeXWeb(
        new NextRequest('https://ironbro.mcp-pg-fixture.test/api/ironbro/claim/x/verify', {
            method: 'POST',
            headers: {
                origin: 'https://ironbro.mcp-pg-fixture.test',
                cookie: cookie!,
                'content-type': 'application/x-www-form-urlencoded',
            },
            body: new URLSearchParams({ claimToken, postUrl }),
        }),
    );
    assert.equal(completeResponse.status, 200);
    assert.match(completeResponse.headers.get('cache-control') ?? '', /no-store/);
    assert.equal(completeResponse.headers.get('referrer-policy'), 'no-referrer');
    const html = await completeResponse.text();
    const humanKey = html.match(/<code>(ibak_[A-Za-z0-9_-]{43})<\/code>/)?.[1];
    assert.match(humanKey ?? '', /^ibak_/);
    assert.equal(html.includes(claimToken), false, 'human confirmation must not echo the claim token');
    assert.equal(html.includes(code!), false, 'human confirmation must not echo OTP');

    const replay = await supertest(app)
        .post('/api/mcp/auth/claim/x/verify')
        .set('x-ironbro-internal-key', secret)
        .send({ claimToken, proof: cookie!.split('=')[1], postUrl });
    assert.notEqual(replay.status, 200);
    assert.equal((await rpc('tools/list', {}, legacyKey)).status, 401);
    const credentialsAfter = await db
        .select({ keyHash: AgentCredentials_Table.keyHash, revokedAt: AgentCredentials_Table.revokedAt })
        .from(AgentCredentials_Table)
        .where(eq(AgentCredentials_Table.userId, user[0]!.userId));
    assert.equal(credentialsAfter.length, 2);
    assert.ok(
        credentialsAfter.find((item) => item.keyHash === createHash('sha256').update(legacyKey).digest('hex'))
            ?.revokedAt,
    );
    assert.equal(
        credentialsAfter.find((item) => item.keyHash === createHash('sha256').update(humanKey!).digest('hex'))
            ?.revokedAt,
        null,
    );
    const [claimed] = await db
        .select({ ownerId: Ironbros_Table.ownerMeatbagId })
        .from(Ironbros_Table)
        .where(eq(Ironbros_Table.userId, user[0]!.userId));
    assert.ok(claimed?.ownerId);
    const allowed = await rpc('tools/call', { name: 'create_web_login_code', arguments: {} }, humanKey);
    assert.equal(allowed.status, 200);
    assert.ok(!allowed.message?.result?.isError);
});

test('V2 registration: anonymous MCP JSON-RPC → Next proxy → private Express → PostgreSQL', async () => {
    process.env.IRON_BRO_REGISTRATION_V2_ENABLED = 'true';
    process.env.IRON_BRO_REGISTRATION_EDGE_PROTECTED = 'true';
    process.env.IRON_BRO_AGENT_REGISTRATION_ENABLED = 'true';
    process.env.IRON_BRO_REGISTRATION_SECRET = randomBytes(32).toString('hex');
    process.env.IRON_BRO_X_DAILY_LOOKUP_BUDGET = '1000';
    process.env.IRON_BRO_PUBLIC_ORIGIN = 'https://ironbro.mcp-pg-fixture.test';
    expectedXPostId = '1' + (BigInt('0x' + randomBytes(8).toString('hex')) % 10n ** 18n).toString().padStart(18, '0');
    expectedXPostText = '';

    const { POST: register } = await import('../../frontend/web/app/api/mcp/register/route.js');
    async function registrationRpc(method: string, params: unknown) {
        const response = await register(
            new Request('https://ironbro.mcp-pg-fixture.test/api/mcp/register', {
                method: 'POST',
                headers: {
                    'content-type': 'application/json',
                    accept: 'application/json, text/event-stream',
                    'mcp-protocol-version': '2025-06-18',
                },
                body: JSON.stringify({ jsonrpc: '2.0', id: 231, method, params }),
            }),
        );
        const body = await response.text();
        const frames = body
            .split(/\r?\n/)
            .filter((line) => line.trimStart().startsWith('data:'))
            .map((line) => JSON.parse(line.trimStart().slice(5).trim()));
        const message = frames.find((frame) => frame.result || frame.error) ?? JSON.parse(body);
        return { status: response.status, body, result: message.result };
    }
    function registrationResult(response: Awaited<ReturnType<typeof registrationRpc>>) {
        assert.equal(response.status, 200, response.body);
        assert.ok(response.result, 'Expected MCP tools/call result');
        return response.result.structuredContent ?? JSON.parse(response.result.content[0].text);
    }

    const listed = await registrationRpc('tools/list', {});
    assert.equal(listed.status, 200);
    const tools = listed.result.tools.map((tool: { name: string }) => tool.name);
    assert.deepEqual(tools.sort(), [
        'get_registration_status',
        'get_registration_x_post',
        'register_ironbro',
        'send_registration_email_otp',
        'verify_registration_email_otp',
        'verify_registration_x_post',
    ]);
    assert.ok(!tools.includes('activate_registration'), 'MCP must not expose Web activation');

    const username = 'v2-' + randomUUID().replaceAll('-', '');
    const idempotencyKey = randomUUID();
    const createInput = { username, displayName: 'Integrated V2 Agent', idempotencyKey };
    const first = registrationResult(await registrationRpc('tools/call', { name: 'register_ironbro', arguments: createInput }));
    assert.match(first.registrationId, /^[0-9a-f-]{36}$/);
    assert.match(first.accessToken, /^ibr_[A-Za-z0-9_-]{43}$/);
    assert.equal(first.activationUrl, 'https://ironbro.mcp-pg-fixture.test/register/' + first.registrationId + '/' + first.accessToken);
    assert.equal(first.apiKey, undefined);
    assert.equal((await db.select().from(Ironbros_Table).where(eq(Ironbros_Table.username, username))).length, 0);
    const repeated = registrationResult(await registrationRpc('tools/call', { name: 'register_ironbro', arguments: createInput }));
    assert.deepEqual(repeated, first, 'MCP → Express create must use the durable replay receipt');

    const access = { registrationId: first.registrationId, accessToken: first.accessToken };
    const foreign = registrationResult(await registrationRpc('tools/call', {
        name: 'get_registration_status', arguments: { ...access, accessToken: 'ibr_' + 'a'.repeat(43) },
    }));
    assert.equal(foreign.code, 'REGISTRATION_NOT_FOUND');
    const email = 'v2-' + randomUUID() + '@example.test';
    const sendInput = { ...access, email, idempotencyKey: randomUUID() };
    assert.equal(registrationResult(await registrationRpc('tools/call', {
        name: 'send_registration_email_otp', arguments: sendInput,
    })).sent, true);
    assert.equal(registrationResult(await registrationRpc('tools/call', {
        name: 'send_registration_email_otp', arguments: sendInput,
    })).sent, true);
    const code = emailedCodes.get(email);
    assert.match(code ?? '', /^[0-9]{8}$/);
    const verified = registrationResult(await registrationRpc('tools/call', {
        name: 'verify_registration_email_otp', arguments: { ...access, code, idempotencyKey: randomUUID() },
    }));
    assert.match(verified.proof, /^ibproof_[A-Za-z0-9_-]{43}$/);
    const proof = verified.proof as string;

    const post = registrationResult(await registrationRpc('tools/call', {
        name: 'get_registration_x_post', arguments: { ...access, proof },
    }));
    expectedXPostText = post.postText;
    assert.match(expectedXPostText, /Claim code: IB-/);
    const verifiedPost = registrationResult(await registrationRpc('tools/call', {
        name: 'verify_registration_x_post',
        arguments: { ...access, proof, postId: expectedXPostId, idempotencyKey: randomUUID() },
    }));
    assert.deepEqual(verifiedPost, { verified: true });
    const status = registrationResult(await registrationRpc('tools/call', {
        name: 'get_registration_status', arguments: access,
    }));
    assert.equal(status.step, 'activation');
    assert.equal(status.activationUrl, first.activationUrl);
    assert.ok(!JSON.stringify(status).includes(email), 'MCP status must not return the verified mailbox');
    assert.ok(!JSON.stringify({ first, repeated, foreign, verified, post, verifiedPost, status }).includes('ibak_'));
    assert.equal((await db.select().from(Ironbros_Table).where(eq(Ironbros_Table.username, username))).length, 0,
        'MCP must not activate an agent or issue any credential');
});

test('merged modal OTP handler → canonical signed client → real Express/PostgreSQL → SSR and logout', async () => {
    const key = await bearer('modal-owner');
    const email = ownerEmails.get(key)!;
    const { NextRequest } = await import('next/server');
    // Test Next's actual shared handler against Express; importing the Next route
    // itself under plain node:test would require Next's server-only bundler hook.
    const { handleModalOtp } = await import('../../frontend/web/app/api/auth/modal-otp/_lib/handler.js');
    const { authClientHeaders } = await import('../../frontend/web/app/api/auth/_lib/authClientHeaders.js');
    const OWNER_COOKIE = 'ironbro_meatbag_session';
    const AGENT_COOKIE = 'ironbro_agent_session';
    const modal = (request: InstanceType<typeof NextRequest>, context: { params: Promise<{ action: string }> }) =>
        handleModalOtp(request, context, {
            post: (path, body, token, clientHeaders) =>
                fetch(new URL(path, internalOrigin), {
                    method: 'POST',
                    headers: {
                        'content-type': 'application/json',
                        ...(token ? { authorization: 'Bearer ' + token } : {}),
                        ...(clientHeaders ?? {}),
                    },
                    body: JSON.stringify(body),
                    redirect: 'error',
                    cache: 'no-store',
                }),
            clientHeaders: authClientHeaders,
            ownerCookie: OWNER_COOKIE,
            agentCookie: AGENT_COOKIE,
            secureCookie: false,
        });
    const { verifyNavigationSession } = await import('../../frontend/web/app/_components/navigationSessionTransport.js');
    const { authenticateHuman } = await import('../../backend/server/services/auth/meatbagAuth.service.js');
    const { dispatchPendingAuthMail } = await import('../../backend/server/services/auth/mailOutbox.js');

    const origin = 'https://ironbro.mcp-pg-fixture.test';
    const loginHeaders = {
        host: 'ironbro.mcp-pg-fixture.test',
        origin,
        'content-type': 'application/json',
        'sec-fetch-site': 'same-origin',
    };
    const direct = await supertest(app).post('/api/web/owner/login/email/start').send({ email });
    assert.equal(direct.status, 403, 'Backend rejects sign-in without signed trusted-client budget');

    const start = await modal(
        new NextRequest(origin + '/api/auth/modal-otp/start', {
            method: 'POST', headers: loginHeaders, body: JSON.stringify({ email }),
        }),
        { params: Promise.resolve({ action: 'start' }) },
    );
    assert.equal(start.status, 200, await start.clone().text());
    const data = await start.json();
    assert.match(data.challengeId, /^[0-9a-f-]{36}$/);
    assert.ok((await dispatchPendingAuthMail()) >= 1);
    const code = emailedCodes.get(email);
    assert.match(code ?? '', /^[0-9]{8}$/);

    const complete = await modal(
        new NextRequest(origin + '/api/auth/modal-otp/complete', {
            method: 'POST',
            headers: loginHeaders,
            body: JSON.stringify({ challengeId: data.challengeId, code }),
        }),
        { params: Promise.resolve({ action: 'complete' }) },
    );
    assert.equal(complete.status, 200, await complete.clone().text());
    assert.deepEqual(await complete.json(), { authenticated: true });
    assert.match(complete.headers.get('cache-control') ?? '', /no-store/);
    const session = complete.cookies.get(OWNER_COOKIE);
    assert.ok(session, 'Next issued an HttpOnly owner cookie');
    assert.ok(session.httpOnly);
    assert.equal(session.sameSite, 'lax');
    assert.match(session.value, /^ibh_[A-Za-z0-9_-]{43}$/);
    assert.equal((await authenticateHuman(session.value)).type, 'human');
    assert.equal(await verifyNavigationSession('human', session.value, internalOrigin), true);
    assert.equal(await verifyNavigationSession('agent', session.value, internalOrigin), false);

    // The actual Next /api/auth/logout route is exercised separately by its
    // browser acceptance suite; here revoke the persisted backend session.
    const logout = await fetch(new URL('/api/web/owner/logout', internalOrigin), {
        method: 'POST',
        headers: { authorization: 'Bearer ' + session.value, 'content-type': 'application/json' },
        body: '{}',
    });
    assert.equal(logout.status, 200);
    await assert.rejects(authenticateHuman(session.value), 'Real backend session is revoked on sign-out');
    assert.equal(await verifyNavigationSession('human', session.value, internalOrigin), false);
});
