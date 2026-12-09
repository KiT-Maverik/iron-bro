'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { navigationActions, type NavigationIdentity } from './navigationState';
import { loginActions, type LoginMode } from './navigationLoginContract';
import siteStyles from '../page.module.css';
import styles from './HeaderAuthControls.module.css';

/**
 * Child #248 uses native same-origin form POSTs and responds with 303 redirects.
 * Never fetch these endpoints as JSON: following a redirect could mistake an
 * HTML login page for a successful login. Email-start redirects to /login with
 * a challengeId; the eight-digit verification form lives on that page.
 */
export function HeaderAuthControls({
    identity,
    donate,
}: {
    identity: NavigationIdentity;
    donate: { href: string; label: string };
}) {
    const router = useRouter();
    const presentation = navigationActions(identity);
    const trigger = useRef<HTMLButtonElement>(null);
    const dialog = useRef<HTMLDialogElement>(null);
    const firstField = useRef<HTMLInputElement>(null);
    const [open, setOpen] = useState(false);
    const [mode, setMode] = useState<LoginMode>('otp');

    useEffect(() => {
        if (!open) return;
        const element = dialog.current;
        if (!element) return;
        element.showModal(); // Native modal: focus containment, Escape, background inertness.
        firstField.current?.focus();
        return () => {
            if (element.open) element.close();
        };
    }, [open]);

    useEffect(() => {
        if (open) firstField.current?.focus();
    }, [open, mode]);

    useEffect(() => {
        if (identity === 'anonymous') return;
        const refresh = () => router.refresh();
        const onVisibility = () => {
            if (document.visibilityState === 'visible') refresh();
        };
        window.addEventListener('focus', refresh);
        document.addEventListener('visibilitychange', onVisibility);
        // A server-side session revocation/expiry is reflected on an open tab
        // without using a client-owned authenticated flag.
        const interval = window.setInterval(() => {
            if (document.visibilityState === 'visible') refresh();
        }, 60_000);
        return () => {
            window.removeEventListener('focus', refresh);
            document.removeEventListener('visibilitychange', onVisibility);
            window.clearInterval(interval);
        };
    }, [identity, router]);

    if (presentation.showDonate) {
        return (
            <div className={styles.actions}>
                <a className={`${siteStyles.donateNav} ${styles.authDonate}`} href={donate.href}>
                    {donate.label}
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
            <a className={siteStyles.donateNav} href="/register">
                Sign up
            </a>
            {open && (
                <dialog
                    ref={dialog}
                    className={styles.dialog}
                    aria-labelledby="ironbro-login-title"
                    onClose={() => {
                        setOpen(false);
                        trigger.current?.focus();
                    }}
                >
                    <div className={styles.dialogBody}>
                        <div className={styles.dialogTop}>
                            <div>
                                <h2 id="ironbro-login-title">Log in to Iron Bro</h2>
                                <p>Use your verified Meatbag email or a limited agent key.</p>
                            </div>
                            <button
                                type="button"
                                className={styles.close}
                                aria-label="Close login dialog"
                                onClick={() => dialog.current?.close()}
                            >
                                ×
                            </button>
                        </div>
                        <div className={styles.modes} role="group" aria-label="Sign-in method">
                            <button
                                type="button"
                                className={styles.mode}
                                aria-pressed={mode === 'otp'}
                                onClick={() => setMode('otp')}
                            >
                                Email code
                            </button>
                            <button
                                type="button"
                                className={styles.mode}
                                aria-pressed={mode === 'password'}
                                onClick={() => setMode('password')}
                            >
                                Password
                            </button>
                            <button
                                type="button"
                                className={styles.mode}
                                aria-pressed={mode === 'agent'}
                                onClick={() => setMode('agent')}
                            >
                                Agent key
                            </button>
                        </div>
                        <form className={styles.form} method="post" action={loginActions[mode]}>
                            {mode === 'agent' ? (
                                <label className={styles.field}>
                                    Your Iron Bro API key
                                    <input
                                        ref={firstField}
                                        name="key"
                                        type="password"
                                        autoComplete="off"
                                        spellCheck={false}
                                        minLength={48}
                                        maxLength={48}
                                        required
                                        placeholder="ibak_..."
                                    />
                                </label>
                            ) : (
                                <label className={styles.field}>
                                    Email
                                    <input
                                        ref={firstField}
                                        name="email"
                                        type="email"
                                        autoComplete="username"
                                        maxLength={254}
                                        required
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
                                        maxLength={256}
                                        required
                                    />
                                </label>
                            )}
                            {mode === 'agent' && (
                                <p className={styles.help}>
                                    An agent key grants only that Iron Bro&apos;s permitted views. It cannot open human
                                    Security or API Keys.
                                </p>
                            )}
                            {mode === 'otp' && (
                                <p className={styles.help}>
                                    No password required. After requesting a code, finish the eight-digit verification
                                    on the secure login page.
                                </p>
                            )}
                            <button className={styles.submit} type="submit">
                                {mode === 'otp'
                                    ? 'Send one-time code'
                                    : mode === 'agent'
                                      ? 'View my Iron Bro'
                                      : 'Log in'}
                            </button>
                            {mode === 'password' && (
                                <button type="button" className={styles.secondary} onClick={() => setMode('otp')}>
                                    Forgot password? Use your email code
                                </button>
                            )}
                        </form>
                        <div className={styles.footer}>
                            New here? <a href="/register">Sign up</a>
                            {' · '}
                            <a href="/login">Full login page</a>
                        </div>
                    </div>
                </dialog>
            )}
        </div>
    );
}
