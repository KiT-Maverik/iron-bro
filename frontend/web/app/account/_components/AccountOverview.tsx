'use client';

import { useEffect, useState } from 'react';
import { Chip } from '../../_components/Chip';
import { Button } from '../../_components/Button';
import { SuperuserTrigger } from './SuperuserTrigger';
import { IronBroModeCard } from './IronBroModeCard';
import { useSuperuser, secondsRemaining, compactCountdownLabel, SuperuserPermissions } from './SuperuserProvider';
import styles from '../account.module.css';

export function AccountOverview({ showSlopwalkerExample = false }: { showSlopwalkerExample?: boolean }) {
    const { access, now, elevated, busy, revoke, error } = useSuperuser();
    const [slopwalkerExampleExpiresAt, setSlopwalkerExampleExpiresAt] = useState<string | null>(null);

    useEffect(() => {
        if (!showSlopwalkerExample) return;
        // The temporary comparison is visual only. Create one stable 45-minute countdown.
        const start = window.setTimeout(() => {
            setSlopwalkerExampleExpiresAt(new Date(Date.now() + 45 * 60_000).toISOString());
        }, 0);
        return () => window.clearTimeout(start);
    }, [showSlopwalkerExample]);
    const superuserRemaining = secondsRemaining(access.superuserExpiresAt, now);

    return (
        <div className={styles.overviewGrid}>
            <IronBroModeCard tier={access.tier} restrictionExpiresAt={access.restrictionExpiresAt} now={now} />
            {slopwalkerExampleExpiresAt && (
                <IronBroModeCard tier="ainakin-slopwalker" restrictionExpiresAt={slopwalkerExampleExpiresAt} now={now} example />
            )}
            <section className={styles.overviewCard} aria-label="Superuser mode">
                <div className={styles.overviewCardHeading}>
                    <h2>Superuser Mode</h2>
                    <div className={styles.superuserStatusSlot}>
                        <span
                            className={`${styles.superuserFadeItem} ${!elevated ? styles.superuserFadeItemVisible : ''}`}
                            aria-hidden={elevated}
                        >
                            <Chip variant="standard" tone="neutral">Disabled</Chip>
                        </span>
                        <span
                            className={`${styles.superuserFadeItem} ${elevated ? styles.superuserFadeItemVisible : ''}`}
                            aria-hidden={!elevated}
                        >
                            <Chip variant="highlighted" tone="positive">
                                <span className={styles.superuserCountdown} role="timer" aria-label="Superuser time remaining">
                                    {compactCountdownLabel(superuserRemaining ?? 0)}
                                </span>
                            </Chip>
                        </span>
                    </div>
                    <div className={styles.overviewHeaderAction}>
                        <span
                            className={`${styles.superuserFadeItem} ${elevated ? styles.superuserFadeItemVisible : ''}`}
                            inert={!elevated}
                            aria-hidden={!elevated}
                        >
                            <Button
                                type="button"
                                size="sm"
                                variant="danger"
                                disabled={busy || !elevated}
                                onClick={() => revoke()}
                            >
                                Revoke
                            </Button>
                        </span>
                        <span
                            className={`${styles.superuserFadeItem} ${!elevated ? styles.superuserFadeItemVisible : ''}`}
                            inert={elevated}
                            aria-hidden={elevated}
                        >
                            <SuperuserTrigger variant="primary" size="sm" disabled={elevated}>
                                Enable
                            </SuperuserTrigger>
                        </span>
                    </div>
                </div>
                <div className={`${styles.superuserBody} ${elevated ? styles.superuserBodyActive : ''}`}>
                    <div className={styles.superuserBodyPane} inert={elevated} aria-hidden={elevated}>
                        <p className={styles.muted}>
                            Allows sensitive account operations, including password and API key changes, after email verification.
                        </p>
                    </div>
                    <div className={styles.superuserBodyPane} inert={!elevated} aria-hidden={!elevated}>
                        <SuperuserPermissions scopes={access.superuserScopes} readOnly />
                    </div>
                </div>
                {error && <p role="alert" className={styles.error}>{error}</p>}
            </section>
        </div>
    );
}
