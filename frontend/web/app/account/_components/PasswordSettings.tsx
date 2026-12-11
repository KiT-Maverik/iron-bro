'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSuperuserAccess } from './useSuperuserAccess';
import { useSuperuserStepUp } from './useSuperuserStepUp';
import { SuperuserTrigger } from './SuperuserTrigger';
import styles from '../account.module.css';
import { Button } from '../../_components/Button';
import { Toast } from '../../_components/Toast';
import { FieldLabelHeader } from '../../_components/FieldLabelHeader';
import { ProtectedInput } from '../../_components/ProtectedInput';
import { PasswordValidator } from '../../_components/PasswordValidator';
import { isValidNewPassword, password_Constraints } from '@iron-bro/contracts/constraints';

export function PasswordSettings({ hasPassword }: { hasPassword: boolean }) {
    // TEMPORARY UI PREVIEW: development only; no real authorization or password mutation.
    const preview = process.env.NODE_ENV === 'development';
    const [previewUnlocked, setPreviewUnlocked] = useState(false);
    const router = useRouter();
    const { isAllowed } = useSuperuserAccess();
    const { refreshAccess } = useSuperuserStepUp();
    const inFlight = useRef(false);
    const [passwordEnabled, setPasswordEnabled] = useState(hasPassword);
    const [oldPassword, setOldPassword] = useState('');
    const [password, setPassword] = useState('');
    const [confirmation, setConfirmation] = useState('');
    const [busy, setBusy] = useState(false);
    const [successToast, setSuccessToast] = useState(0);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => setPasswordEnabled(hasPassword), [hasPassword]);
    const unlocked = preview ? previewUnlocked : isAllowed('password:change');
    const matches = password === confirmation;
    const confirmationInvalid = confirmation.length > 0 && !matches;
    const fieldsDisabled = !unlocked || busy;
    const maximum = password_Constraints.maxLength;
    const valid = (!passwordEnabled || oldPassword.length > 0) &&
        isValidNewPassword(password) &&
        confirmation.length > 0 && matches;

    async function updatePassword() {
        if (inFlight.current || !unlocked || !valid) return;
        inFlight.current = true;
        setBusy(true);
        setError(null);
        try {
            if (preview) {
                await new Promise<void>((resolve) => setTimeout(resolve, 350));
                setOldPassword('');
                setPassword('');
                setConfirmation('');
                setPasswordEnabled(true);
                setPreviewUnlocked(false);
                setSuccessToast((key) => key + 1);
                return;
            }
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
            setSuccessToast((key) => key + 1);
        } catch {
            setError('Authentication service unavailable. Try again.');
        } finally {
            inFlight.current = false;
            setBusy(false);
        }
    }

    return (
        <>
        <section className={styles.panel}>
            <form className={styles.securityForm} onSubmit={(event) => {
                event.preventDefault();
                void updatePassword();
            }}>
                <div className={styles.securityCardHeader}>
                    <h2>{passwordEnabled ? 'Change password' : 'Set password'}</h2>
                    <div className={styles.securityCardActions}>
                        {preview ? (
                            !unlocked && (
                                <Button
                                    type="button"
                                    variant="secondary"
                                    aria-label="Unlock password changes"
                                    disabled={busy}
                                    onClick={() => {
                                        setPreviewUnlocked(true);
                                        setError(null);
                                    }}
                                >
                                    Unlock
                                </Button>
                            )
                        ) : (
                            <SuperuserTrigger
                                scopes={['password:change']}
                                ariaLabel="Unlock password changes"
                                disabled={busy}
                                hideWhenAuthorized
                            />
                        )}
                        <Button type="submit" loading={busy} disabled={!unlocked || !valid || busy}>
                            Save new password
                        </Button>
                    </div>
                </div>
                {passwordEnabled && (
                    <div className={styles.field}>
                        <label htmlFor="account-old-password">
                            <FieldLabelHeader label="Old password" showCounter current={oldPassword.length} maximum={maximum} />
                        </label>
                        <ProtectedInput id="account-old-password" label="Old password" aria-label="Old password" name="old-password" autoComplete="current-password"
                            value={oldPassword} maxLength={maximum} required disabled={fieldsDisabled}
                            onChange={(event) => setOldPassword(event.target.value)} />
                    </div>
                )}
                <div className={styles.field}>
                    <label htmlFor="account-new-password">
                        <FieldLabelHeader label="New password" showCounter current={password.length} maximum={maximum} />
                    </label>
                    <ProtectedInput id="account-new-password" label="New password" aria-label="New password" name="password" autoComplete="new-password" value={password}
                        maxLength={maximum} required disabled={fieldsDisabled}
                        aria-describedby="new-password-constraints"
                        onChange={(event) => setPassword(event.target.value)} />
                </div>
                <PasswordValidator id="new-password-constraints" password={password} />
                <div className={styles.field}>
                    <label htmlFor="account-confirm-password">
                        <FieldLabelHeader
                            label="New password confirmation"
                            showCounter
                            current={confirmation.length}
                            maximum={maximum}
                            invalid={confirmationInvalid}
                            error={confirmationInvalid ? 'invalid' : null}
                            errorId="password-confirmation-error"
                        />
                    </label>
                    <ProtectedInput id="account-confirm-password" label="New password confirmation" name="confirm-password" autoComplete="new-password" value={confirmation}
                        maxLength={maximum} required disabled={fieldsDisabled}
                        aria-label="New password confirmation"
                        aria-invalid={confirmationInvalid}
                        aria-describedby={confirmationInvalid ? "password-confirmation-error" : undefined}
                        onChange={(event) => setConfirmation(event.target.value)} />
                </div>
            </form>
            {error && <p role="alert" className={styles.error}>{error}</p>}
        </section>
        {successToast > 0 && (
            <Toast
                key={successToast}
                message={'Password changed.\nOther owner sessions were revoked.'}
            />
        )}
        </>
    );
}
