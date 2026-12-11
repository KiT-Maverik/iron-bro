import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { AuthBodyError, parseBoundedForm, sameOriginForm } from '../../../auth/_lib/formBody';

export type RewardsBackend = (path: string, body?: unknown, token?: string) => Promise<Response>;
export type RewardDependencies = { ownerCookie: string; backend: RewardsBackend };
const privateHeaders = {
    'Cache-Control': 'private, no-store',
    Pragma: 'no-cache',
    'Referrer-Policy': 'no-referrer',
    'X-Robots-Tag': 'noindex, nofollow, noarchive',
    'X-Content-Type-Options': 'nosniff',
    Vary: 'Cookie',
};
const json = (value: unknown, status = 200) => NextResponse.json(value, { status, headers: privateHeaders });
const uuid = z.uuid();
const date = z.iso.datetime();
const taskSchema = z
    .object({
        id: uuid,
        slug: z.string(),
        title: z.string(),
        description: z.string(),
        actionUrl: z.string().nullable(),
        cooldownSeconds: z.number().int().nullable(),
        pending: z.boolean(),
        lastSubmittedAt: date.nullable(),
    })
    .strict();
const couponSchema = z.object({ id: uuid, type: z.literal('restore_high_ground'), createdAt: date }).strict();
const dashboardSchema = z
    .object({ tasks: z.array(taskSchema), coupons: z.array(couponSchema), isAdmin: z.boolean() })
    .strict();
const adminSchema = z
    .object({
        submissions: z.array(
            z
                .object({
                    id: uuid,
                    meatbagId: uuid,
                    taskTitle: z.string(),
                    taskSlug: z.string(),
                    proof: z.string().nullable(),
                    submittedAt: date,
                })
                .strict(),
        ),
        codes: z.array(
            z
                .object({
                    id: uuid,
                    description: z.string(),
                    rewardType: z.literal('restore_high_ground'),
                    active: z.boolean(),
                    maxRedemptions: z.number().int().nullable(),
                    maxPerOwner: z.number().int().nullable(),
                    expiresAt: date.nullable(),
                    uses: z.number().int().nonnegative(),
                })
                .strict(),
        ),
        redemptions: z.array(
            z.object({ couponCodeId: uuid, meatbagId: uuid, redeemedAt: date }).strict(),
        ),
        claims: z.array(
            z.object({
                id: uuid, meatbagId: uuid, type: z.literal('restore_high_ground'), claimedAt: date,
            }).strict(),
        ),
    })
    .strict();
const submit = z
    .object({
        taskId: uuid,
        proof: z.string().trim().min(3).max(2048),
    })
    .strict();
const redeem = z.object({ code: z.string().min(1).max(64), requestKey: uuid }).strict();
const claim = z.object({ couponId: uuid }).strict();
const review = z.object({ completionId: uuid, decision: z.enum(['approved', 'rejected']) }).strict();
const issue = z.object({ meatbagId: uuid, requestKey: uuid }).strict();
const disable = z.object({ codeId: uuid }).strict();
const count = z
    .string()
    .regex(/^(?:|[1-9][0-9]{0,6})$/)
    .transform((v) => (v ? Number(v) : null));
const isoInput = z.union([z.literal(''), date]).transform((v) => v || null);
const createCode = z
    .object({
        description: z.string().trim().min(1).max(140),
        maxRedemptions: count,
        maxPerOwner: count,
        startsAt: isoInput,
        expiresAt: isoInput,
    })
    .strict();
const actions = {
    submit: { schema: submit, response: z.object({ submissionId: uuid, status: z.literal('pending') }).strict() },
    code: { schema: redeem, response: z.object({ couponId: uuid }).strict() },
    claim: { schema: claim, response: z.object({ restored: z.literal(true) }).strict() },
    review: {
        schema: review,
        response: z.object({ status: z.enum(['approved', 'rejected']), couponId: uuid.nullable() }).strict(),
    },
    issue: { schema: issue, response: z.object({ couponId: uuid }).strict() },
    'create-code': { schema: createCode, response: z.object({ id: uuid, code: z.string() }).strict() },
    'disable-code': { schema: disable, response: z.object({ disabled: z.literal(true) }).strict() },
};
type RewardAction = keyof typeof actions;
const allowed = new Set<RewardAction>(Object.keys(actions) as RewardAction[]);
const errorSchema = z.object({ code: z.string().regex(/^[A-Z_]{3,48}$/), message: z.string().max(200).optional() });
async function relayError(response: Response) {
    if (response.status >= 500) return json({ code: 'REWARDS_UNAVAILABLE' }, 503);
    const raw = await response.json().catch(() => null);
    const parsed = errorSchema.safeParse(raw);
    return json(parsed.success ? parsed.data : { code: 'REWARDS_UNAVAILABLE' }, response.status);
}

/** BFF: backend receives the HttpOnly human-owner token; browser never receives it. */
export async function readRewards(request: NextRequest, admin: boolean, deps: RewardDependencies) {
    const token = request.cookies.get(deps.ownerCookie)?.value;
    if (!token) return json({ code: 'HUMAN_OWNER_REQUIRED' }, 401);
    try {
        const response = await deps.backend('/api/web/owner/rewards' + (admin ? '/admin' : ''), undefined, token);
        if (!response.ok) return relayError(response);
        const untrusted: unknown = await response.json();
        return json((admin ? adminSchema : dashboardSchema).parse(untrusted));
    } catch {
        return json({ code: 'REWARDS_UNAVAILABLE' }, 503);
    }
}

/** Strict, same-origin, 8KB-capped URL-encoded forms; no cross-site token relay. */
export async function mutateRewards(request: NextRequest, action: string, admin: boolean, deps: RewardDependencies) {
    if (
        !allowed.has(action as RewardAction) ||
        ['review', 'issue', 'create-code', 'disable-code'].includes(action) !== admin
    )
        return json({ code: 'NOT_FOUND' }, 404);
    if (!sameOriginForm(request)) return json({ code: 'FORBIDDEN' }, 403);
    const token = request.cookies.get(deps.ownerCookie)?.value;
    if (!token) return json({ code: 'HUMAN_OWNER_REQUIRED' }, 401);
    let payload: unknown;
    try {
        const form = await parseBoundedForm(request);
        switch (action) {
            case 'submit':
                payload = submit.parse(Object.fromEntries(form));
                break;
            case 'code':
                payload = redeem.parse(Object.fromEntries(form));
                break;
            case 'claim':
                payload = claim.parse(Object.fromEntries(form));
                break;
            case 'review':
                payload = review.parse(Object.fromEntries(form));
                break;
            case 'issue':
                payload = issue.parse(Object.fromEntries(form));
                break;
            case 'create-code':
                payload = createCode.parse(Object.fromEntries(form));
                break;
            case 'disable-code':
                payload = disable.parse(Object.fromEntries(form));
                break;
            default:
                return json({ code: 'NOT_FOUND' }, 404);
        }
    } catch (error) {
        return json({ code: 'INVALID_ARGUMENTS' }, error instanceof AuthBodyError ? error.status : 400);
    }
    try {
        const path = '/api/web/owner/rewards/' + (admin ? 'admin/' : '') + action;
        const response = await deps.backend(path, payload, token);
        if (!response.ok) return relayError(response);
        const untrusted: unknown = await response.json();
        // Explicit output projection avoids leaking hashed code or private data via the BFF.
        const key = action as RewardAction;
        return json(actions[key].response.parse(untrusted));
    } catch {
        return json({ code: 'REWARDS_UNAVAILABLE' }, 503);
    }
}
