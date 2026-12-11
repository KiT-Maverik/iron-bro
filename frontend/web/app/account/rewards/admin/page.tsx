'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Button } from '../../../_components/Button';
import { useSuperuserAccess } from '../../_components/useSuperuserAccess';
import { SuperuserTrigger } from '../../_components/SuperuserTrigger';
import { rewardRequest, rewardQueryKey } from '../../_components/RewardsCards';
import styles from '../../account.module.css';

type Pending = {
    id: string;
    meatbagId: string;
    taskTitle: string;
    taskSlug: string;
    proof: string | null;
    submittedAt: string;
};
type Code = {
    id: string;
    description: string;
    active: boolean;
    rewardType: string;
    maxRedemptions: number | null;
    maxPerOwner: number | null;
    expiresAt: string | null;
    uses: number;
};
type Redemption = { couponCodeId: string; meatbagId: string; redeemedAt: string };
type Claim = { id: string; meatbagId: string; type: 'restore_high_ground'; claimedAt: string };
type AdminData = { submissions: Pending[]; codes: Code[]; redemptions: Redemption[]; claims: Claim[] };
async function fetchAdmin(): Promise<AdminData> {
    const res = await fetch('/api/account/rewards/admin', { cache: 'no-store', credentials: 'same-origin' });
    if (!res.ok)
        throw new Error(
            res.status === 404
                ? 'Rewards administration is not configured for this account.'
                : 'Could not load rewards administration.',
        );
    return res.json() as Promise<AdminData>;
}
function asISO(value: string) {
    return value ? new Date(value).toISOString() : '';
}

export default function RewardsAdminPage() {
    const { isAllowed } = useSuperuserAccess();
    const unlocked = isAllowed('rewards:manage');
    const cache = useQueryClient();
    const query = useQuery({ queryKey: ['account', 'rewards-admin'], queryFn: fetchAdmin, retry: false, enabled: unlocked });
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [generated, setGenerated] = useState('');
    const [description, setDescription] = useState('');
    const [maxTotal, setMaxTotal] = useState('100');
    const [maxPerUser, setMaxPerUser] = useState('1');
    const [expiry, setExpiry] = useState('');
    const [recipient, setRecipient] = useState('');
    const issueAttempt = useRef<{ recipient: string; requestKey: string } | null>(null);
    const inFlight = useRef(false);
    const [saving, setSaving] = useState(false);

    async function perform(action: string, fields: Record<string, string>, onSuccess: string) {
        if (inFlight.current || !unlocked) return;
        inFlight.current = true;
        setSaving(true);
        setError('');
        setSuccess('');
        if (action === 'create-code') setGenerated('');
        try {
            const result = await rewardRequest(action, fields, true);
            if (action === 'create-code') setGenerated(result.code);
            if (action === 'issue') {
                issueAttempt.current = null;
                setRecipient('');
            }
            setSuccess(onSuccess);
            try {
                await Promise.all([
                    cache.invalidateQueries({ queryKey: ['account', 'rewards-admin'] }),
                    cache.invalidateQueries({ queryKey: rewardQueryKey }),
                ]);
            } catch {
                // A failed cache refresh must not make a successful grant look failed.
                setError('Operation succeeded, but the list did not refresh. Reload this page.');
            }
        } catch (cause) {
            // A timeout is not proof of rollback. Refresh grants, campaigns and
            // pending submissions so retries do not rely on stale UI state.
            await Promise.allSettled([
                cache.invalidateQueries({ queryKey: ['account', 'rewards-admin'] }),
                cache.invalidateQueries({ queryKey: rewardQueryKey }),
            ]);
            setError(
                (cause instanceof Error ? cause.message : 'Operation could not be confirmed.') +
                    ' The lists have been refreshed; check before retrying.',
            );
        } finally {
            inFlight.current = false;
            setSaving(false);
        }
    }

    return (
        <div className={styles.rewardAdmin}>
            <div className={styles.rewardRow}>
                <h1>Rewards Administration</h1>
                <Link className={styles.link} href="/account">
                    Overview
                </Link>
            </div>
            {unlocked && query.isPending && <p className={styles.muted}>Loading submissions…</p>}
            {query.error && (
                <p className={styles.error} role="alert">
                    {query.error.message}
                </p>
            )}
            <section className={styles.overviewCard}>
                <div className={styles.rewardRow}>
                    <h2>Review access</h2>
                    <SuperuserTrigger scopes={['rewards:manage']} hideWhenAuthorized>
                        Unlock
                    </SuperuserTrigger>
                </div>
                <p className={styles.muted}>
                    {unlocked
                        ? 'Reward management is unlocked for this Superuser session.'
                        : 'Approve submissions and create coupons after email OTP verification with the Rewards permission.'}
                </p>
            </section>
            {unlocked && query.data && (
                <>
                    <section className={styles.overviewCard}>
                        <h2>Pending Task Submissions ({query.data.submissions.length})</h2>
                        {query.data.submissions.length === 0 && <p className={styles.muted}>No pending tasks.</p>}
                        <ul className={styles.rewardList}>
                            {query.data.submissions.map((item) => (
                                <li key={item.id} className={styles.rewardItem}>
                                    <strong>{item.taskTitle}</strong>
                                    <p className={styles.small}>Owner: {item.meatbagId}</p>
                                    <p className={styles.small}>
                                        Submitted: {new Date(item.submittedAt).toLocaleString()}
                                    </p>
                                    {item.proof && (
                                        <p className={styles.muted}>
                                            Proof:{' '}
                                            {/^https:\/\//i.test(item.proof) ? (
                                                <a
                                                    className={styles.link}
                                                    href={item.proof}
                                                    rel="noopener noreferrer"
                                                    target="_blank"
                                                >
                                                    {item.proof}
                                                </a>
                                            ) : (
                                                item.proof
                                            )}
                                        </p>
                                    )}
                                    <div className={styles.rewardActions}>
                                        <Button
                                            size="sm"
                                            variant="secondary"
                                            disabled={!unlocked || saving}
                                            onClick={() =>
                                                perform(
                                                    'review',
                                                    { completionId: item.id, decision: 'rejected' },
                                                    'Submission rejected.',
                                                )
                                            }
                                        >
                                            Reject
                                        </Button>
                                        <Button
                                            size="sm"
                                            disabled={!unlocked || saving}
                                            onClick={() =>
                                                perform(
                                                    'review',
                                                    { completionId: item.id, decision: 'approved' },
                                                    'Submission approved and coupon issued.',
                                                )
                                            }
                                        >
                                            Approve & issue coupon
                                        </Button>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </section>
                    <section className={styles.overviewCard}>
                        <h2>Create Coupon Code</h2>
                        <p className={styles.muted}>
                            Codes generate cryptographically on the server. The raw code is shown once and only its
                            digest is stored.
                        </p>
                        <form
                            className={styles.rewardForm}
                            onSubmit={(event) => {
                                event.preventDefault();
                                void perform(
                                    'create-code',
                                    {
                                        description,
                                        maxRedemptions: maxTotal,
                                        maxPerOwner: maxPerUser,
                                        startsAt: '',
                                        expiresAt: asISO(expiry),
                                    },
                                    'Coupon code created.',
                                );
                            }}
                        >
                            <label className={styles.rewardField}>
                                Campaign description
                                <input
                                    required
                                    maxLength={140}
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                />
                            </label>
                            <label className={styles.rewardField}>
                                Total redemptions (blank = unlimited)
                                <input
                                    inputMode="numeric"
                                    pattern="[0-9]*"
                                    value={maxTotal}
                                    onChange={(e) => setMaxTotal(e.target.value)}
                                />
                            </label>
                            <label className={styles.rewardField}>
                                Redemptions per user (blank = unlimited)
                                <input
                                    inputMode="numeric"
                                    pattern="[0-9]*"
                                    value={maxPerUser}
                                    onChange={(e) => setMaxPerUser(e.target.value)}
                                />
                            </label>
                            <label className={styles.rewardField}>
                                Code expiration (optional)
                                <input
                                    type="datetime-local"
                                    value={expiry}
                                    onChange={(e) => setExpiry(e.target.value)}
                                />
                            </label>
                            <Button type="submit" disabled={!unlocked || saving || !description.trim()}>
                                Generate code
                            </Button>
                        </form>
                        {generated && (
                            <div className={styles.rewardItem}>
                                <strong>Copy this code now — it will not be displayed again.</strong>
                                <p className={styles.secret}>{generated}</p>
                                <Button
                                    size="sm"
                                    variant="secondary"
                                    onClick={() => navigator.clipboard.writeText(generated)}
                                >
                                    Copy code
                                </Button>
                            </div>
                        )}
                    </section>
                    <section className={styles.overviewCard}>
                        <h2>Issued Code Campaigns</h2>
                        <ul className={styles.rewardList}>
                            {query.data.codes.map((code) => (
                                <li key={code.id} className={styles.rewardItem}>
                                    <div className={styles.rewardRow}>
                                        <strong>{code.description}</strong>
                                        <Button
                                            size="sm"
                                            variant="danger"
                                            disabled={!unlocked || saving || !code.active}
                                            onClick={() =>
                                                perform('disable-code', { codeId: code.id }, 'Code disabled.')
                                            }
                                        >
                                            {code.active ? 'Disable' : 'Disabled'}
                                        </Button>
                                    </div>
                                    <p className={styles.small}>
                                        {code.uses}/{code.maxRedemptions ?? '∞'} redemptions · {code.maxPerOwner ?? '∞'}{' '}
                                        per user
                                        {code.expiresAt
                                            ? ' · Expires ' + new Date(code.expiresAt).toLocaleString()
                                            : ' · Never expires'}
                                    </p>
                                </li>
                            ))}
                        </ul>
                    </section>
                    <section className={styles.overviewCard}>
                        <h2>Recent Coupon Code Redemptions</h2>
                        <p className={styles.muted}>
                            Latest 100 activations. If an owner deletes their account, their personal history is
                            deleted; campaign lifetime-use counters remain unchanged.
                        </p>
                        {query.data.redemptions.length === 0 && (
                            <p className={styles.muted}>No coupon codes redeemed yet.</p>
                        )}
                        <ul className={styles.rewardList}>
                            {query.data.redemptions.map((redemption, index) => (
                                <li key={redemption.couponCodeId + '-' + redemption.meatbagId + '-' + redemption.redeemedAt + '-' + index}
                                    className={styles.rewardItem}>
                                    <strong>
                                        {query.data.codes.find((code) => code.id === redemption.couponCodeId)?.description
                                            ?? 'Campaign ' + redemption.couponCodeId}
                                    </strong>
                                    <p className={styles.small}>Account: {redemption.meatbagId}</p>
                                    <p className={styles.small}>
                                        Redeemed: {new Date(redemption.redeemedAt).toLocaleString()}
                                    </p>
                                </li>
                            ))}
                        </ul>
                    </section>
                    <section className={styles.overviewCard}>
                        <h2>Recent High Ground Restorations</h2>
                        <p className={styles.muted}>Latest 100 redeemed coupons.</p>
                        {query.data.claims.length === 0 && <p className={styles.muted}>No coupons claimed yet.</p>}
                        <ul className={styles.rewardList}>
                            {query.data.claims.map((claim) => (
                                <li key={claim.id} className={styles.rewardItem}>
                                    <strong>Restore High Ground</strong>
                                    <p className={styles.small}>Account: {claim.meatbagId}</p>
                                    <p className={styles.small}>
                                        Claimed: {new Date(claim.claimedAt).toLocaleString()}
                                    </p>
                                </li>
                            ))}
                        </ul>
                    </section>
                    <section className={styles.overviewCard}>
                        <h2>Issue a Coupon Manually</h2>
                        <form
                            className={styles.rewardForm}
                            onSubmit={(event) => {
                                event.preventDefault();
                                // Reuse this key after an ambiguous network error, avoiding duplicate grants.
                                const requestKey = issueAttempt.current?.recipient === recipient
                                    ? issueAttempt.current.requestKey
                                    : crypto.randomUUID();
                                issueAttempt.current = { recipient, requestKey };
                                void perform('issue', { meatbagId: recipient, requestKey }, 'Coupon issued.');
                            }}
                        >
                            <label className={styles.rewardField}>
                                Verified owner UUID
                                <input
                                    required
                                    value={recipient}
                                    onChange={(e) => setRecipient(e.target.value)}
                                    placeholder="Meatbag ID"
                                />
                            </label>
                            <Button type="submit" disabled={!unlocked || saving || !recipient}>
                                Issue Restore High Ground coupon
                            </Button>
                        </form>
                    </section>
                </>
            )}
            {error && (
                <p className={styles.error} role="alert">
                    {error}
                </p>
            )}
            {success && (
                <p className={styles.success} role="status">
                    {success}
                </p>
            )}
        </div>
    );
}
