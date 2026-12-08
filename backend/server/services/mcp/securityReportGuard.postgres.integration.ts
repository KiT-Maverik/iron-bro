import assert from 'node:assert/strict';
import { generateKeyPairSync, randomBytes, randomUUID, sign } from 'node:crypto';
import { after, before, test } from 'node:test';
import { and, eq } from 'drizzle-orm';
import supertest from 'supertest';
import {
    Users_Table,
    ReporterProfiles_Table,
    Signals_Table,
    SignalDeliveries_Table,
    ReviewChecks_Table,
    SignalStatistics_Table,
} from '@iron-bro/db/restricted';
import { closeDatabaseConnection, db } from '../../lib/postgres.js';
import { createApp } from '../../app.js';
import { saveReport } from './mcp.service.js';
import { createSecurityGrant } from '../security/securityGrant.service.js';
import { issueWebLoginCode, exchangeWebLoginCode } from '../webReviewAuth.service.js';
import { issueSecurityGrant, verifySecurityGrant } from '../security/securityReportJwt.js';

if (!process.env.DATABASE_URL) throw new Error('Postgres required for security report integration');

const key = randomBytes(32).toString('base64url');
const oidcIssuer = 'https://owner-reauth.example.test';
const oidcClientId = 'iron-bro-step-up-integration';
const { publicKey: oidcPublicKey, privateKey: oidcPrivateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });
const makeIdToken = (nonce: string, subject: string, overrides: Record<string, unknown> = {}) => {
    const now = Math.floor(Date.now() / 1000);
    const header = Buffer.from(JSON.stringify({ typ: 'JWT', alg: 'RS256', kid: 'integration-key' })).toString(
        'base64url',
    );
    const claims = Buffer.from(
        JSON.stringify({
            iss: oidcIssuer,
            sub: subject,
            aud: oidcClientId,
            nonce,
            auth_time: now,
            iat: now,
            exp: now + 180,
            ...overrides,
        }),
    ).toString('base64url');
    const input = header + '.' + claims;
    return input + '.' + sign('RSA-SHA256', Buffer.from(input), oidcPrivateKey).toString('base64url');
};
let owner: string;
let ownerSubject: string;
let stranger: string;
let anonymous: string;
let securityBlocked: string;
let securityWithheld: string;
let ordinary: string;
let requestId: string;
const context = { languages: [], frameworks: [], runtimes: [], ecosystems: [], tools: [], agentEnvironments: [] };
const checked = (signalId: string) => ({
    signalId,
    checkStatus: 'checked' as const,
    finding: 'not-found' as const,
    userVerdict: 'skipped' as const,
    agentSuggestedVerdict: 'not-applicable' as const,
    fixStatus: 'skipped' as const,
    signalFeedback: 'not-evaluated' as const,
});
const withheld = (signalId: string) => ({
    signalId,
    checkStatus: 'withheld' as const,
    finding: 'withheld' as const,
    userVerdict: 'withheld' as const,
    agentSuggestedVerdict: 'withheld' as const,
    fixStatus: 'withheld' as const,
    signalFeedback: 'not-evaluated' as const,
});
const addDelivery = async (userId: string, signalIds: string[]) => {
    const [d] = await db
        .insert(SignalDeliveries_Table)
        .values({
            userId,
            isPremium: true, // Isolate multiple pending delivery scopes in this security integration fixture.
            idempotencyKey: randomUUID(),
            issuanceFingerprint: randomBytes(32).toString('hex'),
        })
        .returning({ id: SignalDeliveries_Table.id });
    assert.ok(d);
    await db.insert(ReviewChecks_Table).values(
        signalIds.map((signalId) => ({
            signalDeliveryId: d.id,
            signalId,
        })),
    );
    return d.id;
};
before(async () => {
    process.env.IRON_BRO_SECURITY_JWT_KEYS = JSON.stringify({ integration: key });
    process.env.IRON_BRO_SECURITY_JWT_ACTIVE_KID = 'integration';
    process.env.IRON_BRO_STEPUP_CHALLENGE_KEY = randomBytes(32).toString('base64url');
    process.env.IRON_BRO_STEPUP_OIDC_ISSUER = oidcIssuer;
    process.env.IRON_BRO_STEPUP_OIDC_CLIENT_ID = oidcClientId;
    process.env.IRON_BRO_STEPUP_OIDC_JWKS_JSON = JSON.stringify({
        keys: [{ ...oidcPublicKey.export({ format: 'jwk' }), kid: 'integration-key', use: 'sig', alg: 'RS256' }],
    });
    const users = await db
        .insert(Users_Table)
        .values([0, 1, 2].map(() => ({ authIssuer: oidcIssuer, authSubject: randomUUID() })))
        .returning({ id: Users_Table.id });
    assert.equal(users.length, 3);
    [owner, stranger, anonymous] = users.map((user) => user.id);
    const [ownerUser] = await db
        .select({ authSubject: Users_Table.authSubject })
        .from(Users_Table)
        .where(eq(Users_Table.id, owner))
        .limit(1);
    assert.ok(ownerUser);
    ownerSubject = ownerUser.authSubject;
    await db.insert(ReporterProfiles_Table).values({
        userId: owner,
        firstName: 'Security',
        lastName: 'Owner',
        linkedinId: null,
        personalIdentityConsentAt: new Date(),
    });
    const unique = randomUUID().replaceAll('-', '');
    const signals = await db
        .insert(Signals_Table)
        .values(
            (['SEC', 'SEC', 'CDQ'] as const).map((category, index) => ({
                slug: 'security-grant-test-' + index + '-' + unique,
                name: 'Security grant signal ' + index,
                summary: 'Public example description',
                source: 'human' as const,
                category,
                areas: ['backend' as const],
                problem: 'Generic problem',
                consequences: 'Generic consequence',
                detection: 'Generic detection',
                recommendations: 'Generic remediation',
                exceptions: 'Generic exceptions',
                reporter: null,
            })),
        )
        .returning({ id: Signals_Table.id });
    [securityBlocked, securityWithheld, ordinary] = signals.map((item) => item.id);
    requestId = await addDelivery(owner, [securityBlocked, securityWithheld, ordinary]);
});
after(async () => {
    await closeDatabaseConnection();
});

test('identified mixed report records allowed ordinary and protected-withheld, blocks security finding without auto-withholding', async () => {
    const result = await saveReport(
        {
            requestId,
            checks: [checked(securityBlocked), withheld(securityWithheld), checked(ordinary)],
            projectContext: context,
        },
        owner,
    );
    assert.deepEqual(result.securityBlocked?.signalIds, [securityBlocked]);
    assert.equal(result.securityBlocked?.code, 'SECURITY_REPORTING_BLOCKED');
    assert.ok(result.securityBlocked?.authorizationPath.startsWith('/reviews/security-authorization'));
    assert.deepEqual(result.acceptedSignalIds, [securityWithheld, ordinary]);
    assert.equal(result.reportedChecks, 2);
    assert.equal(result.remainingChecks, 1);
    assert.equal(result.isReported, false);
    const rows = await db.select().from(ReviewChecks_Table).where(eq(ReviewChecks_Table.signalDeliveryId, requestId));
    assert.equal(rows.find((row) => row.signalId === securityBlocked)?.checkStatus, 'served');
    assert.equal(rows.find((row) => row.signalId === securityBlocked)?.finding, null);
    assert.equal(rows.find((row) => row.signalId === securityWithheld)?.checkStatus, 'withheld');
    const blockedStats = await db
        .select()
        .from(SignalStatistics_Table)
        .where(eq(SignalStatistics_Table.signalId, securityBlocked));
    assert.equal(blockedStats.length, 0, 'rejected check must not affect statistics');
    assert.equal(JSON.stringify(rows).includes('securityAuthorizationToken'), false);
});

test('grant API is browser-only, owner-scoped, subset-limited, no-store, and reveals public descriptions only', async () => {
    const app = createApp();
    const bad = await supertest(app)
        .post('/api/web/security/authorizations')
        .send({ requestId, signalIds: [securityBlocked] });
    assert.equal(bad.status, 401);
    const strangerChallenge = await issueWebLoginCode({}, stranger);
    const strangerSession = await exchangeWebLoginCode(strangerChallenge.code);
    const forbidden = await supertest(app)
        .post('/api/web/security/authorizations')
        .set('authorization', 'Bearer ' + strangerSession.token)
        .send({ requestId, signalIds: [securityBlocked] });
    assert.equal(forbidden.status, 403, 'unverified web bearer cannot mint grants, even for another user');
    const challenge = await issueWebLoginCode({}, owner);
    const session = await exchangeWebLoginCode(challenge.code);
    const list = await supertest(app)
        .get('/api/web/security/authorizations/' + requestId)
        .set('authorization', 'Bearer ' + session.token);
    assert.equal(list.status, 200);
    assert.deepEqual(
        list.body.signals.map((s: { signalId: string }) => s.signalId),
        [securityBlocked],
    );
    assert.equal(JSON.stringify(list.body).includes('finding'), false);
    const scope = { requestId, signalIds: [securityBlocked] };
    const mcpOnly = await supertest(app)
        .post('/api/web/security/authorizations')
        .set('authorization', 'Bearer ' + session.token)
        .send(scope);
    assert.equal(mcpOnly.status, 403, 'MCP-derived web token alone must never mint security JWT');
    assert.equal(mcpOnly.body.code, 'HUMAN_STEP_UP_REQUIRED');
    for (const wrongId of [ordinary, securityWithheld, randomUUID()]) {
        const wrong = await supertest(app)
            .post('/api/web/security/step-up-challenges')
            .set('authorization', 'Bearer ' + session.token)
            .send({ action: 'security-grant', payload: { requestId, signalIds: [wrongId] } });
        assert.equal(wrong.status, 409);
        assert.equal(JSON.stringify(wrong.body).includes(wrongId), false);
    }
    const stepUpChallenge = await supertest(app)
        .post('/api/web/security/step-up-challenges')
        .set('authorization', 'Bearer ' + session.token)
        .send({ action: 'security-grant', payload: scope });
    assert.equal(stepUpChallenge.status, 200);
    assert.equal(stepUpChallenge.body.prompt, 'login');
    assert.equal(stepUpChallenge.body.maxAge, 0);
    const signedProof = makeIdToken(stepUpChallenge.body.nonce, ownerSubject);
    const granted = await supertest(app)
        .post('/api/web/security/authorizations')
        .set('authorization', 'Bearer ' + session.token)
        .set('x-ironbro-human-stepup', signedProof)
        .send(scope);
    assert.equal(granted.status, 200);
    assert.ok(verifySecurityGrant(granted.body.token));
    assert.match(granted.headers['cache-control'], /no-store/);
    assert.equal(granted.headers['referrer-policy'], 'no-referrer');
    assert.equal(JSON.stringify(granted.body).includes('Security Owner'), false);
});

test('MCP-only web bearer cannot mint authorization or remove/restore personal identity to bypass guard', async () => {
    const app = createApp();
    const code = await issueWebLoginCode({}, owner);
    const webSession = await exchangeWebLoginCode(code.code);
    const bearer = 'Bearer ' + webSession.token;
    const identityUpdate = {
        firstName: null,
        lastName: null,
        linkedinId: null,
    };
    const withoutProof = await supertest(app)
        .patch('/api/web/reporter-profile')
        .set('authorization', bearer)
        .send(identityUpdate);
    assert.equal(withoutProof.status, 403);
    assert.equal(withoutProof.body.code, 'HUMAN_STEP_UP_REQUIRED');
    const publishWithoutProof = await supertest(app)
        .patch('/api/web/reporter-profile')
        .set('authorization', bearer)
        .send({ showOnLeaderboard: true });
    assert.equal(publishWithoutProof.status, 403, 'an agent must not opt human identity into public Hall of Fame');
    const identity = await db.select().from(ReporterProfiles_Table).where(eq(ReporterProfiles_Table.userId, owner));
    assert.equal(identity[0]?.firstName, 'Security');
    assert.equal(identity[0]?.lastName, 'Owner');
    const read = await supertest(app).get('/api/web/reporter-profile').set('authorization', bearer);
    assert.equal(read.status, 200);
    assert.equal(read.body.profile.firstName, null, 'an MCP-derived browser bearer must not disclose real names');
    assert.equal(read.body.profile.lastName, null);
    assert.equal(read.body.profile.hasPersonalIdentity, true);
    assert.equal(read.body.profile.sensitiveFieldsRedacted, true);
    const blocked = await saveReport(
        {
            requestId,
            checks: [checked(securityBlocked)],
            projectContext: context,
        },
        owner,
    );
    assert.deepEqual(blocked.securityBlocked?.signalIds, [securityBlocked]);
    const restoreWithoutProof = await supertest(app)
        .patch('/api/web/reporter-profile')
        .set('authorization', bearer)
        .send({ firstName: 'Security', lastName: 'Owner', linkedinId: null, consentToPersonalAttribution: true });
    assert.equal(restoreWithoutProof.status, 403);

    const challenge = await supertest(app)
        .post('/api/web/security/step-up-challenges')
        .set('authorization', bearer)
        .send({ action: 'security-grant', payload: { requestId, signalIds: [securityBlocked] } });
    assert.equal(challenge.status, 200);
    const forgedProof = makeIdToken(challenge.body.nonce, ownerSubject, { sub: randomUUID() });
    const grant = await supertest(app)
        .post('/api/web/security/authorizations')
        .set('authorization', bearer)
        .set('x-ironbro-human-stepup', forgedProof)
        .send({ requestId, signalIds: [securityBlocked] });
    assert.equal(grant.status, 403, 'a valid issuer token for a different subject does not verify ownership');
    assert.equal(grant.body.code, 'HUMAN_STEP_UP_REQUIRED');
});

test('OIDC step-up is bound to exact action, session, account, fresh interactive login and proper signature', async () => {
    const app = createApp();
    const code = await issueWebLoginCode({}, owner);
    const session = await exchangeWebLoginCode(code.code);
    const bearer = 'Bearer ' + session.token;
    const scope = { requestId, signalIds: [securityBlocked] };
    const challenge = await supertest(app)
        .post('/api/web/security/step-up-challenges')
        .set('authorization', bearer)
        .send({ action: 'security-grant', payload: scope });
    assert.equal(challenge.status, 200);
    const nonce = challenge.body.nonce as string;
    const now = Math.floor(Date.now() / 1000);
    const failures = [
        makeIdToken(nonce, ownerSubject, { auth_time: now - 500 }),
        makeIdToken(nonce, ownerSubject, { aud: 'untrusted-client' }),
        makeIdToken(nonce, ownerSubject, { iss: 'https://evil.example.test' }),
        makeIdToken(nonce, ownerSubject, { nonce: 'attacker-chosen' }),
        makeIdToken(nonce, ownerSubject, { sub: randomUUID() }),
        makeIdToken(nonce, ownerSubject) + 'tampering',
    ];
    for (const invalid of failures) {
        const result = await supertest(app)
            .post('/api/web/security/authorizations')
            .set('authorization', bearer)
            .set('x-ironbro-human-stepup', invalid)
            .send(scope);
        assert.equal(result.status, 403);
        assert.equal(result.body.code, 'HUMAN_STEP_UP_REQUIRED');
        assert.ok(!JSON.stringify(result.body).includes(invalid));
    }
    const alternateScope = await supertest(app)
        .post('/api/web/security/authorizations')
        .set('authorization', bearer)
        .set('x-ironbro-human-stepup', makeIdToken(nonce, ownerSubject))
        .send({ requestId, signalIds: [securityWithheld] });
    assert.equal(alternateScope.status, 403);
    const otherCode = await issueWebLoginCode({}, owner);
    const otherSession = await exchangeWebLoginCode(otherCode.code);
    const crossSession = await supertest(app)
        .post('/api/web/security/authorizations')
        .set('authorization', 'Bearer ' + otherSession.token)
        .set('x-ironbro-human-stepup', makeIdToken(nonce, ownerSubject))
        .send(scope);
    assert.equal(crossSession.status, 403);
});

test('human reauthentication permits precise personal identity edit; MCP-only login cannot clear it afterward', async () => {
    const app = createApp();
    const [humanUser] = await db
        .insert(Users_Table)
        .values({ authIssuer: oidcIssuer, authSubject: randomUUID() })
        .returning({ id: Users_Table.id, authSubject: Users_Table.authSubject });
    assert.ok(humanUser);
    await db.insert(ReporterProfiles_Table).values({ userId: humanUser.id });
    const login = await issueWebLoginCode({}, humanUser.id);
    const session = await exchangeWebLoginCode(login.code);
    const bearer = 'Bearer ' + session.token;
    const payload = { firstName: 'Verified', lastName: 'Owner', linkedinId: null, consentToPersonalAttribution: true };
    const blocked = await supertest(app).patch('/api/web/reporter-profile').set('authorization', bearer).send(payload);
    assert.equal(blocked.status, 403);
    const challenge = await supertest(app)
        .post('/api/web/security/step-up-challenges')
        .set('authorization', bearer)
        .send({ action: 'identity-update', payload });
    assert.equal(challenge.status, 200);
    const proof = makeIdToken(challenge.body.nonce, humanUser.authSubject);
    const accepted = await supertest(app)
        .patch('/api/web/reporter-profile')
        .set('authorization', bearer)
        .set('x-ironbro-human-stepup', proof)
        .send(payload);
    assert.equal(accepted.status, 200);
    assert.equal(accepted.body.hasPersonalIdentity, true);
    assert.equal(accepted.body.firstName, 'Verified');
    const unverifiedRead = await supertest(app).get('/api/web/reporter-profile').set('authorization', bearer);
    assert.equal(unverifiedRead.status, 200);
    assert.equal(unverifiedRead.body.profile.firstName, null);
    const readChallenge = await supertest(app)
        .post('/api/web/security/step-up-challenges')
        .set('authorization', bearer)
        .send({ action: 'identity-read', payload: {} });
    assert.equal(readChallenge.status, 200);
    const verifiedRead = await supertest(app)
        .get('/api/web/reporter-profile')
        .set('authorization', bearer)
        .set('x-ironbro-human-stepup', makeIdToken(readChallenge.body.nonce, humanUser.authSubject));
    assert.equal(verifiedRead.status, 200);
    assert.equal(verifiedRead.body.profile.firstName, 'Verified');
    assert.equal(verifiedRead.body.profile.sensitiveFieldsRedacted, false);
    const clearWithoutProof = await supertest(app)
        .patch('/api/web/reporter-profile')
        .set('authorization', bearer)
        .send({ firstName: null, lastName: null, linkedinId: null });
    assert.equal(clearWithoutProof.status, 403);
    const staleProof = await supertest(app)
        .patch('/api/web/reporter-profile')
        .set('authorization', bearer)
        .set('x-ironbro-human-stepup', proof)
        .send(payload);
    assert.equal(staleProof.status, 403, 'completed identity edit changes the revision and invalidates proof replay');
});

test('forged/wrong request/wrong user scopes are rejected without writes; changed identity revokes outstanding token', async () => {
    const token = (await createSecurityGrant(requestId, [securityBlocked], owner)).token;
    const parts = token.split('.');
    const signature = parts[2]!;
    parts[2] = (signature.startsWith('A') ? 'B' : 'A') + signature.slice(1);
    const changed = parts.join('.');
    const blocked = await saveReport(
        {
            requestId,
            checks: [checked(securityBlocked)],
            projectContext: context,
            securityAuthorizationToken: changed,
        },
        owner,
    );
    assert.deepEqual(blocked.securityBlocked?.signalIds, [securityBlocked]);
    const otherRequest = await addDelivery(owner, [securityBlocked]);
    const mismatched = await saveReport(
        {
            requestId: otherRequest,
            checks: [checked(securityBlocked)],
            projectContext: context,
            securityAuthorizationToken: token,
        },
        owner,
    );
    assert.deepEqual(mismatched.securityBlocked?.signalIds, [securityBlocked]);
    const ownerMismatchToken = issueSecurityGrant({
        userId: stranger,
        requestId,
        signalIds: [securityBlocked],
        identityVersion: Date.now(),
    }).token;
    const ownerMismatch = await saveReport(
        {
            requestId,
            checks: [checked(securityBlocked)],
            projectContext: context,
            securityAuthorizationToken: ownerMismatchToken,
        },
        owner,
    );
    assert.deepEqual(ownerMismatch.securityBlocked?.signalIds, [securityBlocked]);
    await db
        .update(ReporterProfiles_Table)
        .set({ lastName: 'Changed' })
        .where(eq(ReporterProfiles_Table.userId, owner));
    const revoked = await saveReport(
        {
            requestId,
            checks: [checked(securityBlocked)],
            projectContext: context,
            securityAuthorizationToken: token,
        },
        owner,
    );
    assert.deepEqual(revoked.securityBlocked?.signalIds, [securityBlocked]);
    assert.equal(
        (
            await db
                .select()
                .from(ReviewChecks_Table)
                .where(
                    and(
                        eq(ReviewChecks_Table.signalDeliveryId, requestId),
                        eq(ReviewChecks_Table.signalId, securityBlocked),
                    ),
                )
        )[0]?.checkStatus,
        'served',
    );
});

test('new valid scoped token commits only once under parallel replay; subsequent grants cannot reauthorize reported checks', async () => {
    const { token } = await createSecurityGrant(requestId, [securityBlocked], owner);
    const payload = {
        requestId,
        checks: [checked(securityBlocked)],
        projectContext: context,
        securityAuthorizationToken: token,
    };
    const responses = await Promise.all([saveReport(payload, owner), saveReport(payload, owner)]);
    assert.equal(responses[0]?.isReported, true);
    assert.equal(responses[1]?.isReported, true);
    assert.equal(responses[0]?.securityBlocked, undefined);
    const rows = await db
        .select()
        .from(SignalStatistics_Table)
        .where(
            and(
                eq(SignalStatistics_Table.signalId, securityBlocked),
                eq(SignalStatistics_Table.parameter, 'checkStatus'),
            ),
        );
    assert.equal(rows.find((row) => row.value === 'checked')?.count, 1);
    await assert.rejects(() => createSecurityGrant(requestId, [securityBlocked], owner), /pending security checks/);
    const second = await saveReport(payload, owner);
    assert.equal(second.isReported, true);
    const afterRetry = await db
        .select()
        .from(SignalStatistics_Table)
        .where(
            and(
                eq(SignalStatistics_Table.signalId, securityBlocked),
                eq(SignalStatistics_Table.parameter, 'checkStatus'),
            ),
        );
    assert.equal(afterRetry.find((row) => row.value === 'checked')?.count, 1);
});

test('unidentified users can report SEC checks; malformed security withheld note fails closed', async () => {
    const request = await addDelivery(anonymous, [securityBlocked]);
    const success = await saveReport(
        { requestId: request, checks: [checked(securityBlocked)], projectContext: context },
        anonymous,
    );
    assert.equal(success.isReported, true);
    assert.equal(success.securityBlocked, undefined);
    const otherRequest = await addDelivery(owner, [securityWithheld]);
    await assert.rejects(
        () =>
            saveReport(
                {
                    requestId: otherRequest,
                    checks: [{ ...withheld(securityWithheld), signalFeedbackNote: 'sensitive note' }],
                    projectContext: context,
                },
                owner,
            ),
        (error: unknown) => error instanceof Error && error.message.includes('Protected security withheld'),
    );
    const rows = await db
        .select()
        .from(ReviewChecks_Table)
        .where(eq(ReviewChecks_Table.signalDeliveryId, otherRequest));
    assert.equal(rows[0]?.checkStatus, 'served');
});

test('mixed protected security result is reported while ordinary context withheld warns and unapproved security stays pending', async () => {
    const deliveryId = await addDelivery(owner, [securityWithheld, ordinary, securityBlocked]);
    const retryKey = randomUUID();
    const payload = {
        requestId: deliveryId,
        idempotencyKey: retryKey,
        checks: [withheld(securityWithheld), checked(ordinary), checked(securityBlocked)],
        projectContext: { ...context, languages: 'withheld' as const },
    };
    const expectWarning = (error: unknown) => {
        const warning = error as {
            code: string;
            details?: {
                fieldPaths: string[];
                acceptedSignalIds: string[];
                securityBlocked?: { signalIds: string[] };
            };
        };
        assert.equal(warning.code, 'WITHHELD_WARNING');
        assert.deepEqual(warning.details?.fieldPaths, ['projectContext.languages']);
        if (warning.details?.acceptedSignalIds) {
            assert.deepEqual(warning.details.acceptedSignalIds, [securityWithheld, ordinary]);
            assert.deepEqual(warning.details.securityBlocked?.signalIds, [securityBlocked]);
        }
        return true;
    };
    await assert.rejects(saveReport(payload, owner), expectWarning);
    const rows = await db.select().from(ReviewChecks_Table).where(eq(ReviewChecks_Table.signalDeliveryId, deliveryId));
    assert.equal(rows.find((row) => row.signalId === securityWithheld)?.checkStatus, 'withheld');
    assert.equal(rows.find((row) => row.signalId === ordinary)?.checkStatus, 'checked');
    assert.equal(rows.find((row) => row.signalId === securityBlocked)?.checkStatus, 'served');
    const [pending] = await db.select().from(SignalDeliveries_Table).where(eq(SignalDeliveries_Table.id, deliveryId));
    assert.equal(pending?.projectContext.languages, undefined, 'unapproved ordinary withheld remains unwritten');
    await assert.rejects(saveReport(payload, owner), expectWarning);
    const accepted = await saveReport({ ...payload, idempotencyKey: randomUUID() }, owner);
    assert.deepEqual(accepted.acceptedSignalIds, [securityWithheld, ordinary]);
    assert.deepEqual(accepted.securityBlocked?.signalIds, [securityBlocked]);
    assert.equal(accepted.isReported, false, 'unapproved protected finding still blocks completion');
    const [after] = await db.select().from(SignalDeliveries_Table).where(eq(SignalDeliveries_Table.id, deliveryId));
    assert.equal(after?.projectContext.languages, 'withheld');
    await assert.rejects(saveReport(payload, owner), expectWarning);
});
