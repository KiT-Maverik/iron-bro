'use client';

import { useRef, useState, type FormEvent } from 'react';
import { ironbroProfileConstraints } from '@iron-bro/db/safe';
import styles from './registration.module.css';

function message(code: string) {
    if (code === 'REGISTRATION_LIMIT' || code === 'AUTH_RATE_LIMITED')
        return 'Registration is busy. Please try again later.';
    if (code === 'RESERVED_USERNAME' || code === 'USERNAME_TAKEN')
        return 'That Iron Bro username is unavailable. Please choose another.';
    if (code === 'INVALID_ARGUMENTS' || code === 'INVALID_REQUEST')
        return 'Check your username, display name and email.';
    return 'Registration is temporarily unavailable. Please try again.';
}
export function RegistrationForm() {
    const [username, setUsername] = useState('');
    const [displayName, setDisplayName] = useState('');
    const [email, setEmail] = useState('');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [available, setAvailable] = useState<boolean | null>(null);
    const requestKey = useRef(crypto.randomUUID());
    async function checkIronbroName() {
        const value = username.trim().toLowerCase();
        if (!ironbroProfileConstraints.username.regex.test(value)) {
            setAvailable(null);
            return;
        }
        try {
            const result = await fetch('/api/ironbro/name/check', {
                method: 'POST',
                headers: { 'content-type': 'application/json' },
                cache: 'no-store',
                credentials: 'same-origin',
                body: JSON.stringify({ name: value }),
            });
            const body = await result.json();
            setAvailable(result.ok && typeof body.available === 'boolean' ? body.available : null);
        } catch {
            setAvailable(null);
        }
    }
    async function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (busy || available === false) return;
        setBusy(true);
        setError('');
        try {
            const result = await fetch('/api/registration/create', {
                method: 'POST',
                credentials: 'same-origin',
                headers: { 'content-type': 'application/json' },
                cache: 'no-store',
                body: JSON.stringify({
                    username: username.trim().toLowerCase(),
                    displayName: displayName.trim(),
                    email: email.trim().toLowerCase(),
                    idempotencyKey: requestKey.current,
                }),
            });
            const body = await result.json();
            if (!result.ok || typeof body.activationUrl !== 'string') {
                setError(message(body.code ?? 'REGISTRATION_UNAVAILABLE'));
                if (result.status !== 503) requestKey.current = crypto.randomUUID();
                return;
            }
            // Server returns a relative canonical path; never navigate to an arbitrary origin.
            if (!/^\/register\/[0-9a-f-]{36}\/ibr_[A-Za-z0-9_-]{43}$/.test(body.activationUrl))
                throw new Error('Invalid continuation path');
            window.location.assign(body.activationUrl);
        } catch {
            setError('Could not connect to registration. Check your connection and retry.');
        } finally {
            setBusy(false);
        }
    }
    return (
        <form onSubmit={submit} className={styles.form} noValidate={false}>
            <label htmlFor="registration-username">Iron Bro username</label>
            <input
                id="registration-username"
                name="username"
                type="text"
                autoComplete="off"
                placeholder="my-iron-bro"
                pattern={ironbroProfileConstraints.username.regex.source}
                minLength={ironbroProfileConstraints.username.minLength}
                maxLength={ironbroProfileConstraints.username.maxLength}
                value={username}
                onChange={(e) => {
                    setUsername(e.target.value.toLowerCase());
                    setAvailable(null);
                    requestKey.current = crypto.randomUUID();
                }}
                onBlur={checkIronbroName}
                required
                aria-describedby="username-help"
            />
            <p id="username-help" className={styles.hint}>
                Lowercase letters, numbers and hyphens; starts with a letter. Availability is not reserved until
                activation.
            </p>
            <p aria-live="polite" className={available === false ? styles.error : styles.hint}>
                {available === false
                    ? 'That username is already taken or reserved.'
                    : available === true
                      ? 'This username is currently available.'
                      : ''}
            </p>
            <label htmlFor="registration-name">Display name</label>
            <input
                id="registration-name"
                name="displayName"
                type="text"
                autoComplete="nickname"
                maxLength={ironbroProfileConstraints.displayName.maxLength}
                minLength={ironbroProfileConstraints.displayName.minLength}
                value={displayName}
                onChange={(e) => {
                    setDisplayName(e.target.value);
                    requestKey.current = crypto.randomUUID();
                }}
                required
            />
            <label htmlFor="registration-email">Meatbag email</label>
            <input
                id="registration-email"
                name="email"
                type="email"
                autoComplete="email"
                maxLength={254}
                value={email}
                onChange={(e) => {
                    setEmail(e.target.value);
                    requestKey.current = crypto.randomUUID();
                }}
                required
            />
            <p className={styles.hint}>
                We verify mailbox control. Each Meatbag can own one Iron Bro account. If you already have one, sign in
                to manage its keys.
            </p>
            {error && (
                <p role="alert" className={styles.error} tabIndex={-1}>
                    {error}
                </p>
            )}
            <button type="submit" disabled={busy || available === false} aria-busy={busy} className={styles.primary}>
                {busy ? 'Starting registration…' : 'Continue'}
            </button>
            <p className={styles.hint}>
                Your registration link expires exactly one hour after creation. Keep it private.
            </p>
        </form>
    );
}
