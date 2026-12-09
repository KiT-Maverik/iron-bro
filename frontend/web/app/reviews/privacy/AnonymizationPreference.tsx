'use client';

import { useRef, useState, type FormEvent } from 'react';
import type { WebAnonymizationPreference_Response } from '@iron-bro/contracts/api';
import styles from '../reviews.module.css';

export const DELAYS = [
    { value: 'off', label: 'Never / off' },
    { value: '1', label: '1 hour' },
    { value: '4', label: '4 hours' },
    { value: '6', label: '6 hours' },
    { value: '8', label: '8 hours' },
    { value: '12', label: '12 hours' },
    { value: '24', label: '24 hours' },
] as const;

export function AnonymizationPreference({ setting }: { setting: WebAnonymizationPreference_Response }) {
    const current = setting.autoAnonymizeAfterHours === null ? 'off' : String(setting.autoAnonymizeAfterHours);
    const [selected, setSelected] = useState(current);
    const warning = useRef<HTMLDialogElement>(null);
    const form = useRef<HTMLFormElement>(null);
    const submitButton = useRef<HTMLButtonElement>(null);
    const confirmed = useRef(false);
    function onSubmit(event: FormEvent<HTMLFormElement>) {
        if (confirmed.current) {
            confirmed.current = false;
            return;
        }
        event.preventDefault();
        warning.current?.showModal();
    }
    function proceed() {
        warning.current?.close();
        confirmed.current = true;
        form.current?.requestSubmit();
    }
    return (
        <>
            <form
                ref={form}
                action="/api/reviews/step-up/start"
                method="POST"
                className={styles.form}
                onSubmit={onSubmit}
            >
                <input type="hidden" name="kind" value="anonymization-update" />
                <input type="hidden" name="expectedAutoAnonymizeAfterHours" value={current} />
                <label className={styles.field}>
                    Anonymize a review after it closes
                    <select
                        name="autoAnonymizeAfterHours"
                        value={selected}
                        onChange={(event) => setSelected(event.target.value)}
                    >
                        {DELAYS.map((option) => (
                            <option key={option.value} value={option.value}>
                                {option.label}
                            </option>
                        ))}
                    </select>
                </label>
                <button ref={submitButton} type="submit" className={styles.button} disabled={selected === current}>
                    Confirm preference change by email
                </button>
            </form>
            {setting.upcomingClosedReviews.length > 0 && (
                <>
                    <h3>Upcoming closed-review anonymization</h3>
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
                </>
            )}
            <dialog
                ref={warning}
                className={styles.consentDialog}
                aria-labelledby="retention-confirm"
                onClose={() => submitButton.current?.focus()}
            >
                <h2 id="retention-confirm">Change future review retention?</h2>
                <p>
                    This preference applies to future review closings, not already closed reviews. Once a completed or
                    cancelled review is anonymized, its original review and associated access links cannot be restored.
                    Database backups have a separate retention period.
                </p>
                <p>Your email verification code is required to save this setting.</p>
                <div className={styles.actions}>
                    <button
                        type="button"
                        className={styles.button + ' ' + styles.secondary}
                        onClick={() => warning.current?.close()}
                    >
                        Cancel
                    </button>
                    <button type="button" className={styles.button} onClick={proceed}>
                        Continue
                    </button>
                </div>
            </dialog>
        </>
    );
}
