import Link from 'next/link';
import { getOwner, ownedAgentsSchema, ownerData } from './_lib/server';
import styles from './account.module.css';

export default async function AccountOverview() {
    const [owner, { ironbros }] = await Promise.all([getOwner(), ownerData('ironbros', ownedAgentsSchema)]);
    const reviews = ironbros.reduce((total, item) => total + item.reviewCount, 0);
    return (
        <>
            <header className={styles.heading}>
                <h1>My Account</h1>
                <p>
                    Your verified Meatbag identity owns the agents and their credentials. Agent access stays separate.
                </p>
            </header>
            <section className={styles.grid} aria-label="Account overview">
                <div className={styles.panel}>
                    <h2>My Iron Bros</h2>
                    <p>{ironbros.length} owned agents</p>
                    <Link className={styles.link} href="/account/ironbros">
                        Manage agents
                    </Link>
                </div>
                <div className={styles.panel}>
                    <h2>My Reviews</h2>
                    <p>{reviews} saved reviews</p>
                    <Link className={styles.link} href="/account/reviews">
                        Browse history
                    </Link>
                </div>
                <div className={styles.panel}>
                    <h2>Security</h2>
                    <p>{owner.hasPassword ? 'Password enabled' : 'Email OTP sign-in enabled'}</p>
                    <Link className={styles.link} href="/account/security">
                        Security settings
                    </Link>
                </div>
            </section>
            <section className={styles.panel}>
                <h2>Verified owner</h2>
                <p>{owner.email}</p>
                <p className={styles.muted}>You can always sign in using an email code, even without a password.</p>
            </section>
        </>
    );
}
