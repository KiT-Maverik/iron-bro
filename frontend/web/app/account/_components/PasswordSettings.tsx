'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSuperuserAccess } from './useSuperuserAccess';
import { useSuperuserStepUp } from './useSuperuserStepUp';
import { SuperuserTrigger } from './SuperuserTrigger';
import styles from '../account.module.css';
import { Button } from '../../_components/Button';
import { ProtectedInput } from '../../_components/ProtectedInput';
import { PasswordValidator } from '../../_components/PasswordValidator';
import { isValidNewPassword, password_Constraints } from '@iron-bro/contracts/constraints';

export function PasswordSettings({ hasPassword }: { hasPassword: boolean }) {
    const router = useRouter();
    const { isAllowed } = useSuperuserAccess();
    const { refreshAccess } = useSuperuserStepUp();
    const inFlight = useRef(false);
    const [passwordEnabled, setPasswordEnabled] = useState(hasPassword);
    const [oldPassword, setOldPassword] = useState('');
    const [password, setPassword] = useState('');
    const [confirmation, setConfirmation] = useState('');
    const [busy, setBusy] = useState(false);
    const [message, setMessage] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => setPasswordEnabled(hasPassword), [hasPassword]);
    const matches = password === confirmation;
    const valid = (!passwordEnabled || oldPassword.length > 0) &&
        isValidNewPassword(password) &&
        confirmation.length > 0 && matches;

    async function updatePassword() {
        if (inFlight.current || !isAllowed('password:change') || !valid) return;
        inFlight.current = true;
        setBusy(true);
        setError(null);
        setMessage(null);
        try {
            const response = await fetch('/api/auth/owner/password', {
                method: 'POST',
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                credentials: 'same-origin',
                cache: 'no-store',
                body: new URLSearchParams({ oldPassword, password }),
            });
            if (!response.ok) {
                setError(response.status === 403
                    ? 'Unlock password changes and retry.'
                    : response.status === 400
                      ? 'Check your current password and new password requirements.'
                      : 'Password update rejected. Try again.');
                return;
            }
            setOldPassword('');
            setPassword('');
            setConfirmation('');
            setPasswordEnabled(true);
            // The update has committed; a failed access refresh must not report failure.
            await refreshAccess().catch(() => undefined);
            router.refresh();
            setMessage('Password saved. Other owner sessions were revoked.');
        } catch {
            setError('Authentication service unavailable. Try again.');
        } finally {
            inFlight.current = false;
            setBusy(false);
        }
    }

    return (
        <section className={styles.panel}>
            <form className={styles.securityForm} onSubmit={(event) => {
                event.preventDefault();
                void updatePassword();
            }}>
                <div className={styles.securityCardHeader}>
                    <h2>{passwordEnabled ? 'Change password' : 'Set password'}</h2>
                    <div className={styles.securityCardActions}>
                        <SuperuserTrigger
                            scopes={['password:change']}
                            ariaLabel="Unlock password changes"
                            disabled={busy}
                            hideWhenAuthorized
                        />
                        <Button type="submit" loading={busy} disabled={!isAllowed('password:change') || !valid || busy}>
                            Save new password
                        </Button>
                    </div>
                </div>
                <div className={styles.securityCopy}>
                    <p>Email-code login always remains available.</p>
                    <p>Changing a password invalidates all other owner sessions.</p>
                    <p>{passwordEnabled ? 'Enter your current password to set a new one.' : 'No password is currently set for this account.'}</p>
                </div>
                {passwordEnabled && (
                    <div className={styles.field}>
                        <label htmlFor="account-old-password">Old password</label>
                        <ProtectedInput id="account-old-password" label="Old password" name="old-password" autoComplete="current-password"
                            value={oldPassword} maxLength={password_Constraints.maxLength} required
                            onChange={(event) => setOldPassword(event.target.value)} />
                    </div>
                )}
                <div className={styles.field}>
                    <label htmlFor="account-new-password">New password</label>
                    <ProtectedInput id="account-new-password" label="New password" name="password" autoComplete="new-password" value={password}
                        maxLength={password_Constraints.maxLength} required
                        aria-describedby="new-password-constraints"
                        onChange={(event) => setPassword(event.target.value)} />
                </div>
                <PasswordValidator id="new-password-constraints" password={password} />
                <div className={styles.field}>
                    <label htmlFor="account-confirm-password">Confirm new password</label>
                    <ProtectedInput id="account-confirm-password" label="Confirm new password" name="confirm-password" autoComplete="new-password" value={confirmation}
                        maxLength={password_Constraints.maxLength} required
                        aria-invalid={confirmation.length > 0 && !matches}
                        onChange={(event) => setConfirmation(event.target.value)} />
                </div>
                {confirmation.length > 0 && !matches && (
                    <p role="alert" className={styles.error}>Passwords do not match.</p>
                )}
            </form>
            {message && <p role="status" className={styles.success}>{message}</p>}
            {error && <p role="alert" className={styles.error}>{error}</p>}
        </section>
    );
}
