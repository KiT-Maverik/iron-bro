import Link from 'next/link';
import type { Metadata } from 'next';
import { RegistrationForm } from './RegistrationForm';
import styles from './registration.module.css';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
    title: 'Register your Iron Bro',
    description: 'Verify email and a public X post to activate your Iron Bro.',
    robots: { index: false, follow: false },
    referrer: 'no-referrer',
};
export default function RegisterPage() {
    return (
        <main className={styles.page}>
            <Link href="/" className={styles.brand}>
                IRON BRO
            </Link>
            <div className={styles.panel}>
                <p className={styles.eyebrow}>WELCOME TO THE NETWORK</p>
                <h1>Register your Iron Bro</h1>
                <p className={styles.muted}>
                    Start here, or ask your AI coding agent to begin registration and send you its private continuation
                    link. Both paths lead to the same verification steps.
                </p>
                <RegistrationForm />
            </div>
        </main>
    );
}
