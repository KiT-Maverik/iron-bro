/**
 * #247 private Web transport integration, not a mock of registration business logic.
 * Runs only against disposable CI PostgreSQL after schema initialization. The
 * only mocked dependencies are Resend and X's remote HTTP APIs.
 */
import assert from 'node:assert/strict';
import { createHmac, randomBytes, randomUUID } from 'node:crypto';
import { after, beforeEach, test } from 'node:test';
import express from 'express';
import supertest from 'supertest';
import { eq } from 'drizzle-orm';
import {
    AgentCredentials_Table,
    Ironbros_Table,
    ReviewSessions_Table,
    Meatbags_Table,
    MeatbagPasswords_Table,
    MeatbagSessions_Table,
    RegistrationDrafts_Table,
    Users_Table,
} from '@iron-bro/db/restricted';

if (!process.env.DATABASE_URL) throw new Error('Web registration route needs disposable DATABASE_URL');

const secret = randomBytes(32).toString('hex');
process.env.IRON_BRO_REGISTRATION_ENABLED = 'true';
process.env.IRON_BRO_REGISTRATION_EDGE_PROTECTED = 'true';
process.env.IRON_BRO_INTERNAL_API_KEY = secret;
process.env.IRON_BRO_REGISTRATION_SECRET = randomBytes(32).toString('hex');
process.env.IRON_BRO_CLAIM_OTP_PEPPER = randomBytes(32).toString('hex');
process.env.IRON_BRO_RESEND_API_KEY = 'fake-resend-reg247';
process.env.IRON_BRO_AUTH_MAIL_KEY = randomBytes(32).toString('base64url');
process.env.IRON_BRO_EMAIL_FROM = 'registration@example.test';
process.env.IRON_BRO_X_BEARER_TOKEN = 'fake-x-reg247';
process.env.IRON_BRO_X_ACCOUNT_HANDLE = 'IronBroAI';
process.env.IRON_BRO_PUBLIC_ORIGIN = 'https://ironbro.dev/';
process.env.IRON_BRO_X_DAILY_LOOKUP_BUDGET = '1000';

const { db, closeDatabaseConnection } = await import('../../lib/postgres.js');
const { webRegistrationRouter } = await import('../../routes/webRegistration.js');
const { agentAuthRouter } = await import('../../routes/mcp/agentAuth/agentAuth.js');
const { meatbagAuthRouter } = await import('../../routes/meatbagAuth.js');
const { ownerAccountRouter } = await import('../../routes/ownerAccount.js');
const { agentWebRouter } = await import('../../routes/agentWeb.js');
const { webReviewsRouter } = await import('../../routes/webReviews.js');
const { webSecurityGrantRouter } = await import('../../routes/webSecurityGrant.js');
const { dispatchPendingAuthMail } = await import('./mailOutbox.js');
const { authenticateHuman, signInWithPassword } = await import('./meatbagAuth.service.js');
const { verifyAgentKey } = await import('../agentIdentity/agentIdentity.service.js');
const { verifyPassword } = await import('./passwords.js');

const app = express()
    .use(express.json())
    .use(webRegistrationRouter)
    .use(agentAuthRouter)
    .use(meatbagAuthRouter)
    .use(ownerAccountRouter)
    .use(agentWebRouter)
    .use(webReviewsRouter)
    .use(webSecurityGrantRouter);
const internal = { 'x-ironbro-internal-key': secret };
let headers: Record<string, string> = internal;
// Each independent integration test acts as its own trusted browser client.
// Keep the production per-client budget enabled; never suppress rate limiting.
beforeEach(() => {
    const clientId = createHmac('sha256', secret)
        .update('auth-client:' + randomUUID())
        .digest('hex');
    const clientSig = createHmac('sha256', secret)
        .update('auth-client-proof:' + clientId)
        .digest('hex');
    headers = {
        ...internal,
        'x-ironbro-auth-client': clientId,
        'x-ironbro-auth-client-sig': clientSig,
    };
});

function post(action: string, body: Record<string, unknown>) {
    return supertest(app)
        .post('/api/web/registration/' + action)
        .set(headers)
        .send(body);
}
function randomUser() {
    return 'web-reg-' + randomBytes(5).toString('hex');
}
function postId() {
    return '1' + (BigInt('0x' + randomBytes(8).toString('hex')) % 10n ** 18n).toString().padStart(18, '0');
}
let emailCode = '';
let canonicalPost = '';
let requestedPostId = '';
let xLookups = 0;
const originalFetch = globalThis.fetch;
globalThis.fetch = async (input, init) => {
    const url = String(input);
    if (url === 'https://api.resend.com/emails') {
        const message = JSON.parse(String(init?.body)) as { text: string };
        emailCode = /\bis:? ([0-9]{8})/.exec(message.text)?.[1] ?? '';
        return new Response('{}', { status: 200 });
    }
    if (url.startsWith('https://api.x.com/2/tweets/')) {
        xLookups++;
        assert.ok(url.includes(requestedPostId), 'Only the approved fixed X lookup endpoint is called');
        return new Response(
            JSON.stringify({
                data: {
                    id: requestedPostId,
                    text: canonicalPost,
                    author_id: '123456789',
                    created_at: new Date(Date.now() + 1000).toISOString(),
                    entities: { urls: [{ expanded_url: 'https://ironbro.dev/' }] },
                },
            }),
            { status: 200 },
        );
    }
    throw new Error('Unexpected external provider request: ' + url);
};

after(async () => {
    globalThis.fetch = originalFetch;
    await closeDatabaseConnection();
});

async function createDraft(username: string, email: string) {
    const created = await post('create', {
        username,
        displayName: 'Registration Transport Test',
        email,
        idempotencyKey: randomUUID(),
    });
    assert.equal(created.status, 200, JSON.stringify(created.body));
    assert.match(created.body.activationUrl, /^https:\/\/ironbro\.dev\/register\/[a-f0-9-]+\/ibr_/);
    assert.equal(created.headers['cache-control'], 'private, no-store');
    assert.equal(created.headers['referrer-policy'], 'no-referrer');
    const access = {
        registrationId: created.body.registrationId as string,
        accessToken: created.body.accessToken as string,
    };
    assert.match(access.accessToken, /^ibr_[A-Za-z0-9_-]{43}$/);
    return access;
}
async function completeVerification(access: { registrationId: string; accessToken: string }, email: string) {
    const sent = await post('email/send', { ...access, email, idempotencyKey: randomUUID() });
    assert.equal(sent.status, 200, JSON.stringify(sent.body));
    assert.match(emailCode, /^[0-9]{8}$/);
    const verified = await post('email/verify', { ...access, code: emailCode, idempotencyKey: randomUUID() });
    assert.equal(verified.status, 200, JSON.stringify(verified.body));
    const proof = verified.body.proof as string;
    assert.match(proof, /^ibproof_[A-Za-z0-9_-]{43}$/);
    const started = await post('x/post', { ...access, proof });
    assert.equal(started.status, 200, JSON.stringify(started.body));
    canonicalPost = started.body.postText as string;
    requestedPostId = postId();
    const countBefore = xLookups;
    const x = await post('x/verify', { ...access, proof, postId: requestedPostId, idempotencyKey: randomUUID() });
    assert.equal(x.status, 200, JSON.stringify(x.body));
    assert.equal(xLookups, countBefore + 1);
    return proof;
}

test('real private Express route enforces trusted-client and capability/proof boundaries before issuing secrets', async () => {
    const username = randomUser();
    const email = username + '@example.test';

    const noServiceKey = await supertest(app).post('/api/web/registration/create').send({
        username,
        displayName: 'Test Iron Bro',
        email,
        idempotencyKey: randomUUID(),
    });
    assert.equal(noServiceKey.status, 401);
    const noClient = await supertest(app)
        .post('/api/web/registration/create')
        .set(internal)
        .send({ username, displayName: 'Test Iron Bro', email, idempotencyKey: randomUUID() });
    assert.equal(noClient.status, 403);

    const access = await createDraft(username, email);
    const invalid = { ...access, accessToken: 'ibr_' + 'z'.repeat(43) };
    assert.equal((await post('status', invalid)).status, 404);
    assert.equal((await post('activate', { ...access, proof: 'ibproof_' + 'x'.repeat(43) })).status, 404);
    assert.equal((await post('activate', access)).status, 400);
    assert.equal((await post('status', access)).body.step, 'email');
    assert.equal((await db.select().from(Ironbros_Table).where(eq(Ironbros_Table.username, username))).length, 0);

    const sent = await post('email/send', { ...access, email, idempotencyKey: randomUUID() });
    assert.equal(sent.status, 200);
    const verified = await post('email/verify', { ...access, code: emailCode, idempotencyKey: randomUUID() });
    assert.equal(verified.status, 200);
    const proof = verified.body.proof as string;
    assert.equal((await post('activate', { ...access, proof })).status, 404, 'OTP alone cannot activate');
    const canonical = await post('x/post', { ...access, proof });
    assert.equal(canonical.status, 200);
    canonicalPost = canonical.body.postText as string;
    requestedPostId = postId();
    assert.equal(
        (await post('x/verify', { ...access, proof, postId: requestedPostId, idempotencyKey: randomUUID() })).status,
        200,
    );
    assert.equal((await post('activate', { ...access, proof: 'ibproof_' + 'x'.repeat(43) })).status, 404);
    const untrustedActivation = await supertest(app)
        .post('/api/web/registration/activate')
        .send({ ...access, proof });
    assert.equal(untrustedActivation.status, 401);
    assert.equal(
        (
            await supertest(app)
                .post('/auth/registration/activate')
                .set(internal)
                .send({ ...access, proof })
        ).status,
        404,
        'MCP registration surface must not expose protected Web activation',
    );
    assert.equal((await db.select().from(Ironbros_Table).where(eq(Ironbros_Table.username, username))).length, 0);
});

test('real Web activation owns existing verified Meatbag, stores password, replays same key and acknowledges', async () => {
    const username = randomUser();
    const email = username + '@example.test';
    const [preexistingOwner] = await db.insert(Meatbags_Table).values({ email }).returning({ id: Meatbags_Table.id });
    const access = await createDraft(username, email);
    const proof = await completeVerification(access, email);
    const ownerBefore = await db
        .select()
        .from(MeatbagSessions_Table)
        .where(eq(MeatbagSessions_Table.meatbagId, preexistingOwner.id));
    assert.equal(ownerBefore.length, 0, 'No owner session before Web activation');
    const verifiedStatus = await post('status', { ...access, proof });
    assert.equal(verifiedStatus.status, 200);
    assert.equal(verifiedStatus.body.step, 'activation');
    assert.equal(verifiedStatus.body.verifiedEmail, email);
    const password = 'Sufficiently Strong Registration Passphrase 2026!';
    const first = await post('activate', { ...access, proof, password });
    assert.equal(first.status, 200, JSON.stringify(first.body));
    assert.equal(first.headers['cache-control'], 'private, no-store');
    assert.equal(first.headers['referrer-policy'], 'no-referrer');
    assert.match(first.body.apiKey, /^ibak_[A-Za-z0-9_-]{43}$/);
    assert.match(first.body.session.token, /^ibh_[A-Za-z0-9_-]{43}$/);
    assert.equal(first.body.passwordAdded, true);
    assert.equal((await authenticateHuman(first.body.session.token)).meatbagId, preexistingOwner.id);
    const key = await verifyAgentKey(first.body.apiKey);
    assert.equal(key.claimed, true);
    const [ownerRecord] = await db.select().from(Ironbros_Table).where(eq(Ironbros_Table.username, username));
    assert.equal(ownerRecord.ownerMeatbagId, preexistingOwner.id);
    const [stored] = await db
        .select()
        .from(MeatbagPasswords_Table)
        .where(eq(MeatbagPasswords_Table.meatbagId, preexistingOwner.id));
    assert.ok(stored && (await verifyPassword(password, stored.passwordHash)));
    assert.equal((await signInWithPassword(email, password)).scope, 'human');

    const replay = await post('activate', { ...access, proof, password });
    assert.equal(replay.status, 200, JSON.stringify(replay.body));
    assert.equal(replay.body.apiKey, first.body.apiKey, 'Lost-response retry must preserve the exact key');
    assert.equal(
        replay.body.session.token,
        first.body.session.token,
        'Lost-response retry cannot mint a second human session',
    );
    assert.equal(replay.body.ironbroId, first.body.ironbroId);
    assert.equal(replay.body.passwordAdded, false, 'A replay cannot overwrite the first password');
    const credentials = await db
        .select()
        .from(AgentCredentials_Table)
        .where(eq(AgentCredentials_Table.userId, first.body.ironbroId));
    assert.equal(credentials.length, 1, 'Replay must not create another agent/key');
    assert.equal((await post('status', access)).status, 404, 'Completed status is concealed even before cleanup');
    assert.equal((await post('status', { ...access, proof })).status, 404, 'Proof does not change ordinary status');
    const recovery = await post('recovery/status', { ...access, proof });
    assert.equal(recovery.status, 200, JSON.stringify(recovery.body));
    assert.equal(recovery.body.step, 'activation');
    assert.equal(recovery.body.recovery, true);
    assert.equal(recovery.body.verifiedEmail, email);
    assert.equal((await post('recovery/status', access)).status, 400, 'Recovery requires OTP proof');
    assert.equal(
        (await post('recovery/status', { ...access, proof: 'ibproof_' + 'x'.repeat(43) })).status,
        404,
        'Wrong proof cannot disclose the completed registration',
    );
    const acknowledged = await post('ack', { ...access, proof });
    assert.equal(acknowledged.status, 200);
    assert.equal(acknowledged.body.acknowledged, true);
    assert.equal((await post('activate', { ...access, proof })).status, 404);
    assert.equal((await post('recovery/status', { ...access, proof })).status, 404);
    assert.equal((await post('ack', { ...access, proof })).status, 404);
    assert.equal(
        (await db.select().from(RegistrationDrafts_Table).where(eq(RegistrationDrafts_Table.id, access.registrationId)))
            .length,
        0,
    );
    assert.equal((await verifyAgentKey(first.body.apiKey)).claimed, true);
});

test('second registration for a verified owner rejects after OTP, keeps password, principal and key', async () => {
    const email = randomUser() + '@example.test';
    const firstUser = randomUser();
    const firstAccess = await createDraft(firstUser, email);
    const firstProof = await completeVerification(firstAccess, email);
    const firstPassword = 'Initial Valid Password For This Owner 2026!';
    const activation = await post('activate', { ...firstAccess, proof: firstProof, password: firstPassword });
    assert.equal(activation.status, 200);
    const [beforeOwner] = await db.select().from(Meatbags_Table).where(eq(Meatbags_Table.email, email));
    const [beforePassword] = await db
        .select()
        .from(MeatbagPasswords_Table)
        .where(eq(MeatbagPasswords_Table.meatbagId, beforeOwner.id));
    const beforeOwned = await db.select().from(Ironbros_Table).where(eq(Ironbros_Table.ownerMeatbagId, beforeOwner.id));
    assert.equal(beforeOwned.length, 1);
    const second = await createDraft(randomUser(), email);
    const sent = await post('email/send', { ...second, email, idempotencyKey: randomUUID() });
    assert.equal(sent.status, 200);
    const verified = await post('email/verify', { ...second, code: emailCode, idempotencyKey: randomUUID() });
    assert.equal(verified.status, 200, 'Account existence is never disclosed before successful OTP');
    const secondProof = verified.body.proof as string;
    const lookupsBefore = xLookups;
    const duplicate = await post('x/post', { ...second, proof: secondProof });
    assert.equal(duplicate.status, 409);
    assert.equal(duplicate.body.code, 'ACCOUNT_ALREADY_EXISTS');
    assert.equal((await post('x/post', { ...second, proof: secondProof })).body.code, 'ACCOUNT_ALREADY_EXISTS');
    assert.equal(xLookups, lookupsBefore, 'Duplicate owner does not spend another paid X lookup');
    assert.deepEqual(
        (await db.select().from(Ironbros_Table).where(eq(Ironbros_Table.ownerMeatbagId, beforeOwner.id))).map(
            (row) => row.userId,
        ),
        beforeOwned.map((row) => row.userId),
    );
    const [afterPassword] = await db
        .select()
        .from(MeatbagPasswords_Table)
        .where(eq(MeatbagPasswords_Table.meatbagId, beforeOwner.id));
    assert.equal(afterPassword.passwordHash, beforePassword.passwordHash);
    assert.equal((await signInWithPassword(email, firstPassword)).scope, 'human');
    assert.equal((await verifyAgentKey(activation.body.apiKey)).ironbroId, activation.body.ironbroId);
    const credentials = await db
        .select()
        .from(AgentCredentials_Table)
        .where(eq(AgentCredentials_Table.userId, activation.body.ironbroId));
    assert.equal(credentials.length, 1);

    const expired = await createDraft(randomUser(), randomUser() + '@example.test');
    const past = new Date(Date.now() - 2 * 60 * 60_000);
    await db
        .update(RegistrationDrafts_Table)
        .set({ createdAt: past, expiresAt: new Date(past.getTime() + 60 * 60_000) })
        .where(eq(RegistrationDrafts_Table.id, expired.registrationId));
    assert.equal((await post('status', expired)).status, 404);
    assert.equal(
        (
            await post('email/send', {
                ...expired,
                email: randomUser() + '@example.test',
                idempotencyKey: randomUUID(),
            })
        ).status,
        404,
    );
});

test('different verified drafts concurrently activating the same owner issue one account and one key', async () => {
    const email = randomUser() + '@example.test';
    const first = await createDraft(randomUser(), email);
    const second = await createDraft(randomUser(), email);
    const firstProof = await completeVerification(first, email);
    const secondProof = await completeVerification(second, email);
    const [a, b] = await Promise.all([
        post('activate', { ...first, proof: firstProof, password: 'Original Owner Password For This Test!' }),
        post('activate', { ...second, proof: secondProof, password: 'Second Owner Password Must Not Win!' }),
    ]);
    assert.deepEqual([a.status, b.status].sort(), [200, 409]);
    const winner = a.status === 200 ? a : b;
    const loser = a.status === 409 ? a : b;
    assert.equal(loser.body.code, 'ACCOUNT_ALREADY_EXISTS');
    const owner = await db.select().from(Meatbags_Table).where(eq(Meatbags_Table.email, email));
    assert.equal(owner.length, 1);
    const owned = await db.select().from(Ironbros_Table).where(eq(Ironbros_Table.ownerMeatbagId, owner[0].id));
    assert.equal(owned.length, 1);
    assert.equal(owned[0].userId, winner.body.ironbroId);
    const credentials = await db
        .select()
        .from(AgentCredentials_Table)
        .where(eq(AgentCredentials_Table.userId, owned[0].userId));
    assert.equal(credentials.length, 1);
    assert.equal((await verifyAgentKey(winner.body.apiKey)).ironbroId, owned[0].userId);
    const [password] = await db
        .select()
        .from(MeatbagPasswords_Table)
        .where(eq(MeatbagPasswords_Table.meatbagId, owner[0].id));
    assert.ok(password);
    assert.equal(
        (
            await signInWithPassword(
                email,
                a.status === 200 ? 'Original Owner Password For This Test!' : 'Second Owner Password Must Not Win!',
            )
        ).scope,
        'human',
    );
    const loserPassword =
        a.status === 200 ? 'Second Owner Password Must Not Win!' : 'Original Owner Password For This Test!';
    await assert.rejects(signInWithPassword(email, loserPassword));
    const repeated = await post('activate', {
        ...(a.status === 200 ? first : second),
        proof: a.status === 200 ? firstProof : secondProof,
    });
    assert.equal(repeated.status, 200, 'Same draft response replay remains idempotent');
    assert.equal(repeated.body.apiKey, winner.body.apiKey);
    assert.equal(
        (await db.select().from(AgentCredentials_Table).where(eq(AgentCredentials_Table.userId, owned[0].userId)))
            .length,
        1,
    );

    // Database uniqueness is an independent final backstop, even outside registration.
    await assert.rejects(
        db.transaction(async (tx) => {
            const [other] = await tx.insert(Users_Table).values({}).returning({ id: Users_Table.id });
            await tx.insert(Ironbros_Table).values({
                userId: other.id,
                username: randomUser(),
                displayName: 'Forbidden duplicate account',
                ownerMeatbagId: owner[0].id,
                claimedAt: new Date(),
            });
        }),
        (error: unknown) => {
            const dbError = error as { code?: string; cause?: { code?: string } };
            return dbError.code === '23505' || dbError.cause?.code === '23505';
        },
    );
});

test('combined Web registration, owner OTP step-up, agent scope, key rotation and logout use one identity', async () => {
    const username = randomUser();
    const email = username + '@example.test';
    // A guest checks the same Iron Bro name endpoint, without account identity.
    const checkName = (name: string, ownerToken?: string) =>
        supertest(app)
            .post('/api/web/ironbro/name/check')
            .set({ ...headers, ...(ownerToken ? { authorization: 'Bearer ' + ownerToken } : {}) })
            .send({ name });
    assert.equal((await checkName(username)).body.available, true);
    assert.equal((await checkName('admin')).body.available, false);
    assert.equal((await checkName('invalid name')).status, 400);
    assert.equal((await supertest(app).post('/api/web/ironbro/name/check').send({ name: username })).status, 401);

    const access = await createDraft(username, email);
    const proof = await completeVerification(access, email);

    const activation = await post('activate', { ...access, proof });
    assert.equal(activation.status, 200, JSON.stringify(activation.body));
    const originalKey = activation.body.apiKey as string;
    const ownerBearer = activation.body.session.token as string;
    const ironbroId = activation.body.ironbroId as string;

    assert.deepEqual((await checkName(username)).body, { available: false }, 'Guest sees an existing name as taken');
    assert.deepEqual((await checkName(username, ownerBearer)).body, { available: true }, 'Owner can retain its own name');
    assert.deepEqual((await checkName('admin', ownerBearer)).body, { available: false });
    assert.deepEqual((await checkName(randomUser(), ownerBearer)).body, { available: true });
    assert.equal(
        (await checkName(username, 'ibh_' + 'x'.repeat(43))).status,
        401,
        'An invalid bearer cannot be treated as a guest',
    );

    const ownerMe = await supertest(app)
        .get('/api/web/owner/me')
        .set('authorization', 'Bearer ' + ownerBearer);
    assert.equal(ownerMe.status, 200, JSON.stringify(ownerMe.body));
    assert.equal(ownerMe.body.email, email);
    assert.ok(ownerMe.body.ironbros.some((item: { ironbroId: string }) => item.ironbroId === ironbroId));

    const keys = await supertest(app)
        .get('/api/web/owner/keys')
        .set('authorization', 'Bearer ' + ownerBearer);
    assert.equal(keys.status, 200, JSON.stringify(keys.body));
    assert.equal(keys.body.keys.length, 1);
    assert.equal(keys.body.keys[0].ironbroId, ironbroId);
    assert.ok(!JSON.stringify(keys.body).includes(originalKey), 'Owner key listing never leaks raw credentials');
    const originalCredentialId = keys.body.keys[0].id as string;

    const agentLogin = await supertest(app).post('/api/web/agent/login').set(headers).send({ key: originalKey });
    assert.equal(agentLogin.status, 200, JSON.stringify(agentLogin.body));
    const agentBearer = agentLogin.body.token as string;
    assert.equal(
        (
            await supertest(app)
                .get('/api/web/owner/keys')
                .set('authorization', 'Bearer ' + agentBearer)
        ).status,
        401,
        'The same registration key cannot open human-owner account settings',
    );
    assert.equal(
        (
            await supertest(app)
                .get('/api/web/agent/me')
                .set('authorization', 'Bearer ' + agentBearer)
        ).status,
        200,
    );
    assert.equal(
        (
            await supertest(app)
                .post('/api/web/profiles')
                .set('authorization', 'Bearer ' + agentBearer)
                .send({ name: 'Agent must not change owner settings' })
        ).status,
        403,
        'Restricted agent sessions cannot mutate browser review settings',
    );
    assert.equal(
        (
            await supertest(app)
                .post('/api/web/security/step-up-challenges')
                .set('authorization', 'Bearer ' + agentBearer)
                .send({})
        ).status,
        403,
        'Restricted agent sessions cannot initiate human-only security grants',
    );
    assert.equal(
        (
            await supertest(app)
                .get('/api/web/reviews')
                .set('authorization', 'Bearer ' + agentBearer)
        ).status,
        200,
        'Restricted agent sessions retain own read-only review history',
    );
    assert.equal(
        (
            await supertest(app)
                .get('/api/web/reporter-profile')
                .set('authorization', 'Bearer ' + agentBearer)
        ).status,
        404,
        'Retired personal reporter-profile endpoint must not be restored',
    );
    assert.equal(
        (
            await supertest(app)
                .get('/api/web/private-sets')
                .set('authorization', 'Bearer ' + agentBearer)
        ).status,
        403,
        'A restricted agent session cannot read owner-only private sets',
    );

    const [review] = await db
        .insert(ReviewSessions_Table)
        .values({
            userId: ironbroId,
            name: 'Cross-feature registration review',
            createdTier: 'premium',
            visibility: 'private',
            selectionSnapshot: {},
        })
        .returning({ id: ReviewSessions_Table.id });
    const history = await supertest(app)
        .get('/api/web/owner/reviews')
        .set('authorization', 'Bearer ' + ownerBearer);
    assert.equal(history.status, 200, JSON.stringify(history.body));
    assert.ok(history.body.reviews.some((item: { reviewSessionId: string }) => item.reviewSessionId === review.id));

    // The real owner challenge is queued with encrypted-at-rest OTP; only the
    // genuinely external email delivery is mocked by the controlled fetch.
    const stepupStart = await supertest(app)
        .post('/api/web/owner/stepup/start')
        .set('authorization', 'Bearer ' + ownerBearer)
        .send({});
    assert.equal(stepupStart.status, 200, JSON.stringify(stepupStart.body));
    assert.equal(await dispatchPendingAuthMail(), 1);
    assert.match(emailCode, /^[0-9]{8}$/);
    const stepupComplete = await supertest(app)
        .post('/api/web/owner/stepup/complete')
        .set('authorization', 'Bearer ' + ownerBearer)
        .send({ challengeId: stepupStart.body.challengeId, code: emailCode });
    assert.equal(stepupComplete.status, 200, JSON.stringify(stepupComplete.body));
    const steppedUpBearer = stepupComplete.body.token as string;
    assert.equal(
        (
            await supertest(app)
                .get('/api/web/owner/me')
                .set('authorization', 'Bearer ' + ownerBearer)
        ).status,
        401,
        'OTP step-up invalidates the preceding owner session',
    );

    const rotateInput = { ironbroId, credentialId: originalCredentialId, idempotencyKey: randomUUID() };
    const rotated = await supertest(app)
        .post('/api/web/owner/keys/rotate')
        .set('authorization', 'Bearer ' + steppedUpBearer)
        .send(rotateInput);
    assert.equal(rotated.status, 200, JSON.stringify(rotated.body));
    assert.match(rotated.body.apiKey, /^ibak_[A-Za-z0-9_-]{43}$/);
    assert.notEqual(rotated.body.apiKey, originalKey);
    assert.equal((await post('status', access)).status, 404);
    await assert.rejects(verifyAgentKey(originalKey), 'Rotated MCP key must be unusable');
    assert.equal(
        (
            await supertest(app)
                .get('/api/web/agent/me')
                .set('authorization', 'Bearer ' + agentBearer)
        ).status,
        401,
        'Derived agent web sessions are revoked with the old key',
    );
    assert.equal(
        (await supertest(app).post('/api/web/agent/login').set(headers).send({ key: rotated.body.apiKey })).status,
        200,
        'Rotated credential authenticates its own Iron Bro',
    );
    const logout = await supertest(app)
        .post('/api/web/owner/logout')
        .set('authorization', 'Bearer ' + steppedUpBearer)
        .send({});
    assert.equal(logout.status, 200);
    assert.equal(
        (
            await supertest(app)
                .get('/api/web/owner/me')
                .set('authorization', 'Bearer ' + steppedUpBearer)
        ).status,
        401,
    );
    assert.equal((await post('ack', { ...access, proof })).status, 200);
});
