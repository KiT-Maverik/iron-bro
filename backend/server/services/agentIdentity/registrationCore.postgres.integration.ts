import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { after, test } from 'node:test';
import { eq } from 'drizzle-orm';
import {
    AgentCredentials_Table,
    Ironbros_Table,
    RegistrationDrafts_Table,
    RegistrationFunnelDaily_Table,
} from '@iron-bro/db/restricted';
import { db, closeDatabaseConnection } from '../../lib/postgres.js';
import { McpHttpError } from '../mcp/mcp.errors.js';
import { verifyAgentKey } from './agentIdentity.service.js';
import {
    acknowledgeRegistrationActivation,
    activateRegistrationForWeb,
    cleanupRegistrationDrafts,
    createRegistration,
    getRegistrationStatus,
    sendRegistrationEmailOtp,
    startRegistrationX,
    verifyRegistrationEmailOtp,
    verifyRegistrationX,
} from './registrationCore.service.js';

if (!process.env.DATABASE_URL) throw new Error('V2 registration tests require disposable DATABASE_URL');
process.env.IRON_BRO_AGENT_REGISTRATION_ENABLED = 'true';
process.env.IRON_BRO_REGISTRATION_SECRET = randomBytes(32).toString('hex');
process.env.IRON_BRO_RESEND_API_KEY = 'mock-resend';
process.env.IRON_BRO_EMAIL_FROM = 'ironbro@example.test';
process.env.IRON_BRO_X_BEARER_TOKEN = 'mock-x-bearer';
process.env.IRON_BRO_X_ACCOUNT_HANDLE = 'IronBroAI';
process.env.IRON_BRO_X_DAILY_LOOKUP_BUDGET = '1000';

const originalFetch = globalThis.fetch;
let lastOtp = '';
let postText = '';
let postId = '1' + (BigInt('0x' + randomBytes(8).toString('hex')) % 10n ** 18n).toString().padStart(18, '0');
let providerStatus = 200;
let lookups = 0;
globalThis.fetch = async (input, init) => {
    const url = String(input);
    if (url === 'https://api.resend.com/emails') {
        const email = JSON.parse(String(init?.body)) as { text: string };
        lastOtp = /is: ([0-9]{8})/.exec(email.text)?.[1] ?? '';
        return new Response('{}', { status: 200 });
    }
    if (url.startsWith('https://api.x.com/2/tweets/')) {
        lookups++;
        if (providerStatus !== 200) return new Response('{}', { status: providerStatus });
        return new Response(
            JSON.stringify({
                data: {
                    id: postId,
                    text: postText.replace('https://ironbro.dev', 'https://t.co/ibtest'),
                    author_id: '9182719',
                    created_at: new Date(Date.now() + 1000).toISOString(),
                    entities: { urls: [{ expanded_url: 'https://ironbro.dev/' }] },
                },
            }),
            { status: 200 },
        );
    }
    throw new Error('Unexpected outbound host ' + url);
};
after(async () => {
    globalThis.fetch = originalFetch;
    await closeDatabaseConnection();
});
const uniqueUsername = () => 'v2test-' + randomBytes(5).toString('hex');

test('V2 draft remains inactive, verifies OTP and one X lookup, activates once and recovers a lost response', async () => {
    const username = uniqueUsername();
    const initial = await createRegistration({ source: 'mcp', username, displayName: 'V2 Test Iron Bro' });
    const { registrationId, accessToken } = initial;
    assert.match(registrationId, /^[0-9a-f-]{36}$/);
    assert.match(accessToken, /^ibr_[A-Za-z0-9_-]{43}$/);
    const access = { registrationId, accessToken };
    assert.equal((await getRegistrationStatus(access)).phase, 'email');
    assert.equal((await db.select().from(Ironbros_Table).where(eq(Ironbros_Table.username, username))).length, 0);
    await assert.rejects(
        getRegistrationStatus({ registrationId, accessToken: 'ibr_' + 'a'.repeat(43) }),
        (error: unknown) => error instanceof McpHttpError && error.status === 404,
    );
    const email = username + '@example.test';
    await sendRegistrationEmailOtp({ ...access, email });
    assert.match(lastOtp, /^[0-9]{8}$/);
    assert.equal((await getRegistrationStatus(access)).phase, 'email_code');
    await assert.rejects(
        verifyRegistrationEmailOtp({ ...access, code: lastOtp === '00000000' ? '11111111' : '00000000' }),
        (error: unknown) => error instanceof McpHttpError && error.code === 'EMAIL_VERIFICATION_FAILED',
    );
    const { proof } = await verifyRegistrationEmailOtp({ ...access, code: lastOtp });
    assert.equal((await getRegistrationStatus(access)).phase, 'x');
    assert.ok(!JSON.stringify(await getRegistrationStatus(access)).includes(email));
    postText = (await startRegistrationX({ ...access, proof })).postText;
    const before = lookups;
    assert.deepEqual(await verifyRegistrationX({ ...access, proof, postId }), { verified: true });
    assert.equal(lookups, before + 1);
    assert.equal((await getRegistrationStatus(access)).phase, 'activation');
    assert.equal((await db.select().from(Ironbros_Table).where(eq(Ironbros_Table.username, username))).length, 0);
    const first = await activateRegistrationForWeb({ ...access, proof });
    assert.match(first.apiKey, /^ibak_[A-Za-z0-9_-]{43}$/);
    assert.equal((await verifyAgentKey(first.apiKey)).claimed, true);
    const retried = await activateRegistrationForWeb({ ...access, proof });
    assert.deepEqual(retried, first, 'lost HTTP response must not issue a second key');
    assert.equal(
        (await db.select().from(AgentCredentials_Table).where(eq(AgentCredentials_Table.userId, first.ironbroId)))
            .length,
        1,
    );
    await assert.rejects(
        getRegistrationStatus(access),
        (error: unknown) => error instanceof McpHttpError && error.status === 404,
    );
    await acknowledgeRegistrationActivation({ ...access, proof });
    await assert.rejects(
        activateRegistrationForWeb({ ...access, proof }),
        (error: unknown) => error instanceof McpHttpError && error.status === 404,
    );
    assert.equal((await verifyAgentKey(first.apiKey)).claimed, true, 'cleanup must never delete a real principal/key');
    const stats = await db.select().from(RegistrationFunnelDaily_Table);
    assert.ok(stats.some((row) => row.source === 'mcp' && row.completed >= 1 && row.xVerified >= 1));
});

test('provider 429 does not consume an X user attempt, reused X IDs remain rejected after draft deletion', async () => {
    postId = '1' + (BigInt('0x' + randomBytes(8).toString('hex')) % 10n ** 18n).toString().padStart(18, '0');
    const registrationA = await createRegistration({
        source: 'web',
        username: uniqueUsername(),
        displayName: 'X V2 First',
    });
    const accessA = { registrationId: registrationA.registrationId, accessToken: registrationA.accessToken };
    const email = uniqueUsername() + '@example.test';
    await sendRegistrationEmailOtp({ ...accessA, email });
    const { proof } = await verifyRegistrationEmailOtp({ ...accessA, code: lastOtp });
    postText = (await startRegistrationX({ ...accessA, proof })).postText;
    providerStatus = 429;
    await assert.rejects(
        verifyRegistrationX({ ...accessA, proof, postId }),
        (error: unknown) => error instanceof McpHttpError && error.code === 'X_RATE_LIMITED',
    );
    providerStatus = 200;
    const [before] = await db
        .select({ attempts: RegistrationDrafts_Table.xAttempts })
        .from(RegistrationDrafts_Table)
        .where(eq(RegistrationDrafts_Table.id, accessA.registrationId));
    assert.equal(before?.attempts, 0);
    await verifyRegistrationX({ ...accessA, proof, postId });
    const registrationB = await createRegistration({
        source: 'web',
        username: uniqueUsername(),
        displayName: 'X V2 Second',
    });
    const accessB = { registrationId: registrationB.registrationId, accessToken: registrationB.accessToken };
    await sendRegistrationEmailOtp({ ...accessB, email: uniqueUsername() + '@example.test' });
    const verifiedB = await verifyRegistrationEmailOtp({ ...accessB, code: lastOtp });
    postText = (await startRegistrationX({ ...accessB, proof: verifiedB.proof })).postText;
    await assert.rejects(
        verifyRegistrationX({ ...accessB, proof: verifiedB.proof, postId }),
        (error: unknown) => error instanceof McpHttpError && error.code === 'X_POST_REUSED',
    );
});

test('fixed one-hour expiry and idempotent cleanup preserve only aggregates', async () => {
    const registration = await createRegistration({
        source: 'mcp',
        username: uniqueUsername(),
        displayName: 'Expired V2 Draft',
    });
    const access = { registrationId: registration.registrationId, accessToken: registration.accessToken };
    const past = new Date(Date.now() - 2 * 60 * 60_000);
    await db
        .update(RegistrationDrafts_Table)
        .set({
            createdAt: past,
            expiresAt: new Date(past.getTime() + 60 * 60_000),
        })
        .where(eq(RegistrationDrafts_Table.id, access.registrationId));
    await assert.rejects(
        getRegistrationStatus(access),
        (error: unknown) => error instanceof McpHttpError && error.status === 404,
    );
    const cleaned = await cleanupRegistrationDrafts();
    assert.ok(cleaned.expired >= 1);
    assert.ok(
        !(
            await db
                .select()
                .from(RegistrationDrafts_Table)
                .where(eq(RegistrationDrafts_Table.id, access.registrationId))
        ).length,
    );
    const again = await cleanupRegistrationDrafts();
    assert.equal(again.expired, 0);
    const stats = await db.select().from(RegistrationFunnelDaily_Table);
    assert.ok(stats.some((row) => row.source === 'mcp' && row.expired >= 1));
});
