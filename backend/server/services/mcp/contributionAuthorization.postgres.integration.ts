import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { after, before, test } from 'node:test';
import { eq } from 'drizzle-orm';
import {
    ReviewCiTokens_Table,
    ReviewSessions_Table,
    Subscriptions_Table,
    ThresholdPolicies_Table,
    Users_Table,
} from '@iron-bro/db/restricted';
import { db, closeDatabaseConnection } from '../../lib/postgres.js';
import {
    imposeAcceptedContributionRestriction,
    getContributionEntitlement,
} from '../contribution/contribution.service.js';
import { McpHttpError } from './mcp.errors.js';
import { issueReviewCiToken, revokeReviewCiToken, getAuthenticatedCiResults } from './ciReviewToken.service.js';
import { getThresholds, setThresholds } from './threshold.service.js';

if (!process.env.DATABASE_URL) throw new Error('Contribution authorization integration requires DATABASE_URL');

const users: Record<string, string> = {};
const reviews: Record<string, string> = {};
const scenarios = ['unpaid', 'paidRestricted', 'historicalPaid', 'other', 'thresholdRace', 'tokenRace'] as const;

before(async () => {
    const inserted = await db
        .insert(Users_Table)
        .values(
            scenarios.map(() => ({ authIssuer: 'contribution-auth-migration-integration', authSubject: randomUUID() })),
        )
        .returning({ id: Users_Table.id });
    for (const [index, scenario] of scenarios.entries()) users[scenario] = inserted[index]!.id;

    const sessions = await db
        .insert(ReviewSessions_Table)
        .values(scenarios.map((scenario) => ({ userId: users[scenario]!, selectionSnapshot: {} })))
        .returning({ id: ReviewSessions_Table.id, userId: ReviewSessions_Table.userId });
    for (const session of sessions) {
        const scenario = scenarios.find((name) => users[name] === session.userId)!;
        reviews[scenario] = session.id;
    }
    await db.insert(Subscriptions_Table).values(
        ['paidRestricted', 'historicalPaid'].map((scenario) => ({
            userId: users[scenario]!,
            provider: 'contribution-auth-integration',
            providerSubscriptionId: randomUUID(),
            status: 'active' as const,
            currentPeriodEnd: new Date(Date.now() + 86_400_000),
        })),
    );
});

after(async () => {
    await closeDatabaseConnection();
});

const restricted = (error: unknown) =>
    error instanceof McpHttpError && error.status === 403 && error.code === 'CONTRIBUTION_RESTRICTED';
const unauthorized = (error: unknown) => error instanceof McpHttpError && error.code === 'UNAUTHORIZED';

test('new High Ground owner without subscription can write thresholds and issue review-scoped CI token', async () => {
    const owner = users.unpaid!;
    assert.equal((await getContributionEntitlement(owner)).tier, 'the-high-ground');
    const policy = await setThresholds({ expectedRevision: 0, rules: [] }, owner);
    assert.deepEqual(policy, { revision: 1, rules: [] });
    assert.deepEqual(await getThresholds({}, owner), policy);

    const credential = await issueReviewCiToken({ reviewSessionId: reviews.unpaid! }, owner);
    assert.match(credential.token, /^ibci_[a-f0-9]{64}$/);
    assert.equal((await getAuthenticatedCiResults(credential.token, reviews.unpaid!)).state, 'incomplete');

    await assert.rejects(
        issueReviewCiToken({ reviewSessionId: reviews.other! }, owner),
        (error: unknown) => error instanceof McpHttpError && error.code === 'REVIEW_NOT_FOUND',
    );
    await assert.rejects(getAuthenticatedCiResults(credential.token, reviews.other!), unauthorized);
    await assert.rejects(
        revokeReviewCiToken({ tokenId: credential.tokenId }, users.other!),
        (error: unknown) => error instanceof McpHttpError && error.code === 'TOKEN_NOT_FOUND',
    );

    const expired = await issueReviewCiToken({ reviewSessionId: reviews.unpaid! }, owner);
    await db
        .update(ReviewCiTokens_Table)
        .set({ expiresAt: new Date(Date.now() - 1000) })
        .where(eq(ReviewCiTokens_Table.id, expired.tokenId));
    await assert.rejects(getAuthenticatedCiResults(expired.token, reviews.unpaid!), unauthorized);

    await revokeReviewCiToken({ tokenId: credential.tokenId }, owner);
    await assert.rejects(getAuthenticatedCiResults(credential.token, reviews.unpaid!), unauthorized);
});

test('historical billing expiry and Ainakin restriction do not invalidate an existing scoped CI read token', async () => {
    const owner = users.historicalPaid!;
    const credential = await issueReviewCiToken({ reviewSessionId: reviews.historicalPaid! }, owner);
    await db
        .update(Subscriptions_Table)
        .set({ currentPeriodEnd: new Date(Date.now() - 10_000) })
        .where(eq(Subscriptions_Table.userId, owner));

    assert.equal((await getAuthenticatedCiResults(credential.token, reviews.historicalPaid!)).state, 'incomplete');
    const stillHighGround = await issueReviewCiToken({ reviewSessionId: reviews.historicalPaid! }, owner);
    assert.match(stillHighGround.token, /^ibci_[a-f0-9]{64}$/);

    await db.transaction((tx) => imposeAcceptedContributionRestriction(tx, owner, new Date()));
    assert.equal((await getContributionEntitlement(owner)).tier, 'ainakin-slopwalker');
    assert.equal((await getAuthenticatedCiResults(credential.token, reviews.historicalPaid!)).state, 'incomplete');
    await assert.rejects(issueReviewCiToken({ reviewSessionId: reviews.historicalPaid! }, owner), restricted);

    // Revocation is a recovery/safety action, even during restriction.
    await revokeReviewCiToken({ tokenId: credential.tokenId }, owner);
    await assert.rejects(getAuthenticatedCiResults(credential.token, reviews.historicalPaid!), unauthorized);
});

test('historically paid restricted owner cannot write thresholds or issue CI tokens', async () => {
    const owner = users.paidRestricted!;
    await db.transaction((tx) => imposeAcceptedContributionRestriction(tx, owner, new Date()));
    await assert.rejects(setThresholds({ expectedRevision: 0, rules: [] }, owner), restricted);
    await assert.rejects(issueReviewCiToken({ reviewSessionId: reviews.paidRestricted! }, owner), restricted);
    assert.deepEqual(await getThresholds({}, owner), { revision: 0, rules: [] });

    const [policy] = await db
        .select({ userId: ThresholdPolicies_Table.userId })
        .from(ThresholdPolicies_Table)
        .where(eq(ThresholdPolicies_Table.userId, owner))
        .limit(1);
    const [token] = await db
        .select({ id: ReviewCiTokens_Table.id })
        .from(ReviewCiTokens_Table)
        .where(eq(ReviewCiTokens_Table.userId, owner))
        .limit(1);
    assert.equal(policy, undefined, 'rejected threshold operation must not create a policy row');
    assert.equal(token, undefined, 'rejected token operation must not persist a bearer');
});

/**
 * Start a real write while an accepted restriction holds the same user-row lock.
 * The write must stay pending until the restriction transaction commits, then
 * fail with CONTRIBUTION_RESTRICTED without persisting anything.
 */
async function restrictionWins<T>(userId: string, action: () => Promise<T>): Promise<void> {
    let signalLocked!: () => void;
    let finishWriter!: () => void;
    const writerLocked = new Promise<void>((resolve) => {
        signalLocked = resolve;
    });
    const writerCanCommit = new Promise<void>((resolve) => {
        finishWriter = resolve;
    });
    const writer = db.transaction(async (tx) => {
        await imposeAcceptedContributionRestriction(tx, userId, new Date());
        signalLocked();
        await writerCanCommit;
    });
    await writerLocked;
    let settled = false;
    const attempted = action()
        .then(
            () => ({ success: true as const }),
            (error: unknown) => ({ success: false as const, error }),
        )
        .finally(() => {
            settled = true;
        });
    try {
        await new Promise<void>((resolve) => setTimeout(resolve, 75));
        assert.equal(settled, false, 'admission must block behind the restriction writer owner-row lock');
    } finally {
        finishWriter();
    }
    await writer;
    const result = await attempted;
    assert.equal(result.success, false, 'restricted write must not commit');
    if (!result.success) assert.ok(restricted(result.error), 'expected contribution denial after lock wait');
}

test('threshold write racing an accepted restriction cannot commit unauthorized policy revision', async () => {
    const userId = users.thresholdRace!;
    await restrictionWins(userId, () => setThresholds({ expectedRevision: 0, rules: [] }, userId));
    assert.deepEqual(await getThresholds({}, userId), { revision: 0, rules: [] });
    const [policy] = await db
        .select({ revision: ThresholdPolicies_Table.revision })
        .from(ThresholdPolicies_Table)
        .where(eq(ThresholdPolicies_Table.userId, userId))
        .limit(1);
    assert.equal(policy, undefined);
});

test('CI token creation racing an accepted restriction cannot commit unauthorized credential', async () => {
    const userId = users.tokenRace!;
    await restrictionWins(userId, () => issueReviewCiToken({ reviewSessionId: reviews.tokenRace! }, userId));
    const [token] = await db
        .select({ id: ReviewCiTokens_Table.id })
        .from(ReviewCiTokens_Table)
        .where(eq(ReviewCiTokens_Table.userId, userId))
        .limit(1);
    assert.equal(token, undefined);
});
