'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { homePageContent } from '../../content/home.content';
import { navigationActions, type NavigationIdentity } from './navigationState';
import siteStyles from '../page.module.css';
import styles from './HeaderAuthControls.module.css';

type LoginMode = 'password' | 'otp' | 'agent';
type OtpStep = 'request' | 'verify';

/**
 * Child 4 owns these same-origin auth handlers and their server-side controls.
 * These endpoints are integration contracts, not replacements for auth services.
 * No secret is ever included in the URL, a console statement, or storage.
 */
const loginEndpoints = {
    password: '/api/auth/login/password',
    otpRequest: '/api/auth/login/otp/request',
    otpVerify: '/api/auth/login/otp/verify',
    agent: '/api/auth/login/agent',
} as const;

export function HeaderAuthControls({ identity }: { identity: NavigationIdentity }) {
    const router = useRouter();
    const presentation = navigationActions(identity);
    const trigger = useRef<HTMLButtonElement>(null);
    const dialog = useRef<HTMLDialogElement>(null);
    const emailField = useRef<HTMLInputElement>(null);
    const [open, setOpen] = useState(false);
    const [mode, setMode] = useState<LoginMode>('otp');
    const [step, setStep] = useState<OtpStep>('request');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [otp, setOtp] = useState('');
    const [apiKey, setApiKey] = useState('');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');

    useEffect(() => {
        if (!open) return;
        const element = dialog.current;
        if (!element) return;
        element.showModal(); // Native dialog provides Escape and modal focus containment.
        emailField.current?.focus();
        return () => {
            if (element.open) element.close();
        };
    }, [open]);

    // A restored tab may hold an expired SSR session. Refresh against Child 4's
    // authoritative server-side validation rather than trusting client state.
    useEffect(() => {
        if (identity === 'anonymous') return;
        const refresh = () => router.refresh();
        window.addEventListener('focus', refresh);
        return () => window.removeEventListener('focus', refresh);
    }, [identity, router]);

    function close() {
        if (busy) return;
        dialog.current?.close();
    }

    function resetMode(next: LoginMode) {
        if (busy) return;
        setMode(next);
        setStep('request');
        setError('');
        setMessage('');
        setPassword('');
        setOtp('');
        setApiKey('');
    }

    async function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (busy) return;
        setBusy(true);
        setError('');
        setMessage('');
        const endpoint =
            mode === 'password'
                ? loginEndpoints.password
                : mode === 'agent'
                  ? loginEndpoints.agent
                  : step === 'request'
                    ? loginEndpoints.otpRequest
                    : loginEndpoints.otpVerify;
        const payload =
            mode === 'password'
                ? { email, password }
                : mode === 'agent'
                  ? { apiKey }
                  : step === 'request'
                    ? { email }
                    : { email, code: otp };
        try {
            const response = await fetch(endpoint, {
                method: 'POST',
                credentials: 'same-origin',
                cache: 'no-store',
                headers: { 'content-type': 'application/json' },
                body: JSON.stringify(payload),
            });
            if (!response.ok) {
                setError(
                    response.status === 429
                        ? 'Too many attempts. Please wait before trying again.'
                        : response.status >= 500 || response.status === 404
                          ? 'Sign-in is temporarily unavailable. Please try again later.'
                          : 'The details could not be verified. Check them and try again.',
                );
                return;
            }
            if (mode === 'otp' && step === 'request') {
                setStep('verify');
                // Do not disclose whether the email exists on this platform.
                setMessage('If this email is registered, a one-time code will be sent.');
                return;
            }
            setPassword('');
            setOtp('');
            setApiKey('');
            dialog.current?.close();
            router.refresh();
        } catch {
            setError('Could not reach the sign-in service. Please retry.');
        } finally {
            setBusy(false);
        }
    }

    if (presentation.showDonate) {
        return (
            <div className={styles.actions}>
                <a className={siteStyles.donateNav} href={homePageContent.navbar.donate.href}>
                    {homePageContent.navbar.donate.label}
                </a>
                <a
                    className={styles.avatar}
                    href={presentation.accountHref}
                    aria-label={identity === 'agent' ? 'My Iron Bro (limited account)' : 'My Account'}
                    title={identity === 'agent' ? 'Limited Iron Bro account' : 'My Account'}
                >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                        <circle cx="12" cy="8" r="4" />
                        <path d="M4.5 21c0-4.2 3.4-7 7.5-7s7.5 2.8 7.5 7" />
                    </svg>
                </a>
            </div>
        );
    }

    return (
        <div className={styles.actions}>
            <button ref={trigger} className={styles.loginButton} type="button" onClick={() => setOpen(true)}>
                Log in
            </button>
            <a className={`${siteStyles.donateNav} ${styles.signup}`} href="/register">
                Sign up
            </a>
            {open && (
                <dialog
                    ref={dialog}
                    className={styles.dialog}
                    aria-labelledby="ironbro-login-title"
                    onClose={() => {
                        setOpen(false);
                        setError('');
                        setMessage('');
                        setPassword('');
                        setOtp('');
                        setApiKey('');
                        trigger.current?.focus();
                    }}
                    onCancel={(event) => {
                        if (busy) event.preventDefault();
                    }}
                >
                    <div className={styles.dialogBody}>
                        <div className={styles.dialogTop}>
                            <div>
                                <h2 id="ironbro-login-title">Log in to Iron Bro</h2>
                                <p>Choose the sign-in method for your account.</p>
                            </div>
                            <button type="button" className={styles.close} aria-label="Close login dialog" onClick={close}>
                                ×
                            </button>
                        </div>
                        <div className={styles.modes} role="group" aria-label="Sign-in method">
                            <button type="button" className={styles.mode} aria-pressed={mode === 'otp'} onClick={() => resetMode('otp')}>
                                Email code
                            </button>
                            <button type="button" className={styles.mode} aria-pressed={mode === 'password'} onClick={() => resetMode('password')}>
                                Password
                            </button>
                            <button type="button" className={styles.mode} aria-pressed={mode === 'agent'} onClick={() => resetMode('agent')}>
                                Agent key
                            </button>
                        </div>
                        <form className={styles.form} onSubmit={submit}>
                            {mode !== 'agent' ? (
                                <label className={styles.field}>
                                    Email
                                    <input
                                        ref={emailField}
                                        name="email"
                                        type="email"
                                        autoComplete="username"
                                        required
                                        value={email}
                                        onChange={(event) => setEmail(event.target.value)}
                                        readOnly={mode === 'otp' && step === 'verify'}
                                    />
                                </label>
                            ) : (
                                <label className={styles.field}>
                                    Your Iron Bro API key
                                    <input
                                        ref={emailField}
                                        name="apiKey"
                                        type="password"
                                        autoComplete="off"
                                        spellCheck={false}
                                        required
                                        value={apiKey}
                                        onChange={(event) => setApiKey(event.target.value)}
                                        placeholder="ibak_..."
                                    />
                                </label>
                            )}
                            {mode === 'password' && (
                                <label className={styles.field}>
                                    Password
                                    <input
                                        name="password"
                                        type="password"
                                        autoComplete="current-password"
                                        required
                                        value={password}
                                        onChange={(event) => setPassword(event.target.value)}
                                    />
                                </label>
                            )}
                            {mode === 'otp' && step === 'verify' && (
                                <label className={styles.field}>
                                    One-time email code
                                    <input
                                        name="code"
                                        type="text"
                                        inputMode="numeric"
                                        autoComplete="one-time-code"
                                        pattern="[0-9]{8}"
                                        maxLength={8}
                                        required
                                        value={otp}
                                        onChange={(event) => setOtp(event.target.value)}
                                    />
                                </label>
                            )}
                            {mode === 'agent' && (
                                <p className={styles.help}>Agent-key sign-in grants access only to this Iron Bro's permitted views. It cannot open human account settings or manage keys.</p>
                            )}
                            {mode === 'otp' && (
                                <p className={styles.help}>You can always sign in using a verified email, even without setting a password.</p>
                            )}
                            {error && <p className={styles.error} role="alert">{error}</p>}
                            {message && <p className={styles.status} role="status">{message}</p>}
                            <button className={styles.submit} disabled={busy} type="submit">
                                {busy ? 'Checking…' : mode === 'otp' && step === 'request' ? 'Send one-time code' : 'Log in'}
                            </button>
                            {mode === 'otp' && step === 'verify' && (
                                <button type="button" className={styles.secondary} onClick={() => { setStep('request'); setOtp(''); setMessage(''); }}>
                                    Request another code
                                </button>
                            )}
                            {mode === 'password' && (
                                <button type="button" className={styles.secondary} onClick={() => resetMode('otp')}>
                                    Forgot password? Sign in with an email code
                                </button>
                            )}
                        </form>
                        <div className={styles.footer}>New here? <a href="/register">Sign up</a></div>
                    </div>
                </dialog>
            )}
        </div>
    );
}
