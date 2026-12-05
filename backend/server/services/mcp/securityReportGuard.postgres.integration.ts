import assert from 'node:assert/strict';
import { randomBytes, randomUUID } from 'node:crypto';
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
let owner: string;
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
    const users = await db
        .insert(Users_Table)
        .values([0, 1, 2].map(() => ({ authIssuer: 'security-guard-integration', authSubject: randomUUID() })))
        .returning({ id: Users_Table.id });
    assert.equal(users.length, 3);
    [owner, stranger, anonymous] = users.map((user) => user.id);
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
                remediation: 'Generic remediation',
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
    assert.equal(forbidden.status, 404);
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
    for (const wrongId of [ordinary, securityWithheld, randomUUID()]) {
        const wrong = await supertest(app)
            .post('/api/web/security/authorizations')
            .set('authorization', 'Bearer ' + session.token)
            .send({ requestId, signalIds: [wrongId] });
        assert.equal(wrong.status, 409);
        assert.equal(JSON.stringify(wrong.body).includes(wrongId), false);
    }
    const granted = await supertest(app)
        .post('/api/web/security/authorizations')
        .set('authorization', 'Bearer ' + session.token)
        .send({ requestId, signalIds: [securityBlocked] });
    assert.equal(granted.status, 200);
    assert.ok(verifySecurityGrant(granted.body.token));
    assert.match(granted.headers['cache-control'], /no-store/);
    assert.equal(granted.headers['referrer-policy'], 'no-referrer');
    assert.equal(JSON.stringify(granted.body).includes('Security Owner'), false);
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
