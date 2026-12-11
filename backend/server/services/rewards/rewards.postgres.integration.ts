import assert from 'node:assert/strict';
import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { after, before, test } from 'node:test';
import express from 'express';
import supertest from 'supertest';
import { count, eq } from 'drizzle-orm';
import {
    ContributionRestrictions_Table, Ironbros_Table, Meatbags_Table, MeatbagSessions_Table, Users_Table,
    MeatbagAuthRates_Table, RewardTasks_Table, TaskCompletions_Table, RewardCoupons_Table,
    RewardCouponCodes_Table, RewardCouponCodeRedemptions_Table,
} from '@iron-bro/db/restricted';
import { db, closeDatabaseConnection } from '../../lib/postgres.js';
import { rewardsRouter } from '../../routes/rewards.js';
import { getContributionEntitlement, imposeAcceptedContributionRestriction } from '../contribution/contribution.service.js';
import { McpHttpError } from '../mcp/mcp.errors.js';
import {
    getRewardDashboard, submitRewardTask, claimHighGroundCoupon, reviewRewardSubmission,
    createRewardCode, redeemRewardCode, listRewardsForAdmin, issueRewardCoupon,
} from './rewards.service.js';

if (!process.env.DATABASE_URL) throw new Error('Rewards integration requires a disposable DATABASE_URL');
const owners: Array<{ owner: string; user: string }> = [];
const previousAdmin = process.env.IRON_BRO_REWARDS_ADMIN_MEATBAG_ID;
let admin: string;
let other: string;
let adminUser: string;
let taskId: string;
const prefix = randomBytes(7).toString('hex');
const digest = (value: string) => createHash('sha256').update(value).digest('hex');
const token = () => 'ibh_' + randomBytes(32).toString('base64url');
const fails = (code: string) => (e: unknown) => e instanceof McpHttpError && e.code === code;

async function makeOwner() {
    const [meatbag] = await db.insert(Meatbags_Table).values({
        email: `rewards-${prefix}-${randomBytes(4).toString('hex')}@example.test`,
    }).returning({ id: Meatbags_Table.id });
    const [user] = await db.insert(Users_Table).values({}).returning({ id: Users_Table.id });
    await db.insert(Ironbros_Table).values({
        userId: user.id,
        alias: 'rw-' + randomBytes(6).toString('hex'),
        displayName: 'Rewards Test Iron Bro',
        ownerMeatbagId: meatbag.id,
        claimedAt: new Date(),
    });
    owners.push({ owner: meatbag.id, user: user.id });
    return { owner: meatbag.id, user: user.id };
}
async function makeSession(owner: string, scopes: Array<'rewards:manage' | 'password:change'>) {
    const bearer = token();
    await db.insert(MeatbagSessions_Table).values({
        meatbagId: owner,
        tokenHash: digest(bearer),
        expiresAt: new Date(Date.now() + 86_400_000),
        stepupAt: scopes.length ? new Date() : null,
        stepupScopes: scopes,
    });
    return bearer;
}
before(async () => {
    const a = await makeOwner();
    const b = await makeOwner();
    admin = a.owner; adminUser = a.user; other = b.owner;
    process.env.IRON_BRO_REWARDS_ADMIN_MEATBAG_ID = admin;
    const [task] = await db.insert(RewardTasks_Table).values({
        slug: 'reward-integration-' + prefix, title: 'Check code quality community',
        description: 'Submit one verified contribution', cooldownSeconds: null,
    }).returning({ id: RewardTasks_Table.id });
    taskId = task.id;
});
after(async () => {
    if (taskId) {
        // Tests use only their freshly generated codes, identified by their unique description prefix.
        const ownCodes = await db.select({ id: RewardCouponCodes_Table.id }).from(RewardCouponCodes_Table)
            .where(eq(RewardCouponCodes_Table.description, 'test-' + prefix));
        for (const entry of ownCodes) {
            await db.delete(RewardCouponCodeRedemptions_Table).where(eq(RewardCouponCodeRedemptions_Table.couponCodeId, entry.id));
        }
        for (const entry of owners) {
            await db.delete(RewardCoupons_Table).where(eq(RewardCoupons_Table.meatbagId, entry.owner));
            await db.delete(TaskCompletions_Table).where(eq(TaskCompletions_Table.meatbagId, entry.owner));
            await db.delete(MeatbagSessions_Table).where(eq(MeatbagSessions_Table.meatbagId, entry.owner));
            await db.delete(MeatbagAuthRates_Table).where(eq(MeatbagAuthRates_Table.keyHash, digest('reward-code-attempt:' + entry.owner)));
            await db.delete(Ironbros_Table).where(eq(Ironbros_Table.userId, entry.user));
            await db.delete(ContributionRestrictions_Table).where(eq(ContributionRestrictions_Table.userId, entry.user));
            await db.delete(Users_Table).where(eq(Users_Table.id, entry.user));
            await db.delete(Meatbags_Table).where(eq(Meatbags_Table.id, entry.owner));
        }
        for (const entry of ownCodes) {
            await db.delete(RewardCouponCodes_Table).where(eq(RewardCouponCodes_Table.id, entry.id));
        }
        await db.delete(RewardTasks_Table).where(eq(RewardTasks_Table.id, taskId));
    }
    if (previousAdmin === undefined) delete process.env.IRON_BRO_REWARDS_ADMIN_MEATBAG_ID;
    else process.env.IRON_BRO_REWARDS_ADMIN_MEATBAG_ID = previousAdmin;
    await closeDatabaseConnection();
});

test('submissions without verification evidence cannot create pending rewards', async () => {
    await assert.rejects(submitRewardTask(other, taskId, ' '), fails('PROOF_REQUIRED'));
    const history = await db.select().from(TaskCompletions_Table)
        .where(eq(TaskCompletions_Table.meatbagId, other));
    assert.equal(history.length, 0);
});

test('concurrent owner task submissions serialize, and only one approval creates one coupon', async () => {
    const results = await Promise.allSettled([
        submitRewardTask(other, taskId, 'https://example.test/share'),
        submitRewardTask(other, taskId, 'https://example.test/share'),
    ]);
    assert.equal(results.filter((v) => v.status === 'fulfilled').length, 1);
    assert.ok(results.some((v) => v.status === 'rejected' && fails('TASK_PENDING')(v.reason)));
    const pending = (await getRewardDashboard(other)).tasks.find((v) => v.id === taskId);
    assert.equal(pending?.pending, true);
    const [submission] = await db.select().from(TaskCompletions_Table)
        .where(eq(TaskCompletions_Table.meatbagId, other));
    assert.equal((await reviewRewardSubmission(admin, submission.id, 'approved')).status, 'approved');
    const [reviewed] = await db.select().from(TaskCompletions_Table)
        .where(eq(TaskCompletions_Table.id, submission.id));
    assert.equal(reviewed.status, 'approved');
    assert.equal(reviewed.proof, null, 'Social identifiers must be discarded after review');
    await assert.rejects(reviewRewardSubmission(admin, submission.id, 'approved'), fails('SUBMISSION_UNAVAILABLE'));
    assert.equal((await getRewardDashboard(other)).tasks.find((v) => v.id === taskId), undefined);
    assert.equal((await getRewardDashboard(other)).coupons.length, 1);
});

test('rejected task submissions are limited to ten per rolling 24 hours, without granting coupons', async () => {
    const spamOwner = await makeOwner();
    for (let i = 0; i < 10; i += 1) {
        const submitted = await submitRewardTask(spamOwner.owner, taskId, 'https://example.test/post-' + i);
        const rejected = await reviewRewardSubmission(admin, submitted.submissionId, 'rejected');
        assert.equal(rejected.couponId, null);
    }
    await assert.rejects(
        submitRewardTask(spamOwner.owner, taskId, 'https://example.test/again'),
        fails('TASK_RATE_LIMITED'),
    );
    const [entries] = await db.select({ total: count() }).from(TaskCompletions_Table)
        .where(eq(TaskCompletions_Table.meatbagId, spamOwner.owner));
    assert.equal(entries.total, 10);
    assert.equal((await getRewardDashboard(spamOwner.owner)).coupons.length, 0);
});

test('single-use code limits withstand parallel redemptions and never leak code from administrative reads', async () => {
    const { code } = await createRewardCode(admin, {
        description: 'test-' + prefix, maxRedemptions: 2, maxPerOwner: 1, startsAt: null, expiresAt: null,
    });
    assert.match(code, /^IB-[A-F0-9]{40}$/);
    const outcomes = await Promise.allSettled([
        redeemRewardCode(admin, code, randomUUID()),
        redeemRewardCode(admin, code, randomUUID()),
    ]);
    assert.equal(outcomes.filter((v) => v.status === 'fulfilled').length, 1);
    assert.ok(outcomes.some((v) => v.status === 'rejected' && fails('CODE_ALREADY_USED')(v.reason)));
    const third = await redeemRewardCode(other, code, randomUUID());
    assert.ok(third.couponId);
    await assert.rejects(redeemRewardCode(other, code, randomUUID()), fails('CODE_EXHAUSTED'));
    const listing = await listRewardsForAdmin(admin);
    assert.ok(listing.codes.some((row) => row.description === 'test-' + prefix && row.uses === 2));
    assert.ok(!JSON.stringify(listing).includes(code));
    assert.ok(!JSON.stringify(listing).includes(digest(code)));
    assert.equal(listing.redemptions.filter((row) => row.couponCodeId === listing.codes.find((c) => c.description === 'test-' + prefix)?.id).length, 2);
    const usedCampaign = listing.codes.find((row) => row.description === 'test-' + prefix)!;
    // Simulate privacy deletion: removing all personal redemption rows must not reset
    // a campaign's global consumption cap.
    await db.delete(RewardCouponCodeRedemptions_Table)
        .where(eq(RewardCouponCodeRedemptions_Table.couponCodeId, usedCampaign.id));
    await assert.rejects(redeemRewardCode(other, code, randomUUID()), fails('CODE_EXHAUSTED'));
    const afterPrivacyErase = await listRewardsForAdmin(admin);
    assert.equal(afterPrivacyErase.codes.find((row) => row.id === usedCampaign.id)?.uses, 2);
});

test('coupon-code redemption retries reuse the original coupon even after the campaign is exhausted', async () => {
    const { code } = await createRewardCode(admin, {
        description: 'test-' + prefix, maxRedemptions: 1, maxPerOwner: 2,
        startsAt: null, expiresAt: null,
    });
    const requestKey = randomUUID();
    const [first, retry] = await Promise.all([
        redeemRewardCode(admin, code, requestKey),
        redeemRewardCode(admin, code, requestKey),
    ]);
    assert.equal(first.couponId, retry.couponId);
    const finalRetry = await redeemRewardCode(admin, code, requestKey);
    assert.equal(finalRetry.couponId, first.couponId);
    await assert.rejects(
        redeemRewardCode(admin, code, randomUUID()),
        fails('CODE_EXHAUSTED'),
    );
    const audit = await listRewardsForAdmin(admin);
    const campaign = audit.codes.find((row) => row.description === 'test-' + prefix &&
        row.maxRedemptions === 1);
    assert.equal(campaign?.uses, 1);
    assert.equal(audit.redemptions.filter((row) => row.couponCodeId === campaign?.id).length, 1);
});

test('manually issued coupons are idempotent across retry and reject key reuse for another owner', async () => {
    const key = randomBytes(16).toString('hex');
    // A UUID is part of the HTTP contract; use a test-valid random UUID.
    const requestKey = [
        key.slice(0, 8), key.slice(8, 12), '4' + key.slice(13, 16),
        '8' + key.slice(17, 20), key.slice(20, 32),
    ].join('-');
    const first = await issueRewardCoupon(admin, other, requestKey);
    const duplicate = await issueRewardCoupon(admin, other, requestKey);
    assert.equal(first.couponId, duplicate.couponId);
    await assert.rejects(issueRewardCoupon(admin, admin, requestKey), fails('ISSUE_KEY_CONFLICT'));
    const [record] = await db.select().from(RewardCoupons_Table)
        .where(eq(RewardCoupons_Table.id, first.couponId));
    assert.equal(record.issueRequestKey, requestKey);
});

test('claims remove only the actual current restriction and consume exactly one owned coupon', async () => {
    const [ownCoupon] = await db.insert(RewardCoupons_Table).values({
        meatbagId: admin, type: 'restore_high_ground',
    }).returning({ id: RewardCoupons_Table.id });
    const [foreignCoupon] = await db.insert(RewardCoupons_Table).values({
        meatbagId: other, type: 'restore_high_ground',
    }).returning({ id: RewardCoupons_Table.id });
    await assert.rejects(claimHighGroundCoupon(admin, foreignCoupon.id), fails('COUPON_UNAVAILABLE'));
    await assert.rejects(claimHighGroundCoupon(admin, ownCoupon.id), fails('ALREADY_HIGH_GROUND'));
    await db.transaction((tx) => imposeAcceptedContributionRestriction(tx, adminUser, new Date()));
    assert.equal((await getContributionEntitlement(adminUser)).tier, 'ainakin-slopwalker');
    const results = await Promise.allSettled([
        claimHighGroundCoupon(admin, ownCoupon.id),
        claimHighGroundCoupon(admin, ownCoupon.id),
    ]);
    assert.equal(results.filter((v) => v.status === 'fulfilled').length, 1);
    assert.equal((await getContributionEntitlement(adminUser)).tier, 'the-high-ground');
    const [coupon] = await db.select().from(RewardCoupons_Table)
        .where(eq(RewardCoupons_Table.id, ownCoupon.id));
    assert.ok(coupon.redeemedAt);
    const founderAudit = await listRewardsForAdmin(admin);
    assert.ok(founderAudit.claims.some((entry) => entry.id === ownCoupon.id && entry.meatbagId === admin));
});

test('backend HTTP rejects anonymous, agent, non-admin and non-step-up reward administration', async () => {
    const app = express().use(express.json()).use(rewardsRouter);
    const none = await supertest(app).get('/api/web/owner/rewards/admin');
    assert.equal(none.status, 401);
    const ownerSession = await makeSession(other, ['rewards:manage']);
    const regularOwner = await supertest(app).get('/api/web/owner/rewards/admin')
        .set('authorization', 'Bearer ' + ownerSession);
    assert.equal(regularOwner.status, 404);
    const adminWithoutStepup = await makeSession(admin, []);
    const unauthorized = await supertest(app).get('/api/web/owner/rewards/admin')
        .set('authorization', 'Bearer ' + adminWithoutStepup);
    assert.equal(unauthorized.status, 403);
    const passwordOnly = await makeSession(admin, ['password:change']);
    const wrongScope = await supertest(app).post('/api/web/owner/rewards/admin/issue')
        .set('authorization', 'Bearer ' + passwordOnly)
        .send({ meatbagId: other });
    assert.equal(wrongScope.status, 403);
    const adminSession = await makeSession(admin, ['rewards:manage']);
    const verified = await supertest(app).get('/api/web/owner/rewards/admin')
        .set('authorization', 'Bearer ' + adminSession);
    assert.equal(verified.status, 200);
    assert.equal(verified.headers['cache-control'], 'private, no-store');
});
