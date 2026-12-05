'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { CONTRIBUTION_ACCESS_LABELS, type ContributionEntitlement_Output } from '@iron-bro/contracts/mcp';
import styles from '../reviews.module.css';

export function remainingTime(expiresAt: string, now: number): string {
    const seconds = Math.max(0, Math.ceil((Date.parse(expiresAt) - now) / 1000));
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const rest = seconds % 60;
    return [hours, minutes, rest].map((part) => String(part).padStart(2, '0')).join(':');
}

/** Informational countdown only. The server re-evaluates every capability and mutation. */
export function AccessStatus({ access }: { access: ContributionEntitlement_Output }) {
    const router = useRouter();
    const [now, setNow] = useState<number | null>(null);
    const [requestedRefresh, setRequestedRefresh] = useState(false);
    const restricted = access.tier === 'ainakin-slopwalker';
    const expired = restricted && now !== null && access.restrictionExpiresAt !== null &&
        Date.parse(access.restrictionExpiresAt) <= now;

    useEffect(() => {
        const tick = () => setNow(Date.now());
        tick();
        const timer = window.setInterval(tick, 1000);
        const checkVisibility = () => {
            if (document.visibilityState === 'visible') router.refresh();
        };
        document.addEventListener('visibilitychange', checkVisibility);
        return () => {
            window.clearInterval(timer);
            document.removeEventListener('visibilitychange', checkVisibility);
        };
    }, [router]);

    useEffect(() => {
        if (expired && !requestedRefresh) {
            setRequestedRefresh(true);
            router.refresh();
        }
    }, [expired, requestedRefresh, router]);

    const advanced = [
        ['review:create-distributed', 'Distributed agent reviews'],
        ['review:sample-signals', 'Signal sampling'],
        ['signals:use-thresholds', 'Custom thresholds'],
        ['review-profile:write', 'Review Profiles'],
        ['private-set:write', 'Private Signal Sets'],
        ['ci:create-token', 'New CI Quality Gates'],
    ] as const;
    return (
        <section className={styles.panel} aria-labelledby="account-access-title">
            <div className={styles.accessHeader}>
                <div>
                    <h2 id="account-access-title">Your access: {CONTRIBUTION_ACCESS_LABELS[access.tier]}</h2>
                    {restricted && access.restrictionExpiresAt ? (
                        <p>
                            Advanced capabilities return at{' '}
                            <time dateTime={access.restrictionExpiresAt}>
                                {new Date(access.restrictionExpiresAt).toLocaleString('en-GB')}
                            </time>
                            . Remaining: <strong className={styles.countdown} aria-label="Time until restriction expires">
                                {now === null ? 'Calculating…' : remainingTime(access.restrictionExpiresAt, now)}
                            </strong>
                        </p>
                    ) : (
                        <p>All available capabilities are unlocked. New accounts start on The High Ground.</p>
                    )}
                </div>
                <button type="button" className={`${styles.button} ${styles.secondary}`} onClick={() => router.refresh()}>
                    Refresh access
                </button>
            </div>
            {restricted && (
                <p className={styles.warning}>
                    Ainakin Slopwalker is a 24-hour contribution restriction, not a paid plan. It can follow a
                    deliberately accepted ordinary withheld report or a knowingly repeated early close with issued,
                    unreported checks. A security finding withheld by the server privacy guard is exempt; withholding
                    unrelated feedback or context is not. You can still report pending checks, resume reviews and
                    read your private history.
                </p>
            )}
            <h3>Advanced capabilities</h3>
            <ul className={styles.capabilities}>
                {advanced.map(([capability, label]) => (
                    <li key={capability}>
                        <span aria-hidden="true">{access.capabilities[capability] ? '✓' : '–'}</span>{' '}
                        {label}: {access.capabilities[capability] ? 'Available' : 'Temporarily restricted'}
                    </li>
                ))}
            </ul>
            <p className={styles.hint}>
                Access is verified by the backend for every protected action. This display is not an authorization token.
            </p>
        </section>
    );
}
