import Link from 'next/link';
import { ButtonLink } from '../../../_components/ButtonLink';
import styles from '../../registration.module.css';

export default function RegistrationNotFound() {
    return (
        <main className={styles.page}>
            <div className={styles.panel}>
                <h1>Registration link unavailable</h1>
                <p>
                    This registration may have expired, been completed, or the link may be invalid. For security, all of
                    those cases return the same page.
                </p>
                <p>
                    If activation succeeded but you lost your API key, sign in with verified email and rotate the key
                    under My Account.
                </p>
                <ButtonLink href="/?openLoginModal=true" variant="secondary" size="lg">
                    Sign in
                </ButtonLink>
                <p>
                    <Link href="/register">Start a new registration</Link>
                </p>
            </div>
        </main>
    );
}
