'use client';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import type { z } from 'zod';
import type { agentSchema, keySchema } from '../_lib/server';
import { SuperuserTrigger } from './SuperuserTrigger';
import { accessQueryKey } from '../_lib/accessQueryKey';
import { useSuperuserAccess } from './useSuperuserAccess';
import styles from '../account.module.css';
import { Button } from '../../_components/Button';
import { UnlockButton } from '../../_components/UnlockButton';

type Agent = z.infer<typeof agentSchema>;
type Key = z.infer<typeof keySchema>;
type Mutation = 'generate' | 'rotate' | 'revoke';
type Pending = { action: Mutation; ironbroId: string; credentialId?: string; label?: string; idempotencyKey: string };
type Secret = { apiKey: string; credentialId: string; idempotencyKey: string; action: 'generate' | 'rotate' };
const keyPattern = /^ibak_[A-Za-z0-9_-]{43}$/;
const validLabel = (value: string) => value.trim().length > 0 && value.trim().length <= 80;

// An SSR-visible button must not appear actionable until its React handler is attached.
const subscribeHydration = () => () => {};
const getHydrated = () => true;
const getServerHydrated = () => false;

async function callAccount(action: string, params: Record<string, string>) {
    const response = await fetch('/api/account/keys/' + action, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: new URLSearchParams(params),
        cache: 'no-store',
        credentials: 'same-origin',
    });
    return { ok: response.ok, status: response.status, data: (await response.json()) as Record<string, unknown> };
}

/** Authenticated account card. The backend remains authoritative for permissions and key operations. */
export function KeyManager({ agent, keys }: { agent?: Agent; keys: Key[] }) {
    const { isAllowed } = useSuperuserAccess();
    const hydrated = useSyncExternalStore(subscribeHydration, getHydrated, getServerHydrated);
    return <KeyManagerCard agent={agent} keys={keys} canManage={hydrated && isAllowed('api-key:manage')} />;
}

/**
 * Client-only key workflow for local UI inspection.
 * It intentionally does not mount the account access query or call any account API.
 */
export function KeyManagerPreview({ agent, keys }: { agent: Agent; keys: Key[] }) {
    const hydrated = useSyncExternalStore(subscribeHydration, getHydrated, getServerHydrated);
    const [unlocked, setUnlocked] = useState(false);
    return (
        <KeyManagerCard
            agent={agent}
            keys={keys}
            canManage={hydrated && unlocked}
            localOnly
            onLocalUnlock={() => setUnlocked(true)}
        />
    );
}

function makeLocalKey() {
    const bytes = crypto.getRandomValues(new Uint8Array(32));
    return 'ibak_' + btoa(String.fromCharCode(...bytes)).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
}

function KeyManagerCard({
    agent,
    keys,
    canManage,
    localOnly = false,
    onLocalUnlock,
}: {
    agent?: Agent;
    keys: Key[];
    canManage: boolean;
    localOnly?: boolean;
    onLocalUnlock?: () => void;
}) {
    const router = useRouter();
    const queryClient = useQueryClient();
    const selected = agent?.ironbroId ?? '';
    const [pending, setPending] = useState<Pending | null>(null);
    // State updates are asynchronous; this ref serializes same-tick DOM activations.
    const inFlight = useRef(false);
    const pendingRef = useRef<Pending | null>(null);
    const secretRef = useRef<Secret | null>(null);
    const [secret, setSecret] = useState<Secret | null>(null);
    const [busy, setBusy] = useState(false);
    const [creating, setCreating] = useState(false);
    const [createLabel, setCreateLabel] = useState('');
    const [renameId, setRenameId] = useState<string | null>(null);
    const [renameLabel, setRenameLabel] = useState('');
    const createInputRef = useRef<HTMLInputElement>(null);
    const renameInputRef = useRef<HTMLInputElement>(null);
    const [error, setError] = useState<string | null>(null);
    const [message, setMessage] = useState<string | null>(null);
    const [localKeys, setLocalKeys] = useState<Key[]>(keys);
    const credentials = (localOnly ? localKeys : keys).filter((key) => key.ironbroId === selected);
    useEffect(() => {
        if (renameId !== null) renameInputRef.current?.focus();
        else if (creating) createInputRef.current?.focus();
    }, [renameId, creating]);
    async function perform(action: Mutation, credentialId?: string) {
        if (!selected || inFlight.current || secretRef.current || !canManage) return;
        const label = action === 'generate' ? createLabel.trim() : undefined;
        const targetLabel = credentials.find((key) => key.id === credentialId)?.label ?? 'this API key';
        if (action === 'generate' && !validLabel(createLabel)) {
            setError('Enter a key name (1–80 characters).');
            return;
        }
        if (
            action === 'rotate' &&
            !window.confirm(
                'Rotate "' + targetLabel + '"? The previous key and sessions will stop working immediately.',
            )
        )
            return;
        inFlight.current = true;
        if (
            action === 'revoke' &&
            !window.confirm(
                'Revoke "' +
                    targetLabel +
                    '"? Existing MCP connections and sessions using this key will stop working immediately.',
            )
        ) {
            inFlight.current = false;
            return;
        }
        const idempotencyKey =
            pendingRef.current?.action === action &&
            pendingRef.current.ironbroId === selected &&
            pendingRef.current.credentialId === credentialId &&
            pendingRef.current.label === label
                ? pendingRef.current.idempotencyKey
                : crypto.randomUUID();
        const attempt = { action, credentialId, ironbroId: selected, label, idempotencyKey };
        pendingRef.current = attempt;
        setPending(attempt);
        setBusy(true);
        setError(null);
        setMessage(null);
        try {
            const data = localOnly
                ? (() => {
                      const now = new Date().toISOString();
                      if (action === 'revoke') {
                          setLocalKeys((items) =>
                              items.map((key) => (key.id === credentialId ? { ...key, revokedAt: now } : key)),
                          );
                          return { ok: true, status: 200, data: { revoked: true } };
                      }
                      const newId = crypto.randomUUID();
                      setLocalKeys((items) => [
                          ...items.map((key) =>
                              action === 'rotate' && key.id === credentialId ? { ...key, revokedAt: now } : key,
                          ),
                          {
                              id: newId,
                              ironbroId: selected,
                              label: action === 'generate' ? label! : targetLabel,
                              createdAt: now,
                              expiresAt: null,
                              revokedAt: null,
                          },
                      ]);
                      return { ok: true, status: 200, data: { apiKey: makeLocalKey(), credentialId: newId } };
                  })()
                : await callAccount(action, {
                      ironbroId: selected,
                      idempotencyKey,
                      ...(credentialId ? { credentialId } : {}),
                      ...(label ? { label } : {}),
                  });
            if (!data.ok) {
                if (data.status === 401 || data.status === 403)
                    void queryClient.invalidateQueries({ queryKey: accessQueryKey });
                setError(
                    data.status === 401
                        ? 'Your account session has expired. Sign in again before retrying.'
                        : data.status === 403
                          ? 'Unlock API key management and retry with the same request.'
                          : data.status === 409
                            ? 'This operation conflicts with current state. Refresh and inspect credentials.'
                            : 'Could not complete the operation. Retry to recover the same result.',
                );
                return;
            }
            if (action !== 'revoke') {
                if (
                    typeof data.data.apiKey !== 'string' ||
                    !keyPattern.test(data.data.apiKey) ||
                    typeof data.data.credentialId !== 'string'
                )
                    throw new Error('Invalid key response');
                const delivered = {
                    apiKey: data.data.apiKey,
                    credentialId: data.data.credentialId,
                    idempotencyKey,
                    action,
                };
                secretRef.current = delivered;
                setSecret(delivered);
                setCreating(false);
                setMessage('Copy and store this key now. It will never appear in your key list.');
            } else {
                setMessage('Credential revoked. Existing clients must be reconfigured.');
                pendingRef.current = null;
                setPending(null);
            }
            if (!localOnly) router.refresh();
        } catch {
            setError('Network response lost. Retry this same action to recover its result (up to 15 minutes).');
        } finally {
            inFlight.current = false;
            setBusy(false);
        }
    }
    async function rename(credentialId: string) {
        if (!selected || !canManage || inFlight.current || secretRef.current || !validLabel(renameLabel)) return;
        inFlight.current = true;
        setBusy(true);
        setError(null);
        setMessage(null);
        try {
            const result = localOnly
                ? (() => {
                      setLocalKeys((items) =>
                          items.map((key) =>
                              key.id === credentialId && !key.revokedAt ? { ...key, label: renameLabel.trim() } : key,
                          ),
                      );
                      return { ok: true, status: 200 };
                  })()
                : await callAccount('rename', {
                      ironbroId: selected,
                      credentialId,
                      label: renameLabel.trim(),
                  });
            if (!result.ok) {
                if (result.status === 401 || result.status === 403)
                    void queryClient.invalidateQueries({ queryKey: accessQueryKey });
                if (result.status === 404 || result.status === 409) {
                    setRenameId(null);
                    router.refresh();
                }
                setError(
                    result.status === 401
                        ? 'Your account session has expired. Sign in again before retrying.'
                        : result.status === 403
                          ? 'Unlock API key management to rename this key.'
                          : result.status === 404 || result.status === 409
                            ? 'Key changed in another session. Refresh the list before retrying.'
                            : 'Could not rename key.',
                );
                return;
            }
            setRenameId(null);
            setMessage('Key renamed.');
            if (!localOnly) router.refresh();
        } catch {
            setError('Could not rename key. Please retry.');
        } finally {
            inFlight.current = false;
            setBusy(false);
        }
    }
    async function acknowledge() {
        const currentSecret = secretRef.current;
        if (!currentSecret || inFlight.current) return;
        inFlight.current = true;
        setBusy(true);
        setError(null);
        try {
            const result = localOnly
                ? { ok: true, status: 200 }
                : await callAccount('ack', {
                      idempotencyKey: currentSecret.idempotencyKey,
                      credentialId: currentSecret.credentialId,
                  });
            if (!result.ok) {
                setError('Acknowledgement failed. Keep the key saved and retry.');
                return;
            }
            secretRef.current = null;
            pendingRef.current = null;
            setSecret(null);
            setPending(null);
            setCreateLabel('');
            setMessage('Key acknowledged. Its temporary recoverable copy has been deleted.');
        } catch {
            setError('Could not acknowledge. Keep the key saved and retry.');
        } finally {
            inFlight.current = false;
            setBusy(false);
        }
    }
    return (
        <section className={styles.panel}>
            <div className={styles.keyManagerHeader}>
                <h2>API Keys</h2>
                {agent && (
                    <div className={styles.keyManagerHeaderActions}>
                        {localOnly ? (
                            !canManage && (
                                <UnlockButton
                                    type="button"
                                    variant="secondary"
                                    label="Unlock API key management"
                                    disabled={busy || Boolean(secret)}
                                    onClick={onLocalUnlock}
                                />
                            )
                        ) : (
                            <SuperuserTrigger
                                scopes={['api-key:manage']}
                                ariaLabel="Unlock API key management"
                                disabled={busy || Boolean(secret)}
                                hideWhenAuthorized
                            />
                        )}
                        <Button
                            type="button"
                            disabled={!canManage || busy || Boolean(secret)}
                            onClick={() => {
                                setCreating((value) => !value);
                                setRenameId(null);
                                setError(null);
                            }}
                        >
                            Create
                        </Button>
                    </div>
                )}
            </div>
            {!agent ? (
                <p role="status">No Iron Bro account yet. Register an account before creating keys.</p>
            ) : (
                <>
                    {creating && (
                        <form
                            className={styles.keyCreateForm}
                            onSubmit={(event) => {
                                event.preventDefault();
                                void perform('generate');
                            }}
                        >
                            <label className={styles.field}>
                                Key name
                                <input
                                    ref={createInputRef}
                                    value={createLabel}
                                    onChange={(event) => {
                                        setCreateLabel(event.target.value);
                                        if (pendingRef.current?.action === 'generate') pendingRef.current = null;
                                    }}
                                    maxLength={80}
                                    placeholder="e.g. Claude Code"
                                    autoComplete="off"
                                    required
                                    disabled={busy || Boolean(secret)}
                                />
                            </label>
                            <div className={styles.keyRowActions}>
                                <Button
                                    type="submit"
                                    disabled={!canManage || busy || Boolean(secret) || !validLabel(createLabel)}
                                >
                                    Create key
                                </Button>
                                <Button
                                    variant="secondary"
                                    type="button"
                                    disabled={busy}
                                    onClick={() => setCreating(false)}
                                >
                                    Cancel
                                </Button>
                            </div>
                        </form>
                    )}
                    {credentials.length ? (
                        <ul className={styles.list}>
                            {credentials.map((key) => (
                                <li key={key.id} className={styles.listItem}>
                                    <div className={styles.keyRow}>
                                        <time className={styles.keyDate} dateTime={key.createdAt}>
                                            {new Date(key.createdAt).toLocaleDateString('en-GB', {
                                                day: 'numeric',
                                                month: 'short',
                                                year: 'numeric',
                                                // Keep SSR and browser hydration deterministic across local time zones.
                                                timeZone: 'UTC',
                                            })}
                                        </time>
                                        <div className={styles.keyIdentity}>
                                            {renameId === key.id && !key.revokedAt ? (
                                                <form
                                                    className={styles.keyRenameForm}
                                                    onSubmit={(event) => {
                                                        event.preventDefault();
                                                        void rename(key.id);
                                                    }}
                                                >
                                                    <input
                                                        ref={renameInputRef}
                                                        aria-label="Key name"
                                                        value={renameLabel}
                                                        maxLength={80}
                                                        required
                                                        autoComplete="off"
                                                        disabled={busy}
                                                        onChange={(event) => setRenameLabel(event.target.value)}
                                                        onKeyDown={(event) => {
                                                            if (event.key === 'Escape') setRenameId(null);
                                                        }}
                                                    />
                                                    <Button
                                                        size="sm"
                                                        type="submit"
                                                        disabled={!canManage || busy || !validLabel(renameLabel)}
                                                    >
                                                        Save
                                                    </Button>
                                                    <Button
                                                        size="sm"
                                                        type="button"
                                                        variant="secondary"
                                                        disabled={busy}
                                                        onClick={() => setRenameId(null)}
                                                    >
                                                        Cancel
                                                    </Button>
                                                </form>
                                            ) : (
                                                <div className={styles.keyLabelRow}>
                                                    <strong className={styles.keyLabel}>{key.label}</strong>
                                                    {!key.revokedAt && (
                                                        <button
                                                            className={styles.keyRenameButton}
                                                            type="button"
                                                            aria-label={'Rename ' + key.label}
                                                            title="Rename key"
                                                            disabled={!canManage || busy || Boolean(secret)}
                                                            onClick={() => {
                                                                setRenameId(key.id);
                                                                setRenameLabel(key.label);
                                                                setCreating(false);
                                                            }}
                                                        >
                                                            ✎
                                                        </button>
                                                    )}
                                                </div>
                                            )}
                                            {key.revokedAt && <span className={styles.itemMeta}>Revoked</span>}
                                        </div>
                                        {!key.revokedAt && (
                                            <div className={styles.keyRowActions}>
                                                <Button
                                                    type="button"
                                                    variant="secondary"
                                                    disabled={!canManage || busy || Boolean(secret)}
                                                    onClick={() => void perform('rotate', key.id)}
                                                >
                                                    Rotate
                                                </Button>
                                                <Button
                                                    type="button"
                                                    variant="danger"
                                                    disabled={!canManage || busy || Boolean(secret)}
                                                    onClick={() => void perform('revoke', key.id)}
                                                >
                                                    Revoke
                                                </Button>
                                            </div>
                                        )}
                                    </div>
                                </li>
                            ))}
                        </ul>
                    ) : (
                        <p role="status">No credentials for this Iron Bro.</p>
                    )}
                    {secret && (
                        <div className={styles.listItem} aria-live="polite">
                            <h3>New API key — one-time delivery</h3>
                            <p className={styles.muted}>
                                Keep it in your MCP client secrets. Do not share it in chats or issue reports.
                            </p>
                            <code className={styles.secret}>{secret.apiKey}</code>
                            <div className={styles.actions}>
                                <Button
                                    type="button"
                                    disabled={busy}
                                    onClick={async () => {
                                        try {
                                            await navigator.clipboard.writeText(secret.apiKey);
                                            setMessage('Copied. Save it securely, then acknowledge.');
                                        } catch {
                                            setError('Clipboard unavailable. Manually select and copy the key above.');
                                        }
                                    }}
                                >
                                    Copy key
                                </Button>
                                <Button variant="secondary" type="button" disabled={busy} onClick={acknowledge}>
                                    I saved the key
                                </Button>
                            </div>
                        </div>
                    )}
                </>
            )}
            {message && (
                <p role="status" className={styles.success}>
                    {message}
                </p>
            )}
            {error && (
                <p role="alert" className={styles.error}>
                    {error}
                </p>
            )}
            {pending && !secret && error && (
                <p className={styles.muted}>
                    Repeating the same action uses the same idempotency key and cannot create a second credential.
                </p>
            )}
        </section>
    );
}
