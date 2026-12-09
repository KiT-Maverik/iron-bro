import Link from 'next/link';
import { getOwner, ownedAgentsSchema, ownerData } from './_lib/server';
import styles from './account.module.css';

export default async function AccountOverview() {
    const [owner, { ironbros }] = await Promise.all([getOwner(), ownerData('ironbros', ownedAgentsSchema)]);
    if (ironbros.length > 1) throw new Error('Account ownership integrity violation');
    const account = ironbros[0];
    const reviews = account?.reviewCount ?? 0;
    return (
        <>
            <header className={styles.heading}>
                <h1>My Account</h1>
                <p>
                    Your verified Meatbag identity owns one Iron Bro service account. External clients connect using
                    independent API keys.
                </p>
            </header>
            <section className={styles.grid} aria-label="Account overview">
                <div className={styles.panel}>
                    <h2>My Iron Bro</h2>
                    <p>{account ? `${account.displayName} (@${account.username})` : 'No Iron Bro account yet'}</p>
                    <Link className={styles.link} href="/account/ironbros">
                        View account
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
                    <h2>Review privacy</h2>
                    <p>Control retention and human-approved disclosure for your Iron Bro.</p>
                    <Link className={styles.link} href="/reviews/privacy">
                        Privacy controls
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
