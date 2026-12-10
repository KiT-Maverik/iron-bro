'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { ModalDialog } from '../../_components/ModalDialog';
import { ownerSuperuserScopes, type OwnerSuperuserScope } from '@iron-bro/db/safe';
import styles from '../account.module.css';

type AccountAccess = {
    tier: 'the-high-ground' | 'ainakin-slopwalker' | null;
    restrictionExpiresAt: string | null;
    superuserExpiresAt: string | null;
    superuserScopes: OwnerSuperuserScope[];
};

const scopeLabels: Record<OwnerSuperuserScope, string> = {
    'password:change': 'Change password',
    'api-key:generate': 'Generate API keys',
    'api-key:rotate': 'Rotate API keys',
    'api-key:revoke': 'Revoke API keys',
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
    const [selectedScopes, setSelectedScopes] = useState<OwnerSuperuserScope[]>([]);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [message, setMessage] = useState<string | null>(null);

    useEffect(() => {
        // Read the clock only after hydration; no synchronous state update in an effect.
        const initialTick = window.setTimeout(() => setNow(Date.now()), 0);
        const timer = window.setInterval(() => setNow(Date.now()), 1000);
        return () => {
            window.clearTimeout(initialTick);
            window.clearInterval(timer);
        };
    }, []);

    const restrictionRemaining = remaining(access.restrictionExpiresAt, now);
    const restricted = access.tier === 'ainakin-slopwalker' && restrictionRemaining !== 0;
    const superuserRemaining = remaining(access.superuserExpiresAt, now);
    const elevated = superuserRemaining !== null && superuserRemaining > 0;
    const allSelected = selectedScopes.length === ownerSuperuserScopes.length;

    function enable() {
        setError(null);
        setMessage(null);
        setSelectedScopes([]);
        setChallenge(null);
        setCode('');
        dialogRef.current?.showModal();
    }

    async function sendCode() {
        if (submitting.current || selectedScopes.length === 0) return;
        submitting.current = true;
        setBusy(true);
        setError(null);
        try {
            const result = await ownerAction('stepup-start', { scopes: JSON.stringify(selectedScopes) });
            if (!result.ok || typeof result.body.challengeId !== 'string') throw new Error('start failed');
            setChallenge(result.body.challengeId);
            setCode('');
        } catch {
            setError('could not send a confirmation code. Try again.');
        } finally {
            submitting.current = false;
            setBusy(false);
        }
    }

    function toggleScope(scope: OwnerSuperuserScope, checked: boolean) {
        if (challenge || busy) return;
        setSelectedScopes((previous) => checked
            ? [...previous.filter((item) => item !== scope), scope]
            : previous.filter((item) => item !== scope));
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
                            <p className={styles.muted}>Allowed: {access.superuserScopes.map((scope) => scopeLabels[scope]).join(', ')}</p>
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
                    setSelectedScopes([]);
                    setError(null);
                }}
            >
                <p className={styles.muted}>
                    Choose which sensitive operations to allow for five minutes, then verify your email.
                </p>
                <div className={styles.scopeSelection} role="group" aria-label="Allowed operations">
                    <label className={styles.scopeDanger}>
                        <span>
                            <strong>All operations</strong>
                            <span className={styles.scopeWarning}>Dangerous · grants every available sensitive operation</span>
                        </span>
                        <input
                            type="checkbox"
                            role="switch"
                            checked={allSelected}
                            disabled={Boolean(challenge) || busy}
                            onChange={(event) => setSelectedScopes(event.target.checked ? [...ownerSuperuserScopes] : [])}
                        />
                    </label>
                    {ownerSuperuserScopes.map((scope) => (
                        <label className={styles.scopeOption} key={scope}>
                            <span>{scopeLabels[scope]}</span>
                            <input
                                type="checkbox"
                                role="switch"
                                checked={selectedScopes.includes(scope)}
                                disabled={Boolean(challenge) || busy}
                                onChange={(event) => toggleScope(scope, event.target.checked)}
                            />
                        </label>
                    ))}
                </div>
                {challenge ? (
                    <form className={styles.form} onSubmit={(event) => void confirm(event)}>
                        <p className={styles.muted}>A confirmation code was sent to your verified email.</p>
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
                        {error && <p role="alert" className={styles.error}>{error}</p>}
                        <div className={styles.actions}>
                            <button type="submit" className={styles.button} disabled={busy || !/^[0-9]{8}$/.test(code)}>
                                {busy ? 'Verifying…' : 'Enable'}
                            </button>
                            <button type="button" className={styles.button + ' ' + styles.buttonSecondary} disabled={busy} onClick={() => dialogRef.current?.close()}>
                                Cancel
                            </button>
                        </div>
                    </form>
                ) : (
                    <div>
                        {error && <p role="alert" className={styles.error}>{error}</p>}
                        <div className={styles.actions}>
                            <button type="button" className={styles.button} disabled={busy || selectedScopes.length === 0} onClick={() => void sendCode()}>
                                {busy ? 'Sending…' : 'Send confirmation code'}
                            </button>
                            <button type="button" className={styles.button + ' ' + styles.buttonSecondary} disabled={busy} onClick={() => dialogRef.current?.close()}>
                                Cancel
                            </button>
                        </div>
                    </div>
                )}
            </ModalDialog>
        </>
    );
}
