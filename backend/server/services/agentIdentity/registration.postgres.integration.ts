import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import { after, test } from 'node:test';
import { eq } from 'drizzle-orm';
import { AgentClaims_Table, Ironbros_Table, RegistrationFlows_Table } from '@iron-bro/db/restricted';
import { db, closeDatabaseConnection } from '../../lib/postgres.js';
import {
    completeIronbroXClaim,
    getIronbroClaimStatus,
    registerIronbro,
    startIronbroClaim,
    startIronbroXClaim,
    verifyAgentKey,
    verifyIronbroClaimEmail,
} from './agentIdentity.service.js';
import { McpHttpError } from '../mcp/mcp.errors.js';

if (!process.env.DATABASE_URL) throw new Error('Claim integration requires a disposable DATABASE_URL');
process.env.IRON_BRO_AGENT_REGISTRATION_ENABLED = 'true';
process.env.IRON_BRO_CLAIM_OTP_PEPPER = randomBytes(32).toString('hex');
process.env.IRON_BRO_RESEND_API_KEY = 'fake-resend-key';
process.env.IRON_BRO_EMAIL_FROM = 'ironbro@example.test';
process.env.IRON_BRO_X_BEARER_TOKEN = 'fake-x-key';
process.env.IRON_BRO_X_ACCOUNT_HANDLE = 'IronBroAI';

const originalFetch = globalThis.fetch;
let emailCode = '';
let xPostText = '';
const xPostId = '1' + (BigInt('0x' + randomBytes(8).toString('hex')) % (10n ** 18n)).toString().padStart(18, '0');
globalThis.fetch = async (input, init) => {
    const url = String(input);
    if (url.startsWith('https://api.resend.com/emails')) {
        const body = JSON.parse(String(init?.body)) as { text: string };
        emailCode = /is: ([0-9]{8})/.exec(body.text)?.[1] ?? '';
        return new Response('{}', { status: 200 });
    }
    if (url.startsWith('https://api.x.com/2/tweets/')) {
        return new Response(
            JSON.stringify({
                data: {
                    id: xPostId,
                    text: xPostText.replace('https://ironbro.dev', 'https://t.co/ironbro'),
                    author_id: '99887766',
                    created_at: new Date(Date.now() + 1000).toISOString(),
                    entities: { urls: [{ expanded_url: 'https://ironbro.dev/' }] },
                },
            }),
            { status: 200 },
        );
    }
    throw new Error('Unexpected fetch host: ' + url);
};
after(async () => {
    globalThis.fetch = originalFetch;
    await closeDatabaseConnection();
});

test('claim is email → X → ONE issuance; milestones persist and replay is rejected', async () => {
    const username = 'claimtest-' + randomBytes(4).toString('hex');
    const registration = await registerIronbro({ username, displayName: 'Test Iron Bro' });
    const claimToken = registration.claimPath.split('/').pop()!;
    const input = { claimToken };
    assert.deepEqual(await getIronbroClaimStatus(input), { phase: 'email' });
    await startIronbroClaim({ ...input, email: username + '@example.test' });
    assert.ok(/^[0-9]{8}$/.test(emailCode));
    assert.deepEqual(await getIronbroClaimStatus(input), { phase: 'email_code' });
    await assert.rejects(
        completeIronbroXClaim({
            ...input,
            proof: 'ibproof_' + 'a'.repeat(43),
            postUrl: 'https://x.com/author/status/' + xPostId,
        }),
        (error: unknown) => error instanceof McpHttpError,
    );
    const verified = await verifyIronbroClaimEmail({ ...input, code: emailCode });
    assert.match(verified.proof, /^ibproof_[A-Za-z0-9_-]{43}$/);
    const [unclaimed] = await db
        .select({ claimedAt: Ironbros_Table.claimedAt })
        .from(Ironbros_Table)
        .where(eq(Ironbros_Table.userId, registration.ironbroId));
    assert.equal(unclaimed?.claimedAt, null, 'email alone MUST NOT claim or issue a key');
    const status = await getIronbroClaimStatus(input);
    assert.equal(status.phase, 'x');
    xPostText = 'postText' in status ? (status.postText ?? '') : '';
    assert.match(xPostText, /Claim code: IB-/);
    await assert.rejects(
        startIronbroXClaim({ ...input, proof: 'ibproof_' + 'a'.repeat(43) }),
        (error: unknown) => error instanceof McpHttpError && error.status === 403,
    );
    await startIronbroXClaim({ ...input, proof: verified.proof });
    const claimed = await completeIronbroXClaim({
        ...input,
        proof: verified.proof,
        postUrl: 'https://x.com/author/status/' + xPostId,
    });
    assert.equal(claimed.username, username);
    assert.match(claimed.apiKey, /^ibak_[A-Za-z0-9_-]{43}$/);
    assert.equal((await verifyAgentKey(claimed.apiKey)).claimed, true);
    assert.deepEqual(await getIronbroClaimStatus(input), { phase: 'completed' });
    const [flow] = await db
        .select()
        .from(RegistrationFlows_Table)
        .where(eq(RegistrationFlows_Table.userId, registration.ironbroId));
    assert.ok(flow?.claimOpenedAt);
    assert.ok(flow?.emailStartedAt);
    assert.ok(flow?.emailVerifiedAt);
    assert.ok(flow?.xStartedAt);
    assert.ok(flow?.xVerifiedAt);
    assert.ok(flow?.completedAt);
    assert.equal(flow?.xPostId, xPostId);
    assert.equal(flow?.xAuthorId, '99887766');
    const [claim] = await db
        .select()
        .from(AgentClaims_Table)
        .where(eq(AgentClaims_Table.userId, registration.ironbroId));
    assert.equal(claim?.pendingEmail, null);
    assert.ok(claim?.consumedAt);
    await assert.rejects(
        completeIronbroXClaim({ ...input, proof: verified.proof, postUrl: 'https://x.com/author/status/' + xPostId }),
        (error: unknown) => error instanceof McpHttpError && error.code === 'CLAIM_UNAVAILABLE',
    );
});

test('invalid email OTP cannot be used to advance or claim an agent', async () => {
    const username = 'claimtest-' + randomBytes(4).toString('hex');
    const registration = await registerIronbro({ username, displayName: 'Test Iron Bro' });
    const claimToken = registration.claimPath.split('/').pop()!;
    await startIronbroClaim({ claimToken, email: username + '@example.test' });
    await assert.rejects(
        verifyIronbroClaimEmail({ claimToken, code: emailCode === '00000000' ? '11111111' : '00000000' }),
        (error: unknown) => error instanceof McpHttpError && error.code === 'EMAIL_VERIFICATION_FAILED',
    );
    const status = await getIronbroClaimStatus({ claimToken });
    assert.deepEqual(status, { phase: 'email_code' });
});
