'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Button } from '../../_components/Button';
import { Chip } from '../../_components/Chip';
import { secondsRemaining, useSuperuserAccess } from './useSuperuserAccess';
import { accessQueryKey } from '../_lib/accessQueryKey';
import styles from '../account.module.css';

type Task = {
    id: string;
    slug: string;
    title: string;
    description: string;
    actionUrl: string | null;
    cooldownSeconds: number | null;
    pending: boolean;
    lastSubmittedAt: string | null;
};
type Coupon = { id: string; type: 'restore_high_ground'; createdAt: string };
export type RewardsDashboard = { tasks: Task[]; coupons: Coupon[]; isAdmin: boolean };
export const rewardQueryKey = ['account', 'rewards'] as const;

export async function rewardRequest(
    action: string,
    fields: Record<string, string>,
    admin = false,
): Promise<Record<string, string>> {
    const response = await fetch('/api/account/rewards/' + (admin ? 'admin/' : '') + action, {
        method: 'POST',
        credentials: 'same-origin',
        cache: 'no-store',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(fields).toString(),
    });
    const data: unknown = await response.json().catch(() => null);
    if (!response.ok) {
        const safe =
            data && typeof data === 'object' && 'message' in data && typeof data.message === 'string'
                ? data.message
                : 'Could not complete this operation. Try again.';
        throw new Error(safe);
    }
    return data as Record<string, string>;
}

export async function fetchRewardsDashboard(): Promise<RewardsDashboard> {
    const response = await fetch('/api/account/rewards', { credentials: 'same-origin', cache: 'no-store' });
    if (!response.ok) throw new Error('Could not load your rewards.');
    return response.json() as Promise<RewardsDashboard>;
}

export function RewardsCards() {
    const cache = useQueryClient();
    const { access, now } = useSuperuserAccess();
    const restricted =
        access?.tier === 'ainakin-slopwalker' && (secondsRemaining(access.restrictionExpiresAt, now) ?? 1) > 0;
    const query = useQuery({
        queryKey: rewardQueryKey,
        queryFn: fetchRewardsDashboard,
        retry: false,
        refetchOnWindowFocus: true,
    });
    const [code, setCode] = useState('');
    const codeAttempt = useRef<{ code: string; requestKey: string } | null>(null);
    const [proofs, setProofs] = useState<Record<string, string>>({});
    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const inFlight = useRef(false);
    const [saving, setSaving] = useState(false);

    async function run(action: string, fields: Record<string, string>, success: string) {
        if (inFlight.current) return;
        inFlight.current = true;
        setSaving(true);
        setError('');
        setMessage('');
        try {
            await rewardRequest(action, fields);
            setMessage(success);
            if (action === 'code') {
                codeAttempt.current = null;
                setCode('');
            }
            try {
                await cache.invalidateQueries({ queryKey: rewardQueryKey });
                if (action === 'claim') await cache.invalidateQueries({ queryKey: accessQueryKey });
            } catch {
                // The backend already committed the operation; never report it as failed.
                setError('Saved successfully, but the dashboard did not refresh. Reload this page.');
            }
        } catch (cause) {
            // The HTTP response may have been lost after the DB transaction committed.
            // Reconcile both resources before the user retries a one-time action.
            await Promise.allSettled([
                cache.invalidateQueries({ queryKey: rewardQueryKey }),
                cache.invalidateQueries({ queryKey: accessQueryKey }),
            ]);
            setError(
                (cause instanceof Error ? cause.message : 'Request could not be confirmed.') +
                    ' Your account status has been refreshed; check it before retrying.',
            );
        } finally {
            inFlight.current = false;
            setSaving(false);
        }
    }

    return (
        <div className={styles.rewardsGrid} aria-label="Rewards">
            <section className={styles.overviewCard}>
                <div className={styles.overviewCardHeading}>
                    <h2>My Coupons</h2>
                    <Chip tone="premium">{query.data?.coupons.length ?? 0} available</Chip>
                </div>
                <p className={styles.muted}>
                    Use a Restore High Ground coupon to break free from Ainakin Slopwalker and restore your AI agent&apos;s
                    full access to the Iron Bro Force.
                </p>
                {query.isPending && <p className={styles.muted}>Loading coupons…</p>}
                {query.data?.coupons.length === 0 && (
                    <p className={styles.muted}>No coupons yet. Complete a task or redeem a code to earn one.</p>
                )}
                <ul className={styles.rewardList}>
                    {query.data?.coupons.map((coupon) => (
                        <li key={coupon.id} className={styles.rewardItem}>
                            <div className={styles.rewardRow}>
                                <div>
                                    <strong>Restore High Ground</strong>
                                    <div className={styles.small}>Single use · No expiration</div>
                                </div>
                                <Button
                                    size="sm"
                                    disabled={!restricted || saving}
                                    title={
                                        !restricted
                                            ? 'Can only be claimed while Ainakin Slopwalker is active'
                                            : 'Restore High Ground'
                                    }
                                    onClick={() =>
                                        run('claim', { couponId: coupon.id }, 'The High Ground has been restored.')
                                    }
                                >
                                    Claim
                                </Button>
                            </div>
                        </li>
                    ))}
                </ul>
                {query.data?.isAdmin && (
                    <p>
                        <Link className={styles.link} href="/account/rewards/admin">
                            Manage rewards
                        </Link>
                    </p>
                )}
            </section>

            <section className={styles.overviewCard}>
                <div className={styles.overviewCardHeading}>
                    <h2>Redeem a Coupon Code</h2>
                </div>
                <p className={styles.muted}>
                    Got a code? Redeem it to add a single-use coupon to your account. You can claim the coupon whenever
                    Ainakin Slopwalker restricts your agent.
                </p>
                <form
                    className={styles.rewardForm}
                    onSubmit={(event) => {
                        event.preventDefault();
                        const normalized = code.trim().toUpperCase();
                        const requestKey = codeAttempt.current?.code === normalized
                            ? codeAttempt.current.requestKey
                            : crypto.randomUUID();
                        codeAttempt.current = { code: normalized, requestKey };
                        void run('code', { code: normalized, requestKey }, 'Your coupon has been added.');
                    }}
                >
                    <label className={styles.rewardField}>
                        <span>Coupon code</span>
                        <input
                            name="code"
                            autoComplete="off"
                            spellCheck={false}
                            maxLength={64}
                            value={code}
                            onChange={(event) => {
                                setCode(event.target.value.toUpperCase());
                                codeAttempt.current = null;
                            }}
                            placeholder="IB-…"
                            required
                        />
                    </label>
                    <Button type="submit" disabled={saving || !code.trim()}>
                        Redeem
                    </Button>
                </form>
                <h3 className={styles.rewardSubheading}>Looking for coupon codes?</h3>
                <p className={styles.muted}>
                    Check Iron Bro&apos;s X, LinkedIn and Moltbook communities for occasional coupon codes.
                </p>
            </section>

            <section className={styles.overviewCard}>
                <div className={styles.overviewCardHeading}>
                    <h2>Tasks</h2>
                </div>
                <p className={styles.muted}>
                    Help Iron Bro grow. Complete an available task, submit it for verification and receive one Restore
                    High Ground coupon when approved.
                </p>
                {query.isPending && <p className={styles.muted}>Loading tasks…</p>}
                {query.data?.tasks.length === 0 && (
                    <p className={styles.muted}>No tasks available right now. Check again later.</p>
                )}
                <ul className={styles.rewardList}>
                    {query.data?.tasks.map((task) => (
                        <li key={task.id} className={styles.rewardItem}>
                            <div className={styles.rewardRow}>
                                <strong>{task.title}</strong>
                                <Chip tone="neutral">{task.cooldownSeconds === null ? 'One-time' : 'Weekly'}</Chip>
                            </div>
                            <p className={styles.muted}>{task.description}</p>
                            {task.actionUrl && /^https:\/\//i.test(task.actionUrl) && (
                                <p>
                                    <a
                                        className={styles.link}
                                        href={task.actionUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                    >
                                        Open task
                                    </a>
                                </p>
                            )}
                            {task.pending ? (
                                <p className={styles.small} role="status">
                                    Pending verification
                                </p>
                            ) : (
                                <form
                                    className={styles.rewardForm}
                                    onSubmit={(event) => {
                                        event.preventDefault();
                                        void run(
                                            'submit',
                                            { taskId: task.id, proof: proofs[task.id] ?? '' },
                                            'Your task was submitted for verification.',
                                        );
                                    }}
                                >
                                    <label className={styles.rewardField}>
                                        <span>Evidence for verification (required)</span>
                                        <input
                                            maxLength={2048}
                                            required
                                            minLength={3}
                                            placeholder="Post URL, profile URL or social handle"
                                            value={proofs[task.id] ?? ''}
                                            onChange={(event) =>
                                                setProofs((old) => ({ ...old, [task.id]: event.target.value }))
                                            }
                                        />
                                    </label>
                                    <Button
                                        type="submit"
                                        size="sm"
                                        variant="secondary"
                                        disabled={saving || (proofs[task.id] ?? '').trim().length < 3}
                                    >
                                        I&apos;ve completed this task
                                    </Button>
                                </form>
                            )}
                        </li>
                    ))}
                </ul>
            </section>
            {query.error && (
                <p className={styles.error} role="alert">
                    {query.error.message}
                </p>
            )}
            {error && (
                <p className={styles.error} role="alert">
                    {error}
                </p>
            )}
            {message && (
                <p className={styles.success} role="status">
                    {message}
                </p>
            )}
        </div>
    );
}
