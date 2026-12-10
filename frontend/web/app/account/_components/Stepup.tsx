import Link from 'next/link';
import styles from '../account.module.css';

/** Sensitive actions are unlocked centrally from Overview, with explicit scopes. */
export function Stepup() {
    return (
        <section className={styles.panel} aria-label="Superuser verification">
            <h2>Superuser Mode</h2>
            <p className={styles.muted}>
                Sensitive operations require five-minute email verification with the permissions you choose.
            </p>
            <Link className={styles.button + ' ' + styles.buttonSecondary} href="/account">
                Manage Superuser Mode
            </Link>
        </section>
    );
}
