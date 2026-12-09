'use client';
import { useState, type FormEvent } from 'react';
import styles from '../account.module.css';

async function submitForm(action: string, values: Record<string, string>) {
    const response = await fetch('/api/auth/owner/' + action, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(values),
        credentials: 'same-origin',
        cache: 'no-store',
    });
    return { ok: response.ok, data: (await response.json()) as Record<string, unknown> };
}

export function Stepup() {
    const [challenge, setChallenge] = useState<string | null>(null);
    const [code, setCode] = useState('');
    const [state, setState] = useState<'idle' | 'pending' | 'verified'>('idle');
    const [error, setError] = useState<string | null>(null);
    async function start() {
        setError(null);
        setState('pending');
        try {
            const { ok, data } = await submitForm('stepup-start', {});
            if (!ok || typeof data.challengeId !== 'string') throw new Error();
            setChallenge(data.challengeId);
            setState('idle');
        } catch {
            setState('idle');
            setError('Could not send an email code. Try again.');
        }
    }
    async function complete(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (!challenge) return;
        setState('pending');
        setError(null);
        try {
            const { ok } = await submitForm('stepup-complete', { challengeId: challenge, code });
            if (!ok) throw new Error();
            setState('verified');
            setCode('');
            setChallenge(null);
        } catch {
            setState('idle');
            setError('Invalid or expired code. Check the email and try again.');
        }
    }
    return (
        <section className={styles.panel} aria-label="Verify account ownership">
            <h2>Confirm your email</h2>
            <p className={styles.muted}>
                A fresh one-time email code is required before creating, rotating, revoking API keys, or changing your
                password. Verification lasts five minutes.
            </p>
            {state === 'verified' ? (
                <p role="status" className={styles.success}>
                    Email verified. You can now make a security change.
                </p>
            ) : challenge ? (
                <form className={styles.form} onSubmit={complete}>
                    <label className={styles.field}>
                        Eight-digit email code
                        <input
                            name="code"
                            inputMode="numeric"
                            autoComplete="one-time-code"
                            pattern="[0-9]{8}"
                            minLength={8}
                            maxLength={8}
                            required
                            value={code}
                            onChange={(event) => setCode(event.target.value)}
                        />
                    </label>
                    <div className={styles.actions}>
                        <button className={styles.button} disabled={state === 'pending'}>
                            Verify email
                        </button>
                        <button
                            className={styles.button + ' ' + styles.buttonSecondary}
                            type="button"
                            onClick={() => {
                                setChallenge(null);
                                setCode('');
                            }}
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            ) : (
                <button
                    className={styles.button + ' ' + styles.buttonSecondary}
                    type="button"
                    disabled={state === 'pending'}
                    onClick={start}
                >
                    Send confirmation code
                </button>
            )}
            {error && (
                <p role="alert" className={styles.error}>
                    {error}
                </p>
            )}
            {state === 'verified' && (
                <button
                    type="button"
                    className={styles.button + ' ' + styles.buttonSecondary}
                    onClick={() => setState('idle')}
                >
                    Verify again
                </button>
            )}
        </section>
    );
}
