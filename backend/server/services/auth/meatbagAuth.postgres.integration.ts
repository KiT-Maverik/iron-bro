import assert from 'node:assert/strict';
import { createHash, createHmac, randomBytes } from 'node:crypto';
import { after, test } from 'node:test';
import express from 'express';
import supertest from 'supertest';
import { eq } from 'drizzle-orm';
import {
    AgentCredentials_Table,
    Ironbros_Table,
    Meatbags_Table,
    MeatbagAuthMailOutbox_Table,
    MeatbagLoginOtps_Table,
    MeatbagSessions_Table,
    ReviewSessions_Table,
    Users_Table,
} from '@iron-bro/db/restricted';
import { closeDatabaseConnection, db } from '../../lib/postgres.js';
import {
    authenticateAgentWeb,
    authenticateHuman,
    beginAccountEmailChange,
    completeAccountEmailChange,
    beginEmailLogin,
    changePassword,
    finishEmailOtp,
    ownerSnapshot,
    revokeSession,
    requireRecentOwnerStepup,
    runOwnerSuperuserOperation,
    activeSuperuserExpiry,
    signInAgentKey,
    signInWithPassword,
    startEmailOtp,
} from './meatbagAuth.service.js';
import { agentWebRouter } from '../../routes/agentWeb.js';
import { dispatchPendingAuthMail } from './mailOutbox.js';
import { meatbagAuthRouter } from '../../routes/meatbagAuth.js';

if (!process.env.DATABASE_URL) throw new Error('Auth integration requires disposable DATABASE_URL');
process.env.IRON_BRO_CLAIM_OTP_PEPPER = randomBytes(32).toString('hex');
process.env.IRON_BRO_RESEND_API_KEY = 'fake-resend';
process.env.IRON_BRO_EMAIL_FROM = 'ironbro@example.test';
process.env.IRON_BRO_AUTH_MAIL_KEY = randomBytes(32).toString('base64url');
process.env.IRON_BRO_INTERNAL_API_KEY = randomBytes(32).toString('hex');

const emails: string[] = [];
let providerResponse = 200;
const originalFetch = globalThis.fetch;
globalThis.fetch = async (input, init) => {
    if (String(input) !== 'https://api.resend.com/emails') throw new Error('Unexpected external call');
    const message = JSON.parse(String(init?.body)) as { text: string };
    const otp = /code is ([0-9]{8})/.exec(message.text)?.[1] ?? '';
    emails.push(otp);
    return new Response('{}', { status: providerResponse });
};
const records: { userId: string; meatbagId: string }[] = [];
after(async () => {
    globalThis.fetch = originalFetch;
    for (const record of records.reverse()) {
        await db.delete(ReviewSessions_Table).where(eq(ReviewSessions_Table.userId, record.userId));
        await db.delete(Ironbros_Table).where(eq(Ironbros_Table.userId, record.userId));
        await db.delete(Users_Table).where(eq(Users_Table.id, record.userId));
        await db.delete(Meatbags_Table).where(eq(Meatbags_Table.id, record.meatbagId));
    }
    await closeDatabaseConnection();
});

async function createIdentity(email: string) {
    const [owner] = await db.insert(Meatbags_Table).values({ email }).returning({ id: Meatbags_Table.id });
    const [user] = await db.insert(Users_Table).values({}).returning({ id: Users_Table.id });
    const alias = 'auth-' + randomBytes(5).toString('hex');
    await db.insert(Ironbros_Table).values({
        userId: user.id,
        alias,
        displayName: 'Auth Test',
        ownerMeatbagId: owner.id,
        claimedAt: new Date(),
    });
    const key = 'ibak_' + randomBytes(32).toString('base64url');
    const [credential] = await db
        .insert(AgentCredentials_Table)
        .values({
            userId: user.id,
            keyHash: createHash('sha256').update(key).digest('hex'),
            keyPrefix: key.slice(0, 16),
            scopes: ['ironbro:mcp'],
        })
        .returning({ id: AgentCredentials_Table.id });
    records.push({ userId: user.id, meatbagId: owner.id });
    return { meatbagId: owner.id, userId: user.id, credentialId: credential.id, key };
}

test('verified Meatbag OTP: anonymous start, locked one-time consumption and session rotation', async () => {
    const email = 'auth-' + randomBytes(5).toString('hex') + '@example.test';
    const owner = await createIdentity(email);
    const unknown = await beginEmailLogin('missing-' + randomBytes(5).toString('hex') + '@example.test');
    assert.equal(unknown.accepted, true, 'Unknown addresses get the same non-enumerating response');
    await assert.rejects(finishEmailOtp(unknown.challengeId, '00000000', 'login'));
    const beforeDelivery = emails.length;
    const started = await beginEmailLogin(email);
    assert.equal(emails.length, beforeDelivery, 'Existing and unknown email HTTP paths do not call provider');
    assert.equal(await dispatchPendingAuthMail(), 1);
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
    const success = results.find(
        (r): r is PromiseFulfilledResult<Awaited<ReturnType<typeof finishEmailOtp>>> => r.status === 'fulfilled',
    )!.value;
    const principal = await authenticateHuman(success.token);
    assert.equal(principal.meatbagId, owner.meatbagId);
    assert.equal(principal.stepupAt, null, 'Ordinary email login does not grant five-minute superuser privileges');
    assert.deepEqual(principal.stepupScopes, []);
    assert.throws(() => requireRecentOwnerStepup(principal, 'password:change'), /Confirm control/);
    assert.equal((await ownerSnapshot(owner.meatbagId)).type, 'human');

    const stepup = await startEmailOtp(email, 'stepup', principal, ['password:change']);
    assert.equal(await dispatchPendingAuthMail(), 1);
    const refreshed = await finishEmailOtp(stepup.challengeId, emails.at(-1)!, 'stepup', success.token);
    const elevated = await authenticateHuman(refreshed.token);
    assert.deepEqual(elevated.stepupScopes, ['password:change']);
    assert.doesNotThrow(() => requireRecentOwnerStepup(elevated, 'password:change'));
    assert.throws(() => requireRecentOwnerStepup(elevated, 'api-key:manage'), /Confirm control/);
    assert.ok(elevated.stepupAt);
    assert.equal(
        (
            await db
                .select({ scopes: MeatbagSessions_Table.stepupScopes })
                .from(MeatbagSessions_Table)
                .where(eq(MeatbagSessions_Table.id, elevated.sessionId))
        )[0]?.scopes[0],
        'password:change',
    );
    await assert.rejects(authenticateHuman(success.token), 'Rotated token must be revoked');
    await assert.rejects(finishEmailOtp(stepup.challengeId, emails.at(-1)!, 'stepup', success.token));

    const changed = await changePassword(refreshed.token, '', 'A truly different password 2026!');
    await assert.rejects(authenticateHuman(refreshed.token), 'Password changes revoke all sessions');
    const passwordSession = await signInWithPassword(email, 'A truly different password 2026!');
    assert.equal((await authenticateHuman(passwordSession.token)).meatbagId, owner.meatbagId);
    await assert.rejects(signInWithPassword(email, 'incorrect-password-2026'));
    await revokeSession(passwordSession.token);
    await assert.rejects(authenticateHuman(passwordSession.token), 'Logout is server-side');
    await revokeSession(changed.token);
});

test('account email change is bound to owner step-up, destination and a single-use OTP', async () => {
    const oldEmail = 'old-' + randomBytes(5).toString('hex') + '@example.test';
    const newEmail = 'new-' + randomBytes(5).toString('hex') + '@example.test';
    const owner = await createIdentity(oldEmail);
    const login = await beginEmailLogin(oldEmail);
    await dispatchPendingAuthMail();
    const signedIn = await finishEmailOtp(login.challengeId, emails.at(-1)!, 'login');
    await assert.rejects(beginAccountEmailChange(signedIn.token, newEmail));
    const start = await startEmailOtp(oldEmail, 'stepup', await authenticateHuman(signedIn.token), ['email:change']);
    await dispatchPendingAuthMail();
    const elevated = await finishEmailOtp(start.challengeId, emails.at(-1)!, 'stepup', signedIn.token);
    const requested = await beginAccountEmailChange(elevated.token, newEmail);
    assert.equal(await dispatchPendingAuthMail(), 1);
    const code = emails.at(-1)!;
    await assert.rejects(completeAccountEmailChange(elevated.token, oldEmail, requested.challengeId, code));
    await assert.rejects(
        completeAccountEmailChange(
            elevated.token,
            newEmail,
            requested.challengeId,
            code === '99999999' ? '00000000' : '99999999',
        ),
    );
    const complete = await completeAccountEmailChange(elevated.token, newEmail, requested.challengeId, code);
    assert.equal((await ownerSnapshot(owner.meatbagId)).email, newEmail);
    await assert.rejects(authenticateHuman(elevated.token), 'Rotated token must be revoked');
    await assert.rejects(completeAccountEmailChange(complete.token, newEmail, requested.challengeId, code));
    await assert.rejects(signInWithPassword(oldEmail, 'unused password'));
    const newLogin = await beginEmailLogin(newEmail);
    await dispatchPendingAuthMail();
    const verifiedNew = await finishEmailOtp(newLogin.challengeId, emails.at(-1)!, 'login');
    assert.equal((await authenticateHuman(verifiedNew.token)).meatbagId, owner.meatbagId);
});

test('invalid and expired OTP, five-attempt lockout, and independent client budgets', async () => {
    const addr = 'attempts-' + randomBytes(5).toString('hex') + '@example.test';
    await createIdentity(addr);
    const challenge = await beginEmailLogin(addr);
    assert.equal(await dispatchPendingAuthMail(), 1);
    const correct = emails.at(-1)!;
    const wrong = correct === '00000000' ? '11111111' : '00000000';
    for (let i = 0; i < 5; i++) await assert.rejects(finishEmailOtp(challenge.challengeId, wrong, 'login'));
    await assert.rejects(
        finishEmailOtp(challenge.challengeId, correct, 'login'),
        'Five failed attempts must prevent even a later correct code',
    );
    const expired = await beginEmailLogin(addr);
    await db
        .update(MeatbagLoginOtps_Table)
        .set({ expiresAt: new Date(0) })
        .where(eq(MeatbagLoginOtps_Table.id, expired.challengeId));
    await assert.rejects(finishEmailOtp(expired.challengeId, '00000000', 'login'));

    const newAddr = 'unknown-' + randomBytes(6).toString('hex') + '@example.test';
    const server = express().use(express.json()).use(meatbagAuthRouter);
    const withoutAttestation = await supertest(server)
        .post('/api/web/owner/login/email/start')
        .send({ email: newAddr });
    assert.equal(withoutAttestation.status, 403);
    const secret = process.env.IRON_BRO_INTERNAL_API_KEY!;
    const id = createHmac('sha256', secret).update('auth-client:203.0.113.42').digest('hex');
    const sig = createHmac('sha256', secret)
        .update('auth-client-proof:' + id)
        .digest('hex');
    const result = await supertest(server)
        .post('/api/web/owner/login/email/start')
        .set('x-ironbro-auth-client', id)
        .set('x-ironbro-auth-client-sig', sig)
        .send({ email: newAddr });
    assert.equal(result.status, 200);
    assert.equal(result.body.accepted, true);
});

test('Resend outage and unknown email are not visible during OTP request', async () => {
    const address = 'outage-' + randomBytes(5).toString('hex') + '@example.test';
    await createIdentity(address);
    const unknownAddress = 'unknown-' + randomBytes(5).toString('hex') + '@example.test';
    const before = emails.length;
    const [known, unknown] = await Promise.all([beginEmailLogin(address), beginEmailLogin(unknownAddress)]);
    assert.equal(known.accepted, unknown.accepted);
    assert.equal(emails.length, before, 'Neither start request must call mail provider');
    providerResponse = 503;
    assert.equal(await dispatchPendingAuthMail(), 1);
    const [failed] = await db
        .select()
        .from(MeatbagAuthMailOutbox_Table)
        .where(eq(MeatbagAuthMailOutbox_Table.challengeId, known.challengeId));
    assert.equal(failed.attempts, 1);
    assert.equal(failed.sentAt, null);
    await db
        .update(MeatbagAuthMailOutbox_Table)
        .set({ nextAttemptAt: new Date(0), leaseUntil: new Date(0) })
        .where(eq(MeatbagAuthMailOutbox_Table.challengeId, known.challengeId));
    providerResponse = 200;
    assert.equal(await dispatchPendingAuthMail(), 1);
    const [delivered] = await db
        .select()
        .from(MeatbagAuthMailOutbox_Table)
        .where(eq(MeatbagAuthMailOutbox_Table.challengeId, known.challengeId));
    assert.ok(delivered.sentAt);
    assert.equal(await dispatchPendingAuthMail(), 0, 'Unknown email cannot generate outbound mail');
});

test('agent credentials grant only own scoped web session and are invalidated by key revocation', async () => {
    const a = await createIdentity('agent-a-' + randomBytes(5).toString('hex') + '@example.test');
    const b = await createIdentity('agent-b-' + randomBytes(5).toString('hex') + '@example.test');
    const [foreignReview] = await db
        .insert(ReviewSessions_Table)
        .values({
            userId: b.userId,
            name: 'Foreign private review',
            createdTier: 'premium',
            visibility: 'private',
            selectionSnapshot: {},
        })
        .returning({ id: ReviewSessions_Table.id });
    const agent = await signInAgentKey(a.key);
    assert.equal((await authenticateAgentWeb(agent.token)).ironbroId, a.userId);
    assert.notEqual((await authenticateAgentWeb(agent.token)).ironbroId, b.userId);
    await assert.rejects(authenticateHuman(agent.token), 'Machine session cannot become a Meatbag');
    const server = express().use(express.json()).use(meatbagAuthRouter).use(agentWebRouter);
    const blocked = await supertest(server)
        .get('/api/web/owner/me')
        .set('authorization', 'Bearer ' + agent.token);
    assert.equal(blocked.status, 401);
    const blockedPassword = await supertest(server)
        .post('/api/web/owner/password')
        .set('authorization', 'Bearer ' + agent.token)
        .send({ password: 'New secret passphrase 2026' });
    assert.equal(blockedPassword.status, 401, 'Agent must never modify owner password');
    const own = await supertest(server)
        .get('/api/web/agent/me')
        .set('authorization', 'Bearer ' + agent.token);
    assert.equal(own.status, 200);
    assert.equal(own.body.ironbroId, a.userId);
    const ownList = await supertest(server)
        .get('/api/web/agent/reviews')
        .set('authorization', 'Bearer ' + agent.token);
    assert.equal(ownList.status, 200);
    assert.ok(!JSON.stringify(ownList.body).includes('Foreign private review'));
    const stolenDetail = await supertest(server)
        .get('/api/web/agent/reviews/' + foreignReview.id)
        .set('authorization', 'Bearer ' + agent.token);
    assert.equal(stolenDetail.status, 404, 'Foreign review IDs must be denied on backend route');
    const other = await supertest(server)
        .get('/api/web/agent/me')
        .set('authorization', 'Bearer ' + b.key);
    assert.equal(other.status, 401, 'Direct ibak bearer cannot be used as a scoped web session');
    await db
        .update(AgentCredentials_Table)
        .set({ revokedAt: new Date() })
        .where(eq(AgentCredentials_Table.id, a.credentialId));
    await assert.rejects(authenticateAgentWeb(agent.token), 'Revoked key must invalidate derived session');
});

test('expired human bearer never authorizes even if its digest remains in DB', async () => {
    const address = 'expiry-' + randomBytes(5).toString('hex') + '@example.test';
    await createIdentity(address);
    const challenge = await beginEmailLogin(address);
    assert.equal(await dispatchPendingAuthMail(), 1);
    const session = await finishEmailOtp(challenge.challengeId, emails.at(-1)!, 'login');
    await db
        .update(MeatbagSessions_Table)
        .set({ expiresAt: new Date(0) })
        .where(eq(MeatbagSessions_Table.tokenHash, createHash('sha256').update(session.token).digest('hex')));
    await assert.rejects(authenticateHuman(session.token));
});

test('one-time step-up stores OTP preference, consumes each scope once and preserves human login', async () => {
    const email = 'auto-revoke-' + randomBytes(5).toString('hex') + '@example.test';
    const identity = await createIdentity(email);
    const login = await beginEmailLogin(email);
    assert.equal(await dispatchPendingAuthMail(), 1);
    const ordinary = await finishEmailOtp(login.challengeId, emails.at(-1)!, 'login');
    const principal = await authenticateHuman(ordinary.token);
    const requested = await startEmailOtp(email, 'stepup', principal, ['api-key:manage', 'reviews:safeguards'], true);
    const [otp] = await db
        .select({ singleUse: MeatbagLoginOtps_Table.singleUse })
        .from(MeatbagLoginOtps_Table)
        .where(eq(MeatbagLoginOtps_Table.id, requested.challengeId));
    assert.equal(otp?.singleUse, true, 'The selected mode must be bound to the OTP challenge');
    assert.equal(await dispatchPendingAuthMail(), 1);
    const elevated = await finishEmailOtp(requested.challengeId, emails.at(-1)!, 'stepup', ordinary.token);
    const first = await authenticateHuman(elevated.token);
    assert.equal(first.meatbagId, identity.meatbagId);
    assert.deepEqual(first.stepupScopes, ['api-key:manage', 'reviews:safeguards']);
    const [session] = await db
        .select({ singleUse: MeatbagSessions_Table.singleUse })
        .from(MeatbagSessions_Table)
        .where(eq(MeatbagSessions_Table.id, first.sessionId));
    assert.equal(session?.singleUse, true);

    await assert.rejects(
        runOwnerSuperuserOperation(elevated.token, 'api-key:manage', async () => {
            throw new Error('A failed mutation must roll back the reserved permission');
        }),
        /A failed mutation/,
    );
    assert.deepEqual((await authenticateHuman(elevated.token)).stepupScopes, first.stepupScopes);

    const results = await Promise.allSettled([
        runOwnerSuperuserOperation(elevated.token, 'api-key:manage', async () => ({ result: 'first' })),
        runOwnerSuperuserOperation(elevated.token, 'api-key:manage', async () => ({ result: 'second' })),
    ]);
    assert.equal(
        results.filter((r) => r.status === 'fulfilled').length,
        1,
        'Concurrent attempts cannot reuse one permission',
    );
    const remaining = await authenticateHuman(elevated.token);
    assert.deepEqual(remaining.stepupScopes, ['reviews:safeguards']);
    assert.ok(activeSuperuserExpiry(remaining));

    await runOwnerSuperuserOperation(elevated.token, 'reviews:safeguards', async () => ({ result: true }));
    const consumed = await authenticateHuman(elevated.token);
    assert.deepEqual(consumed.stepupScopes, []);
    assert.equal(activeSuperuserExpiry(consumed), null, 'An empty scope array revokes elevation without signing out');
    assert.throws(() => requireRecentOwnerStepup(consumed, 'reviews:safeguards'));
    await assert.rejects(runOwnerSuperuserOperation(elevated.token, 'reviews:safeguards', async () => ({ result: true })));
});
