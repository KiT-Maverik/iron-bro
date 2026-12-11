'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSuperuserAccess } from './useSuperuserAccess';
import { useSuperuserStepUp } from './useSuperuserStepUp';
import { SuperuserTrigger } from './SuperuserTrigger';
import { Button } from '../../_components/Button';
import { Toast } from '../../_components/Toast';
import { FieldLabelHeader } from '../../_components/FieldLabelHeader';
import styles from '../account.module.css';

export function AccountEmailSettings({ email }: { email: string }) {
    // TEMPORARY UI PREVIEW: development only, never grants real superuser access.
    const preview = process.env.NODE_ENV === 'development';
    const [previewUnlocked, setPreviewUnlocked] = useState(false);
    const [previewEmail, setPreviewEmail] = useState(email);
    const currentEmail = preview ? previewEmail : email;
    const router = useRouter();
    const { isAllowed } = useSuperuserAccess();
    const { refreshAccess } = useSuperuserStepUp();
    const inFlight = useRef(false);
    const [nextEmail, setNextEmail] = useState(email);
    const [challenge, setChallenge] = useState<{ id: string; email: string } | null>(null);
    const [code, setCode] = useState('');
    const [busy, setBusy] = useState(false);
    const [successToast, setSuccessToast] = useState(0);
    const [error, setError] = useState<string | null>(null);
    useEffect(() => {
        setNextEmail(currentEmail);
        setChallenge(null);
        setCode('');
    }, [currentEmail]);

    const normalized = nextEmail.trim().toLowerCase();
    const emailValid = normalized.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized) && normalized !== currentEmail;
    const unlocked = preview ? previewUnlocked : isAllowed('email:change');
    const showOtp = unlocked && Boolean(challenge);
    const canSave = unlocked && emailValid &&
        (!challenge || (normalized === challenge.email && /^[0-9]{8}$/.test(code)));

    useEffect(() => {
        if (!unlocked) {
            setNextEmail(currentEmail);
            setChallenge(null);
            setCode('');
        }
    }, [unlocked, currentEmail]);

    function resetVerification() {
        if (inFlight.current || !unlocked) return;
        setChallenge(null);
        setCode('');
        setError(null);
    }

    async function saveEmail() {
        if (inFlight.current || !canSave) return;
        inFlight.current = true;
        setBusy(true);
        setError(null);
        try {
            if (preview) {
                await new Promise<void>((resolve) => setTimeout(resolve, 350));
                if (challenge) {
                    setPreviewEmail(normalized);
                    setPreviewUnlocked(false);
                    setChallenge(null);
                    setCode('');
                    setSuccessToast((key) => key + 1);
                } else {
                    setChallenge({ id: 'ui-preview', email: normalized });
                }
                return;
            }
            const response = await fetch('/api/auth/owner/' + (challenge ? 'email-complete' : 'email-start'), {
                method: 'POST',
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                cache: 'no-store',
                credentials: 'same-origin',
                body: new URLSearchParams({
                    email: normalized,
                    ...(challenge ? { challengeId: challenge.id, code } : {}),
                }),
            });
            if (!response.ok) {
                setError(response.status === 403
                    ? 'Unlock Change account email and try again.'
                    : response.status === 409
                      ? 'This email is unavailable. Choose a different address.'
                      : challenge ? 'Invalid or expired verification code.' : 'Could not send verification code.');
                return;
            }
            if (challenge) {
                setChallenge(null);
                setCode('');
                setSuccessToast((key) => key + 1);
                // The update has committed; a failed access refresh must not report failure.
                await refreshAccess().catch(() => undefined);
                router.refresh();
            } else {
                const result: unknown = await response.json();
                if (!result || typeof result !== 'object' || !('challengeId' in result) ||
                    typeof result.challengeId !== 'string') throw new Error('Invalid email challenge');
                setChallenge({ id: result.challengeId, email: normalized });
            }
        } catch {
            setError('Email service unavailable. Try again.');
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
                void saveEmail();
            }}>
                <div className={styles.securityCardHeader}>
                    <h2>Account email</h2>
                    <div className={styles.securityCardActions}>
                        {preview ? (
                            !unlocked && (
                                <Button variant="secondary" type="button" disabled={busy}
                                    aria-label="Unlock change account email"
                                    onClick={() => { setPreviewUnlocked(true); setError(null); }}>
                                    Unlock
                                </Button>
                            )
                        ) : (
                            <SuperuserTrigger
                                scopes={['email:change']}
                                ariaLabel="Unlock change account email"
                                disabled={busy}
                                hideWhenAuthorized
                            />
                        )}
                        <div
                            className={`${styles.emailResetReveal} ${showOtp ? styles.emailResetRevealOpen : ''}`}
                            aria-hidden={!showOtp}
                            inert={!showOtp}
                        >
                            <div className={styles.emailResetRevealInner}>
                                <Button type="button" variant="secondary" disabled={!showOtp || busy} onClick={resetVerification}>
                                    Reset
                                </Button>
                            </div>
                        </div>
                        <Button
                            type="submit"
                            loading={busy}
                            disabled={!canSave || busy}
                            aria-label={showOtp ? 'Verify new email' : 'Request email change'}
                        >
                            <span className={styles.emailActionLabel}>
                                <span aria-hidden={showOtp} className={showOtp ? styles.emailActionLabelHidden : undefined}>
                                    Request email change
                                </span>
                                <span aria-hidden={!showOtp} className={!showOtp ? styles.emailActionLabelHidden : undefined}>
                                    Verify new email
                                </span>
                            </span>
                        </Button>
                    </div>
                </div>
                <div className={styles.field}>
                    <div
                        className={`${styles.emailLabelReveal} ${unlocked ? styles.emailLabelRevealOpen : ''}`}
                        aria-hidden={!unlocked}
                    >
                        <div className={styles.superuserCodeRevealInner}>
                            <label htmlFor="account-email-input">
                                <FieldLabelHeader label="Your new email address" />
                            </label>
                        </div>
                    </div>
                    <input
                        id="account-email-input"
                        type="email"
                        name="email"
                        autoComplete="email"
                        aria-label={unlocked ? 'Your new email address' : 'Account email'}
                        value={unlocked ? nextEmail : currentEmail}
                        disabled={!unlocked || busy || Boolean(challenge)}
                        required
                        maxLength={254}
                        onChange={(event) => {
                            if (!unlocked || busy || challenge || inFlight.current) return;
                            setNextEmail(event.target.value);
                            setError(null);
                        }}
                    />
                </div>
                <div
                    className={`${styles.superuserCodeReveal} ${showOtp ? styles.superuserCodeRevealOpen : ''}`}
                    aria-hidden={!showOtp}
                    inert={!showOtp}
                >
                    <div className={styles.superuserCodeRevealInner}>
                        <label className={styles.field}>
                            Enter OTP code sent to your new email
                            <input
                                type="text"
                                name="code"
                                inputMode="numeric"
                                autoComplete="one-time-code"
                                pattern="[0-9]{8}"
                                minLength={8}
                                maxLength={8}
                                required={showOtp}
                                value={code}
                                disabled={!showOtp || busy}
                                onChange={(event) => setCode(event.target.value)}
                            />
                        </label>
                    </div>
                </div>
            </form>
            {error && <p role="alert" className={styles.error}>{error}</p>}
        </section>
        {successToast > 0 && (
            <Toast
                key={successToast}
                message={'Account email updated.\nOther owner sessions were revoked.'}
            />
        )}
        </>
    );
}
