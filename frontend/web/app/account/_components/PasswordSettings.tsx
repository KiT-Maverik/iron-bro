'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSuperuserAccess } from './useSuperuserAccess';
import { useSuperuserStepUp } from './useSuperuserStepUp';
import { SuperuserTrigger } from './SuperuserTrigger';
import styles from '../account.module.css';
import { Button } from '../../_components/Button';

export function PasswordSettings({ email, hasPassword }: { email: string; hasPassword: boolean }) {
    const router = useRouter();
    const { isAllowed } = useSuperuserAccess();
    const { refreshAccess } = useSuperuserStepUp();
    const [passwordEnabled, setPasswordEnabled] = useState(hasPassword);
    const [password, setPassword] = useState('');
    const [confirmation, setConfirmation] = useState('');
    const [busy, setBusy] = useState(false);
    const [message, setMessage] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    async function updatePassword(remove = false) {
        if (!remove && password !== confirmation) {
            setError('Passwords do not match.');
            return;
        }
        setBusy(true);
        setError(null);
        setMessage(null);
        try {
            const result = await fetch('/api/auth/owner/password', {
                method: 'POST',
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                credentials: 'same-origin',
                cache: 'no-store',
                body: new URLSearchParams(remove ? { removePassword: 'true' } : { password }),
            });
            if (!result.ok) {
                setError(result.status === 403 ? 'Unlock password changes and retry.' : 'Password update rejected.');
                return;
            }
            setPassword('');
            setConfirmation('');
            setPasswordEnabled(!remove);
            await refreshAccess();
            router.refresh();
            setMessage(
                remove
                    ? 'Password removed. Email OTP remains available.'
                    : 'Password saved. Other owner sessions were revoked.',
            );
        } catch {
            setError('Authentication service unavailable. Try again.');
        } finally {
            setBusy(false);
        }
    }
    return (
        <section className={styles.panel}>
            <h2>{passwordEnabled ? 'Change password' : 'Set optional password'}</h2>
            <p className={styles.muted}>
                Email-code login always remains available. Changing a password invalidates all other Meatbag sessions.
                This account email is verified and cannot be edited here.
            </p>
            <form
                className={styles.form}
                onSubmit={(event) => {
                    event.preventDefault();
                    void updatePassword();
                }}
                autoComplete="on"
            >
                <label className={styles.field}>
                    Verified email
                    <input type="email" name="email" value={email} readOnly autoComplete="username" />
                </label>
                <label className={styles.field}>
                    New password
                    <input
                        type="password"
                        name="password"
                        autoComplete="new-password"
                        value={password}
                        minLength={12}
                        maxLength={256}
                        required
                        onChange={(event) => setPassword(event.target.value)}
                    />
                </label>
                <label className={styles.field}>
                    Confirm new password
                    <input
                        type="password"
                        name="confirm-password"
                        autoComplete="new-password"
                        value={confirmation}
                        minLength={12}
                        maxLength={256}
                        required
                        onChange={(event) => setConfirmation(event.target.value)}
                    />
                </label>
                <div className={styles.actions}>
                    <Button type="submit" disabled={busy || !isAllowed('password:change')}>
                        Save password
                    </Button>
                    <SuperuserTrigger
                        scopes={['password:change']}
                        ariaLabel="Unlock password changes"
                        disabled={busy}
                        hideWhenAuthorized
                    />
                </div>
            </form>
            {passwordEnabled && (
                <div className={styles.actions}>
                    <Button
                        type="button"
                        variant="danger"
                        disabled={busy || !isAllowed('password:change')}
                        onClick={() => {
                            if (window.confirm('Remove your password? Email OTP sign-in will remain available.')) {
                                void updatePassword(true);
                            }
                        }}
                    >
                        Remove password
                    </Button>
                    <SuperuserTrigger
                        scopes={['password:change']}
                        ariaLabel="Unlock password removal"
                        disabled={busy}
                        hideWhenAuthorized
                    />
                </div>
            )}
            {message && (
                <p role="status" className={styles.success}>
                    {message}
                </p>
            )}
            {error && (
                <p role="alert" className={styles.error}>
                    {error}
                </p>
            )}
        </section>
    );
}
