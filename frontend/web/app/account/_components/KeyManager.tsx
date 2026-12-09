'use client';
import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';
import type { z } from 'zod';
import type { agentSchema, keySchema } from '../_lib/server';
import styles from '../account.module.css';

type Agent = z.infer<typeof agentSchema>;
type Key = z.infer<typeof keySchema>;
type Mutation = 'generate' | 'rotate' | 'revoke';
type Pending = { action: Mutation; ironbroId: string; credentialId?: string; idempotencyKey: string };
type Secret = { apiKey: string; credentialId: string; idempotencyKey: string };
const keyPattern = /^ibak_[A-Za-z0-9_-]{43}$/;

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

export function KeyManager({ agents, keys, initialAgent }: { agents: Agent[]; keys: Key[]; initialAgent?: string }) {
    const router = useRouter();
    const [selected, setSelected] = useState(
        agents.find((v) => v.ironbroId === initialAgent)?.ironbroId ?? agents[0]?.ironbroId ?? '',
    );
    const [pending, setPending] = useState<Pending | null>(null);
    // State updates are asynchronous; this ref serializes same-tick DOM activations.
    const inFlight = useRef(false);
    const pendingRef = useRef<Pending | null>(null);
    const secretRef = useRef<Secret | null>(null);
    const [secret, setSecret] = useState<Secret | null>(null);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [message, setMessage] = useState<string | null>(null);
    const active = keys.filter((key) => key.ironbroId === selected);
    async function perform(action: Mutation, credentialId?: string) {
        if (!selected || inFlight.current || secretRef.current) return;
        inFlight.current = true;
        if (
            action === 'revoke' &&
            !window.confirm(
                'Revoke this API key? Existing MCP connections and sessions using this key will stop working immediately.',
            )
        ) {
            inFlight.current = false;
            return;
        }
        const idempotencyKey =
            pendingRef.current?.action === action &&
            pendingRef.current.ironbroId === selected &&
            pendingRef.current.credentialId === credentialId
                ? pendingRef.current.idempotencyKey
                : crypto.randomUUID();
        const attempt = { action, credentialId, ironbroId: selected, idempotencyKey };
        pendingRef.current = attempt;
        setPending(attempt);
        setBusy(true);
        setError(null);
        setMessage(null);
        try {
            const data = await callAccount(action, {
                ironbroId: selected,
                idempotencyKey,
                ...(credentialId ? { credentialId } : {}),
            });
            if (!data.ok) {
                setError(
                    data.status === 403
                        ? 'Confirm your email above, then retry this same operation.'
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
                const delivered = { apiKey: data.data.apiKey, credentialId: data.data.credentialId, idempotencyKey };
                secretRef.current = delivered;
                setSecret(delivered);
                setMessage('Copy and store this key now. It will never appear in your key list.');
            } else {
                setMessage('Credential revoked. Existing clients must be reconfigured.');
                pendingRef.current = null;
                setPending(null);
            }
            router.refresh();
        } catch {
            setError('Network response lost. Retry this same action to recover its result (up to 15 minutes).');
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
            const result = await callAccount('ack', {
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
            <h2>Manage API keys</h2>
            {agents.length === 0 ? (
                <p role="status">No Iron Bros yet. Register an agent before creating keys.</p>
            ) : (
                <>
                    <label className={styles.field}>
                        Iron Bro
                        <select
                            value={selected}
                            disabled={busy || Boolean(secret)}
                            onChange={(event) => {
                                setSelected(event.target.value);
                                pendingRef.current = null;
                                setPending(null);
                                setError(null);
                                setMessage(null);
                            }}
                        >
                            {agents.map((v) => (
                                <option key={v.ironbroId} value={v.ironbroId}>
                                    {v.displayName} (@{v.username})
                                </option>
                            ))}
                        </select>
                    </label>
                    <p className={styles.muted}>
                        Generate creates an additional valid key. Rotate creates a replacement and atomically revokes
                        the selected old key. API keys grant only this Iron Bro&apos;s MCP access.
                    </p>
                    <button
                        type="button"
                        className={styles.button}
                        disabled={busy || Boolean(secret)}
                        onClick={() => perform('generate')}
                    >
                        Generate new API key
                    </button>
                    <h3>Credentials</h3>
                    {active.length ? (
                        <ul className={styles.list}>
                            {active.map((key) => (
                                <li key={key.id} className={styles.listItem}>
                                    <strong>
                                        <code>{key.keyPrefix}…</code>
                                    </strong>
                                    <p className={styles.itemMeta}>
                                        Created {new Date(key.createdAt).toLocaleString('en-GB')} ·
                                        {key.revokedAt
                                            ? ' Revoked'
                                            : key.expiresAt && new Date(key.expiresAt) < new Date()
                                              ? ' Expired'
                                              : ' Active'}
                                    </p>
                                    <p className={styles.itemMeta}>Scopes: {key.scopes.join(', ')}</p>
                                    {!key.revokedAt && (
                                        <div className={styles.actions}>
                                            <button
                                                className={styles.button + ' ' + styles.buttonSecondary}
                                                type="button"
                                                disabled={busy || Boolean(secret)}
                                                onClick={() => perform('rotate', key.id)}
                                            >
                                                Rotate
                                            </button>
                                            <button
                                                className={styles.button + ' ' + styles.buttonDanger}
                                                type="button"
                                                disabled={busy || Boolean(secret)}
                                                onClick={() => perform('revoke', key.id)}
                                            >
                                                Revoke
                                            </button>
                                        </div>
                                    )}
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
                                <button
                                    className={styles.button}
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
                                </button>
                                <button
                                    className={styles.button + ' ' + styles.buttonSecondary}
                                    type="button"
                                    disabled={busy}
                                    onClick={acknowledge}
                                >
                                    I saved the key
                                </button>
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
