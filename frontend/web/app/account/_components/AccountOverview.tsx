'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { ModalDialog } from '../../_components/ModalDialog';
import styles from '../account.module.css';

type AccountAccess = {
    tier: 'the-high-ground' | 'ainakin-slopwalker' | null;
    restrictionExpiresAt: string | null;
    superuserExpiresAt: string | null;
};

function remaining(expiresAt: string | null, now: number | null) {
    if (!expiresAt || now === null) return null;
    return Math.max(0, Math.ceil((new Date(expiresAt).getTime() - now) / 1000));
}

function timeLabel(seconds: number) {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const rest = seconds % 60;
    return hours > 0
        ? `${hours}:${String(minutes).padStart(2, '0')}:${String(rest).padStart(2, '0')}`
        : `${String(minutes).padStart(2, '0')}:${String(rest).padStart(2, '0')}`;
}

async function ownerAction(action: string, values: Record<string, string> = {}) {
    const response = await fetch('/api/auth/owner/' + action, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        credentials: 'same-origin',
        cache: 'no-store',
        body: new URLSearchParams(values),
    });
    return { ok: response.ok, status: response.status, body: (await response.json()) as Record<string, unknown> };
}

export function AccountOverview({ initial }: { initial: AccountAccess }) {
    const router = useRouter();
    const dialogRef = useRef<HTMLDialogElement>(null);
    const submitting = useRef(false);
    const [now, setNow] = useState<number | null>(null);
    const [access, setAccess] = useState(initial);
    const [challenge, setChallenge] = useState<string | null>(null);
    const [code, setCode] = useState('');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [message, setMessage] = useState<string | null>(null);

    useEffect(() => {
        setNow(Date.now());
        const timer = window.setInterval(() => setNow(Date.now()), 1000);
        return () => window.clearInterval(timer);
    }, []);
    useEffect(() => {
        setAccess(initial);
    }, [initial]);

    const restrictionRemaining = remaining(access.restrictionExpiresAt, now);
    const restricted = access.tier === 'ainakin-slopwalker' && restrictionRemaining !== 0;
    const superuserRemaining = remaining(access.superuserExpiresAt, now);
    const elevated = superuserRemaining !== null && superuserRemaining > 0;

    async function enable() {
        if (submitting.current) return;
        submitting.current = true;
        setBusy(true);
        setError(null);
        setMessage(null);
        try {
            const result = await ownerAction('stepup-start');
            if (!result.ok || typeof result.body.challengeId !== 'string') throw new Error('start failed');
            setChallenge(result.body.challengeId);
            setCode('');
            dialogRef.current?.showModal();
        } catch {
            setError('could not send a confirmation code. Try again.');
        } finally {
            submitting.current = false;
            setBusy(false);
        }
    }

    async function confirm(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (!challenge || submitting.current) return;
        submitting.current = true;
        setBusy(true);
        setError(null);
        try {
            const result = await ownerAction('stepup-complete', { challengeId: challenge, code });
            if (!result.ok) {
                setError('invalid or expired code. Please try again.');
                return;
            }
            // The backend rotates the HttpOnly human session on successful OTP;
            // fetch status using the newly issued cookie rather than guessing TTL.
            const response = await fetch('/api/account/access', { credentials: 'same-origin', cache: 'no-store' });
            if (response.ok) {
                const value = (await response.json()) as AccountAccess;
                setAccess(value);
            }
            dialogRef.current?.close();
            setChallenge(null);
            setCode('');
            setMessage('superuser mode enabled for up to five minutes.');
            router.refresh();
        } catch {
            setError('could not verify the code. Try again.');
        } finally {
            submitting.current = false;
            setBusy(false);
        }
    }

    async function revoke() {
        if (submitting.current) return;
        submitting.current = true;
        setBusy(true);
        setError(null);
        setMessage(null);
        try {
            const response = await ownerAction('stepup-revoke');
            if (!response.ok) throw new Error('revoke failed');
            setAccess((prev) => ({ ...prev, superuserExpiresAt: null }));
            setMessage('superuser mode revoked.');
            router.refresh();
        } catch {
            setError('could not revoke superuser mode. Try again.');
        } finally {
            submitting.current = false;
            setBusy(false);
        }
    }

    return (
        <>
            <header className={styles.heading}>
                <h1>Overview</h1>
            </header>
            <div className={styles.overviewGrid}>
                <section className={styles.overviewCard} aria-label="Iron Bro access mode">
                    <h2>Iron Bro Mode</h2>
                    <p className={styles.overviewMode}>
                        {access.tier === null
                            ? 'No Iron Bro yet'
                            : restricted
                              ? 'Ainakin Slopwalker'
                              : 'The High Ground'}
                    </p>
                    {restricted && access.restrictionExpiresAt && (
                        <p className={styles.overviewTimer} role="status">
                            {restrictionRemaining === null
                                ? 'Restriction active'
                                : timeLabel(restrictionRemaining) + ' remaining'}
                        </p>
                    )}
                    {access.tier === null && (
                        <p className={styles.muted}>Register an Iron Bro to see its access mode.</p>
                    )}
                </section>
                <section className={styles.overviewCard} aria-label="Superuser mode">
                    <h2>Superuser Mode</h2>
                    <p className={styles.muted}>
                        Allows sensitive account operations, including password and API key changes, after email
                        verification.
                    </p>
                    {elevated ? (
                        <>
                            <p className={styles.overviewTimer} role="status">
                                Active · {timeLabel(superuserRemaining ?? 0)} remaining
                            </p>
                            <button
                                type="button"
                                className={styles.button + ' ' + styles.buttonDanger}
                                disabled={busy}
                                onClick={() => void revoke()}
                            >
                                Revoke
                            </button>
                        </>
                    ) : (
                        <>
                            <p className={styles.muted}>Inactive · requires an email code</p>
                            <button
                                type="button"
                                className={styles.button}
                                disabled={busy}
                                onClick={() => void enable()}
                            >
                                {busy ? 'Sending…' : 'Enable'}
                            </button>
                        </>
                    )}
                    {error && !challenge && (
                        <p role="alert" className={styles.error}>
                            {error}
                        </p>
                    )}
                    {message && (
                        <p role="status" className={styles.success}>
                            {message}
                        </p>
                    )}
                </section>
            </div>
            <ModalDialog
                dialogRef={dialogRef}
                labelledBy="enable-superuser-title"
                title="Enable superuser"
                closeLabel="Close superuser verification"
                className={styles.superuserDialog}
                dismissDisabled={busy}
                onClose={() => {
                    setChallenge(null);
                    setCode('');
                    setError(null);
                }}
            >
                <p className={styles.muted}>Check your verified email for the eight-digit confirmation code.</p>
                <form className={styles.form} onSubmit={(event) => void confirm(event)}>
                    <label className={styles.field}>
                        Confirmation code
                        <input
                            name="code"
                            value={code}
                            onChange={(event) => setCode(event.target.value)}
                            inputMode="numeric"
                            autoComplete="one-time-code"
                            pattern="[0-9]{8}"
                            minLength={8}
                            maxLength={8}
                            required
                        />
                    </label>
                    {error && (
                        <p role="alert" className={styles.error}>
                            {error}
                        </p>
                    )}
                    <div className={styles.actions}>
                        <button type="submit" className={styles.button} disabled={busy || !/^[0-9]{8}$/.test(code)}>
                            {busy ? 'Verifying…' : 'Enable'}
                        </button>
                        <button
                            type="button"
                            className={styles.button + ' ' + styles.buttonSecondary}
                            disabled={busy}
                            onClick={() => dialogRef.current?.close()}
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            </ModalDialog>
        </>
    );
}
