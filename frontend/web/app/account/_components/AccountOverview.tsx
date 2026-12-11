'use client';

import { Chip } from '../../_components/Chip';
import { Button } from '../../_components/Button';
import { SuperuserTrigger } from './SuperuserTrigger';
import { IronBroModeCard } from './IronBroModeCard';
import { useSuperuserAccess, secondsRemaining, compactCountdownLabel } from './useSuperuserAccess';
import { useSuperuserStepUp } from './useSuperuserStepUp';
import { SuperuserPermissions } from './SuperuserPermissions';
import styles from '../account.module.css';
import { RewardsCards } from './RewardsCards';

export function AccountOverview() {
    const { access, now, elevated, error } = useSuperuserAccess();
    const { revoke } = useSuperuserStepUp();
    const superuserRemaining = secondsRemaining(access?.superuserExpiresAt ?? null, now);

    return (
        <>
            <div className={styles.overviewGrid}>
                <IronBroModeCard
                    tier={access?.tier ?? null}
                    restrictionExpiresAt={access?.restrictionExpiresAt ?? null}
                    now={now}
                />
                <section className={styles.overviewCard} aria-label="Superuser mode">
                    <div className={styles.overviewCardHeading}>
                        <h2>Superuser Mode</h2>
                        <div className={styles.superuserStatusSlot}>
                            <span
                                className={`${styles.superuserFadeItem} ${!elevated ? styles.superuserFadeItemVisible : ''}`}
                                aria-hidden={elevated}
                            >
                                <Chip variant="standard" tone="neutral">
                                    Disabled
                                </Chip>
                            </span>
                            <span
                                className={`${styles.superuserFadeItem} ${elevated ? styles.superuserFadeItemVisible : ''}`}
                                aria-hidden={!elevated}
                            >
                                <Chip variant="highlighted" tone="positive">
                                    <span
                                        className={styles.superuserCountdown}
                                        role="timer"
                                        aria-label="Superuser time remaining"
                                    >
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
                                    disabled={revoke.isPending || !elevated}
                                    onClick={() => {
                                        void revoke.mutateAsync().catch(() => {});
                                    }}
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
                            <p className={styles.muted}>Enables sensitive account operations.</p>
                        </div>
                        <div className={styles.superuserBodyPane} inert={!elevated} aria-hidden={!elevated}>
                            <SuperuserPermissions scopes={access?.superuserScopes ?? []} readOnly />
                        </div>
                    </div>
                    {(error || revoke.error) && (
                        <p role="alert" className={styles.error}>
                            Could not update Superuser status. Try again.
                        </p>
                    )}
                </section>
            </div>
            <RewardsCards />
        </>
    );
}
