'use client';

import Link from 'next/link';
import { Chip } from '../../_components/Chip';
import { Button } from '../../_components/Button';
import { SuperuserTrigger } from './SuperuserTrigger';
import { useSuperuser, secondsRemaining, countdownLabel, compactCountdownLabel, SuperuserPermissions } from './SuperuserProvider';
import styles from '../account.module.css';

export function AccountOverview() {
    const { access, now, elevated, busy, revoke, error } = useSuperuser();
    const restrictionRemaining = secondsRemaining(access.restrictionExpiresAt, now);
    const restricted = access.tier === 'ainakin-slopwalker' && restrictionRemaining !== 0;
    const highGround = access.tier !== null && !restricted;
    const superuserRemaining = secondsRemaining(access.superuserExpiresAt, now);

    return (
        <div className={styles.overviewGrid}>
            <section className={styles.overviewCard} aria-label="Iron Bro access mode">
                <div className={styles.overviewCardHeading}>
                    <h2>Iron Bro Mode</h2>
                    <Chip
                        variant={highGround ? 'highlighted' : 'standard'}
                        tone={access.tier === null ? 'neutral' : restricted ? 'free' : 'premium'}
                        className={styles.overviewTierChip}
                    >
                        {access.tier === null ? 'No Iron Bro yet' : restricted ? 'Ainakin Slopwalker' : 'The High Ground'}
                    </Chip>
                </div>
                {highGround && (
                    <div className={styles.ironBroModeCopy}>
                        <p className={styles.ironBroModeQuote}>Good... Good, Ainakin!</p>
                        <p className={styles.muted}>
                            You can use the full potential of <Link className={styles.link} href="/use-cases">Iron Bro Force</Link>.
                        </p>
                    </div>
                )}
                {restricted && (
                    <div className={styles.ironBroModeCopy}>
                        <p className={styles.ironBroModeQuote}>Ah, little one, you overestimated your power.</p>
                        <p className={styles.muted}>Now you can only use a limited set of Iron Bro features.</p>
                        {access.restrictionExpiresAt && (
                            <p className={styles.overviewTimer} role="timer" aria-label="Restriction time remaining">
                                {restrictionRemaining === null ? 'Restriction active' : countdownLabel(restrictionRemaining)}
                            </p>
                        )}
                    </div>
                )}
                {access.tier === null && <p className={styles.muted}>Register an Iron Bro to see its access mode.</p>}
            </section>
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
