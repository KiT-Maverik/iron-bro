'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useSuperuserAccess } from './useSuperuserAccess';
import { useSuperuserStepUp } from './useSuperuserStepUp';
import { SuperuserTrigger } from './SuperuserTrigger';
import { Button } from '../../_components/Button';
import styles from '../account.module.css';

export function AccountEmailSettings({ email }: { email: string }) {
    const router = useRouter();
    const { isAllowed } = useSuperuserAccess();
    const { refreshAccess } = useSuperuserStepUp();
    const inFlight = useRef(false);
    const [nextEmail, setNextEmail] = useState(email);
    const [challenge, setChallenge] = useState<string | null>(null);
    const [code, setCode] = useState('');
    const [busy, setBusy] = useState(false);
    const [message, setMessage] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);
    useEffect(() => {
        setNextEmail(email);
        setChallenge(null);
        setCode('');
    }, [email]);

    const normalized = nextEmail.trim().toLowerCase();
    const emailValid = normalized.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized) && normalized !== email;
    const canSave = isAllowed('email:change') && emailValid && (!challenge || /^[0-9]{8}$/.test(code));

    async function saveEmail() {
        if (inFlight.current || !canSave) return;
        inFlight.current = true;
        setBusy(true);
        setError(null);
        setMessage(null);
        try {
            const response = await fetch('/api/auth/owner/' + (challenge ? 'email-complete' : 'email-start'), {
                method: 'POST',
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                cache: 'no-store',
                credentials: 'same-origin',
                body: new URLSearchParams({
                    email: normalized,
                    ...(challenge ? { challengeId: challenge, code } : {}),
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
                setMessage('Account email updated. Other owner sessions were revoked.');
                // The update has committed; a failed access refresh must not report failure.
                await refreshAccess().catch(() => undefined);
                router.refresh();
            } else {
                const result: unknown = await response.json();
                if (!result || typeof result !== 'object' || !('challengeId' in result) ||
                    typeof result.challengeId !== 'string') throw new Error('Invalid email challenge');
                setChallenge(result.challengeId);
                setMessage('Verification code sent to the new address. Enter it and click Save new email again.');
            }
        } catch {
            setError('Email service unavailable. Try again.');
        } finally {
            inFlight.current = false;
            setBusy(false);
        }
    }

    return (
        <section className={styles.panel}>
            <form className={styles.securityForm} onSubmit={(event) => {
                event.preventDefault();
                void saveEmail();
            }}>
                <div className={styles.securityCardHeader}>
                    <h2>Account email</h2>
                    <div className={styles.securityCardActions}>
                        <SuperuserTrigger
                            scopes={['email:change']}
                            ariaLabel="Unlock change account email"
                            disabled={busy}
                            hideWhenAuthorized
                        />
                        <Button type="submit" loading={busy} disabled={!canSave || busy}>
                            Save new email
                        </Button>
                    </div>
                </div>
                <div className={styles.securityCopy}>
                    <p>Email OTP login remains available for your verified account email.</p>
                    <p>Changing your email requires a verification code sent to the new address.</p>
                    <p>Lost API keys can be replaced after owner sign-in and fresh email confirmation; old machine tokens cannot recover them.</p>
                </div>
                <label className={styles.field}>
                    Account email
                    <input type="email" name="email" autoComplete="email" value={nextEmail}
                        disabled={!isAllowed('email:change') || busy}
                        readOnly={Boolean(challenge)}
                        required maxLength={254}
                        onChange={(event) => {
                            setNextEmail(event.target.value);
                            setChallenge(null);
                            setCode('');
                            setMessage(null);
                        }} />
                </label>
                {challenge && (
                    <label className={styles.field}>
                        Verification code sent to new email
                        <input type="text" name="code" inputMode="numeric" autoComplete="one-time-code"
                            pattern="[0-9]{8}" minLength={8} maxLength={8} required
                            value={code} disabled={!isAllowed('email:change') || busy}
                            onChange={(event) => setCode(event.target.value)} />
                    </label>
                )}
            </form>
            {message && <p role="status" className={styles.success}>{message}</p>}
            {error && <p role="alert" className={styles.error}>{error}</p>}
        </section>
    );
}
