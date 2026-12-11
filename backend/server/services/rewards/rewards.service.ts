import { createHash, randomBytes } from 'node:crypto';
import { and, asc, count, desc, eq, gte, inArray, isNotNull, isNull, sql } from 'drizzle-orm';
import {
    ContributionRestrictions_Table,
    Ironbros_Table,
    Meatbags_Table,
    Users_Table,
    MeatbagAuthRates_Table,
    RewardTasks_Table,
    TaskCompletions_Table,
    RewardCoupons_Table,
    RewardCouponCodes_Table,
    RewardCouponCodeRedemptions_Table,
} from '@iron-bro/db/restricted';
import { db } from '../../lib/postgres.js';
import { rewardTaskEligibility } from './rewardPolicy.js';
import { McpHttpError } from '../mcp/mcp.errors.js';

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];
export type RewardType = 'restore_high_ground';
/** Abuse boundary for manual task verification, independent of task cooldowns. */
export const MAX_TASK_SUBMISSIONS_PER_DAY = 10;
const invalid = (code: string, message: string, status = 409) => new McpHttpError(status, code, message);
const digest = (text: string) => createHash('sha256').update(text).digest('hex');
const iso = (v: Date | null | undefined) => v?.toISOString() ?? null;
const adminId = () => process.env.IRON_BRO_REWARDS_ADMIN_MEATBAG_ID?.trim().toLowerCase() || '';
export const isRewardsAdmin = (owner: string) => Boolean(adminId()) && adminId() === owner.toLowerCase();
export function requireRewardsAdmin(owner: string) {
    if (!isRewardsAdmin(owner)) throw invalid('NOT_FOUND', 'Resource not found', 404);
}
const normalizeCode = (value: string) => value.trim().toUpperCase();
const codePattern = /^[A-Z0-9-]{8,64}$/;

/** The owner row is the serialization target for all of this owner's submissions. */
async function lockMeatbag(tx: Tx, meatbagId: string) {
    const [owner] = await tx
        .select({ id: Meatbags_Table.id })
        .from(Meatbags_Table)
        .where(eq(Meatbags_Table.id, meatbagId))
        .for('update')
        .limit(1);
    if (!owner) throw invalid('NOT_FOUND', 'Account not found', 404);
}

/** Returns only the account owner's private data; never exposes anyone else's proof. */
export async function getRewardDashboard(owner: string) {
    const [tasks, history, coupons] = await Promise.all([
        db
            .select()
            .from(RewardTasks_Table)
            .where(eq(RewardTasks_Table.active, true))
            .orderBy(asc(RewardTasks_Table.createdAt)),
        db
            .select()
            .from(TaskCompletions_Table)
            .where(and(
                eq(TaskCompletions_Table.meatbagId, owner),
                inArray(TaskCompletions_Table.status, ['pending', 'approved']),
            ))
            .orderBy(desc(TaskCompletions_Table.submittedAt)),
        db
            .select({
                id: RewardCoupons_Table.id,
                type: RewardCoupons_Table.type,
                createdAt: RewardCoupons_Table.createdAt,
            })
            .from(RewardCoupons_Table)
            .where(and(eq(RewardCoupons_Table.meatbagId, owner), isNull(RewardCoupons_Table.redeemedAt)))
            .orderBy(asc(RewardCoupons_Table.createdAt))
            .limit(100),
    ]);
    const now = Date.now();
    const historyByTask = new Map<string, typeof history>();
    for (const completion of history) {
        const entries = historyByTask.get(completion.taskId) ?? [];
        entries.push(completion);
        historyByTask.set(completion.taskId, entries);
    }
    const visibleTasks = tasks.flatMap((task) => {
        const own = historyByTask.get(task.id) ?? [];
        const eligibility = rewardTaskEligibility(task.cooldownSeconds, own, new Date(now));
        if (!eligibility.visible) return [];
        const pending = own.find((h) => h.status === 'pending');
        return [
            {
                id: task.id,
                slug: task.slug,
                title: task.title,
                description: task.description,
                actionUrl: task.actionUrl,
                cooldownSeconds: task.cooldownSeconds,
                pending: eligibility.pending,
                lastSubmittedAt: iso(pending?.submittedAt),
            },
        ];
    });
    return {
        tasks: visibleTasks,
        coupons: coupons.map((c) => ({ ...c, createdAt: c.createdAt.toISOString() })),
        isAdmin: isRewardsAdmin(owner),
    };
}

export async function submitRewardTask(owner: string, taskId: string, proof: string) {
    // Social tasks cannot be manually verified from an anonymous account UUID alone.
    if (proof.trim().length < 3 || proof.length > 2048)
        throw invalid('PROOF_REQUIRED', 'Provide a post URL, profile URL or account handle', 400);
    return db.transaction(async (tx) => {
        await lockMeatbag(tx, owner);
        // The Meatbag row serializes requests across backend replicas. Count even
        // rejected submissions so repeatedly re-submitting cannot flood moderation.
        const now = new Date();
        const [daily] = await tx
            .select({ total: count() })
            .from(TaskCompletions_Table)
            .where(and(
                eq(TaskCompletions_Table.meatbagId, owner),
                gte(TaskCompletions_Table.submittedAt, new Date(now.getTime() - 86_400_000)),
            ));
        if (daily.total >= MAX_TASK_SUBMISSIONS_PER_DAY)
            throw invalid('TASK_RATE_LIMITED', 'Maximum 10 task submissions per rolling 24 hours', 429);
        const [task] = await tx
            .select()
            .from(RewardTasks_Table)
            .where(and(eq(RewardTasks_Table.id, taskId), eq(RewardTasks_Table.active, true)))
            .limit(1);
        if (!task) throw invalid('TASK_NOT_FOUND', 'Task unavailable', 404);
        const history = await tx
            .select()
            .from(TaskCompletions_Table)
            .where(and(
                eq(TaskCompletions_Table.taskId, taskId),
                eq(TaskCompletions_Table.meatbagId, owner),
                inArray(TaskCompletions_Table.status, ['pending', 'approved']),
            ))
            .orderBy(desc(TaskCompletions_Table.submittedAt));
        const eligibility = rewardTaskEligibility(task.cooldownSeconds, history, new Date());
        if (!eligibility.available)
            throw invalid('TASK_' + eligibility.reason!.toUpperCase(), 'This task cannot be submitted again yet');
        const [submission] = await tx
            .insert(TaskCompletions_Table)
            .values({ meatbagId: owner, taskId, proof })
            .returning({ id: TaskCompletions_Table.id });
        return { submissionId: submission.id, status: 'pending' as const };
    });
}

/** Persistent, account-scoped rate limiting. Attempts count even when a code is invalid. */
async function countCodeAttempt(owner: string) {
    const keyHash = digest('reward-code-attempt:' + owner);
    await db.transaction(async (tx) => {
        // A new owner has no rate row to lock; serialize first attempts as well.
        await tx.execute(sql`SELECT pg_advisory_xact_lock(hashtext(${keyHash}))`);
        const [v] = await tx
            .select()
            .from(MeatbagAuthRates_Table)
            .where(eq(MeatbagAuthRates_Table.keyHash, keyHash))
            .for('update')
            .limit(1);
        const now = new Date();
        if (!v) await tx.insert(MeatbagAuthRates_Table).values({ keyHash, attempts: 1, windowStart: now });
        else if (now.getTime() - v.windowStart.getTime() >= 15 * 60_000)
            await tx
                .update(MeatbagAuthRates_Table)
                .set({ attempts: 1, windowStart: now })
                .where(eq(MeatbagAuthRates_Table.keyHash, keyHash));
        else if (v.attempts >= 15) throw invalid('RATE_LIMITED', 'Too many code attempts', 429);
        else
            await tx
                .update(MeatbagAuthRates_Table)
                .set({ attempts: v.attempts + 1 })
                .where(eq(MeatbagAuthRates_Table.keyHash, keyHash));
    });
}

/** Lock the code row before checking both global and per-owner limits. */
export async function redeemRewardCode(owner: string, rawCode: string, requestKey: string) {
    await countCodeAttempt(owner);
    const code = normalizeCode(rawCode);
    if (!codePattern.test(code)) throw invalid('INVALID_CODE', 'Invalid or expired coupon code', 400);
    return db.transaction(async (tx) => {
        const [record] = await tx
            .select()
            .from(RewardCouponCodes_Table)
            .where(eq(RewardCouponCodes_Table.codeHash, digest(code)))
            .for('update')
            .limit(1);
        // Check idempotency before expiration/limit checks: a committed retry
        // returns its original coupon, even if the campaign is now exhausted.
        if (record) {
            const [prior] = await tx
                .select({
                    couponId: RewardCouponCodeRedemptions_Table.couponId,
                    couponCodeId: RewardCouponCodeRedemptions_Table.couponCodeId,
                    meatbagId: RewardCouponCodeRedemptions_Table.meatbagId,
                })
                .from(RewardCouponCodeRedemptions_Table)
                .where(eq(RewardCouponCodeRedemptions_Table.requestKey, requestKey))
                .limit(1);
            if (prior) {
                if (prior.meatbagId !== owner || prior.couponCodeId !== record.id)
                    throw invalid('REDEEM_KEY_CONFLICT', 'Request key belongs to another redemption');
                return { couponId: prior.couponId };
            }
        }
        const now = new Date();
        if (
            !record ||
            !record.active ||
            (record.startsAt && record.startsAt > now) ||
            (record.expiresAt && record.expiresAt <= now)
        )
            throw invalid('INVALID_CODE', 'Invalid or expired coupon code', 400);
        // Lifetime counter never decreases when a Meatbag erases its redemption history.
        if (record.maxRedemptions !== null && record.redemptionsCount >= record.maxRedemptions)
            throw invalid('CODE_EXHAUSTED', 'Coupon code has reached its redemption limit');
        const [personal] = await tx
            .select({ count: count() })
            .from(RewardCouponCodeRedemptions_Table)
            .where(and(
                eq(RewardCouponCodeRedemptions_Table.couponCodeId, record.id),
                eq(RewardCouponCodeRedemptions_Table.meatbagId, owner),
            ));
        if (record.maxPerOwner !== null && personal.count >= record.maxPerOwner)
            throw invalid('CODE_ALREADY_USED', 'You have reached the limit for this coupon code');
        const [coupon] = await tx
            .insert(RewardCoupons_Table)
            .values({ meatbagId: owner, type: record.rewardType })
            .returning({ id: RewardCoupons_Table.id });
        await tx.insert(RewardCouponCodeRedemptions_Table).values({
            couponCodeId: record.id,
            meatbagId: owner,
            couponId: coupon.id,
            requestKey,
        });
        // The campaign row remains locked until commit, covering concurrent instances.
        await tx.update(RewardCouponCodes_Table)
            .set({ redemptionsCount: sql`${RewardCouponCodes_Table.redemptionsCount} + 1` })
            .where(eq(RewardCouponCodes_Table.id, record.id));
        return { couponId: coupon.id };
    });
}

/**
 * Claim uses the SAME Users row lock as report-based restriction writes.
 * The HOT update also invalidates a stale REPEATABLE READ admission snapshot.
 * Neither the restriction nor coupon can change without the other.
 */
export async function claimHighGroundCoupon(owner: string, couponId: string) {
    return db.transaction(async (tx) => {
        const [ironbro] = await tx
            .select({ userId: Ironbros_Table.userId })
            .from(Ironbros_Table)
            .where(eq(Ironbros_Table.ownerMeatbagId, owner))
            .limit(1);
        if (!ironbro) throw invalid('IRONBRO_REQUIRED', 'Register an Iron Bro first', 409);
        const [locked] = await tx
            .update(Users_Table)
            .set({ createdAt: sql`${Users_Table.createdAt}` })
            .where(eq(Users_Table.id, ironbro.userId))
            .returning({ id: Users_Table.id });
        if (!locked) throw invalid('IRONBRO_REQUIRED', 'Iron Bro unavailable', 409);
        const [coupon] = await tx
            .select()
            .from(RewardCoupons_Table)
            .where(and(eq(RewardCoupons_Table.id, couponId), eq(RewardCoupons_Table.meatbagId, owner)))
            .for('update')
            .limit(1);
        if (!coupon || coupon.redeemedAt) throw invalid('COUPON_UNAVAILABLE', 'Coupon already used or unavailable');
        if (coupon.type !== 'restore_high_ground') throw invalid('UNSUPPORTED_REWARD', 'Unsupported coupon operation');
        const [restriction] = await tx
            .select()
            .from(ContributionRestrictions_Table)
            .where(eq(ContributionRestrictions_Table.userId, ironbro.userId))
            .limit(1);
        if (!restriction || restriction.expiresAt <= new Date())
            throw invalid('ALREADY_HIGH_GROUND', 'High Ground is already active');
        await tx
            .delete(ContributionRestrictions_Table)
            .where(eq(ContributionRestrictions_Table.userId, ironbro.userId));
        await tx
            .update(RewardCoupons_Table)
            .set({ redeemedAt: new Date() })
            .where(eq(RewardCoupons_Table.id, coupon.id));
        return { restored: true as const };
    });
}

export async function listRewardsForAdmin(admin: string) {
    requireRewardsAdmin(admin);
    const [submissions, codeRows, redemptions, claims] = await Promise.all([
        db
            .select({
                id: TaskCompletions_Table.id,
                meatbagId: TaskCompletions_Table.meatbagId,
                taskTitle: RewardTasks_Table.title,
                taskSlug: RewardTasks_Table.slug,
                proof: TaskCompletions_Table.proof,
                submittedAt: TaskCompletions_Table.submittedAt,
            })
            .from(TaskCompletions_Table)
            .innerJoin(RewardTasks_Table, eq(TaskCompletions_Table.taskId, RewardTasks_Table.id))
            .where(eq(TaskCompletions_Table.status, 'pending'))
            .orderBy(asc(TaskCompletions_Table.submittedAt))
            .limit(100),
        db
            .select({
                id: RewardCouponCodes_Table.id,
                description: RewardCouponCodes_Table.description,
                rewardType: RewardCouponCodes_Table.rewardType,
                active: RewardCouponCodes_Table.active,
                uses: RewardCouponCodes_Table.redemptionsCount,
                maxRedemptions: RewardCouponCodes_Table.maxRedemptions,
                maxPerOwner: RewardCouponCodes_Table.maxPerOwner,
                expiresAt: RewardCouponCodes_Table.expiresAt,
            })
            .from(RewardCouponCodes_Table)
            .orderBy(desc(RewardCouponCodes_Table.createdAt))
            .limit(100),
        db
            .select({
                couponCodeId: RewardCouponCodeRedemptions_Table.couponCodeId,
                meatbagId: RewardCouponCodeRedemptions_Table.meatbagId,
                redeemedAt: RewardCouponCodeRedemptions_Table.redeemedAt,
            })
            .from(RewardCouponCodeRedemptions_Table)
            .orderBy(desc(RewardCouponCodeRedemptions_Table.redeemedAt))
            .limit(100),
        db
            .select({
                id: RewardCoupons_Table.id,
                meatbagId: RewardCoupons_Table.meatbagId,
                type: RewardCoupons_Table.type,
                claimedAt: RewardCoupons_Table.redeemedAt,
            })
            .from(RewardCoupons_Table)
            .where(isNotNull(RewardCoupons_Table.redeemedAt))
            .orderBy(desc(RewardCoupons_Table.redeemedAt))
            .limit(100),
    ]);
    return {
        submissions: submissions.map((s) => ({ ...s, submittedAt: s.submittedAt.toISOString() })),
        codes: codeRows.map((c) => ({ ...c, expiresAt: iso(c.expiresAt) })),
        redemptions: redemptions.map((r) => ({ ...r, redeemedAt: r.redeemedAt.toISOString() })),
        claims: claims.map((c) => ({ ...c, claimedAt: c.claimedAt!.toISOString() })),
    };
}

export async function reviewRewardSubmission(admin: string, completionId: string, decision: 'approved' | 'rejected') {
    requireRewardsAdmin(admin);
    return db.transaction(async (tx) => {
        const [completion] = await tx
            .select()
            .from(TaskCompletions_Table)
            .where(eq(TaskCompletions_Table.id, completionId))
            .for('update')
            .limit(1);
        if (!completion || completion.status !== 'pending')
            throw invalid('SUBMISSION_UNAVAILABLE', 'Submission already reviewed or missing');
        await tx
            .update(TaskCompletions_Table)
            .set({ status: decision, reviewedAt: new Date(), reviewedBy: admin, proof: null })
            .where(eq(TaskCompletions_Table.id, completionId));
        let couponId: string | null = null;
        if (decision === 'approved') {
            const [coupon] = await tx
                .insert(RewardCoupons_Table)
                .values({
                    meatbagId: completion.meatbagId,
                    type: 'restore_high_ground',
                    taskCompletionId: completion.id,
                })
                .returning({ id: RewardCoupons_Table.id });
            couponId = coupon.id;
        }
        return { status: decision, couponId };
    });
}

/** An admin may retry after a connection timeout without granting a duplicate coupon. */
export async function issueRewardCoupon(admin: string, meatbagId: string, requestKey: string) {
    requireRewardsAdmin(admin);
    return db.transaction(async (tx) => {
        const [owner] = await tx
            .select({ id: Meatbags_Table.id })
            .from(Meatbags_Table)
            .where(eq(Meatbags_Table.id, meatbagId))
            .limit(1);
        if (!owner) throw invalid('OWNER_NOT_FOUND', 'Account not found', 404);
        const [issued] = await tx
            .insert(RewardCoupons_Table)
            .values({ meatbagId, type: 'restore_high_ground', issueRequestKey: requestKey })
            .onConflictDoNothing({ target: RewardCoupons_Table.issueRequestKey })
            .returning({ id: RewardCoupons_Table.id });
        if (issued) return { couponId: issued.id };
        const [previous] = await tx
            .select({ id: RewardCoupons_Table.id, meatbagId: RewardCoupons_Table.meatbagId })
            .from(RewardCoupons_Table)
            .where(eq(RewardCoupons_Table.issueRequestKey, requestKey))
            .limit(1);
        if (!previous || previous.meatbagId !== meatbagId)
            throw invalid('ISSUE_KEY_CONFLICT', 'This request key was used for a different recipient');
        return { couponId: previous.id };
    });
}

export async function createRewardCode(
    admin: string,
    input: {
        description: string;
        maxRedemptions: number | null;
        maxPerOwner: number | null;
        startsAt: string | null;
        expiresAt: string | null;
    },
) {
    requireRewardsAdmin(admin);
    // Random 160-bit printable code. Cleartext returned exactly once, never persisted.
    const code = 'IB-' + randomBytes(20).toString('hex').toUpperCase();
    const [created] = await db
        .insert(RewardCouponCodes_Table)
        .values({
            codeHash: digest(code),
            description: input.description,
            rewardType: 'restore_high_ground',
            maxRedemptions: input.maxRedemptions,
            maxPerOwner: input.maxPerOwner,
            startsAt: input.startsAt ? new Date(input.startsAt) : null,
            expiresAt: input.expiresAt ? new Date(input.expiresAt) : null,
        })
        .returning({ id: RewardCouponCodes_Table.id });
    return { id: created.id, code };
}

export async function disableRewardCode(admin: string, codeId: string) {
    requireRewardsAdmin(admin);
    const [changed] = await db
        .update(RewardCouponCodes_Table)
        .set({ active: false })
        .where(eq(RewardCouponCodes_Table.id, codeId))
        .returning({ id: RewardCouponCodes_Table.id });
    if (!changed) throw invalid('CODE_NOT_FOUND', 'Coupon code not found', 404);
    return { disabled: true as const };
}
