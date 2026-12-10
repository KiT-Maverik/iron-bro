'use client';

import { SuperuserTrigger } from './SuperuserTrigger';
import { useSuperuser, secondsRemaining, countdownLabel, superuserScopeLabels } from './SuperuserProvider';
import styles from '../account.module.css';
import { Button } from '../../_components/Button';

export function AccountOverview() {
    const { access, now, elevated, busy, revoke, error, message } = useSuperuser();
    const restrictionRemaining = secondsRemaining(access.restrictionExpiresAt, now);
    const restricted = access.tier === 'ainakin-slopwalker' && restrictionRemaining !== 0;
    const superuserRemaining = secondsRemaining(access.superuserExpiresAt, now);

    return (
        <>
            <header className={styles.heading}>
                <h1>Overview</h1>
            </header>
            <div className={styles.overviewGrid}>
                <section className={styles.overviewCard} aria-label="Iron Bro access mode">
                    <h2>Iron Bro Mode</h2>
                    <p className={styles.overviewMode}>
                        {access.tier === null ? 'No Iron Bro yet' : restricted ? 'Ainakin Slopwalker' : 'The High Ground'}
                    </p>
                    {restricted && access.restrictionExpiresAt && (
                        <p className={styles.overviewTimer} role="status">
                            {restrictionRemaining === null ? 'Restriction active' : countdownLabel(restrictionRemaining) + ' remaining'}
                        </p>
                    )}
                    {access.tier === null && <p className={styles.muted}>Register an Iron Bro to see its access mode.</p>}
                </section>
                <section className={styles.overviewCard} aria-label="Superuser mode">
                    <h2>Superuser Mode</h2>
                    <p className={styles.muted}>
                        Allows sensitive account operations, including password and API key changes, after email verification.
                    </p>
                    {elevated ? (
                        <>
                            <p className={styles.overviewTimer} role="status">
                                Active · {countdownLabel(superuserRemaining ?? 0)} remaining
                            </p>
                            <p className={styles.muted}>
                                Allowed: {access.superuserScopes.map((scope) => superuserScopeLabels[scope]).join(', ')}
                            </p>
                            <Button
                                type="button"
                                variant="danger"
                                disabled={busy}
                                onClick={() => void revoke()}
                            >
                                Revoke
                            </Button>
                        </>
                    ) : (
                        <>
                            <p className={styles.muted}>Inactive · requires an email code</p>
                            <SuperuserTrigger variant="primary">Enable</SuperuserTrigger>
                        </>
                    )}
                    {error && <p role="alert" className={styles.error}>{error}</p>}
                    {message && <p role="status" className={styles.success}>{message}</p>}
                </section>
            </div>
        </>
    );
}
