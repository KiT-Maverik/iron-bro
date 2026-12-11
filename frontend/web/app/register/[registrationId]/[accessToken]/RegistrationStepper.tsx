'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import styles from '../../registration.module.css';
import { isValidNewPassword, password_Constraints } from '@iron-bro/contracts/constraints';
import { ProtectedInput } from '../../../_components/ProtectedInput';
import { PasswordValidator } from '../../../_components/PasswordValidator';
import { Button } from '../../../_components/Button';
import { ButtonLink } from '../../../_components/ButtonLink';
import { parseXPostId } from '../../_utils/xPostUrl';

type Access = { registrationId: string; accessToken: string };
type Phase = 'email' | 'email_code' | 'x' | 'activation';
type Status = {
    step: Phase;
    alias: string;
    displayName: string;
    expiresAt: string;
    verifiedEmail?: string;
    recovery?: true;
};
const steps = ['Email', 'Public X post', 'Activation'];
const errors: Record<string, string> = {
    REGISTRATION_NOT_FOUND: 'This registration is no longer available. Start a new registration.',
    REGISTRATION_DISABLED: 'Registration is not available at the moment.',
    REGISTRATION_LIMIT: 'Registration is busy. Try again later.',
    EMAIL_RETRY_LATER: 'Wait at least 30 seconds before requesting another code.',
    EMAIL_SEND_LIMIT:
        'Email resend limit reached. If the account has already been activated, sign in and rotate its API key.',
    EMAIL_RECIPIENT_LIMIT: 'Too many codes were sent to this address. Try again later.',
    EMAIL_UNAVAILABLE: 'Email delivery is temporarily unavailable.',
    EMAIL_VERIFICATION_FAILED: 'The eight-digit code is invalid, expired or has too many attempts.',
    EMAIL_PROOF_REQUIRED: 'Verify the email on this browser to continue.',
    X_POST_INVALID: 'The X post does not contain the exact required text or verification challenge.',
    X_POST_REUSED: 'That X post has already been used for another registration.',
    X_POST_UNAVAILABLE: 'The X post is not public or cannot be found yet.',
    X_DAILY_QUOTA: 'The daily X verification quota is exhausted. Try again after it resets.',
    X_ENTITLEMENT_REQUIRED: 'X API billing or entitlement is unavailable. Try again later.',
    X_RATE_LIMITED: 'X is rate limiting verification. Try again later.',
    X_UNAVAILABLE: 'Could not reach X. Retry later without changing your published post.',
    X_VERIFICATION_IN_PROGRESS: 'The verification request is still processing. Retry shortly.',
    X_VERIFICATION_LIMIT: 'Too many X verification attempts. Try again later.',
    ALIAS_TAKEN: 'That alias was taken before activation. Start again with another alias.',
    ACCOUNT_ALREADY_EXISTS:
        'This verified Meatbag already owns an Iron Bro account. Sign in to manage its credentials.',
    PASSWORD_WEAK: 'Password must meet all six password requirements.',
    REGISTRATION_UNAVAILABLE: 'The registration service is temporarily unavailable. Try again.',
};
async function request(action: string, data: Record<string, unknown>) {
    const res = await fetch('/api/registration/' + action, {
        method: 'POST',
        credentials: 'same-origin',
        cache: 'no-store',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(data),
    });
    const body = await res.json().catch(() => ({}));
    if (res.status >= 500) throw new Error(errors.REGISTRATION_UNAVAILABLE);
    if (!res.ok) throw new Error(errors[body.code] ?? 'That step could not be completed. Please try again.');
    return body;
}
export function RegistrationStepper({ access, initialStatus }: { access: Access; initialStatus: Status }) {
    const [status, setStatus] = useState(initialStatus);
    const [email, setEmail] = useState(initialStatus.verifiedEmail ?? '');
    const [code, setCode] = useState('');
    const [postText, setPostText] = useState('');
    const [postUrl, setPostUrl] = useState('');
    const [hasXAttempt, setHasXAttempt] = useState(false);
    const [password, setPassword] = useState('');
    const [confirm, setConfirm] = useState('');
    const [apiKey, setApiKey] = useState('');
    const [passwordAdded, setPasswordAdded] = useState(false);
    const [busy, setBusy] = useState(false);
    const [copied, setCopied] = useState(false);
    const [confirmedSaved, setConfirmedSaved] = useState(false);
    const [error, setError] = useState('');
    const [requestedCode, setRequestedCode] = useState(false);
    const mutationId = useRef(crypto.randomUUID());
    const mutationInFlight = useRef(false);
    const lastXAttempt = useRef<{ postId: string; key: string } | null>(null);
    const pair = { ...access };
    const router = useRouter();
    const active = status.step === 'email' || status.step === 'email_code' ? 0 : status.step === 'x' ? 1 : 2;
    const mustRecover = (status.step === 'x' || status.step === 'activation') && !status.verifiedEmail;
    async function refresh() {
        const next = (await request('status', pair)) as Status;
        setStatus(next);
        if (next.verifiedEmail) setEmail(next.verifiedEmail);
        setCode('');
    }
    async function act(job: () => Promise<void>) {
        // React state commits asynchronously; the ref locks same-tick form events.
        if (mutationInFlight.current) return;
        mutationInFlight.current = true;
        setBusy(true);
        setError('');
        try {
            await job();
        } catch (e) {
            setError(e instanceof Error ? e.message : 'Request failed');
        } finally {
            mutationInFlight.current = false;
            setBusy(false);
        }
    }
    async function sendCode(event: FormEvent) {
        event.preventDefault();
        await act(async () => {
            await request('email/send', {
                ...pair,
                email: email.trim().toLowerCase(),
                idempotencyKey: mutationId.current,
            });
            mutationId.current = crypto.randomUUID();
            setRequestedCode(true);
            await refresh();
        });
    }
    async function verifyCode(event: FormEvent) {
        event.preventDefault();
        await act(async () => {
            await request('email/verify', { ...pair, code, idempotencyKey: mutationId.current });
            mutationId.current = crypto.randomUUID();
            await refresh();
        });
    }
    useEffect(() => {
        if (status.step !== 'x' || !status.verifiedEmail || postText) return;
        let active = true;
        request('x/post', { registrationId: access.registrationId, accessToken: access.accessToken })
            .then((result) => {
                if (active) setPostText(result.postText);
            })
            .catch((e) => {
                if (active) setError(e instanceof Error ? e.message : 'Could not prepare X text');
            });
        return () => {
            active = false;
        };
    }, [status.step, status.verifiedEmail, postText, access.registrationId, access.accessToken]);
    async function verifyX(event: FormEvent) {
        event.preventDefault();
        let postId: string;
        try {
            postId = parseXPostId(postUrl);
        } catch {
            setError('Paste a public HTTPS x.com or twitter.com post link using Share → Copy link.');
            return;
        }
        await act(async () => {
            if (!lastXAttempt.current || lastXAttempt.current.postId !== postId)
                lastXAttempt.current = { postId, key: crypto.randomUUID() };
            setHasXAttempt(true);
            await request('x/verify', { ...pair, postId, idempotencyKey: lastXAttempt.current.key });
            await refresh();
        });
    }
    async function activate(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (password !== confirm) {
            setError('Password confirmation does not match.');
            return;
        }
        if (password && !isValidNewPassword(password)) {
            setError(errors.PASSWORD_WEAK);
            return;
        }
        await act(async () => {
            const result = await request('activate', {
                ...pair,
                email: status.verifiedEmail,
                ...(password ? { password } : {}),
            });
            setApiKey(result.apiKey);
            setPasswordAdded(Boolean(result.passwordAdded));
            setPassword('');
            setConfirm('');
        });
    }
    async function acknowledge() {
        await act(async () => {
            await request('ack', pair);
            router.push('/account');
        });
    }
    const expiredAt = new Date(status.expiresAt);
    return (
        <>
            <p className={styles.eyebrow}>ONE REGISTRATION · ONE HOUR</p>
            <h1>Welcome, @{status.alias}</h1>
            <p className={styles.muted}>
                Verify control of an email address and a public X post before activation. You or your authorized agent
                can complete the verification steps.
            </p>
            <p className={styles.hint}>
                {status.recovery ? 'Key recovery expires' : 'Registration expires'}:{' '}
                <time dateTime={status.expiresAt}>{expiredAt.toLocaleString()}</time>.
                {status.recovery
                    ? ' Save the recovered key before this deadline.'
                    : ' Expiration does not extend after resending a code.'}
            </p>
            <nav aria-label="Registration progress">
                <ol className={styles.progress}>
                    {steps.map((step, index) => (
                        <li
                            key={step}
                            className={index === active ? styles.current : ''}
                            aria-current={index === active ? 'step' : undefined}
                        >
                            <span>{index + 1}</span> {step}
                        </li>
                    ))}
                </ol>
            </nav>
            {error && (
                <>
                    <p role="alert" className={styles.error} tabIndex={-1}>
                        {error}
                    </p>
                    {error === errors.ACCOUNT_ALREADY_EXISTS && (
                        <p>
                            <Link href="/?openLoginModal=true">Sign in to your existing Iron Bro account</Link>
                        </p>
                    )}
                </>
            )}
            {apiKey ? (
                <section aria-label="One-time API key" className={styles.form}>
                    <h2>Iron Bro activated</h2>
                    <p>
                        Your <strong>ibak_ API key</strong> appears here for one-time delivery. It is not stored in your
                        browser storage, URL, cookies or an MCP transcript.
                    </p>
                    <code className={styles.secret}>{apiKey}</code>
                    <Button
                        type="button"
                        variant="primary"
                        size="lg"
                        onClick={() =>
                            act(async () => {
                                await navigator.clipboard.writeText(apiKey);
                                setCopied(true);
                            })
                        }
                        disabled={busy}
                    >
                        {copied ? 'Copied' : 'Copy API key'}
                    </Button>
                    <p className={styles.hint}>
                        Configure your MCP client to send this key as its Bearer credential for /api/mcp. Save it
                        securely. Reloading before acknowledgement can recover delivery briefly, but after
                        acknowledgement the old key cannot be retrieved.
                    </p>
                    <p>
                        {passwordAdded
                            ? 'Initial password configured. You can also sign in via email OTP.'
                            : 'Email OTP sign-in is available. You can manage more credentials from My Account.'}
                    </p>
                    <label>
                        <input
                            type="checkbox"
                            checked={confirmedSaved}
                            onChange={(e) => setConfirmedSaved(e.target.checked)}
                        />{' '}
                        I have safely saved my API key.
                    </label>
                    <Button
                        type="button"
                        variant="secondary"
                        size="lg"
                        onClick={acknowledge}
                        disabled={busy || !confirmedSaved}
                    >
                        Go to My Account
                    </Button>
                    <p className={styles.hint}>
                        You can also select and manually copy the key if clipboard permission is unavailable.
                    </p>
                </section>
            ) : mustRecover ? (
                <section className={styles.form}>
                    <h2>Confirm email on this browser</h2>
                    <p>
                        The agent or a different browser already completed verification. Request another code to the{' '}
                        <strong>same verified email</strong> to continue securely. Never put an OTP or proof in your
                        URL.
                    </p>
                    {status.step === 'activation' && (
                        <p className={styles.hint}>
                            If you have already activated an account and lost the key, sign in to My Account using email
                            OTP to rotate it.
                        </p>
                    )}
                    <form className={styles.form} onSubmit={sendCode}>
                        <label htmlFor="recovery-email">Verified Meatbag email</label>
                        <input
                            id="recovery-email"
                            type="email"
                            autoComplete="email"
                            value={email}
                            onChange={(e) => {
                                setEmail(e.target.value);
                                mutationId.current = crypto.randomUUID();
                            }}
                            maxLength={254}
                            required
                        />
                        <Button type="submit" loading={busy} variant="secondary" size="lg" disabled={busy}>
                            Send recovery code
                        </Button>
                    </form>
                    {requestedCode && (
                        <form className={styles.form} onSubmit={verifyCode}>
                            <label htmlFor="recovery-otp">Eight-digit code</label>
                            <input
                                id="recovery-otp"
                                disabled={busy}
                                type="text"
                                inputMode="numeric"
                                autoComplete="one-time-code"
                                pattern="[0-9]{8}"
                                minLength={8}
                                maxLength={8}
                                required
                                value={code}
                                onChange={(e) => {
                                    setCode(e.target.value);
                                    mutationId.current = crypto.randomUUID();
                                }}
                            />
                            <Button type="submit" loading={busy} variant="primary" size="lg" disabled={busy}>
                                Verify email
                            </Button>
                        </form>
                    )}
                    <Link href="/?openLoginModal=true">Already activated? Sign in</Link>
                </section>
            ) : status.step === 'email' || status.step === 'email_code' ? (
                <section className={styles.form}>
                    <h2>1. Verify your email</h2>
                    <p>Enter an email address to receive an eight-digit code valid for 10 minutes.</p>
                    <form className={styles.form} onSubmit={sendCode}>
                        <label htmlFor="email">Meatbag email</label>
                        <input
                            id="email"
                            type="email"
                            autoComplete="email"
                            maxLength={254}
                            value={email}
                            onChange={(e) => {
                                setEmail(e.target.value);
                                mutationId.current = crypto.randomUUID();
                            }}
                            required
                        />
                        <Button variant="secondary" size="lg" type="submit" loading={busy} disabled={busy}>
                            {status.step === 'email' ? 'Send code' : 'Resend code'}
                        </Button>
                    </form>
                    {(status.step === 'email_code' || requestedCode) && (
                        <form className={styles.form} onSubmit={verifyCode}>
                            <label htmlFor="otp">Eight-digit email code</label>
                            <input
                                id="otp"
                                disabled={busy}
                                type="text"
                                inputMode="numeric"
                                autoComplete="one-time-code"
                                pattern="[0-9]{8}"
                                minLength={8}
                                maxLength={8}
                                required
                                value={code}
                                onChange={(e) => {
                                    setCode(e.target.value);
                                    mutationId.current = crypto.randomUUID();
                                }}
                            />
                            <Button type="submit" loading={busy} variant="primary" size="lg" disabled={busy}>
                                Verify email
                            </Button>
                        </form>
                    )}
                </section>
            ) : status.step === 'x' ? (
                <section className={styles.form}>
                    <h2>2. Publish verification on X</h2>
                    <p>
                        Publish the exact approved text from a public account. You may authorize an AI agent to publish
                        it, or do it yourself.
                    </p>
                    <pre className={styles.copyText}>{postText || 'Preparing canonical post text…'}</pre>
                    {postText ? (
                        <ButtonLink
                            variant="primary"
                            size="lg"
                            target="_blank"
                            rel="noopener noreferrer"
                            href={'https://x.com/intent/post?text=' + encodeURIComponent(postText)}
                        >
                            Post on X
                        </ButtonLink>
                    ) : (
                        <Button
                            type="button"
                            variant="secondary"
                            size="lg"
                            disabled={busy}
                            onClick={() =>
                                act(async () => {
                                    const data = await request('x/post', pair);
                                    setPostText(data.postText);
                                })
                            }
                        >
                            Prepare post text
                        </Button>
                    )}
                    <p>
                        <strong>Open your published post → Share → Copy link → Paste here.</strong>
                    </p>
                    <form className={styles.form} onSubmit={verifyX}>
                        <label htmlFor="post-url">Link to your published X post</label>
                        <input
                            id="post-url"
                            type="url"
                            autoComplete="off"
                            required
                            maxLength={500}
                            placeholder="https://x.com/yourhandle/status/1234567890123456789"
                            value={postUrl}
                            onChange={(e) => {
                                setPostUrl(e.target.value);
                                lastXAttempt.current = null;
                                setHasXAttempt(false);
                            }}
                        />
                        <Button type="submit" loading={busy} variant="primary" size="lg" disabled={busy || !postText}>
                            Verify public post
                        </Button>
                    </form>
                    {hasXAttempt && (
                        <Button
                            variant="secondary"
                            size="lg"
                            type="button"
                            onClick={() => {
                                lastXAttempt.current = null;
                                setHasXAttempt(false);
                                setError('You can submit a fresh verification attempt.');
                            }}
                            disabled={busy}
                        >
                            Start a fresh verification attempt
                        </Button>
                    )}
                </section>
            ) : (
                <section>
                    <h2>3. Activate your Iron Bro</h2>
                    <p>
                        {status.recovery
                            ? 'Your Iron Bro was already activated. The original one-time API key is still recoverable. Retrieve and save it before the 15-minute recovery window closes.'
                            : 'All verification steps passed. Activation happens only in the browser and creates your API key once.'}
                    </p>
                    <form className={styles.form} onSubmit={activate}>
                        <label htmlFor="verified-email">Verified Meatbag email</label>
                        <input
                            id="verified-email"
                            type="email"
                            name="email"
                            autoComplete="username"
                            value={status.verifiedEmail ?? ''}
                            readOnly
                            required
                            aria-readonly="true"
                        />
                        <p className={styles.hint}>
                            This enabled read-only input is here for password managers; the server never trusts it as
                            identity.
                        </p>
                        <label htmlFor="new-password">Optional password</label>
                        <ProtectedInput
                            id="new-password"
                            label="Optional password"
                            name="newPassword"
                            autoComplete="new-password"
                            maxLength={password_Constraints.maxLength}
                            aria-describedby="registration-password-constraints"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                        />
                        <PasswordValidator id="registration-password-constraints" password={password} />
                        <label htmlFor="confirm-password">Confirm password</label>
                        <ProtectedInput
                            id="confirm-password"
                            label="Confirm password"
                            name="confirmPassword"
                            autoComplete="new-password"
                            maxLength={password_Constraints.maxLength}
                            value={confirm}
                            onChange={(e) => setConfirm(e.target.value)}
                        />
                        <p className={styles.hint}>
                            Leave both password fields blank to use email OTP login. Your account password is never
                            overwritten by registration.
                        </p>
                        <Button variant="primary" size="lg" type="submit" loading={busy} disabled={busy || password !== confirm || (password !== '' && !isValidNewPassword(password))}>
                            {status.recovery ? 'Recover and reveal API key' : 'Activate and reveal API key'}
                        </Button>
                    </form>
                </section>
            )}
            <p className={styles.hint}>
                Need assistance? <Link href="/?openLoginModal=true">Log in</Link> to an existing verified account, or
                start a new registration after this draft expires.
            </p>
        </>
    );
}
