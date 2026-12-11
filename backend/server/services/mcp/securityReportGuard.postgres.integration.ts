import assert from 'node:assert/strict';
import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { after, before, test } from 'node:test';
import { and, eq, inArray } from 'drizzle-orm';
import supertest from 'supertest';
import {
    Users_Table,
    Signals_Table,
    SignalDeliveries_Table,
    SignalDeliveryOwnerKeys_Table,
    ReviewSessions_Table,
    ReviewChecks_Table,
    SignalRevisions_Table,
    SignalStatistics_Table,
    IronbroSafeguardPolicies_Table,
    Ironbros_Table,
    Meatbags_Table,
    MeatbagSessions_Table,
} from '@iron-bro/db/restricted';
import { Report_Input_Schema } from '@iron-bro/contracts/mcp';
import { closeDatabaseConnection, db } from '../../lib/postgres.js';
import { createApp } from '../../app.js';
import { saveReport } from './mcp.service.js';
import { recordReviewIssuance } from './reviewSessionStatistics.service.js';
import {
    createSecurityGrant as issueGrantForOwner,
    getEligibleSecurityGrantSignals,
} from '../security/securityGrant.service.js';
import { currentVerifiedHumanOwnerId } from '../security/humanStepUp.service.js';
import {
    listSafeguardPolicies,
    updateSafeguardPolicy as setPolicyForOwner,
} from '../security/safeguardPolicy.service.js';
import { issueSecurityGrant, verifySecurityGrant, securityOwnerBinding } from '../security/securityReportJwt.js';
import { seedClaimedTestIronbro, seedHumanTestSession } from './claimedAgent.fixture.js';

if (!process.env.DATABASE_URL) throw new Error('Postgres required for security report integration');

const key = randomBytes(32).toString('base64url');
const originalFetch = globalThis.fetch;
const sentCodes = new Map<string, string>();
let owner: string;
let ownerEmail: string;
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
    fixStatus: 'skipped' as const,
    signalFeedback: 'not-evaluated' as const,
});
const withheld = (signalId: string) => ({
    signalId,
    checkStatus: 'withheld' as const,
    finding: 'withheld' as const,
    userVerdict: 'withheld' as const,
    fixStatus: 'withheld' as const,
    signalFeedback: 'not-evaluated' as const,
});
const createSecurityGrant = async (requestId: string, signalIds: string[], userId: string) =>
    issueGrantForOwner(requestId, signalIds, userId, await currentVerifiedHumanOwnerId(userId));
const updateSafeguardPolicy = async (
    userId: string,
    input: { category: 'SEC' | 'CDQ'; requireHumanApproval: boolean; expectedRequireHumanApproval: boolean },
) => setPolicyForOwner(userId, input, await currentVerifiedHumanOwnerId(userId));

const addDelivery = async (userId: string, signalIds: string[]) =>
    db.transaction(async (tx) => {
        // Every issued delivery belongs to an actual owner-scoped review session;
        // per-user idempotency now lives in the separate owner-key ledger.
        // Multiple deliveries belong to the same open owner review.
        // Create a new session only after the previous one has completed.
        const [activeReview] = await tx
            .select({ id: ReviewSessions_Table.id })
            .from(ReviewSessions_Table)
            .where(and(eq(ReviewSessions_Table.userId, userId), eq(ReviewSessions_Table.status, 'open')))
            .for('update')
            .limit(1);
        let review = activeReview;
        if (!review) {
            const [created] = await tx
                .insert(ReviewSessions_Table)
                .values({ userId, createdTier: 'premium', visibility: 'private', selectionSnapshot: {} })
                .returning({ id: ReviewSessions_Table.id });
            review = created;
        }
        assert.ok(review);
        const key = randomUUID();
        const [delivery] = await tx
            .insert(SignalDeliveries_Table)
            .values({
                reviewSessionId: review.id,
                isPremium: true,
                idempotencyKey: key,
                issuanceFingerprint: randomBytes(32).toString('hex'),
            })
            .returning({ id: SignalDeliveries_Table.id });
        assert.ok(delivery);
        await tx.insert(SignalDeliveryOwnerKeys_Table).values({
            userId,
            idempotencyKey: key,
            signalDeliveryId: delivery.id,
        });
        const published = await tx
            .select({ id: Signals_Table.id, revisionId: Signals_Table.publishedRevisionId })
            .from(Signals_Table)
            .where(inArray(Signals_Table.id, signalIds));
        const revisions = new Map(published.map((item) => [item.id, item.revisionId]));
        assert.equal(published.length, signalIds.length);
        assert.ok(
            signalIds.every((signalId) => revisions.get(signalId)),
            'fixture needs a published revision',
        );
        await tx.insert(ReviewChecks_Table).values(
            signalIds.map((signalId) => ({
                signalDeliveryId: delivery.id,
                signalId,
                signalRevisionId: revisions.get(signalId)!,
            })),
        );
        await recordReviewIssuance(tx, review.id, signalIds);
        return delivery.id;
    });
before(async () => {
    process.env.IRON_BRO_SECURITY_JWT_KEYS = JSON.stringify({ integration: key });
    process.env.IRON_BRO_SECURITY_JWT_ACTIVE_KID = 'integration';
    process.env.IRON_BRO_RESEND_API_KEY = 'ci-email-fixture';
    process.env.IRON_BRO_EMAIL_FROM = 'Iron Bro <no-reply@example.test>';
    process.env.IRON_BRO_CLAIM_OTP_PEPPER = 'ci-only-email-stepup-secret-at-least-32-bytes';

    const previousFetch = globalThis.fetch;
    globalThis.fetch = async (input, init) => {
        if (String(input) === 'https://api.resend.com/emails') {
            const data = JSON.parse(String(init?.body)) as { to: string[]; text: string };
            const code = data.text.match(/\b[0-9]{8}\b/)?.[0];
            if (!code) throw new Error('Expected a human email OTP');
            sentCodes.set(data.to[0]!, code);
            return Response.json({ id: randomUUID() });
        }
        return previousFetch(input, init);
    };
    const users = await db
        .insert(Users_Table)
        .values([0, 1, 2].map(() => ({})))
        .returning({ id: Users_Table.id });
    assert.equal(users.length, 3);
    [owner, stranger, anonymous] = users.map((user) => user.id);
    ownerEmail = (await seedClaimedTestIronbro(owner)).email;
    await Promise.all([stranger, anonymous].map((id) => seedClaimedTestIronbro(id)));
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
            })),
        )
        .returning({ id: Signals_Table.id });
    [securityBlocked, securityWithheld, ordinary] = signals.map((item) => item.id);
    requestId = await addDelivery(owner, [securityBlocked, securityWithheld, ordinary]);
});
after(async () => {
    globalThis.fetch = originalFetch;
    await closeDatabaseConnection();
});

/** Complete fresh owner email verification, bound to an exact browser session and payload. */
async function verifiedStepUp(
    app: ReturnType<typeof createApp>,
    bearer: string,
    action: 'security-grant' | 'safeguard-update' | 'safeguards-update',
    payload: Record<string, unknown>,
    email: string,
): Promise<string> {
    const challenge = await supertest(app)
        .post('/api/web/security/step-up-challenges')
        .set('authorization', bearer)
        .send({ action, payload });
    assert.equal(challenge.status, 200, JSON.stringify(challenge.body));
    const code = sentCodes.get(email);
    assert.match(code ?? '', /^[0-9]{8}$/);
    const proof = await supertest(app)
        .post('/api/web/security/step-up-verify')
        .set('authorization', bearer)
        .send({ challengeId: challenge.body.challengeId, code, action, payload });
    assert.equal(proof.status, 200, JSON.stringify(proof.body));
    assert.match(proof.body.stepUpToken, /^ibhuman_[A-Za-z0-9_-]{43}$/);
    return proof.body.stepUpToken as string;
}

/** Scoped Owner OTP replaces legacy one-use proof for safeguard preferences.
 * The owner-auth integration suite tests real OTP/session rotation separately.
 * These endpoint tests seed a recent, narrow superuser scope on a disposable DB.
 */
async function grantSafeguardScope(bearer: string): Promise<void> {
    const raw = bearer.startsWith('Bearer ') ? bearer.slice(7) : bearer;
    const updated = await db.update(MeatbagSessions_Table)
        .set({ stepupAt: new Date(), stepupScopes: ['reviews:safeguards'] })
        .where(eq(MeatbagSessions_Table.tokenHash, createHash('sha256').update(raw).digest('hex')))
        .returning({ id: MeatbagSessions_Table.id });
    assert.equal(updated.length, 1, 'scoped owner session fixture must exist');
}

test('default SEC policy records ordinary and protected-withheld but blocks unapproved findings', async () => {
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
    const strangerSession = await seedHumanTestSession(stranger);
    const forbidden = await supertest(app)
        .post('/api/web/security/authorizations')
        .set('authorization', 'Bearer ' + strangerSession.token)
        .send({ requestId, signalIds: [securityBlocked] });
    assert.equal(forbidden.status, 403, 'unverified web bearer cannot mint grants, even for another user');
    const session = await seedHumanTestSession(owner);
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
    const signedProof = await verifiedStepUp(app, 'Bearer ' + session.token, 'security-grant', scope, ownerEmail);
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

test('email OTP step-up is bound to exact payload, browser session, owner and one-time use', async () => {
    const app = createApp();
    const session = await seedHumanTestSession(owner);
    const bearer = 'Bearer ' + session.token;
    const scope = { requestId, signalIds: [securityBlocked] };
    const challenge = await supertest(app)
        .post('/api/web/security/step-up-challenges')
        .set('authorization', bearer)
        .send({ action: 'security-grant', payload: scope });
    assert.equal(challenge.status, 200);
    const code = sentCodes.get(ownerEmail);
    assert.match(code ?? '', /^[0-9]{8}$/);
    const wrong = await supertest(app)
        .post('/api/web/security/step-up-verify')
        .set('authorization', bearer)
        .send({
            challengeId: challenge.body.challengeId,
            code: code === '00000000' ? '00000001' : '00000000',
            action: 'security-grant',
            payload: scope,
        });
    assert.equal(wrong.status, 403);
    const verified = await supertest(app)
        .post('/api/web/security/step-up-verify')
        .set('authorization', bearer)
        .send({ challengeId: challenge.body.challengeId, code, action: 'security-grant', payload: scope });
    assert.equal(verified.status, 200, JSON.stringify(verified.body));
    const proof = verified.body.stepUpToken as string;
    const replayCode = await supertest(app)
        .post('/api/web/security/step-up-verify')
        .set('authorization', bearer)
        .send({ challengeId: challenge.body.challengeId, code, action: 'security-grant', payload: scope });
    assert.equal(replayCode.status, 403);

    const alternateScope = await supertest(app)
        .post('/api/web/security/authorizations')
        .set('authorization', bearer)
        .set('x-ironbro-human-stepup', proof)
        .send({ requestId, signalIds: [securityWithheld] });
    assert.equal(alternateScope.status, 403);
    const otherSession = await seedHumanTestSession(owner);
    const crossSession = await supertest(app)
        .post('/api/web/security/authorizations')
        .set('authorization', 'Bearer ' + otherSession.token)
        .set('x-ironbro-human-stepup', proof)
        .send(scope);
    assert.equal(crossSession.status, 403);
    const approved = await supertest(app)
        .post('/api/web/security/authorizations')
        .set('authorization', bearer)
        .set('x-ironbro-human-stepup', proof)
        .send(scope);
    assert.equal(approved.status, 200);
    const replayProof = await supertest(app)
        .post('/api/web/security/authorizations')
        .set('authorization', bearer)
        .set('x-ironbro-human-stepup', proof)
        .send(scope);
    assert.equal(replayProof.status, 403);
});

test('forged/wrong request/wrong user scopes rejected; grants do not depend on personal identity', async () => {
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
        ownerBinding: securityOwnerBinding(stranger, await currentVerifiedHumanOwnerId(stranger)),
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
    const [stillPending] = await db
        .select()
        .from(ReviewChecks_Table)
        .where(
            and(eq(ReviewChecks_Table.signalDeliveryId, requestId), eq(ReviewChecks_Table.signalId, securityBlocked)),
        );
    assert.equal(stillPending?.checkStatus, 'served');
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
    await assert.rejects(() => createSecurityGrant(requestId, [securityBlocked], owner), /pending safeguarded checks/);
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

test('default SEC blocks even pseudonymous Iron Bros; explicit override enables reporting; retired notes fail closed', async () => {
    const request = await addDelivery(anonymous, [securityBlocked]);
    const initiallyBlocked = await saveReport(
        { requestId: request, checks: [checked(securityBlocked)], projectContext: context },
        anonymous,
    );
    assert.deepEqual(initiallyBlocked.securityBlocked?.signalIds, [securityBlocked]);
    await updateSafeguardPolicy(anonymous, {
        category: 'SEC',
        requireHumanApproval: false,
        expectedRequireHumanApproval: true,
    });
    const success = await saveReport(
        { requestId: request, checks: [checked(securityBlocked)], projectContext: context },
        anonymous,
    );
    assert.equal(success.isReported, true);
    assert.equal(success.securityBlocked, undefined);
    const otherRequest = await addDelivery(owner, [securityWithheld]);
    const obsoletePayload = {
        requestId: otherRequest,
        checks: [{ ...withheld(securityWithheld), signalFeedbackNote: 'sensitive note' }],
        projectContext: context,
    };
    assert.equal(Report_Input_Schema.safeParse(obsoletePayload).success, false);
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

test('owner-only safeguard settings require independent step-up and take effect on pending issued checks', async () => {
    const app = createApp();
    const [principal] = await db.insert(Users_Table).values({}).returning({ id: Users_Table.id });
    assert.ok(principal);
    const email = (await seedClaimedTestIronbro(principal.id)).email;
    const delivery = await addDelivery(principal.id, [securityBlocked, ordinary]);
    const { token } = await seedHumanTestSession(principal.id);
    const bearer = 'Bearer ' + token;
    const initial = await supertest(app).get('/api/web/security/safeguards').set('authorization', bearer);
    assert.equal(initial.status, 200);
    assert.match(initial.headers['cache-control'], /no-store/);
    assert.equal(initial.body.ironbroId, principal.id);
    const sec = initial.body.policies.find((p: { category: string }) => p.category === 'SEC');
    const cdq = initial.body.policies.find((p: { category: string }) => p.category === 'CDQ');
    assert.deepEqual([sec.requireHumanApproval, sec.override, sec.defaultRequireHumanApproval], [true, null, true]);
    assert.deepEqual([cdq.requireHumanApproval, cdq.override, cdq.defaultRequireHumanApproval], [false, null, false]);
    assert.equal(initial.body.policies.length > 10, true);

    const defaultBlocked = await saveReport(
        {
            requestId: delivery,
            checks: [checked(securityBlocked)],
            projectContext: context,
        },
        principal.id,
    );
    assert.deepEqual(defaultBlocked.securityBlocked?.signalIds, [securityBlocked]);

    const disable = { category: 'SEC' as const, requireHumanApproval: false, expectedRequireHumanApproval: true };
    const noHuman = await supertest(app).put('/api/web/security/safeguards').set('authorization', bearer).send(disable);
    assert.equal(noHuman.status, 403);
    assert.equal(noHuman.body.code, 'OWNER_STEPUP_REQUIRED');
    await grantSafeguardScope(bearer);
    const forgedOwner = await supertest(app)
        .put('/api/web/security/safeguards')
        .set('authorization', bearer)
        .send({ ...disable, ironbroId: stranger });
    assert.equal(forgedOwner.status, 400, 'cannot submit a foreign Iron Bro ID in this contract');
    const accepted = await supertest(app)
        .put('/api/web/security/safeguards')
        .set('authorization', bearer)
        .send(disable);
    assert.equal(accepted.status, 200, JSON.stringify(accepted.body));
    assert.equal(accepted.body.policies.find((p: { category: string }) => p.category === 'SEC').override, false);
    // The session remains scoped; the stale CAS prevents a second identical write.
    const replay = await supertest(app)
        .put('/api/web/security/safeguards')
        .set('authorization', bearer)
        .send(disable);
    assert.equal(replay.status, 409);
    assert.equal(replay.body.code, 'POLICY_CONFLICT');
    await assert.rejects(
        updateSafeguardPolicy(principal.id, disable),
        (err: unknown) => (err as { code?: string }).code === 'POLICY_CONFLICT',
    );

    // Other Iron Bros of the same system retain SEC=true by default.
    assert.equal(
        (await listSafeguardPolicies(stranger)).policies.find((p) => p.category === 'SEC')?.requireHumanApproval,
        true,
    );
    const afterDisable = await saveReport(
        {
            requestId: delivery,
            checks: [checked(securityBlocked)],
            projectContext: context,
        },
        principal.id,
    );
    assert.deepEqual(afterDisable.acceptedSignalIds, [securityBlocked]);

    // New opt-in category is protected even when the check was issued BEFORE the change.
    const enable = { category: 'CDQ' as const, requireHumanApproval: true, expectedRequireHumanApproval: false };
    const enabled = await supertest(app)
        .put('/api/web/security/safeguards')
        .set('authorization', bearer)
        .send(enable);
    assert.equal(enabled.status, 200);
    const gated = await saveReport(
        {
            requestId: delivery,
            checks: [checked(ordinary)],
            projectContext: context,
        },
        principal.id,
    );
    assert.deepEqual(gated.securityBlocked?.signalIds, [ordinary]);
    assert.equal(
        (
            await db
                .select()
                .from(IronbroSafeguardPolicies_Table)
                .where(eq(IronbroSafeguardPolicies_Table.ironbroId, principal.id))
        ).length,
        2,
    );
    const scope = { requestId: delivery, signalIds: [ordinary] };
    const grantProof = await verifiedStepUp(app, bearer, 'security-grant', scope, email);
    const granted = await supertest(app)
        .post('/api/web/security/authorizations')
        .set('authorization', bearer)
        .set('x-ironbro-human-stepup', grantProof)
        .send(scope);
    assert.equal(granted.status, 200, JSON.stringify(granted.body));
    const reported = await saveReport(
        {
            requestId: delivery,
            checks: [checked(ordinary)],
            projectContext: context,
            securityAuthorizationToken: granted.body.token,
        },
        principal.id,
    );
    assert.equal(reported.isReported, true);
    assert.equal(
        (
            await saveReport(
                {
                    requestId: delivery,
                    checks: [checked(ordinary)],
                    projectContext: context,
                },
                principal.id,
            )
        ).isReported,
        true,
        'exact persisted retry needs no fresh token',
    );

    // Restore defaults with no materialized rows.
    await updateSafeguardPolicy(principal.id, {
        category: 'SEC',
        requireHumanApproval: true,
        expectedRequireHumanApproval: false,
    });
    await updateSafeguardPolicy(principal.id, {
        category: 'CDQ',
        requireHumanApproval: false,
        expectedRequireHumanApproval: true,
    });
    assert.equal(
        (
            await db
                .select()
                .from(IronbroSafeguardPolicies_Table)
                .where(eq(IronbroSafeguardPolicies_Table.ironbroId, principal.id))
        ).length,
        0,
    );
});

test('batch safeguard Apply requires one scoped owner session, commits atomically and rejects stale CAS', async () => {
    const app = createApp();
    const [principal] = await db.insert(Users_Table).values({}).returning({ id: Users_Table.id });
    assert.ok(principal);
    await seedClaimedTestIronbro(principal.id);
    const { token } = await seedHumanTestSession(principal.id);
    const bearer = 'Bearer ' + token;

    const updates = [
        { category: 'SEC', requireHumanApproval: false, expectedRequireHumanApproval: true },
        { category: 'CDQ', requireHumanApproval: true, expectedRequireHumanApproval: false },
    ];
    const payload = { updates };
    const noProof = await supertest(app)
        .put('/api/web/security/safeguards')
        .set('authorization', bearer)
        .send(payload);
    assert.equal(noProof.status, 403, 'one browser session never substitutes for human approval');

    await grantSafeguardScope(bearer);
    const accepted = await supertest(app)
        .put('/api/web/security/safeguards')
        .set('authorization', bearer)
        .send(payload);
    assert.equal(accepted.status, 200, JSON.stringify(accepted.body));
    assert.equal(accepted.body.policies.find((p: { category: string }) => p.category === 'SEC').requireHumanApproval, false);
    assert.equal(accepted.body.policies.find((p: { category: string }) => p.category === 'CDQ').requireHumanApproval, true);

    const replay = await supertest(app)
        .put('/api/web/security/safeguards')
        .set('authorization', bearer)
        .send(payload);
    assert.equal(replay.status, 409, 'an unchanged batch cannot bypass compare-and-swap');
    assert.equal(replay.body.code, 'POLICY_CONFLICT');

    // First update is fresh, second is stale. The first must NOT partially commit.
    const stale = {
        updates: [
            { category: 'SEC', requireHumanApproval: true, expectedRequireHumanApproval: false },
            { category: 'CDQ', requireHumanApproval: true, expectedRequireHumanApproval: false },
        ],
    };
    const rejected = await supertest(app)
        .put('/api/web/security/safeguards')
        .set('authorization', bearer)
        .send(stale);
    assert.equal(rejected.status, 409);
    const after = await supertest(app).get('/api/web/security/safeguards').set('authorization', bearer);
    assert.equal(after.body.policies.find((p: { category: string }) => p.category === 'SEC').requireHumanApproval, false);
    assert.equal(after.body.policies.find((p: { category: string }) => p.category === 'CDQ').requireHumanApproval, true);

    // A different or reordered payload cannot be authorized using the first OTP.
    const invalid = await supertest(app)
        .post('/api/web/security/step-up-challenges')
        .set('authorization', bearer)
        .send({ action: 'safeguards-update', payload: { updates: [updates[0], updates[0]] } });
    assert.equal(invalid.status, 400, 'duplicate category never reaches email verification');

    // Restore the defaults for isolation.
    await updateSafeguardPolicy(principal.id, {
        category: 'SEC', requireHumanApproval: true, expectedRequireHumanApproval: false,
    });
    await updateSafeguardPolicy(principal.id, {
        category: 'CDQ', requireHumanApproval: false, expectedRequireHumanApproval: true,
    });
});

test('disabling SEC does not grant a global withheld-context exemption', async () => {
    const [principal] = await db.insert(Users_Table).values({}).returning({ id: Users_Table.id });
    assert.ok(principal);
    await seedClaimedTestIronbro(principal.id);
    await updateSafeguardPolicy(principal.id, {
        category: 'SEC',
        requireHumanApproval: false,
        expectedRequireHumanApproval: true,
    });
    const delivery = await addDelivery(principal.id, [securityWithheld]);
    await assert.rejects(
        saveReport(
            {
                requestId: delivery,
                checks: [withheld(securityWithheld)],
                projectContext: { ...context, languages: 'withheld' },
            },
            principal.id,
        ),
        (err: unknown) => (err as { code?: string }).code === 'IDEMPOTENCY_KEY_REQUIRED',
    );
    const pending = await db.select().from(ReviewChecks_Table).where(eq(ReviewChecks_Table.signalDeliveryId, delivery));
    assert.equal(pending[0]?.checkStatus, 'served');
});

test('unclaimed agent cannot access or mutate human-owned safeguards', async () => {
    const [principal] = await db.insert(Users_Table).values({}).returning({ id: Users_Table.id });
    assert.ok(principal);
    const alias = 'unclaimed-' + randomUUID().replaceAll('-', '');
    await db.insert(Ironbros_Table).values({
        userId: principal.id,
        alias,
        displayName: 'Unclaimed Iron Bro',
    });
    await assert.rejects(
        listSafeguardPolicies(principal.id),
        (err: unknown) => (err as { code?: string }).code === 'HUMAN_STEP_UP_UNAVAILABLE',
    );

    // A historically provisioned principal still reports ordinary results;
    // protected SEC cannot be submitted without independently verified human ownership.
    const ordinaryDelivery = await addDelivery(principal.id, [ordinary]);
    const ordinaryReport = await saveReport(
        {
            requestId: ordinaryDelivery,
            checks: [checked(ordinary)],
            projectContext: context,
        },
        principal.id,
    );
    assert.equal(ordinaryReport.isReported, true);
    const secDelivery = await addDelivery(principal.id, [securityBlocked]);
    const blocked = await saveReport(
        {
            requestId: secDelivery,
            checks: [checked(securityBlocked)],
            projectContext: context,
        },
        principal.id,
    );
    assert.deepEqual(blocked.securityBlocked?.signalIds, [securityBlocked]);
    const [unreported] = await db
        .select()
        .from(ReviewChecks_Table)
        .where(eq(ReviewChecks_Table.signalDeliveryId, secDelivery));
    assert.equal(unreported?.checkStatus, 'served');

    // A migrated users record without any Iron Bro row likewise preserves the
    // original ordinary report flow but cannot bypass the SEC default.
    const [legacy] = await db.insert(Users_Table).values({}).returning({ id: Users_Table.id });
    assert.ok(legacy);
    const legacyOrdinary = await addDelivery(legacy.id, [ordinary]);
    assert.equal(
        (
            await saveReport(
                {
                    requestId: legacyOrdinary,
                    checks: [checked(ordinary)],
                    projectContext: context,
                },
                legacy.id,
            )
        ).isReported,
        true,
    );
    const legacySec = await addDelivery(legacy.id, [securityBlocked]);
    assert.deepEqual(
        (
            await saveReport(
                {
                    requestId: legacySec,
                    checks: [checked(securityBlocked)],
                    projectContext: context,
                },
                legacy.id,
            )
        ).securityBlocked?.signalIds,
        [securityBlocked],
    );
});

test('owner transfer invalidates issued grants, OTP challenges and stale policy mutations', async () => {
    const app = createApp();
    const [principal] = await db.insert(Users_Table).values({}).returning({ id: Users_Table.id });
    assert.ok(principal);
    const oldEmail = (await seedClaimedTestIronbro(principal.id)).email;
    const oldOwner = await currentVerifiedHumanOwnerId(principal.id);
    const delivery = await addDelivery(principal.id, [securityBlocked]);
    const token = (await createSecurityGrant(delivery, [securityBlocked], principal.id)).token;
    const session = await seedHumanTestSession(principal.id);
    const bearer = 'Bearer ' + session.token;
    const scope = { requestId: delivery, signalIds: [securityBlocked] };
    const challenge = await supertest(app)
        .post('/api/web/security/step-up-challenges')
        .set('authorization', bearer)
        .send({ action: 'security-grant', payload: scope });
    assert.equal(challenge.status, 200);
    const previousCode = sentCodes.get(oldEmail);
    assert.match(previousCode ?? '', /^[0-9]{8}$/);
    const [newOwner] = await db
        .insert(Meatbags_Table)
        .values({ email: 'new-owner-' + randomUUID() + '@example.test' })
        .returning({ id: Meatbags_Table.id });
    assert.ok(newOwner);
    await db.update(Ironbros_Table).set({ ownerMeatbagId: newOwner.id }).where(eq(Ironbros_Table.userId, principal.id));
    const replayOldHumanProof = await supertest(app)
        .post('/api/web/security/step-up-verify')
        .set('authorization', bearer)
        .send({
            challengeId: challenge.body.challengeId,
            code: previousCode,
            action: 'security-grant',
            payload: scope,
        });
    assert.equal(
        replayOldHumanProof.status,
        401,
        'previous Meatbag session is no longer authorized for the transferred Iron Bro',
    );
    await assert.rejects(
        setPolicyForOwner(
            principal.id,
            {
                category: 'SEC',
                requireHumanApproval: false,
                expectedRequireHumanApproval: true,
            },
            oldOwner,
        ),
        (err: unknown) => (err as { code?: string }).code === 'HUMAN_OWNER_CHANGED',
    );
    await assert.rejects(
        issueGrantForOwner(delivery, [securityBlocked], principal.id, oldOwner),
        (err: unknown) => (err as { code?: string }).code === 'HUMAN_OWNER_CHANGED',
    );
    const blocked = await saveReport(
        {
            requestId: delivery,
            checks: [checked(securityBlocked)],
            projectContext: context,
            securityAuthorizationToken: token,
        },
        principal.id,
    );
    assert.deepEqual(blocked.securityBlocked?.signalIds, [securityBlocked]);
    const rows = await db.select().from(ReviewChecks_Table).where(eq(ReviewChecks_Table.signalDeliveryId, delivery));
    assert.equal(rows[0]?.checkStatus, 'served');
});

test('two independently owned Iron Bros have isolated safeguard overrides', async () => {
    const [first, second] = await db.insert(Users_Table).values([{}, {}]).returning({ id: Users_Table.id });
    assert.ok(first && second);
    await seedClaimedTestIronbro(first.id);
    await seedClaimedTestIronbro(second.id);
    await updateSafeguardPolicy(first.id, {
        category: 'SEC',
        requireHumanApproval: false,
        expectedRequireHumanApproval: true,
    });
    const firstPolicies = await listSafeguardPolicies(first.id);
    const secondPolicies = await listSafeguardPolicies(second.id);
    assert.equal(firstPolicies.policies.find((item) => item.category === 'SEC')?.requireHumanApproval, false);
    assert.equal(secondPolicies.policies.find((item) => item.category === 'SEC')?.requireHumanApproval, true);
    assert.equal(secondPolicies.policies.find((item) => item.category === 'SEC')?.override, null);
});

test('opted-in CDQ withholding follows the ordinary warning/restriction protocol, unlike SEC', async () => {
    const [principal] = await db.insert(Users_Table).values({}).returning({ id: Users_Table.id });
    assert.ok(principal);
    await seedClaimedTestIronbro(principal.id);
    await updateSafeguardPolicy(principal.id, {
        category: 'CDQ',
        requireHumanApproval: true,
        expectedRequireHumanApproval: false,
    });
    const delivery = await addDelivery(principal.id, [ordinary, securityWithheld]);
    const key = randomUUID();
    const payload = {
        requestId: delivery,
        idempotencyKey: key,
        checks: [withheld(ordinary), withheld(securityWithheld)],
        projectContext: context,
    };
    await assert.rejects(saveReport(payload, principal.id), (error: unknown) => {
        const e = error as { code?: string; details?: { fieldPaths?: string[] } };
        assert.equal(e.code, 'WITHHELD_WARNING');
        assert.ok(e.details?.fieldPaths?.some((path) => path.includes(ordinary)));
        assert.equal(
            e.details?.fieldPaths?.some((path) => path.includes(securityWithheld)),
            false,
        );
        return true;
    });
    const rows = await db.select().from(ReviewChecks_Table).where(eq(ReviewChecks_Table.signalDeliveryId, delivery));
    assert.equal(rows.find((row) => row.signalId === ordinary)?.checkStatus, 'served');
    assert.equal(rows.find((row) => row.signalId === securityWithheld)?.checkStatus, 'withheld');
    const accepted = await saveReport({ ...payload, idempotencyKey: randomUUID() }, principal.id);
    assert.equal(accepted.isReported, true);
});

test('safeguard API rejects invalid category, boolean values and unknown fields with actionable codes', async () => {
    const [principal] = await db.insert(Users_Table).values({}).returning({ id: Users_Table.id });
    assert.ok(principal);
    await seedClaimedTestIronbro(principal.id);
    const session = await seedHumanTestSession(principal.id);
    const app = createApp();
    const bearer = 'Bearer ' + session.token;
    // Authorization precedes body validation; provide a scoped owner session
    // so the test actually exercises the invalid-input contract.
    await grantSafeguardScope(bearer);
    const cases = [
        {
            body: { category: 'Security', requireHumanApproval: true, expectedRequireHumanApproval: false },
            code: 'INVALID_CATEGORY',
        },
        {
            body: { category: 'SEC', requireHumanApproval: 'false', expectedRequireHumanApproval: true },
            code: 'INVALID_POLICY_VALUE',
        },
        {
            body: {
                category: 'SEC',
                requireHumanApproval: false,
                expectedRequireHumanApproval: true,
                ironbroId: stranger,
            },
            code: 'INVALID_ARGUMENTS',
        },
    ];
    for (const { body, code } of cases) {
        const response = await supertest(app)
            .put('/api/web/security/safeguards')
            .set('authorization', bearer)
            .send(body);
        assert.equal(response.status, 400);
        assert.equal(response.body.code, code);
        assert.ok(response.body.message);
        assert.equal(JSON.stringify(response.body).includes(stranger), false);
    }
    const challenge = await supertest(app)
        .post('/api/web/security/step-up-challenges')
        .set('authorization', bearer)
        .send({
            action: 'safeguard-update',
            payload: { category: 'not-a-code', requireHumanApproval: true, expectedRequireHumanApproval: false },
        });
    assert.equal(challenge.status, 400);
    assert.equal(challenge.body.code, 'INVALID_CATEGORY');
});

test('session-owned grant and report paths reject foreign IDs and preserve owner-scoped replay after #237', async () => {
    const [subject, foreign] = await db.insert(Users_Table).values([{}, {}]).returning({ id: Users_Table.id });
    assert.ok(subject && foreign);
    await seedClaimedTestIronbro(subject.id);
    await seedClaimedTestIronbro(foreign.id);
    const delivery = await addDelivery(subject.id, [securityBlocked, ordinary]);
    const reportKey = randomUUID();
    const report = {
        requestId: delivery,
        idempotencyKey: reportKey,
        checks: [checked(ordinary)],
        projectContext: context,
    };

    await assert.rejects(
        saveReport(report, foreign.id),
        (error: unknown) => (error as { code?: string }).code === 'REVIEW_NOT_FOUND',
    );
    await assert.rejects(
        getEligibleSecurityGrantSignals(delivery, foreign.id),
        (error: unknown) => (error as { code?: string }).code === 'REVIEW_NOT_FOUND',
    );
    await assert.rejects(
        issueGrantForOwner(delivery, [securityBlocked], foreign.id, await currentVerifiedHumanOwnerId(foreign.id)),
        (error: unknown) => (error as { code?: string }).code === 'REVIEW_NOT_FOUND',
    );

    const partial = await saveReport(report, subject.id);
    assert.deepEqual(partial.acceptedSignalIds, [ordinary]);
    assert.equal(partial.isReported, false);
    const candidates = await getEligibleSecurityGrantSignals(delivery, subject.id);
    assert.deepEqual(
        candidates.signals.map((item) => item.signalId),
        [securityBlocked],
    );
    const humanOwnerId = await currentVerifiedHumanOwnerId(subject.id);
    const { token } = await issueGrantForOwner(delivery, [securityBlocked], subject.id, humanOwnerId);
    const complete = await saveReport(
        {
            requestId: delivery,
            idempotencyKey: randomUUID(),
            checks: [checked(securityBlocked)],
            projectContext: context,
            securityAuthorizationToken: token,
        },
        subject.id,
    );
    assert.equal(complete.isReported, true);
    const repeated = await saveReport(report, subject.id);
    assert.equal(repeated.isReported, true);
    const rows = await db.select().from(ReviewChecks_Table).where(eq(ReviewChecks_Table.signalDeliveryId, delivery));
    assert.equal(rows.filter((row) => row.checkStatus !== 'served').length, 2);
});

/** Test-only persisted historical revisions. Production constraints remain enabled. */
test('issued snapshot, not live catalog, determines grant display, mixed report and scope eligibility', async () => {
    const [principal, foreign] = await db.insert(Users_Table).values([{}, {}]).returning({ id: Users_Table.id });
    assert.ok(principal && foreign);
    await seedClaimedTestIronbro(principal.id);
    await seedClaimedTestIronbro(foreign.id);

    const catalog = await db
        .select({
            id: Signals_Table.id,
            category: Signals_Table.category,
            index: Signals_Table.index,
            revisionId: Signals_Table.publishedRevisionId,
        })
        .from(Signals_Table)
        .where(inArray(Signals_Table.id, [ordinary, securityBlocked]));
    const historical = new Map<string, string>();
    for (const signal of catalog) {
        assert.ok(signal.revisionId);
        const [published] = await db
            .select()
            .from(SignalRevisions_Table)
            .where(eq(SignalRevisions_Table.id, signal.revisionId));
        assert.ok(published);
        // Isolated historical mismatch: retained published content may differ
        // from today's catalog. No ALTER, disabled triggers, or constraint bypass.
        const category = signal.category === 'SEC' ? 'CDQ' : 'SEC';
        const [revision] = await db
            .insert(SignalRevisions_Table)
            .values({
                signalId: signal.id,
                revisionNumber: published.revisionNumber + 100,
                content: {
                    ...published.content,
                    category,
                    code: category + '-' + String(signal.index).padStart(3, '0'),
                    name: 'Historical ' + category + ' name',
                    summary: 'Published historical safeguard classification',
                },
            })
            .returning({ id: SignalRevisions_Table.id });
        assert.ok(revision);
        historical.set(signal.id, revision.id);
    }

    const delivery = await addDelivery(principal.id, [ordinary, securityBlocked]);
    for (const [signalId, signalRevisionId] of historical) {
        await db
            .update(ReviewChecks_Table)
            .set({ signalRevisionId })
            .where(and(eq(ReviewChecks_Table.signalDeliveryId, delivery), eq(ReviewChecks_Table.signalId, signalId)));
    }
    // Live ordinary=CDQ, issued ordinary=SEC. Live securityBlocked=SEC,
    // issued securityBlocked=CDQ. Both paths MUST follow the issued snapshot.
    const eligible = await getEligibleSecurityGrantSignals(delivery, principal.id);
    assert.deepEqual(eligible.signals, [
        {
            signalId: ordinary,
            category: 'SEC',
            name: 'Historical SEC name',
            summary: 'Published historical safeguard classification',
        },
    ]);
    await assert.rejects(
        getEligibleSecurityGrantSignals(delivery, foreign.id),
        (error: unknown) => (error as { code?: string }).code === 'REVIEW_NOT_FOUND',
    );
    await assert.rejects(
        issueGrantForOwner(delivery, [securityBlocked], principal.id, await currentVerifiedHumanOwnerId(principal.id)),
        (error: unknown) => (error as { code?: string }).code === 'AUTHORIZATION_SCOPE_INVALID',
    );
    const mixed = await saveReport(
        { requestId: delivery, checks: [checked(ordinary), checked(securityBlocked)], projectContext: context },
        principal.id,
    );
    assert.deepEqual(mixed.securityBlocked?.signalIds, [ordinary]);
    assert.deepEqual(mixed.acceptedSignalIds, [securityBlocked]);
    assert.equal(mixed.isReported, false);
    const { token } = await createSecurityGrant(delivery, [ordinary], principal.id);
    const completed = await saveReport(
        {
            requestId: delivery,
            checks: [checked(ordinary)],
            projectContext: context,
            securityAuthorizationToken: token,
        },
        principal.id,
    );
    assert.equal(completed.isReported, true);
    assert.equal(completed.securityBlocked, undefined);
    const saved = await db.select().from(ReviewChecks_Table).where(eq(ReviewChecks_Table.signalDeliveryId, delivery));
    assert.equal(saved.filter((row) => row.checkStatus === 'checked').length, 2);

    // Ordinary public catalog editing publishes a later immutable revision.
    await db
        .update(Signals_Table)
        .set({ summary: 'Later public catalog description' })
        .where(eq(Signals_Table.id, ordinary));
    const afterEdit = await getEligibleSecurityGrantSignals(await addDelivery(principal.id, [ordinary]), principal.id);
    assert.deepEqual(afterEdit.signals, [], 'fresh CDQ issuance must not inherit an unrelated historical SEC snapshot');
});

test('security check revisions cannot be erased to bypass consent or reclassify history', async () => {
    const [principal] = await db.insert(Users_Table).values({}).returning({ id: Users_Table.id });
    assert.ok(principal);
    await seedClaimedTestIronbro(principal.id);
    const deliveryId = await addDelivery(principal.id, [securityWithheld]);
    const [check] = await db
        .select({ id: ReviewChecks_Table.id, signalRevisionId: ReviewChecks_Table.signalRevisionId })
        .from(ReviewChecks_Table)
        .where(eq(ReviewChecks_Table.signalDeliveryId, deliveryId));
    assert.ok(check?.signalRevisionId);
    await assert.rejects(
        db
            .update(ReviewChecks_Table)
            .set({ signalRevisionId: null as unknown as string })
            .where(eq(ReviewChecks_Table.id, check.id)),
    );
    const [still] = await db
        .select({ signalRevisionId: ReviewChecks_Table.signalRevisionId })
        .from(ReviewChecks_Table)
        .where(eq(ReviewChecks_Table.id, check.id));
    assert.equal(still?.signalRevisionId, check.signalRevisionId);
});
