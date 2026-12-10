'use client';

import Link from 'next/link';
import { Chip } from '../../_components/Chip';
import { Button } from '../../_components/Button';
import { SuperuserTrigger } from './SuperuserTrigger';
import { useSuperuser, secondsRemaining, countdownLabel, superuserScopeLabels } from './SuperuserProvider';
import styles from '../account.module.css';

export function AccountOverview() {
    const { access, now, elevated, previewActive, previewExpiresAt, previewScopes, busy, revoke, error, message } = useSuperuser();
    const restrictionRemaining = secondsRemaining(access.restrictionExpiresAt, now);
    const restricted = access.tier === 'ainakin-slopwalker' && restrictionRemaining !== 0;
    const superuserRemaining = secondsRemaining(access.superuserExpiresAt, now);
    const previewOnly = previewActive && !elevated;
    const displayEnabled = elevated || previewOnly;
    const displayRemaining = previewOnly ? secondsRemaining(previewExpiresAt, now) : superuserRemaining;
    const displayScopes = previewOnly ? previewScopes : access.superuserScopes;

    return (
        <div className={styles.overviewGrid}>
            <section className={styles.overviewCard} aria-label="Iron Bro access mode">
                <div className={styles.overviewCardHeading}>
                    <h2>Iron Bro Mode</h2>
                    <Chip
                        variant={access.tier !== null && !restricted ? 'highlighted' : 'standard'}
                        tone={access.tier === null ? 'neutral' : restricted ? 'free' : 'premium'}
                        className={styles.overviewTierChip}
                    >
                        {access.tier === null ? 'No Iron Bro yet' : restricted ? 'Ainakin Slopwalker' : 'The High Ground'}
                    </Chip>
                </div>
                <p className={styles.muted}>
                    See <Link className={styles.link} href="/use-cases">use cases</Link> to understand which operations
                    are available in each mode.
                </p>
                {restricted && access.restrictionExpiresAt && (
                    <p className={styles.overviewTimer} role="status">
                        {restrictionRemaining === null ? 'Restriction active' : countdownLabel(restrictionRemaining) + ' remaining'}
                    </p>
                )}
                {access.tier === null && <p className={styles.muted}>Register an Iron Bro to see its access mode.</p>}
            </section>
            <section className={styles.overviewCard} aria-label="Superuser mode">
                <div className={styles.overviewCardHeading}>
                    <h2>Superuser Mode</h2>
                    <Chip variant={displayEnabled ? 'highlighted' : 'standard'} tone={displayEnabled ? 'positive' : 'neutral'}>
                        {previewOnly ? 'Preview enabled' : elevated ? 'Enabled' : 'Disabled'}
                    </Chip>
                    <div className={styles.overviewHeaderAction}>
                        {displayEnabled ? (
                            <Button
                                type="button"
                                size="sm"
                                variant="danger"
                                disabled={busy}
                                onClick={() => revoke()}
                            >
                                Revoke
                            </Button>
                        ) : (
                            <SuperuserTrigger variant="primary" size="sm">
                                Enable
                            </SuperuserTrigger>
                        )}
                    </div>
                </div>
                <p className={styles.muted}>
                    Allows sensitive account operations, including password and API key changes, after email verification.
                </p>
                {displayEnabled && (
                    <>
                        <p className={styles.overviewTimer} role="status">
                            {countdownLabel(displayRemaining ?? 0)} remaining
                        </p>
                        <p className={styles.muted}>
                            {previewOnly ? 'Selected for preview: ' : 'Allowed: '}
                            {displayScopes.map((scope) => superuserScopeLabels[scope]).join(', ')}
                        </p>
                    </>
                )}
                {previewOnly && <p role="status" className={styles.muted}>Local UI preview only. Sensitive operations remain locked.</p>}
                {error && <p role="alert" className={styles.error}>{error}</p>}
                {message && <p role="status" className={styles.success}>{message}</p>}
            </section>
        </div>
    );
}
