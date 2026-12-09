import assert from 'node:assert/strict';
import { createHash, randomBytes } from 'node:crypto';
import { after, test } from 'node:test';
import express from 'express';
import supertest from 'supertest';
import { eq } from 'drizzle-orm';
import {
    AgentCredentials_Table, Ironbros_Table, Meatbags_Table, Users_Table,
} from '@iron-bro/db/restricted';
import { closeDatabaseConnection, db } from '../../lib/postgres.js';
import {
    authenticateAgentWeb, authenticateHuman, beginEmailLogin, changePassword, finishEmailOtp,
    ownerSnapshot, revokeSession, signInAgentKey, signInWithPassword, startEmailOtp,
} from './meatbagAuth.service.js';
import { agentWebRouter } from '../../routes/agentWeb.js';
import { meatbagAuthRouter } from '../../routes/meatbagAuth.js';

if (!process.env.DATABASE_URL) throw new Error('Auth integration requires disposable DATABASE_URL');
process.env.IRON_BRO_CLAIM_OTP_PEPPER = randomBytes(32).toString('hex');
process.env.IRON_BRO_RESEND_API_KEY = 'fake-resend';
process.env.IRON_BRO_EMAIL_FROM = 'ironbro@example.test';

const emails: string[] = [];
const originalFetch = globalThis.fetch;
globalThis.fetch = async (input, init) => {
    if (String(input) !== 'https://api.resend.com/emails') throw new Error('Unexpected external call');
    const message = JSON.parse(String(init?.body)) as { text: string };
    const otp = /code is ([0-9]{8})/.exec(message.text)?.[1] ?? '';
    emails.push(otp);
    return new Response('{}', { status: 200 });
};
const records: { userId: string; meatbagId: string }[] = [];
after(async () => {
    globalThis.fetch = originalFetch;
    for (const record of records.reverse()) {
        await db.delete(Ironbros_Table).where(eq(Ironbros_Table.userId, record.userId));
        await db.delete(Users_Table).where(eq(Users_Table.id, record.userId));
        await db.delete(Meatbags_Table).where(eq(Meatbags_Table.id, record.meatbagId));
    }
    await closeDatabaseConnection();
});

async function createIdentity(email: string) {
    const [owner] = await db.insert(Meatbags_Table).values({ email }).returning({ id: Meatbags_Table.id });
    const [user] = await db.insert(Users_Table).values({}).returning({ id: Users_Table.id });
    const username = 'auth-' + randomBytes(5).toString('hex');
    await db.insert(Ironbros_Table).values({
        userId: user.id, username, displayName: 'Auth Test',
        ownerMeatbagId: owner.id, claimedAt: new Date(),
    });
    const key = 'ibak_' + randomBytes(32).toString('base64url');
    const [credential] = await db.insert(AgentCredentials_Table).values({
        userId: user.id, keyHash: createHash('sha256').update(key).digest('hex'),
        keyPrefix: key.slice(0, 16), scopes: ['ironbro:mcp'],
    }).returning({ id: AgentCredentials_Table.id });
    records.push({ userId: user.id, meatbagId: owner.id });
    return { meatbagId: owner.id, userId: user.id, credentialId: credential.id, key };
}

test('verified Meatbag OTP: anonymous start, locked one-time consumption and session rotation', async () => {
    const email = 'auth-' + randomBytes(5).toString('hex') + '@example.test';
    const owner = await createIdentity(email);
    const unknown = await beginEmailLogin('missing-' + randomBytes(5).toString('hex') + '@example.test');
    assert.equal(unknown.accepted, true, 'Unknown addresses get the same non-enumerating response');
    await assert.rejects(finishEmailOtp(unknown.challengeId, '00000000', 'login'));
    const started = await beginEmailLogin(email);
    const code = emails.at(-1)!;
    assert.match(code, /^[0-9]{8}$/);
    const wrong = code === '00000000' ? '11111111' : '00000000';
    await assert.rejects(finishEmailOtp(started.challengeId, wrong, 'login'));
    const [a, b] = await Promise.allSettled([
        finishEmailOtp(started.challengeId, code, 'login'),
        finishEmailOtp(started.challengeId, code, 'login'),
    ]);
    const results = [a, b];
    assert.equal(results.filter((r) => r.status === 'fulfilled').length, 1, 'OTP must be consumed once');
    const success = results.find((r): r is PromiseFulfilledResult<Awaited<ReturnType<typeof finishEmailOtp>>> =>
        r.status === 'fulfilled')!.value;
    const principal = await authenticateHuman(success.token);
    assert.equal(principal.meatbagId, owner.meatbagId);
    assert.equal((await ownerSnapshot(owner.meatbagId)).type, 'human');

    const stepup = await startEmailOtp(email, 'stepup', principal);
    const refreshed = await finishEmailOtp(stepup.challengeId, emails.at(-1)!, 'stepup', success.token);
    await assert.rejects(authenticateHuman(success.token), 'Rotated token must be revoked');
    await assert.rejects(finishEmailOtp(stepup.challengeId, emails.at(-1)!, 'stepup', success.token));

    const changed = await changePassword(refreshed.token, 'A truly different password 2026!');
    await assert.rejects(authenticateHuman(refreshed.token), 'Password changes revoke all sessions');
    const passwordSession = await signInWithPassword(email, 'A truly different password 2026!');
    assert.equal((await authenticateHuman(passwordSession.token)).meatbagId, owner.meatbagId);
    await assert.rejects(signInWithPassword(email, 'incorrect-password-2026'));
    await revokeSession(passwordSession.token);
    await assert.rejects(authenticateHuman(passwordSession.token), 'Logout is server-side');
    await revokeSession(changed.token);
});

test('agent credentials grant only own scoped web session and are invalidated by key revocation', async () => {
    const a = await createIdentity('agent-a-' + randomBytes(5).toString('hex') + '@example.test');
    const b = await createIdentity('agent-b-' + randomBytes(5).toString('hex') + '@example.test');
    const agent = await signInAgentKey(a.key);
    assert.equal((await authenticateAgentWeb(agent.token)).ironbroId, a.userId);
    assert.notEqual((await authenticateAgentWeb(agent.token)).ironbroId, b.userId);
    await assert.rejects(authenticateHuman(agent.token), 'Machine session cannot become a Meatbag');
    const server = express().use(express.json()).use(meatbagAuthRouter).use(agentWebRouter);
    const blocked = await supertest(server).get('/api/web/owner/me').set('authorization', 'Bearer ' + agent.token);
    assert.equal(blocked.status, 401);
    const blockedPassword = await supertest(server).post('/api/web/owner/password')
        .set('authorization', 'Bearer ' + agent.token)
        .send({ password: 'New secret passphrase 2026' });
    assert.equal(blockedPassword.status, 401, 'Agent must never modify owner password');
    const own = await supertest(server).get('/api/web/agent/me').set('authorization', 'Bearer ' + agent.token);
    assert.equal(own.status, 200);
    assert.equal(own.body.ironbroId, a.userId);
    const other = await supertest(server).get('/api/web/agent/me').set('authorization', 'Bearer ' + b.key);
    assert.equal(other.status, 401, 'Direct ibak bearer cannot be used as a scoped web session');
    await db.update(AgentCredentials_Table).set({ revokedAt: new Date() })
        .where(eq(AgentCredentials_Table.id, a.credentialId));
    await assert.rejects(authenticateAgentWeb(agent.token), 'Revoked key must invalidate derived session');
});
