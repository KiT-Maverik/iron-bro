'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import type { WebAnonymizationPreference_Response } from '@iron-bro/contracts/api';
import styles from '../reviews.module.css';
import { Button } from '../../_components/Button';
import { Toast } from '../../_components/Toast';
import { Note } from '../../_components/Note';

export const DELAYS = [
    { value: 'off', label: 'Never' },
    { value: '1', label: '1 hour' },
    { value: '4', label: '4 hours' },
    { value: '12', label: '12 hours' },
    { value: '24', label: '1 day' },
    { value: '168', label: '1 week' },
    { value: '720', label: '1 month (30 days)' },
] as const;

/** Preview uses the real settings component but never issues real owner tokens or mutations. */
const DEMO_STORAGE_KEY = 'ironbro:anonymization-preview:v1';
const allowedDelays = new Set(['off', '1', '4', '6', '8', '12', '24', '168', '720']);

export function AnonymizationPreference({
    setting,
    demo = false,
}: {
    setting: WebAnonymizationPreference_Response;
    demo?: boolean;
}) {
    const initial = setting.autoAnonymizeAfterHours === null ? 'off' : String(setting.autoAnonymizeAfterHours);
    const [demoSaved, setDemoSaved] = useState(initial);
    const [selected, setSelected] = useState(initial);
    const [demoCode, setDemoCode] = useState('');
    const [demoError, setDemoError] = useState(false);
    const [demoSuccess, setDemoSuccess] = useState(false);
    const current = demo ? demoSaved : initial;
    const verification = useRef<HTMLDialogElement>(null);
    const warning = useRef<HTMLDialogElement>(null);

    useEffect(() => {
        if (!demo) return;
        try {
            const stored = window.sessionStorage.getItem(DEMO_STORAGE_KEY);
            if (stored !== null && allowedDelays.has(stored)) {
                setDemoSaved(stored);
                setSelected(stored);
            }
        } catch {
            // Preview still works when browser storage is unavailable.
        }
    }, [demo]);
    const form = useRef<HTMLFormElement>(null);
    const select = useRef<HTMLSelectElement>(null);
    const confirmed = useRef(false);
    const acceptedWarning = useRef(false);
    const acceptedVerification = useRef(false);

    function chooseDelay(next: string) {
        if (next === current) return;
        setSelected(next);
        setDemoSuccess(false);
        // A single value needs no Apply action: start its existing verified
        // compare-and-swap flow immediately, without committing before consent.
        warning.current?.showModal();
    }

    function closeWarning() {
        if (!acceptedWarning.current) setSelected(current);
        acceptedWarning.current = false;
        select.current?.focus();
    }

    function closeVerification() {
        if (!acceptedVerification.current) setSelected(current);
        acceptedVerification.current = false;
        select.current?.focus();
    }

    function onSubmit(event: FormEvent<HTMLFormElement>) {
        if (selected === current) {
            event.preventDefault();
            return;
        }
        if (confirmed.current) {
            confirmed.current = false;
            if (demo) {
                event.preventDefault();
                setDemoCode('');
                setDemoError(false);
                verification.current?.showModal();
            }
            return;
        }
        event.preventDefault();
        warning.current?.showModal();
    }

    function proceed() {
        acceptedWarning.current = true;
        warning.current?.close();
        confirmed.current = true;
        form.current?.requestSubmit();
    }

    function savePreview() {
        if (demoCode !== '12345678') {
            setDemoError(true);
            return;
        }
        acceptedVerification.current = true;
        verification.current?.close();
        setDemoSaved(selected);
        setDemoSuccess(true);
        try {
            window.sessionStorage.setItem(DEMO_STORAGE_KEY, selected);
        } catch {
            // In-memory state is enough to exercise the preview.
        }
    }

    return (
        <>
            {demo && (
                <p className={styles.retentionPreviewNotice} role="note">
                    Preview mode — simulated settings only. No email is sent and nothing is saved to your account.
                </p>
            )}
            {demo && demoSuccess && <Toast message="Demo: Anonymization settings updated" />}
            <form ref={form} action="/api/reviews/step-up/start" method="POST" onSubmit={onSubmit}>
                <input type="hidden" name="kind" value="anonymization-update" />
                <input type="hidden" name="expectedAutoAnonymizeAfterHours" value={current} />
                <div className={styles.retentionHeading}>
                    <h2>Automatic review anonymization</h2>
                    <div className={styles.retentionControls}>
                        <select
                            ref={select}
                            name="autoAnonymizeAfterHours"
                            aria-label="Anonymize closed reviews after"
                            className={styles.retentionSelect}
                            value={selected}
                            onChange={(event) => chooseDelay(event.target.value)}
                        >
                            {DELAYS.map((option) => (
                                <option key={option.value} value={option.value}>
                                    {option.label}
                                </option>
                            ))}
                            {(current === '6' || current === '8') && (
                                <option value={current}>{current} hours (current setting)</option>
                            )}
                        </select>
                    </div>
                </div>
                <p className={styles.hint}>
                    Anonymizing a closed review permanently deletes the review session and removes its connection to
                    your Iron Bro account.
                </p>
                <p className={styles.hint}>
                    Signal results remain as anonymous facts for catalog statistics.
                </p>
                <Note
                    title="WARNING:"
                    text="This is a destructive action and it has its consequences."
                    variant="warning"
                >
                    <ul>
                        <li>
                            You will permanently lose access to this review session because the original review
                            no longer exists. Save any review data you need before it is anonymized.
                        </li>
                        <li>
                            Personalized signal sampling may become less accurate because we can no longer determine
                            which signals your Iron Bro has already used.
                        </li>
                    </ul>
                </Note>
            </form>
            {setting.upcomingClosedReviews.length > 0 && (
                <div className={styles.retentionUpcoming}>
                    <h3>Scheduled anonymization</h3>
                    <ul>
                        {setting.upcomingClosedReviews.map((review) => (
                            <li key={review.reviewSessionId}>
                                <a href={'/reviews/' + review.reviewSessionId}>
                                    {review.name ?? 'Review ' + review.reviewSessionId.slice(0, 8)}
                                </a>
                                {' — '}
                                {review.status === 'cancelled' ? 'Cancelled' : 'Completed'}
                                {' — '}
                                {new Date(review.anonymizeAt).toLocaleString('en-GB', { timeZone: 'UTC' })} UTC
                            </li>
                        ))}
                    </ul>
                </div>
            )}
            <p className={styles.retentionNote}>
                <strong>Note:</strong> Copies of review data may remain in database backups until those backups
                expire.
            </p>
            <dialog
                ref={warning}
                className={styles.consentDialog}
                aria-labelledby="retention-confirm"
                onClose={closeWarning}
            >
                <h2 id="retention-confirm">Confirm automatic anonymization</h2>
                <p>
                    The selected delay starts when a future review closes. Reviews already closed keep their existing
                    schedules. Anonymization is irreversible, so save your review data before it expires.
                </p>
                <p>
                    {demo
                        ? 'Preview: enter the example verification code to simulate saving.'
                        : 'Saving this setting requires verification by email.'}
                </p>
                <div className={styles.actions}>
                    <Button type="button" variant="secondary" onClick={() => warning.current?.close()}>
                        Cancel
                    </Button>
                    <Button type="button" onClick={proceed}>
                        {demo ? 'Continue to preview verification' : 'Continue to email verification'}
                    </Button>
                </div>
            </dialog>
            {demo && (
                <dialog
                    ref={verification}
                    className={styles.consentDialog}
                    aria-labelledby="retention-preview-verification"
                    onClose={closeVerification}
                >
                    <h2 id="retention-preview-verification">Preview email verification</h2>
                    <p>No email is sent. Use the demo code <strong>12345678</strong> to test saving.</p>
                    <label className={styles.field}>
                        Verification code
                        <input
                            type="text"
                            inputMode="numeric"
                            pattern="[0-9]{8}"
                            maxLength={8}
                            autoComplete="off"
                            value={demoCode}
                            aria-invalid={demoError}
                            onChange={(event) => {
                                setDemoCode(event.target.value.replace(/\D/g, '').slice(0, 8));
                                setDemoError(false);
                            }}
                        />
                    </label>
                    {demoError && <p role="alert" className={styles.error}>Invalid verification code.</p>}
                    <div className={styles.actions}>
                        <Button type="button" variant="secondary" onClick={() => verification.current?.close()}>
                            Cancel
                        </Button>
                        <Button type="button" disabled={demoCode.length !== 8} onClick={savePreview}>
                            Verify and save
                        </Button>
                    </div>
                </dialog>
            )}
        </>
    );
}
