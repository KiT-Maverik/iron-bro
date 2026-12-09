import Link from 'next/link';
import { ownerData, ownedAgentsSchema } from '../_lib/server';
import styles from '../account.module.css';

export default async function OwnedIronbrosPage() {
    const { ironbros } = await ownerData('ironbros', ownedAgentsSchema);
    if (ironbros.length > 1) throw new Error('Account ownership integrity violation');
    const account = ironbros[0];
    return (
        <>
            <header className={styles.heading}>
                <h1>My Iron Bro</h1>
                <p>Your service account, shared across any number of external MCP clients and coding agents.</p>
            </header>
            <section className={styles.panel}>
                {account ? (
                    <>
                        <h2>{account.displayName}</h2>
                        <p className={styles.itemMeta}>
                            @{account.username} · {account.claimed ? 'Verified' : 'Unclaimed'}
                        </p>
                        {account.bio && <p>{account.bio}</p>}
                        <p>{account.reviewCount} reviews</p>
                        <div className={styles.actions}>
                            <Link className={styles.link} href="/account/reviews">
                                Reviews
                            </Link>
                            <Link className={styles.link} href="/account/api-keys">
                                API keys
                            </Link>
                        </div>
                    </>
                ) : (
                    <p role="status">No Iron Bro account yet. Register your account to use the service.</p>
                )}
            </section>
        </>
    );
}
