import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { after, before, test } from 'node:test';
import { eq, sql } from 'drizzle-orm';
import {
    ContributionRestrictions_Table,
    ReviewSessions_Table,
    Subscriptions_Table,
    Users_Table,
} from '@iron-bro/db/restricted';
import { db, postgres, closeDatabaseConnection } from '../../lib/postgres.js';
import {
    applyAcceptedReportContribution,
    applyAcceptedRepeatedCloseContribution,
    deleteExpiredContributionRestrictions,
    getContributionEntitlement,
    getContributionEntitlementInTransaction,
    imposeAcceptedContributionRestriction,
    requireContributionCapability,
    withContributionCapability,
} from './contribution.service.js';
import { McpHttpError } from '../mcp/mcp.errors.js';

if (!process.env.DATABASE_URL) throw new Error('Contribution policy PostgreSQL integration requires DATABASE_URL');

let owner: string;
let other: string;
let admissionFirstUser: string;
let restrictionFirstUser: string;
let repeatableReadUser: string;
const checked = { signalId: 'ordinary', checkStatus: 'checked', finding: 'not-found', signalFeedback: 'ok' };
const report = (overrides: Record<string, unknown> = {}) => ({
    checks: [checked],
    protectedSecurityWithheldCheckIds: new Set<string>(),
    ...overrides,
});

before(async () => {
    const users = await db
        .insert(Users_Table)
        .values(
            [0, 1, 2, 3, 4].map(() => ({ authIssuer: 'contribution-policy-integration', authSubject: randomUUID() })),
        )
        .returning({ id: Users_Table.id });
    owner = users[0]!.id;
    other = users[1]!.id;
    admissionFirstUser = users[2]!.id;
    restrictionFirstUser = users[3]!.id;
    repeatableReadUser = users[4]!.id;
    // A paying subscriber is NOT granted immunity from contribution restrictions.
    await db.insert(Subscriptions_Table).values({
        userId: owner,
        provider: 'contribution-test',
        providerSubscriptionId: randomUUID(),
        status: 'active',
        currentPeriodEnd: new Date(Date.now() + 86_400_000),
    });
});

after(async () => {
    if (owner) {
        await db.delete(Subscriptions_Table).where(eq(Subscriptions_Table.userId, owner));
        await db.delete(Users_Table).where(eq(Users_Table.id, owner));
    }
    if (other) await db.delete(Users_Table).where(eq(Users_Table.id, other));
    for (const userId of [admissionFirstUser, restrictionFirstUser, repeatableReadUser]) {
        if (!userId) continue;
        await db.delete(ReviewSessions_Table).where(eq(ReviewSessions_Table.userId, userId));
        await db.delete(Users_Table).where(eq(Users_Table.id, userId));
    }
    await closeDatabaseConnection();
});

test('new users have High Ground, owner-only reads and no historical or subscription scoring', async () => {
    const fresh = await getContributionEntitlement(owner);
    assert.equal(fresh.tier, 'the-high-ground');
    assert.equal(fresh.restrictionExpiresAt, null);
    assert.equal(fresh.capabilities['review:create-distributed'], true);
    assert.equal((await getContributionEntitlement(other)).tier, 'the-high-ground');
    await assert.rejects(
        getContributionEntitlement(randomUUID()),
        (error: unknown) => error instanceof McpHttpError && error.code === 'UNKNOWN_USER',
    );
});

test('first withheld warning and transport replay write NOTHING; accepted guarded withholding is exempt', async () => {
    // The lifecycle child owns warning persistence. Calling the policy read
    // alone must never modify any account state on first attempt/replay.
    assert.equal((await getContributionEntitlement(owner)).restrictionExpiresAt, null);
    await db.transaction(async (tx) => {
        assert.equal(await applyAcceptedReportContribution(tx, owner, new Date(), report()), false);
        const protectedSecurity = {
            checks: [
                {
                    signalId: 'security',
                    checkStatus: 'withheld',
                    finding: 'withheld',
                    userVerdict: 'withheld',
                    agentSuggestedVerdict: 'withheld',
                    fixStatus: 'withheld',
                    userNote: 'withheld',
                    signalFeedback: 'ok',
                },
            ],
            protectedSecurityWithheldCheckIds: new Set(['security']),
        };
        assert.equal(await applyAcceptedReportContribution(tx, owner, new Date(), protectedSecurity), false);
    });
    assert.equal((await getContributionEntitlement(owner)).tier, 'the-high-ground');
});

test('accepted projectContext-only withheld triggers one atomic 24h restriction; paying does not bypass', async () => {
    const at = new Date();
    const restricted = await db.transaction(async (tx) => {
        const applied = await applyAcceptedReportContribution(
            tx,
            owner,
            at,
            report({ projectContext: { languages: 'withheld', tools: 'withheld' } }),
        );
        assert.equal(applied, true);
        const [row] = await tx
            .select({ expiresAt: ContributionRestrictions_Table.expiresAt })
            .from(ContributionRestrictions_Table)
            .where(eq(ContributionRestrictions_Table.userId, owner))
            .limit(1);
        return row!.expiresAt;
    });
    assert.equal(restricted.getTime(), at.getTime() + 86_400_000);
    assert.equal((await getContributionEntitlement(other)).tier, 'the-high-ground');
    const access = await getContributionEntitlement(owner);
    assert.equal(access.tier, 'ainakin-slopwalker');
    assert.equal(access.capabilities['review:start-sequential'], true);
    assert.equal(access.capabilities['review:report-issued'], true);
    assert.equal(access.capabilities['review:recover-distributed-assignment'], true);
    assert.equal(access.capabilities['review:create-distributed'], false);
    await assert.rejects(
        withContributionCapability(owner, 'review:create-distributed', async () => undefined),
        (error: unknown) => error instanceof McpHttpError && error.code === 'CONTRIBUTION_RESTRICTED',
    );
    await withContributionCapability(owner, 'review:report-issued', async (tx) => {
        await requireContributionCapability(tx, owner, 'review:recover-distributed-assignment');
    });
    await withContributionCapability(other, 'review:create-distributed', async () => undefined);
    const boundary = await getContributionEntitlement(owner, restricted);
    assert.equal(boundary.tier, 'the-high-ground');
    assert.equal(boundary.restrictionExpiresAt, null);
    assert.equal(boundary.capabilities['review:create-distributed'], true);
});

test('accepted report retries never extend expiry; independent events do', async () => {
    const first = new Date();
    const later = new Date(first.getTime() + 3_600_000);
    const original = await db.transaction((tx) => imposeAcceptedContributionRestriction(tx, owner, first));
    const retry = await db.transaction((tx) => imposeAcceptedContributionRestriction(tx, owner, first));
    assert.equal(retry.getTime(), original.getTime());
    const extended = await db.transaction((tx) => imposeAcceptedContributionRestriction(tx, owner, later));
    assert.equal(extended.getTime(), later.getTime() + 86_400_000);
    const oldRetry = await db.transaction((tx) => imposeAcceptedContributionRestriction(tx, owner, first));
    assert.equal(oldRetry.getTime(), extended.getTime());
});

test('two simultaneous distinct event writes never lose the later expiry', async () => {
    const earlier = new Date();
    const later = new Date(earlier.getTime() + 7_200_000);
    const results = await Promise.all([
        db.transaction((tx) => imposeAcceptedContributionRestriction(tx, owner, earlier)),
        db.transaction((tx) => imposeAcceptedContributionRestriction(tx, owner, later)),
    ]);
    assert.equal(results.length, 2);
    const [row] = await db
        .select({ expiresAt: ContributionRestrictions_Table.expiresAt })
        .from(ContributionRestrictions_Table)
        .where(eq(ContributionRestrictions_Table.userId, owner));
    assert.equal(row?.expiresAt.getTime(), later.getTime() + 86_400_000);
});

test('restriction participates in caller transaction and rolls back on report failure', async () => {
    const [beforeRow] = await db
        .select({ expiresAt: ContributionRestrictions_Table.expiresAt })
        .from(ContributionRestrictions_Table)
        .where(eq(ContributionRestrictions_Table.userId, owner));
    await assert.rejects(
        db.transaction(async (tx) => {
            await imposeAcceptedContributionRestriction(tx, owner, new Date(Date.now() + 20_000_000));
            throw new Error('Simulated report rollback');
        }),
        /Simulated report rollback/,
    );
    const [afterRow] = await db
        .select({ expiresAt: ContributionRestrictions_Table.expiresAt })
        .from(ContributionRestrictions_Table)
        .where(eq(ContributionRestrictions_Table.userId, owner));
    assert.equal(afterRow?.expiresAt.getTime(), beforeRow?.expiresAt.getTime());
});

test('protected result mixed with ordinary metadata is NOT blanket exempt', async () => {
    const applied = await db.transaction((tx) =>
        applyAcceptedReportContribution(tx, owner, new Date(), {
            checks: [
                {
                    signalId: 'security',
                    checkStatus: 'withheld',
                    finding: 'withheld',
                    userVerdict: 'withheld',
                    agentSuggestedVerdict: 'withheld',
                    fixStatus: 'withheld',
                    userNote: 'withheld',
                    signalFeedback: 'ok',
                },
            ],
            projectContext: { frameworks: 'withheld' },
            protectedSecurityWithheldCheckIds: new Set(['security']),
        }),
    );
    assert.equal(applied, true);
});

test('expired rows can be cleared safely but expiry is enforced without cleanup', async () => {
    await db
        .update(ContributionRestrictions_Table)
        .set({ expiresAt: new Date(Date.now() - 1000) })
        .where(eq(ContributionRestrictions_Table.userId, owner));
    assert.equal((await getContributionEntitlement(owner)).tier, 'the-high-ground');
    assert.equal(await deleteExpiredContributionRestrictions(), 1);
    assert.equal((await getContributionEntitlement(owner)).restrictionExpiresAt, null);
    assert.equal((await getContributionEntitlement(other)).tier, 'the-high-ground');
});

test('first close warning is non-mutating; accepted repeated close restricts exactly once', async () => {
    // F handles first-close warning state and must not call the policy on it.
    assert.equal((await getContributionEntitlement(owner)).tier, 'the-high-ground');
    const acceptedAt = new Date();
    await db.transaction((tx) => applyAcceptedRepeatedCloseContribution(tx, owner, acceptedAt));
    const [first] = await db
        .select({ expiresAt: ContributionRestrictions_Table.expiresAt })
        .from(ContributionRestrictions_Table)
        .where(eq(ContributionRestrictions_Table.userId, owner));
    assert.equal(first!.expiresAt.getTime(), acceptedAt.getTime() + 86_400_000);
    await db.transaction((tx) => applyAcceptedRepeatedCloseContribution(tx, owner, acceptedAt));
    const [replay] = await db
        .select({ expiresAt: ContributionRestrictions_Table.expiresAt })
        .from(ContributionRestrictions_Table)
        .where(eq(ContributionRestrictions_Table.userId, owner));
    assert.equal(replay!.expiresAt.getTime(), first!.expiresAt.getTime());
    assert.equal((await getContributionEntitlement(owner)).tier, 'ainakin-slopwalker');
});

/**
 * Deterministic ordering of real PostgreSQL row locks: the admission callback
 * and restriction upsert cannot both proceed before the holder commits.
 */
/** Observe actual PostgreSQL lock waiting instead of relying on timing sleeps. */
async function waitForBlockedBackend(pid: number): Promise<void> {
    for (let attempt = 0; attempt < 100; attempt += 1) {
        const { rows } = await postgres.pool.query<{ blocked: boolean }>(
            "SELECT EXISTS(SELECT 1 FROM pg_stat_activity WHERE pid = $1 AND wait_event_type = 'Lock') AS blocked",
            [pid],
        );
        if (rows[0]?.blocked) return;
        await new Promise((resolve) => setTimeout(resolve, 20));
    }
    throw new Error(`Backend ${pid} did not block on PostgreSQL owner-row lock`);
}

async function postgresBackendPid(tx: Parameters<Parameters<typeof db.transaction>[0]>[0]): Promise<number> {
    const result = await tx.execute(sql`SELECT pg_backend_pid() AS pid`);
    return (result.rows[0] as { pid: number }).pid;
}

test('concurrent restriction wins: distributed admission waits and is denied', async () => {
    let unblockWriter!: () => void;
    let writerLocked!: () => void;
    const writerMayCommit = new Promise<void>((resolve) => {
        unblockWriter = resolve;
    });
    const writerAcquired = new Promise<void>((resolve) => {
        writerLocked = resolve;
    });
    const acceptedAt = new Date();
    const writer = db.transaction(async (tx) => {
        await imposeAcceptedContributionRestriction(tx, restrictionFirstUser, acceptedAt);
        writerLocked();
        await writerMayCommit;
    });
    await writerAcquired;
    let didCreate = false;
    let notifyWaiter!: (pid: number) => void;
    const waiterPid = new Promise<number>((resolve) => {
        notifyWaiter = resolve;
    });
    const admitted = db.transaction(async (tx) => {
        notifyWaiter(await postgresBackendPid(tx));
        await requireContributionCapability(tx, restrictionFirstUser, 'review:create-distributed');
        didCreate = true;
        await tx.insert(ReviewSessions_Table).values({ userId: restrictionFirstUser, selectionSnapshot: {} });
    });
    // This must observe the actual waiting row-lock in a second DB connection.
    try {
        await waitForBlockedBackend(await waiterPid);
        assert.equal(didCreate, false, 'admission must wait for restriction transaction');
    } finally {
        unblockWriter();
    }
    await writer;
    await assert.rejects(
        admitted,
        (error: unknown) => error instanceof McpHttpError && error.code === 'CONTRIBUTION_RESTRICTED',
    );
    assert.equal(didCreate, false);
    assert.equal((await getContributionEntitlement(restrictionFirstUser)).tier, 'ainakin-slopwalker');
});

test('concurrent admission wins: distributed creation commits before restriction', async () => {
    let finishAdmission!: () => void;
    let admittedLocked!: () => void;
    const admissionMayCommit = new Promise<void>((resolve) => {
        finishAdmission = resolve;
    });
    const admissionAcquired = new Promise<void>((resolve) => {
        admittedLocked = resolve;
    });
    const created = withContributionCapability(admissionFirstUser, 'review:create-distributed', async (tx) => {
        const decision = await getContributionEntitlementInTransaction(tx, admissionFirstUser);
        assert.equal(decision.tier, 'the-high-ground');
        const [row] = await tx
            .insert(ReviewSessions_Table)
            .values({ userId: admissionFirstUser, selectionSnapshot: {} })
            .returning({ id: ReviewSessions_Table.id });
        admittedLocked();
        await admissionMayCommit;
        return row!.id;
    });
    await admissionAcquired;
    let writerCommitted = false;
    let notifyWriter!: (pid: number) => void;
    const writerPid = new Promise<number>((resolve) => {
        notifyWriter = resolve;
    });
    const writer = db
        .transaction(async (tx) => {
            notifyWriter(await postgresBackendPid(tx));
            await imposeAcceptedContributionRestriction(tx, admissionFirstUser, new Date());
        })
        .then(() => {
            writerCommitted = true;
        });
    try {
        await waitForBlockedBackend(await writerPid);
        assert.equal(writerCommitted, false, 'restriction must wait for admitted session commit');
    } finally {
        finishAdmission();
    }
    const sessionId = await created;
    await writer;
    assert.equal(writerCommitted, true);
    const [session] = await db
        .select({ id: ReviewSessions_Table.id })
        .from(ReviewSessions_Table)
        .where(eq(ReviewSessions_Table.id, sessionId));
    assert.equal(session?.id, sessionId, 'already-created distributed review remains recoverable');
    assert.equal((await getContributionEntitlement(admissionFirstUser)).tier, 'ainakin-slopwalker');
    // A new distributed session is denied; the existing session survives.
    await assert.rejects(
        withContributionCapability(admissionFirstUser, 'review:create-distributed', async () => undefined),
        (error: unknown) => error instanceof McpHttpError && error.code === 'CONTRIBUTION_RESTRICTED',
    );
});

test('REPEATABLE READ stale snapshot fails 40001 after restriction wins owner lock', async () => {
    let reportSnapshot!: (pid: number) => void;
    let continueAdmission!: () => void;
    let reportWriterLocked!: () => void;
    let commitWriter!: () => void;
    const snapshotReady = new Promise<number>((resolve) => {
        reportSnapshot = resolve;
    });
    const startAdmission = new Promise<void>((resolve) => {
        continueAdmission = resolve;
    });
    const writerLocked = new Promise<void>((resolve) => {
        reportWriterLocked = resolve;
    });
    const writerMayCommit = new Promise<void>((resolve) => {
        commitWriter = resolve;
    });
    let didCreate = false;
    // #137's frozen-selection transaction may establish its RR snapshot
    // BEFORE a concurrent accepted-withheld report writes the restriction.
    const admission = db.transaction(
        async (tx) => {
            const pid = await postgresBackendPid(tx);
            const [ownerRow] = await tx
                .select({ id: Users_Table.id })
                .from(Users_Table)
                .where(eq(Users_Table.id, repeatableReadUser))
                .limit(1);
            assert.equal(ownerRow?.id, repeatableReadUser);
            reportSnapshot(pid);
            await startAdmission;
            await requireContributionCapability(tx, repeatableReadUser, 'review:create-distributed');
            didCreate = true;
            await tx.insert(ReviewSessions_Table).values({ userId: repeatableReadUser, selectionSnapshot: {} });
        },
        { isolationLevel: 'repeatable read' },
    );
    const admissionPid = await snapshotReady;
    const acceptedAt = new Date();
    const writer = db.transaction(async (tx) => {
        await imposeAcceptedContributionRestriction(tx, repeatableReadUser, acceptedAt);
        reportWriterLocked();
        await writerMayCommit;
    });
    await writerLocked;
    // The admission now waits on the same owner row, but must NOT continue
    // with its earlier RR snapshot when the writer commits.
    continueAdmission();
    try {
        await waitForBlockedBackend(admissionPid);
        assert.equal(didCreate, false);
    } finally {
        commitWriter();
    }
    await writer;
    await assert.rejects(
        admission,
        (error: unknown) => {
            const failure = error as { code?: string; cause?: { code?: string } };
            return failure.code === '40001' || failure.cause?.code === '40001';
        },
        'stale RR snapshot must abort with PostgreSQL serialization failure',
    );
    assert.equal(didCreate, false);
    assert.equal((await getContributionEntitlement(repeatableReadUser)).tier, 'ainakin-slopwalker');
    // Retry the WHOLE frozen-selection transaction with a fresh snapshot:
    // normal policy denial rather than accidentally creating a session.
    await assert.rejects(
        db.transaction(
            async (tx) => requireContributionCapability(tx, repeatableReadUser, 'review:create-distributed'),
            { isolationLevel: 'repeatable read' },
        ),
        (error: unknown) => error instanceof McpHttpError && error.code === 'CONTRIBUTION_RESTRICTED',
    );
});
