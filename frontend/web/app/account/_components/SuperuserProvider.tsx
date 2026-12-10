'use client';

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { ownerSuperuserScopes, type OwnerSuperuserScope } from '@iron-bro/db/safe';
import { ModalActions, ModalDialog, ModalError, useModalError } from '../../_components/ModalDialog';
import styles from '../account.module.css';
import { Button } from '../../_components/Button';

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
                <label className={styles.scopeDanger}>
                    <span>
                        <strong>All operations</strong>
                        {!readOnly && (
                            <span className={styles.scopeWarning}>Dangerous · grants every available sensitive operation</span>
                        )}
                    </span>
                    <input
                        type="checkbox"
                        role="switch"
                        checked={allSelected}
                        disabled={locked}
                        onChange={(event) => {
                            if (!locked) onChange?.(event.target.checked ? [...ownerSuperuserScopes] : []);
                        }}
                    />
                </label>
            )}
            {visibleScopes.map((scope) => (
                <label className={styles.scopeOption} key={scope}>
                    <span>{superuserScopeLabels[scope]}</span>
                    <input
                        type="checkbox"
                        role="switch"
                        checked={scopes.includes(scope)}
                        disabled={locked}
                        onChange={(event) => {
                            if (locked) return;
                            onChange?.(event.target.checked
                                ? [...scopes.filter((item) => item !== scope), scope]
                                : scopes.filter((item) => item !== scope));
                        }}
                    />
                </label>
            ))}
        </div>
    );
}

type SuperuserContext = {
    access: AccountAccess;
    now: number | null;
    elevated: boolean;
    /** UI-only preview; never authorizes sensitive operations. */
    previewActive: boolean;
    previewExpiresAt: string | null;
    previewScopes: readonly OwnerSuperuserScope[];
    busy: boolean;
    error: string | null;
    openSuperuser: (initialScopes?: readonly OwnerSuperuserScope[]) => void;
    revoke: () => Promise<void>;
    refreshAccess: () => Promise<void>;
    isAllowed: (scope: OwnerSuperuserScope) => boolean;
};

const Context = createContext<SuperuserContext | null>(null);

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
export function SuperuserProvider({ initial, children, uiPreview = false }: { initial: AccountAccess; children: ReactNode; uiPreview?: boolean }) {
    const router = useRouter();
    const dialogRef = useRef<HTMLDialogElement>(null);
    const submitting = useRef(false);
    const [now, setNow] = useState<number | null>(null);
    const [access, setAccess] = useState(initial);
    const [challenge, setChallenge] = useState<string | null>(null);
    const [code, setCode] = useState('');
    const [selectedScopes, setSelectedScopes] = useState<OwnerSuperuserScope[]>([]);
    // Local visual-only state: never included in access, isAllowed, or backend requests.
    const [previewExpiresAt, setPreviewExpiresAt] = useState<string | null>(null);
    const [previewScopes, setPreviewScopes] = useState<OwnerSuperuserScope[]>([]);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const { error: modalError, setError: setModalError, errorClosing, setErrorClosing: setModalErrorClosing, errorLocked: modalErrorLocked } = useModalError();

    useEffect(() => {
        const initialTick = window.setTimeout(() => setNow(Date.now()), 0);
        const timer = window.setInterval(() => setNow(Date.now()), 1000);
        return () => {
            window.clearTimeout(initialTick);
            window.clearInterval(timer);
        };
    }, []);

    async function refreshAccess() {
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
    const previewActive = uiPreview && (secondsRemaining(previewExpiresAt, now) ?? 0) > 0;
    const isAllowed = (scope: OwnerSuperuserScope) => elevated && access.superuserScopes.includes(scope);

    function openSuperuser(initialScopes: readonly OwnerSuperuserScope[] = []) {
        if (busy || dialogRef.current?.open) return;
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
            if (uiPreview) {
                // TEMPORARY: only unlock the visual second step in local development.
                setChallenge('local-ui-preview');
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
            if (uiPreview) {
                // No email, session rotation, database writes, or authorization granted.
                await new Promise<void>((resolve) => window.setTimeout(resolve, 1000));
                setPreviewExpiresAt(new Date(Date.now() + 5 * 60 * 1000).toISOString());
                setPreviewScopes([...selectedScopes]);
                dialogRef.current?.close();
                return;
            }
            const result = await ownerAction('stepup-complete', { challengeId: challenge, code });
            if (!result.ok) {
                setModalError('invalid or expired code. Please try again.');
                return;
            }
            await refreshAccess();
            dialogRef.current?.close();
            setChallenge(null);
            setCode('');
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
        if (previewActive && !elevated) {
            setPreviewExpiresAt(null);
            setPreviewScopes([]);
            return;
        }
        submitting.current = true;
        setBusy(true);
        setError(null);
        try {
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
        <Context.Provider value={{ access, now, elevated, previewActive, previewExpiresAt, previewScopes, busy, error, openSuperuser, revoke, refreshAccess, isAllowed }}>
            {children}
            <ModalDialog
                dialogRef={dialogRef}
                labelledBy="enable-superuser-title"
                title="Enable Superuser Mode"
                closeLabel="Close superuser verification"
                className={styles.superuserDialog}
                dismissDisabled={busy}
                onClose={() => {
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
                                    pattern={uiPreview ? undefined : '[0-9]{8}'}
                                    minLength={uiPreview ? undefined : 8}
                                    maxLength={8}
                                    required={!uiPreview && Boolean(challenge)}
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
                            disabled={busy || modalErrorLocked || (challenge ? (!uiPreview && !/^[0-9]{8}$/.test(code)) : selectedScopes.length === 0)}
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
