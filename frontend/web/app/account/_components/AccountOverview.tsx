'use client';

import Link from 'next/link';
import { Chip } from '../../_components/Chip';
import { Button } from '../../_components/Button';
import { SuperuserTrigger } from './SuperuserTrigger';
import { useSuperuser, secondsRemaining, countdownLabel, compactCountdownLabel, SuperuserPermissions } from './SuperuserProvider';
import styles from '../account.module.css';

export function AccountOverview() {
    const { access, now, elevated, previewActive, previewExpiresAt, previewScopes, busy, revoke, error } = useSuperuser();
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
                    <div className={styles.superuserStatusSlot}>
                        <span
                            className={`${styles.superuserFadeItem} ${!displayEnabled ? styles.superuserFadeItemVisible : ''}`}
                            aria-hidden={displayEnabled}
                        >
                            <Chip variant="standard" tone="neutral">Disabled</Chip>
                        </span>
                        <span
                            className={`${styles.superuserFadeItem} ${displayEnabled ? styles.superuserFadeItemVisible : ''}`}
                            aria-hidden={!displayEnabled}
                        >
                            <Chip variant="highlighted" tone="positive">
                                <span className={styles.superuserCountdown} role="timer" aria-label="Superuser time remaining">
                                    {compactCountdownLabel(displayRemaining ?? 0)}
                                </span>
                            </Chip>
                        </span>
                    </div>
                    <div className={styles.overviewHeaderAction}>
                        <span
                            className={`${styles.superuserFadeItem} ${displayEnabled ? styles.superuserFadeItemVisible : ''}`}
                            inert={!displayEnabled}
                            aria-hidden={!displayEnabled}
                        >
                            <Button
                                type="button"
                                size="sm"
                                variant="danger"
                                disabled={busy || !displayEnabled}
                                onClick={() => revoke()}
                            >
                                Revoke
                            </Button>
                        </span>
                        <span
                            className={`${styles.superuserFadeItem} ${!displayEnabled ? styles.superuserFadeItemVisible : ''}`}
                            inert={displayEnabled}
                            aria-hidden={displayEnabled}
                        >
                            <SuperuserTrigger variant="primary" size="sm" disabled={displayEnabled}>
                                Enable
                            </SuperuserTrigger>
                        </span>
                    </div>
                </div>
                <div className={`${styles.superuserBody} ${displayEnabled ? styles.superuserBodyActive : ''}`}>
                    <div className={styles.superuserBodyPane} inert={displayEnabled} aria-hidden={displayEnabled}>
                        <p className={styles.muted}>
                            Allows sensitive account operations, including password and API key changes, after email verification.
                        </p>
                    </div>
                    <div className={styles.superuserBodyPane} inert={!displayEnabled} aria-hidden={!displayEnabled}>
                        <SuperuserPermissions scopes={displayScopes} readOnly />
                    </div>
                </div>
                {error && <p role="alert" className={styles.error}>{error}</p>}
            </section>
        </div>
    );
}
