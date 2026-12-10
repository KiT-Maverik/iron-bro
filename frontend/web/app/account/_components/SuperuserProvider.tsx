'use client';

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { ownerSuperuserScopes, type OwnerSuperuserScope } from '@iron-bro/db/safe';
import { ModalActions, ModalDialog, ModalError, useModalError } from '../../_components/ModalDialog';
import styles from '../account.module.css';
import { Button } from '../../_components/Button';
import { SuperuserPermissionSwitch } from './SuperuserPermissionSwitch';

export type AccountAccess = {
    tier: 'the-high-ground' | 'ainakin-slopwalker' | null;
    restrictionExpiresAt: string | null;
    superuserExpiresAt: string | null;
    superuserScopes: OwnerSuperuserScope[];
};

export const superuserScopeLabels: Record<OwnerSuperuserScope, string> = {
    'password:change': 'Change password',
    'api-key:generate': 'Generate API keys',
    'api-key:rotate': 'Rotate API keys',
    'api-key:revoke': 'Revoke API keys',
    'reviews:anonymization': 'Change review anonymization settings',
    'reviews:delete': 'Delete reviews',
    'reviews:safeguards': 'Change submission safeguards',
};

/** Same operation switches in the modal and the read-only account status. */
export function SuperuserPermissions({
    scopes,
    disabled = false,
    readOnly = false,
    onChange,
}: {
    scopes: readonly OwnerSuperuserScope[];
    disabled?: boolean;
    readOnly?: boolean;
    onChange?: (scopes: OwnerSuperuserScope[]) => void;
}) {
    const locked = disabled || readOnly;
    const allSelected = scopes.length === ownerSuperuserScopes.length;
    // The modal offers every choice; the active status shows only granted choices.
    const visibleScopes = readOnly
        ? ownerSuperuserScopes.filter((scope) => scopes.includes(scope) && !allSelected)
        : ownerSuperuserScopes;
    return (
        <div
            className={`${styles.scopeSelection} ${readOnly ? styles.scopeSelectionReadOnly : ''}`}
            role="group"
            aria-label={readOnly ? 'Permissions' : 'Allowed operations'}
        >
            {(!readOnly || allSelected) && (
                <SuperuserPermissionSwitch
                    label="All operations"
                    description={readOnly
                        ? 'Dangerous · act fast and hit "Revoke"'
                        : 'Dangerous · grants every available sensitive operation'}
                    danger
                    checked={allSelected}
                    disabled={locked}
                    onChange={(checked) => {
                        if (!locked) onChange?.(checked ? [...ownerSuperuserScopes] : []);
                    }}
                />
            )}
            {visibleScopes.map((scope) => (
                <SuperuserPermissionSwitch
                    key={scope}
                    label={superuserScopeLabels[scope]}
                    checked={scopes.includes(scope)}
                    disabled={locked}
                    onChange={(checked) => {
                        if (locked) return;
                        onChange?.(checked
                            ? [...scopes.filter((item) => item !== scope), scope]
                            : scopes.filter((item) => item !== scope));
                    }}
                />
            ))}
        </div>
    );
}

type SuperuserContext = {
    access: AccountAccess;
    now: number | null;
    elevated: boolean;
    busy: boolean;
    error: string | null;
    openSuperuser: (
        initialScopes?: readonly OwnerSuperuserScope[],
        callbacks?: { onSuccess?: () => void; onCancel?: () => void },
    ) => void;
    revoke: () => Promise<void>;
    refreshAccess: () => Promise<void>;
    isAllowed: (scope: OwnerSuperuserScope) => boolean;
};

const Context = createContext<SuperuserContext | null>(null);

/** Optional for shared navigation on review routes, without weakening account authorization. */
export function useOptionalSuperuser() {
    return useContext(Context);
}

export function useSuperuser() {
    const context = useContext(Context);
    if (!context) throw new Error('Superuser actions must be rendered inside My Account');
    return context;
}

export function secondsRemaining(expiresAt: string | null, now: number | null) {
    if (!expiresAt || now === null) return null;
    return Math.max(0, Math.ceil((new Date(expiresAt).getTime() - now) / 1000));
}

export function countdownLabel(seconds: number) {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const rest = seconds % 60;
    return hours > 0
        ? `${hours}:${String(minutes).padStart(2, '0')}:${String(rest).padStart(2, '0')}`
        : `${String(minutes).padStart(2, '0')}:${String(rest).padStart(2, '0')}`;
}

/** Compact countdown for the five-minute Superuser status chip (4:59, not 04:59). */
export function compactCountdownLabel(seconds: number) {
    return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

async function ownerAction(action: string, values: Record<string, string> = {}) {
    const response = await fetch('/api/auth/owner/' + action, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        credentials: 'same-origin',
        cache: 'no-store',
        body: new URLSearchParams(values),
    });
    return { ok: response.ok, body: (await response.json()) as Record<string, unknown> };
}

/** One OTP modal per signed-in account layout; all callers pass only typed scope preselection. */
export function SuperuserProvider({
    initial,
    children,
    previewMode = false,
}: {
    initial: AccountAccess;
    children: ReactNode;
    /** TEMPORARY: non-production review settings UI exercise; never grants backend privileges. */
    previewMode?: boolean;
}) {
    const router = useRouter();
    const dialogRef = useRef<HTMLDialogElement>(null);
    const submitting = useRef(false);
    const pendingReviewAction = useRef<{ onSuccess?: () => void; onCancel?: () => void } | null>(null);
    const [now, setNow] = useState<number | null>(null);
    const [access, setAccess] = useState(initial);
    const [challenge, setChallenge] = useState<string | null>(null);
    const [code, setCode] = useState('');
    const [selectedScopes, setSelectedScopes] = useState<OwnerSuperuserScope[]>([]);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const { error: modalError, setError: setModalError, errorClosing, setErrorClosing: setModalErrorClosing, errorLocked: modalErrorLocked } = useModalError();

    useEffect(() => {
        if (!previewMode) return;
        // TEMPORARY: restore only the simulated five-minute grant on preview reload.
        const frame = window.requestAnimationFrame(() => {
            try {
                const stored = window.sessionStorage.getItem('ironbro:preview-superuser:v1');
                if (!stored) return;
                const record = JSON.parse(stored) as { expiresAt?: string; scopes?: unknown };
                const expiry = Date.parse(record.expiresAt ?? '');
                if (expiry <= Date.now() || !Number.isFinite(expiry)) {
                    window.sessionStorage.removeItem('ironbro:preview-superuser:v1');
                    return;
                }
                const storedScopes = record.scopes;
                const scopes = Array.isArray(storedScopes)
                    ? ownerSuperuserScopes.filter((scope) => storedScopes.includes(scope))
                    : [];
                if (scopes.length) {
                    setAccess((previous) => ({
                        ...previous,
                        superuserExpiresAt: new Date(expiry).toISOString(),
                        superuserScopes: scopes,
                    }));
                }
            } catch {
                // Storage is optional for the visual test.
            }
        });
        return () => window.cancelAnimationFrame(frame);
    }, [previewMode]);

    useEffect(() => {
        const initialTick = window.setTimeout(() => setNow(Date.now()), 0);
        const timer = window.setInterval(() => setNow(Date.now()), 1000);
        return () => {
            window.clearTimeout(initialTick);
            window.clearInterval(timer);
        };
    }, []);

    async function refreshAccess() {
        if (previewMode) return; // TEMPORARY: do not contact the owner API.
        try {
            const response = await fetch('/api/account/access', { credentials: 'same-origin', cache: 'no-store' });
            if (response.ok) {
                const data = (await response.json()) as AccountAccess;
                setAccess(data);
            }
        } catch {
            // The backend authorization checks remain authoritative even if refresh fails.
        }
    }

    const remaining = secondsRemaining(access.superuserExpiresAt, now);
    const elevated = remaining !== null && remaining > 0;
    const isAllowed = (scope: OwnerSuperuserScope) => elevated && access.superuserScopes.includes(scope);

    function openSuperuser(
        initialScopes: readonly OwnerSuperuserScope[] = [],
        callbacks?: { onSuccess?: () => void; onCancel?: () => void },
    ) {
        if (busy || dialogRef.current?.open) return;
        pendingReviewAction.current = callbacks ?? null;
        setModalError('');
        setModalErrorClosing(false);
        // Only select known operations, once each, in canonical order. Callers never get to
        // authorize themselves: the submitted list is separately checked by the backend.
        setSelectedScopes(ownerSuperuserScopes.filter((scope) => initialScopes.includes(scope)));
        setChallenge(null);
        setCode('');
        dialogRef.current?.showModal();
    }

    async function sendCode() {
        if (submitting.current || modalErrorLocked || selectedScopes.length === 0) return;
        submitting.current = true;
        setBusy(true);
        setModalError('');
        setModalErrorClosing(false);
        try {
            if (previewMode) {
                setChallenge('preview-challenge');
                setCode('');
                return;
            }
            const result = await ownerAction('stepup-start', { scopes: JSON.stringify(selectedScopes) });
            if (!result.ok || typeof result.body.challengeId !== 'string') throw new Error('start failed');
            setChallenge(result.body.challengeId);
            setCode('');
        } catch {
            setModalError('could not send a confirmation code. Try again.');
        } finally {
            submitting.current = false;
            setBusy(false);
        }
    }

    async function confirm() {
        if (!challenge || submitting.current || modalErrorLocked) return;
        submitting.current = true;
        setBusy(true);
        setModalError('');
        setModalErrorClosing(false);
        try {
            if (previewMode) {
                // TEMPORARY UI mock only; never call the real OTP endpoints.
                if (code !== '12345678') {
                    setModalError('invalid or expired code. Please try again.');
                    return;
                }
                const expiresAt = new Date(Date.now() + 5 * 60_000).toISOString();
                const scopes = [...selectedScopes];
                setAccess((previous) => ({
                    ...previous,
                    superuserExpiresAt: expiresAt,
                    superuserScopes: scopes,
                }));
                try {
                    window.sessionStorage.setItem('ironbro:preview-superuser:v1', JSON.stringify({ expiresAt, scopes }));
                } catch {
                    // Storage is optional for the visual test.
                }
                const onSuccess = pendingReviewAction.current?.onSuccess;
                pendingReviewAction.current = null;
                dialogRef.current?.close();
                setChallenge(null);
                setCode('');
                onSuccess?.();
                return;
            }
            const result = await ownerAction('stepup-complete', { challengeId: challenge, code });
            if (!result.ok) {
                setModalError('invalid or expired code. Please try again.');
                return;
            }
            await refreshAccess();
            const onSuccess = pendingReviewAction.current?.onSuccess;
            pendingReviewAction.current = null;
            dialogRef.current?.close();
            setChallenge(null);
            setCode('');
            onSuccess?.();
            router.refresh();
        } catch {
            setModalError('could not verify the code. Try again.');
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
        try {
            if (previewMode) {
                try {
                    window.sessionStorage.removeItem('ironbro:preview-superuser:v1');
                } catch {
                    // In-memory revocation still works.
                }
                setAccess((previous) => ({ ...previous, superuserExpiresAt: null, superuserScopes: [] }));
                return;
            }
            const result = await ownerAction('stepup-revoke');
            if (!result.ok) throw new Error('revoke failed');
            setAccess((previous) => ({ ...previous, superuserExpiresAt: null, superuserScopes: [] }));
            router.refresh();
        } catch {
            setError('could not revoke superuser mode. Try again.');
        } finally {
            submitting.current = false;
            setBusy(false);
        }
    }

    return (
        <Context.Provider value={{ access, now, elevated, busy, error, openSuperuser, revoke, refreshAccess, isAllowed }}>
            {children}
            <ModalDialog
                dialogRef={dialogRef}
                labelledBy="enable-superuser-title"
                title="Enable Superuser Mode"
                closeLabel="Close superuser verification"
                className={styles.superuserDialog}
                dismissDisabled={busy}
                onClose={() => {
                    const onCancel = pendingReviewAction.current?.onCancel;
                    pendingReviewAction.current = null;
                    onCancel?.();
                    setChallenge(null);
                    setCode('');
                    setSelectedScopes([]);
                    setModalError('');
                    setModalErrorClosing(false);
                }}
            >
                <SuperuserPermissions
                    scopes={selectedScopes}
                    disabled={Boolean(challenge) || busy}
                    onChange={setSelectedScopes}
                />
                <form
                    className={styles.form}
                    onSubmit={(event) => {
                        event.preventDefault();
                        // Enter in the code field confirms; sending a code is click-only.
                        if (challenge) void confirm();
                    }}
                >
                    <div
                        className={`${styles.superuserCodeReveal} ${challenge ? styles.superuserCodeRevealOpen : ''}`}
                        inert={!challenge}
                        aria-hidden={!challenge}
                    >
                        <div className={styles.superuserCodeRevealInner}>
                            <label className={styles.field}>
                                Enter confirmation code sent to your email
                                <input
                                    name="code"
                                    value={code}
                                    aria-invalid={Boolean(modalError)}
                                    aria-describedby={modalError ? 'superuser-dialog-error' : undefined}
                                    onChange={(event) => setCode(event.target.value)}
                                    inputMode="numeric"
                                    autoComplete="one-time-code"
                                    pattern="[0-9]{8}"
                                    minLength={8}
                                    maxLength={8}
                                    required={Boolean(challenge)}
                                />
                            </label>
                        </div>
                    </div>
                    <ModalError id="superuser-dialog-error" message={modalError} closing={errorClosing} />
                    <ModalActions>
                        <Button type="button" variant="secondary" disabled={busy} onClick={() => dialogRef.current?.close()}>
                            Cancel
                        </Button>
                        <Button
                            type="button"
                            loading={busy}
                            disabled={busy || modalErrorLocked || (challenge ? !/^[0-9]{8}$/.test(code) : selectedScopes.length === 0)}
                            // Never switch button type in the same click: the browser could
                            // interpret the send-code click as a submit after React rerenders.
                            onClick={() => (challenge ? confirm() : sendCode())}
                        >
                            {challenge ? 'Enable for 5 minutes' : 'Send Confirmation Code'}
                        </Button>
                    </ModalActions>
                </form>
            </ModalDialog>
        </Context.Provider>
    );
}
