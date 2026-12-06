/**
 * Real in-process boundary: RSA-signed OAuth bearer -> Next.js MCP JSON-RPC
 * -> typed @iron-bro/api client -> Express router -> disposable PostgreSQL.
 *
 * Only the TCP network hop is replaced with an in-process Supertest adapter;
 * no private API response, account resolver, or database operation is mocked.
 * CI requires a disposable DATABASE_URL and the production-quality marker.
 */
import assert from 'node:assert/strict';
import { generateKeyPairSync, randomUUID, sign } from 'node:crypto';
import { after, test } from 'node:test';
import supertest from 'supertest';
import { eq } from 'drizzle-orm';
import {
    Users_Table,
    Signals_Table,
    SignalSets_Table,
    SignalSetMembers_Table,
    ReviewChecks_Table,
    SignalDeliveries_Table,
    ContributionRestrictions_Table,
} from '@iron-bro/db/restricted';

if (!process.env.DATABASE_URL || process.env.CI !== 'true') {
    throw new Error('Real MCP E2E must run only against a disposable CI PostgreSQL database');
}

const issuer = 'https://issuer.mcp-pg-fixture.test';
const audience = 'https://ironbro.mcp-pg-fixture.test/api/mcp';
const internalOrigin = 'http://127.0.0.1:4000';
const { publicKey, privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
const secret = '0123456789abcdef0123456789abcdef';
const originalFetch = globalThis.fetch;
const originalEnv = { ...process.env };

process.env.IRON_BRO_MCP_OIDC_ISSUER = issuer;
process.env.IRON_BRO_MCP_OIDC_AUDIENCE = audience;
process.env.IRON_BRO_MCP_OIDC_JWKS_JSON = JSON.stringify({
    keys: [{ ...publicKey.export({ format: 'jwk' }), kty: 'RSA', alg: 'RS256', use: 'sig', kid: 'e2e' }],
});
delete process.env.IRON_BRO_MCP_OIDC_JWKS_URI;
process.env.IRON_BRO_BACKEND_URL = internalOrigin;
process.env.IRON_BRO_INTERNAL_API_KEY = secret;

const { createApp } = await import('../../backend/server/app.js');
const { db, closeDatabaseConnection } = await import('../../backend/server/lib/postgres.js');
const { POST } = await import('../../frontend/web/app/api/mcp/route.js');
const app = createApp();

// This adapter crosses the *real* Express middleware and router, rather than
// inventing /auth/resolve or /report responses as transport unit tests do.
globalThis.fetch = async (input, init) => {
    const url = new URL(typeof input === 'string' ? input : input instanceof Request ? input.url : input.toString());
    if (url.origin !== internalOrigin) return originalFetch(input, init);
    assert.equal(init?.method, 'POST');
    let call = supertest(app).post(url.pathname);
    for (const [name, value] of new Headers(init?.headers)) call = call.set(name, value);
    const body = typeof init?.body === 'string' ? JSON.parse(init.body) : {};
    const result = await call.send(body);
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

function bearer(subject: string, scope = 'ironbro:mcp') {
    const now = Math.floor(Date.now() / 1000);
    const header = Buffer.from(JSON.stringify({ alg: 'RS256', kid: 'e2e', typ: 'at+jwt' })).toString('base64url');
    const claims = Buffer.from(
        JSON.stringify({
            iss: issuer,
            sub: subject,
            aud: audience,
            scope,
            iat: now - 5,
            nbf: now - 5,
            exp: now + 300,
        }),
    ).toString('base64url');
    return `${header}.${claims}.${sign('RSA-SHA256', Buffer.from(`${header}.${claims}`), privateKey).toString('base64url')}`;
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

test('signed OAuth -> real MCP -> Express -> PostgreSQL: owner isolation, report and recovery', async () => {
    const alpha = bearer('owner-' + randomUUID());
    const beta = bearer('owner-' + randomUUID());
    assert.equal((await rpc('tools/list', {})).status, 401);
    assert.equal((await rpc('tools/list', {}, 'malformed.jwt')).status, 401);
    assert.equal((await rpc('tools/list', {}, bearer('no-scope', 'profile:read'))).status, 403);

    const firstList = await rpc('tools/list', {}, alpha);
    assert.equal(firstList.status, 200);
    const secondList = await rpc('tools/list', {}, beta);
    assert.equal(secondList.status, 200);

    const [first, second] = await db
        .select({ id: Users_Table.id })
        .from(Users_Table)
        .where(eq(Users_Table.authIssuer, issuer));
    assert.ok(first && second);
    assert.notEqual(first.id, second.id, 'distinct provider subjects must not share an internal UUID');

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
                remediation: 'No action',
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
});

test('signed MCP report: withheld warning is non-writing, identical retry cannot consent, distinct intent restricts once', async () => {
    const token = bearer('consent-owner-' + randomUUID());
    assert.equal((await rpc('tools/list', {}, token)).status, 200);
    const owner = await db
        .select({ id: Users_Table.id })
        .from(Users_Table)
        .where(eq(Users_Table.authIssuer, issuer));
    const [identity] = owner.slice(-1);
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
            remediation: 'Respect the real user decision',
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
    assert.equal(check?.checkStatus, 'served', 'warning does not fabricate a check result');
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
