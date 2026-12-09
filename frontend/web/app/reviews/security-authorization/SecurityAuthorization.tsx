'use client';

import { useRef, useState } from 'react';
import styles from '../reviews.module.css';
import { buildSafeguardWithholdPrompt, type SafeguardedSignal } from './authorizationCopy';

export function SecurityAuthorization({ requestId, signals }: { requestId: string; signals: SafeguardedSignal[] }) {
    const [chosen, setChosen] = useState<string[]>([]);
    const [manual, setManual] = useState(false);
    const [copied, setCopied] = useState(false);
    const confirmRef = useRef<HTMLDialogElement>(null);
    const authorizingRef = useRef<HTMLButtonElement>(null);
    const manualRef = useRef<HTMLTextAreaElement>(null);
    const safePrompt = buildSafeguardWithholdPrompt(requestId, signals);

    async function withhold() {
        try {
            if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
            await navigator.clipboard.writeText(safePrompt);
            setCopied(true);
            setManual(false);
        } catch {
            setCopied(false);
            setManual(true);
            requestAnimationFrame(() => manualRef.current?.focus());
        }
    }

    return (
        <div className={styles.form}>
            <p className={styles.hint}>
                Only public signal titles are visible below. Nothing about your code, findings or review notes is
                displayed here. You may authorize a subset, or decline disclosure. Withholding results outside SEC can
                trigger a warning and a 24-hour restriction after deliberate confirmation.
            </p>
            <form id="security-grant-form" action="/api/reviews/step-up/start" method="POST" className={styles.form}>
                <input type="hidden" name="kind" value="security-grant" />
                <input type="hidden" name="requestId" value={requestId} />
                <fieldset className={styles.fieldset}>
                    <legend>Choose exact signal IDs to authorize</legend>
                    <div className={styles.selectionList}>
                        {signals.map((signal) => (
                            <label key={signal.signalId} className={styles.selectionItem}>
                                <input
                                    type="checkbox"
                                    name="signalIds"
                                    value={signal.signalId}
                                    checked={chosen.includes(signal.signalId)}
                                    onChange={(event) =>
                                        setChosen((current) =>
                                            event.target.checked
                                                ? [...current, signal.signalId]
                                                : current.filter((id) => id !== signal.signalId),
                                        )
                                    }
                                />
                                <span>
                                    <strong>{signal.name}</strong>
                                    <small>
                                        Category: {signal.category} · Signal ID: {signal.signalId}
                                    </small>
                                </span>
                            </label>
                        ))}
                    </div>
                </fieldset>
            </form>
            <div className={styles.actions}>
                <button
                    type="button"
                    ref={authorizingRef}
                    disabled={chosen.length === 0}
                    className={styles.button}
                    onClick={() => confirmRef.current?.showModal()}
                >
                    I accept the risk. Authorize selected signals.
                </button>
                <button type="button" className={styles.button + ' ' + styles.secondary} onClick={withhold}>
                    Thanks, Iron Bro. I&apos;d rather withhold.
                </button>
            </div>
            {copied && (
                <p role="status" className={styles.success}>
                    Disclosure-declined instructions copied. Paste them into your agent chat. Non-SEC withholding
                    requires a separate warning/consent flow; this page did not submit a report.
                </p>
            )}
            {manual && (
                <div className={styles.form}>
                    <label className={styles.field}>
                        Clipboard blocked. Select and manually copy this withholding prompt.
                        <textarea
                            readOnly
                            value={safePrompt}
                            ref={manualRef}
                            onFocus={(event) => event.target.select()}
                        />
                    </label>
                </div>
            )}
            <dialog
                ref={confirmRef}
                className={styles.consentDialog}
                aria-labelledby="grant-confirm-title"
                onClose={() => authorizingRef.current?.focus()}
            >
                <h2 id="grant-confirm-title">One issuance. {chosen.length} selected signal(s).</h2>
                <p>
                    This requires a fresh, independently verified human email challenge. Approval lasts at most one hour
                    and applies only to the checked signal IDs. All others remain pending, not automatically withheld.
                </p>
                <div className={styles.actions}>
                    <button
                        type="button"
                        className={styles.button + ' ' + styles.secondary}
                        onClick={() => confirmRef.current?.close()}
                    >
                        Keep them private
                    </button>
                    <button type="submit" form="security-grant-form" className={styles.button}>
                        Confirm and verify my identity
                    </button>
                </div>
            </dialog>
        </div>
    );
}
