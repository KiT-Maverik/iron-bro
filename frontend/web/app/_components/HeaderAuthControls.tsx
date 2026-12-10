'use client';

import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { navigationActions, type NavigationIdentity } from './navigationState';
import { type LoginMode } from './navigationLoginContract';
import { OPEN_LOGIN_DIALOG } from './loginDialogRequest';
import { ModalDialog, ModalCloseButton } from './ModalDialog';
import { Tab, TabPanel } from './TabPanel';
import siteStyles from '../page.module.css';
import styles from './HeaderAuthControls.module.css';
import { Button } from './Button';

type OtpPhase = 'email' | 'code' | 'success';
type ModalOtpError = 'RATE_LIMITED' | 'INVALID_OR_EXPIRED_CODE' | 'INVALID_REQUEST' | 'AUTH_UNAVAILABLE';

const startUrl = '/api/auth/modal-otp/start';
const completeUrl = '/api/auth/modal-otp/complete';
const RESEND_COOLDOWN_MS = 60_000;
const ERROR_DISPLAY_MS = 3_000;
const ERROR_TRANSITION_MS = 280;
const SERVICE_ERROR = 'The authentication service is unavailable. Please try again later.';

function failureMessage(code: string | undefined, operation: 'start' | 'complete'): string {
    if (code === 'RATE_LIMITED') return 'Too many requests. Please try again later.';
    if (code === 'INVALID_OR_EXPIRED_CODE') return 'The code is incorrect or expired. Try again or request a new one.';
    if (code === 'INVALID_REQUEST')
        return operation === 'start' ? 'Enter a valid email address.' : 'Enter the eight-digit code from your email.';
    return SERVICE_ERROR;
}

async function postOtp(
    url: string,
    payload: Record<string, string>,
): Promise<{ ok: boolean; data: Record<string, unknown> }> {
    const response = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(payload),
        credentials: 'same-origin',
        cache: 'no-store',
        redirect: 'error',
    });
    const value: unknown = await response.json();
    if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('Invalid authentication response');
    return { ok: response.ok, data: value as Record<string, unknown> };
}

function SecretField({
    id,
    label,
    name,
    autoComplete,
    minLength,
    maxLength,
    placeholder,
    pattern,
}: {
    id: string;
    label: string;
    name: string;
    autoComplete: string;
    minLength?: number;
    maxLength: number;
    placeholder?: string;
    pattern?: string;
}) {
    const [visible, setVisible] = useState(false);

    return (
        <div className={styles.field}>
            <label htmlFor={id}>{label}</label>
            <div className={styles.secretInput}>
                <input
                    id={id}
                    name={name}
                    type={visible ? 'text' : 'password'}
                    autoComplete={autoComplete}
                    spellCheck={false}
                    minLength={minLength}
                    maxLength={maxLength}
                    placeholder={placeholder}
                    pattern={pattern}
                    required
                />
                <button
                    className={styles.visibilityToggle}
                    type="button"
                    aria-label={`${visible ? 'Hide' : 'Show'} ${label}`}
                    aria-pressed={visible}
                    onClick={() => setVisible((previous) => !previous)}
                >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                        <path d="M2 12s3.5-6.5 10-6.5S22 12 22 12s-3.5 6.5-10 6.5S2 12 2 12Z" />
                        <circle cx="12" cy="12" r="3" />
                        {!visible && <path d="m3 21 18-18" />}
                    </svg>
                </button>
            </div>
        </div>
    );
}

/** Shared animated error slot for every login method. */
function LoginError({ message, closing }: { message: string; closing: boolean }) {
    return (
        <div className={`${styles.codeReveal} ${message && !closing ? styles.codeRevealOpen : ''}`}>
            <div className={styles.codeRevealInner}>
                {message && (
                    <p id="ironbro-login-error" className={styles.error} role="alert">
                        {message}
                    </p>
                )}
            </div>
        </div>
    );
}

/** Passwordless sign-in stays inside the native modal; no OTP/challenge in a URL. */
export function HeaderAuthControls({
    identity,
    donate,
}: {
    identity: NavigationIdentity;
    donate: { href: string; label: string };
}) {
    const router = useRouter();
    const searchParams = useSearchParams();
    const loginRequested = searchParams.get('openLoginModal') === 'true';
    const presentation = navigationActions(identity);
    const trigger = useRef<HTMLButtonElement>(null);
    const accountLink = useRef<HTMLAnchorElement>(null);
    const returnFocusTo = useRef<HTMLElement | null>(null);
    const pendingFocusRestore = useRef<HTMLElement | null>(null);
    const dialog = useRef<HTMLDialogElement>(null);
    const dialogBody = useRef<HTMLDivElement>(null);
    const closeButton = useRef<HTMLButtonElement>(null);
    const inFlight = useRef(false);
    const [open, setOpen] = useState(false);
    const [mode, setMode] = useState<LoginMode>('otp');
    const [phase, setPhase] = useState<OtpPhase>('email');
    const [email, setEmail] = useState('');
    const [emailValid, setEmailValid] = useState(false);
    const [credentialsValid, setCredentialsValid] = useState(false);
    const [code, setCode] = useState('');
    const [challengeId, setChallengeId] = useState('');
    const [expiresAt, setExpiresAt] = useState(0);
    const [cooldownUntil, setCooldownUntil] = useState(0);
    const [clock, setClock] = useState(() => Date.now());
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState('');
    const [errorClosing, setErrorClosing] = useState(false);
    const errorLocked = Boolean(error);

    useEffect(() => {
        if (!errorLocked) return;
        const hide = window.setTimeout(() => setErrorClosing(true), ERROR_DISPLAY_MS);
        const clear = window.setTimeout(() => {
            setError('');
            setErrorClosing(false);
        }, ERROR_DISPLAY_MS + ERROR_TRANSITION_MS);
        return () => {
            window.clearTimeout(hide);
            window.clearTimeout(clear);
        };
    }, [errorLocked]);

    useEffect(() => {
        if (!loginRequested) return;
        const timer = window.setTimeout(() => setOpen(true), 0);
        return () => window.clearTimeout(timer);
    }, [loginRequested]);

    // Discussion actions must open the shared login modal for guests AND
    // agent-only sessions. Do not navigate to the retired /login page.
    useEffect(() => {
        const openFromDiscussion = () => {
            const active = document.activeElement;
            returnFocusTo.current = active instanceof HTMLElement ? active : null;
            setMode('otp');
            setOpen(true);
        };
        window.addEventListener(OPEN_LOGIN_DIALOG, openFromDiscussion);
        return () => window.removeEventListener(OPEN_LOGIN_DIALOG, openFromDiscussion);
    }, []);

    useEffect(() => {
        if (open || !pendingFocusRestore.current) return;
        // Restore after React unmounts the native dialog; doing this inside
        // onClose can be undone by the subsequent dialog/route render.
        const animation = window.requestAnimationFrame(() => {
            const previous = pendingFocusRestore.current;
            pendingFocusRestore.current = null;
            if (previous?.isConnected) previous.focus({ preventScroll: true });
            else (trigger.current ?? accountLink.current)?.focus({ preventScroll: true });
        });
        return () => window.cancelAnimationFrame(animation);
    }, [open]);

    const resetOtp = () => {
        setErrorClosing(false);
        setPhase('email');
        setCredentialsValid(false);
        setEmail('');
        setEmailValid(false);
        setCode('');
        setChallengeId('');
        setExpiresAt(0);
        setCooldownUntil(0);
        setError('');
    };

    useEffect(() => {
        if (!open) return;
        const element = dialog.current;
        if (!element) return;
        if (!element.open) element.showModal();
        closeButton.current?.focus({ preventScroll: true });
        return () => {
            if (element.open) element.close();
        };
    }, [open]);

    useEffect(() => {
        if (!open) return;
        const modal = dialog.current;
        const content = dialogBody.current;
        if (!modal || !content) return;

        // The content stays at its natural height; only the dialog animates.
        // ResizeObserver also accounts for OTP errors, notices and the code phase.
        const syncHeight = () => {
            if (modal.open) modal.style.height = `${Math.ceil(content.getBoundingClientRect().height) + 2}px`;
        };
        const observer = new ResizeObserver(syncHeight);
        observer.observe(content);
        syncHeight();
        return () => {
            observer.disconnect();
            modal.style.height = '';
        };
    }, [open]);

    useEffect(() => {
        if (!open || busy || !dialog.current) return;
        // Do not auto-focus credentials: browsers may open native autofill
        // popups. Recover focus only when a previous control was removed or
        // disabled during a phase change, without interrupting tab navigation.
        const active = document.activeElement;
        if (!active || !dialog.current.contains(active) || active.matches(':disabled') || active.closest('[inert]')) {
            closeButton.current?.focus({ preventScroll: true });
        }
    }, [open, mode, phase, busy]);

    useEffect(() => {
        if (!open || mode !== 'otp') return;
        const tick = window.setInterval(() => setClock(Date.now()), 1_000);
        return () => window.clearInterval(tick);
    }, [open, mode, phase]);

    useEffect(() => {
        if (!open || phase !== 'success') return;
        // Announce success before closing. Refresh SSR identity only after the
        // HttpOnly cookie has been committed by the same-origin BFF response.
        const close = window.setTimeout(() => {
            dialog.current?.close();
            if (mode === 'agent') router.push('/my-ironbro');
            else router.refresh();
        }, 650);
        return () => window.clearTimeout(close);
    }, [open, phase, mode, router]);

    useEffect(() => {
        const refresh = () => router.refresh();
        const onVisibility = () => {
            if (document.visibilityState === 'visible') refresh();
        };
        // A temporarily unverifiable cookie can render a guest header. Recheck
        // on focus even while anonymous, without polling every visitor.
        window.addEventListener('focus', refresh);
        document.addEventListener('visibilitychange', onVisibility);
        const interval =
            identity === 'anonymous'
                ? null
                : window.setInterval(() => {
                      if (document.visibilityState === 'visible') refresh();
                  }, 60_000);
        return () => {
            window.removeEventListener('focus', refresh);
            document.removeEventListener('visibilitychange', onVisibility);
            if (interval !== null) window.clearInterval(interval);
        };
    }, [identity, router]);

    const closeDialog = () => {
        if (!inFlight.current) dialog.current?.close();
    };

    const switchMode = (next: LoginMode) => {
        if (inFlight.current) return;
        resetOtp();
        setMode(next);
    };

    const sendCode = async () => {
        if (inFlight.current || errorLocked || Date.now() < cooldownUntil) return;
        inFlight.current = true; // synchronous guard against double-clicks
        setBusy(true);
        setError('');
        try {
            const result = await postOtp(startUrl, { email: email.trim() });
            if (!result.ok) {
                const code = result.data.code as ModalOtpError | undefined;
                if (code === 'RATE_LIMITED') setCooldownUntil(Date.now() + RESEND_COOLDOWN_MS);
                setError(failureMessage(code, 'start'));
                return;
            }
            const { accepted, challengeId: challenge, expiresAt: expiry } = result.data;
            const until = typeof expiry === 'string' ? Date.parse(expiry) : NaN;
            if (
                accepted !== true ||
                typeof challenge !== 'string' ||
                !/^[0-9a-f-]{36}$/i.test(challenge) ||
                !Number.isFinite(until) ||
                until <= Date.now()
            ) {
                throw new Error('Invalid challenge response');
            }
            setChallengeId(challenge);
            setExpiresAt(until);
            setCode('');
            setPhase('code');
            setCooldownUntil(Date.now() + RESEND_COOLDOWN_MS);
        } catch {
            setError(failureMessage(undefined, 'start'));
        } finally {
            inFlight.current = false;
            setBusy(false);
        }
    };

    const verifyCode = async () => {
        if (inFlight.current || errorLocked) return;
        if (Date.now() >= expiresAt) {
            setError('This code has expired. Request a new one.');
            return;
        }
        inFlight.current = true;
        setBusy(true);
        setError('');
        try {
            const result = await postOtp(completeUrl, { challengeId, code });
            if (!result.ok) {
                setError(failureMessage(result.data.code as ModalOtpError | undefined, 'complete'));
                return;
            }
            if (result.data.authenticated !== true) throw new Error('Invalid login confirmation');
            setCode('');
            setChallengeId('');
            setPhase('success');
        } catch {
            setError(failureMessage(undefined, 'complete'));
        } finally {
            inFlight.current = false;
            setBusy(false);
        }
    };

    const submitOtp = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (inFlight.current || errorLocked || !event.currentTarget.checkValidity() || !otpReady) return;
        if (phase === 'email') void sendCode();
        else if (phase === 'code') void verifyCode();
    };

    const submitCredential = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault();
        if (inFlight.current || errorLocked || !credentialsValid || !event.currentTarget.checkValidity()) return;
        const form = new FormData(event.currentTarget);
        const payload: Record<string, string> =
            mode === 'agent'
                ? { key: String(form.get('key') ?? '') }
                : { email: String(form.get('email') ?? ''), password: String(form.get('password') ?? '') };
        inFlight.current = true;
        setBusy(true);
        setError('');
        try {
            const result = await postOtp('/api/auth/modal-login/' + mode, payload);
            if (!result.ok) {
                const code = result.data.code;
                setError(
                    code === 'RATE_LIMITED'
                        ? 'Too many requests. Please try again later.'
                        : code === 'INVALID_CREDENTIALS'
                          ? 'Invalid credentials. Check what you entered and try again.'
                          : code === 'INVALID_REQUEST'
                            ? 'Check the credentials you entered.'
                            : SERVICE_ERROR,
                );
                return;
            }
            if (result.data.authenticated !== true) throw new Error('Invalid login confirmation');
            setPhase('success');
        } catch {
            setError(SERVICE_ERROR);
        } finally {
            inFlight.current = false;
            setBusy(false);
        }
    };

    const trapTab = (event: KeyboardEvent<HTMLDialogElement>) => {
        if (event.key !== 'Tab' || !dialog.current) return;
        const focusable = Array.from(
            dialog.current.querySelectorAll<HTMLElement>(
                'button:not([disabled]), input:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
            ),
        ).filter(
            (element) => element.tabIndex >= 0 && !element.closest('[inert]') && element.getClientRects().length > 0,
        );
        if (!focusable.length) {
            event.preventDefault();
            return;
        }
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && (document.activeElement === first || !dialog.current.contains(document.activeElement))) {
            event.preventDefault();
            last.focus();
        } else if (
            !event.shiftKey &&
            (document.activeElement === last || !dialog.current.contains(document.activeElement))
        ) {
            event.preventDefault();
            first.focus();
        }
    };

    const cooldown = Math.max(0, Math.ceil((cooldownUntil - clock) / 1_000));
    const remaining = Math.max(0, Math.ceil((expiresAt - clock) / 1_000));
    const otpReady = phase === 'email' ? emailValid && cooldown === 0 : /^[0-9]{8}$/.test(code) && remaining > 0;

    return (
        <div className={styles.actions}>
            {presentation.showDonate ? (
                <>
                    <a className={`${siteStyles.donateNav} ${styles.authDonate}`} href={donate.href}>
                        {donate.label}
                    </a>
                    <a
                        ref={accountLink}
                        className={styles.avatar}
                        href={presentation.accountHref}
                        aria-label={identity === 'agent' ? 'My Iron Bro (limited account)' : 'My Account'}
                        title={identity === 'agent' ? 'Limited Iron Bro account' : 'My Account'}
                    >
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                            <circle cx="12" cy="8" r="4" />
                            <path d="M4.5 21c0-4.2 3.4-6.5 7.5-6.5S19.5 16.8 19.5 21" />
                        </svg>
                    </a>
                </>
            ) : (
                <>
                    <button ref={trigger} className={styles.loginButton} type="button" onClick={() => setOpen(true)}>
                        Log in
                    </button>
                    <Link className={siteStyles.donateNav} href="/register">
                        Sign up
                    </Link>
                </>
            )}
            {open && (
                <ModalDialog
                    dialogRef={dialog}
                    className={styles.dialog}
                    labelledBy="ironbro-login-title"
                    describedBy="ironbro-login-description"
                    dismissDisabled={busy}
                    canDismiss={() => !inFlight.current}
                    onKeyDown={trapTab}
                    onCancel={(event) => {
                        if (inFlight.current) event.preventDefault();
                    }}
                    onClose={() => {
                        // Ignore Strict Mode effect cleanup if the dialog has reopened.
                        if (dialog.current?.open || inFlight.current) return;
                        setOpen(false);
                        setMode('otp');
                        resetOtp();
                        const url = new URL(window.location.href);
                        if (url.searchParams.has('openLoginModal')) {
                            url.searchParams.delete('openLoginModal');
                            window.history.replaceState(null, '', url.pathname + url.search + url.hash);
                        }
                        pendingFocusRestore.current = returnFocusTo.current ?? trigger.current ?? accountLink.current;
                        returnFocusTo.current = null;
                    }}
                >
                    <div ref={dialogBody} className={styles.dialogBody}>
                        <div className={styles.dialogTop}>
                            <div>
                                <h2 id="ironbro-login-title">Log in</h2>
                                <p id="ironbro-login-description">
                                    Use your verified meatbag email or a limited agent key.
                                </p>
                            </div>
                            <ModalCloseButton
                                dialogRef={dialog}
                                buttonRef={closeButton}
                                className={styles.close}
                                label="Close login dialog"
                                disabled={busy}
                                onClick={closeDialog}
                            />
                        </div>
                        {phase !== 'success' && (
                            <TabPanel<LoginMode>
                                id="ironbro-login-tabs"
                                panelId="ironbro-login-panel"
                                ariaLabel="Sign-in method"
                                value={mode}
                                onChange={switchMode}
                                className={styles.loginTabs}
                            >
                                <Tab value="otp" disabled={busy}>
                                    Email code
                                </Tab>
                                <Tab value="password" disabled={busy}>
                                    Password
                                </Tab>
                                <Tab value="agent" disabled={busy}>
                                    Agent key
                                </Tab>
                            </TabPanel>
                        )}
                        <div
                            id="ironbro-login-panel"
                            role="tabpanel"
                            aria-labelledby={
                                phase === 'success'
                                    ? undefined
                                    : `ironbro-login-tabs-tab-${mode === 'otp' ? 0 : mode === 'password' ? 1 : 2}`
                            }
                        >
                            {phase === 'success' ? (
                                <p className={styles.status} role="status" aria-live="polite">
                                    Signed in successfully. Updating navigation…
                                </p>
                            ) : mode === 'otp' ? (
                                <form className={styles.form} onSubmit={submitOtp}>
                                    <label className={styles.field}>
                                        Email
                                        <input
                                            name="email"
                                            type="email"
                                            autoComplete="username"
                                            maxLength={254}
                                            value={email}
                                            disabled={busy || phase === 'code'}
                                            onChange={(event) => {
                                                setEmail(event.target.value);
                                                setEmailValid(event.target.validity.valid);
                                            }}
                                            required
                                        />
                                    </label>
                                    <div
                                        className={`${styles.codeReveal} ${phase === 'code' ? styles.codeRevealOpen : ''}`}
                                        inert={phase !== 'code'}
                                        aria-hidden={phase !== 'code'}
                                    >
                                        <div className={styles.codeRevealInner}>
                                            <label className={styles.field} htmlFor="ironbro-verification-code">
                                                <span className={styles.codeLabel}>
                                                    <span>Verification code</span>
                                                    <span
                                                        id="ironbro-code-expiry"
                                                        className={styles.codeHint}
                                                        role="status"
                                                    >
                                                        {remaining
                                                            ? `Expires in ${Math.ceil(remaining / 60)} ${Math.ceil(remaining / 60) === 1 ? 'minute' : 'minutes'}`
                                                            : 'Expired'}
                                                    </span>
                                                </span>
                                                <input
                                                    id="ironbro-verification-code"
                                                    name="code"
                                                    type="text"
                                                    inputMode="numeric"
                                                    autoComplete="one-time-code"
                                                    pattern="[0-9]{8}"
                                                    minLength={8}
                                                    maxLength={8}
                                                    value={code}
                                                    disabled={busy || phase !== 'code'}
                                                    onChange={(event) =>
                                                        setCode(event.target.value.replace(/\D/g, '').slice(0, 8))
                                                    }
                                                    aria-label="Verification code"
                                                    aria-invalid={!!error}
                                                    aria-describedby={
                                                        error
                                                            ? 'ironbro-code-expiry ironbro-login-error'
                                                            : 'ironbro-code-expiry'
                                                    }
                                                    required
                                                />
                                            </label>
                                        </div>
                                    </div>
                                    <LoginError message={error} closing={errorClosing} />
                                    <Button type="submit" loading={busy} disabled={busy || errorLocked || !otpReady}>
                                        {phase === 'email'
                                            ? cooldown > 0
                                                ? `Request code in ${cooldown}s`
                                                : 'Send one-time code'
                                            : 'Verify and sign in'}
                                    </Button>
                                </form>
                            ) : (
                                <form
                                    key={mode}
                                    className={styles.form}
                                    onSubmit={submitCredential}
                                    onInput={(event) => setCredentialsValid(event.currentTarget.checkValidity())}
                                    onChange={(event) => setCredentialsValid(event.currentTarget.checkValidity())}
                                >
                                    {mode === 'agent' ? (
                                        <SecretField
                                            id="ironbro-agent-key"
                                            label="Iron Bro API key"
                                            name="key"
                                            autoComplete="off"
                                            minLength={48}
                                            maxLength={48}
                                            pattern={String.raw`ibak_[A-Za-z0-9_\-]{43}`}
                                            placeholder="ibak_..."
                                        />
                                    ) : (
                                        <label className={styles.field}>
                                            Email
                                            <input
                                                name="email"
                                                type="email"
                                                autoComplete="username"
                                                maxLength={254}
                                                required
                                            />
                                        </label>
                                    )}
                                    {mode === 'password' && (
                                        <SecretField
                                            id="ironbro-login-password"
                                            label="Password"
                                            name="password"
                                            autoComplete="current-password"
                                            maxLength={256}
                                        />
                                    )}
                                    {mode === 'agent' && (
                                        <p className={`${styles.help} ${styles.agentHelp}`}>
                                            An agent key grants read-only access to that Iron Bro.
                                            <br />
                                            It cannot access account security settings or manage API keys.
                                        </p>
                                    )}
                                    <LoginError message={error} closing={errorClosing} />
                                    <Button
                                        type="submit"
                                        loading={busy}
                                        disabled={busy || errorLocked || !credentialsValid}
                                    >
                                        Log in
                                    </Button>
                                </form>
                            )}
                        </div>
                        <div className={styles.footer}>
                            <div
                                className={`${styles.footerLayer} ${mode === 'otp' && phase === 'code' ? styles.footerHidden : ''}`}
                                inert={mode === 'otp' && phase === 'code'}
                                aria-hidden={mode === 'otp' && phase === 'code'}
                            >
                                New here? <Link href="/register">Sign up</Link>
                            </div>
                            <div
                                className={`${styles.footerLayer} ${styles.otpActions} ${mode !== 'otp' || phase !== 'code' ? styles.footerHidden : ''}`}
                                inert={mode !== 'otp' || phase !== 'code'}
                                aria-hidden={mode !== 'otp' || phase !== 'code'}
                            >
                                <Button
                                    variant="secondary"
                                    size="lg"
                                    type="button"
                                    disabled={busy || errorLocked || cooldown > 0}
                                    onClick={() => void sendCode()}
                                >
                                    {cooldown > 0 ? `Resend code in ${cooldown}s` : 'Resend code'}
                                </Button>
                                <Button
                                    variant="secondary"
                                    size="lg"
                                    type="button"
                                    disabled={busy}
                                    onClick={() => {
                                        setErrorClosing(false);
                                        setPhase('email');
                                        setCode('');
                                        setChallengeId('');
                                        setExpiresAt(0);
                                        setError('');
                                    }}
                                >
                                    Change email
                                </Button>
                            </div>
                        </div>
                    </div>
                </ModalDialog>
            )}
        </div>
    );
}
