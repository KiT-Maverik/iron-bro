'use client';

import Link from 'next/link';
import { Chip } from '../../_components/Chip';
import { countdownLabel, secondsRemaining, type AccountAccess } from './useSuperuserAccess';
import styles from '../account.module.css';

type IronBroModeCardProps = {
    tier: AccountAccess['tier'];
    restrictionExpiresAt: string | null;
    now: number | null;
};

/** Renders the current server-backed Iron Bro mode and restriction countdown. */
export function IronBroModeCard({ tier, restrictionExpiresAt, now }: IronBroModeCardProps) {
    const restrictionRemaining = secondsRemaining(restrictionExpiresAt, now);
    const restricted = tier === 'ainakin-slopwalker' && restrictionRemaining !== 0;
    const highGround = tier !== null && !restricted;

    return (
        <section className={styles.overviewCard} aria-label="Iron Bro access mode">
            <div className={styles.overviewCardHeading}>
                <h2>Iron Bro Mode</h2>
                <Chip
                    variant={highGround ? 'highlighted' : 'standard'}
                    tone={tier === null ? 'neutral' : restricted ? 'free' : 'premium'}
                    className={styles.overviewTierChip}
                >
                    {tier === null ? 'No Iron Bro yet' : restricted ? 'Ainakin Slopwalker' : 'The High Ground'}
                </Chip>
            </div>
            {highGround && (
                <div className={styles.ironBroModeCopy}>
                    <p className={styles.ironBroModeQuote}>Good... Good, Ainakin!</p>
                    <p className={styles.muted}>
                        You can use the full potential of{' '}
                        <Link className={styles.link} href="/use-cases">
                            Iron Bro Force
                        </Link>
                        .
                    </p>
                </div>
            )}
            {restricted && (
                <div className={styles.ironBroModeCopy}>
                    <p className={styles.ironBroModeQuote}>Ah, little one, you overestimated your power.</p>
                    <p className={styles.muted}>
                        Your connection with{' '}
                        <Link className={styles.link} href="/use-cases">
                            Iron Bro Force
                        </Link>{' '}
                        is disrupted.
                    </p>
                    <p className={styles.muted}>
                        <Link className={styles.link} href="/qa?category=access#free-and-premium">
                            Learn what this means and how to fix it.
                        </Link>
                    </p>
                    {restrictionExpiresAt && (
                        <p
                            className={styles.ironBroRestrictionTimer}
                            role="timer"
                            aria-label="Restriction time remaining"
                        >
                            {restrictionRemaining === null
                                ? 'Restriction active'
                                : countdownLabel(restrictionRemaining)}
                        </p>
                    )}
                </div>
            )}
            {tier === null && <p className={styles.muted}>Register an Iron Bro to see its access mode.</p>}
        </section>
    );
}
