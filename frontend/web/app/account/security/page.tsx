import { getOwner } from '../_lib/server';
import { Stepup } from '../_components/Stepup';
import { PasswordSettings } from '../_components/PasswordSettings';
import styles from '../account.module.css';

export default async function AccountSecurityPage() {
    const owner = await getOwner();
    return (
        <>
            <header className={styles.heading}>
                <h1>Security</h1>
                <p>Sign-in methods and recovery for your verified Meatbag identity.</p>
            </header>
            <section className={styles.panel}>
                <h2>Verified email</h2>
                <p>{owner.email}</p>
                <p className={styles.muted}>
                    Email OTP login remains available even if you remove your password. Lost API keys are replaced after
                    owner sign-in and fresh email confirmation, never recovered from an old machine token.
                </p>
            </section>
            <Stepup />
            <PasswordSettings email={owner.email} hasPassword={owner.hasPassword} />
        </>
    );
}
