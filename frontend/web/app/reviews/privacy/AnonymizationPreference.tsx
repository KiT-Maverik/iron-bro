'use client';

import { useRef, useState, type FormEvent } from 'react';
import type { WebAnonymizationPreference_Response } from '@iron-bro/contracts/api';
import styles from '../reviews.module.css';
import { Button } from '../../_components/Button';

export const DELAYS = [
    { value: 'off', label: 'Never' },
    { value: '1', label: '1 hour' },
    { value: '4', label: '4 hours' },
    { value: '12', label: '12 hours' },
    { value: '24', label: '1 day' },
    { value: '168', label: '1 week' },
    { value: '720', label: '1 month (30 days)' },
] as const;

export function AnonymizationPreference({ setting }: { setting: WebAnonymizationPreference_Response }) {
    const current = setting.autoAnonymizeAfterHours === null ? 'off' : String(setting.autoAnonymizeAfterHours);
    const [selected, setSelected] = useState(current);
    const warning = useRef<HTMLDialogElement>(null);
    const form = useRef<HTMLFormElement>(null);
    const submitButton = useRef<HTMLButtonElement>(null);
    const confirmed = useRef(false);

    function onSubmit(event: FormEvent<HTMLFormElement>) {
        if (selected === current) {
            event.preventDefault();
            return;
        }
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
            <form ref={form} action="/api/reviews/step-up/start" method="POST" onSubmit={onSubmit}>
                <input type="hidden" name="kind" value="anonymization-update" />
                <input type="hidden" name="expectedAutoAnonymizeAfterHours" value={current} />
                <div className={styles.retentionHeading}>
                    <h2>Automatic review anonymization</h2>
                    <div className={styles.retentionControls}>
                        <select
                            name="autoAnonymizeAfterHours"
                            aria-label="Anonymize closed reviews after"
                            className={styles.retentionSelect}
                            value={selected}
                            onChange={(event) => setSelected(event.target.value)}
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
                        <Button ref={submitButton} type="submit" disabled={selected === current}>
                            Apply
                        </Button>
                    </div>
                </div>
                <p className={styles.hint}>
                    Anonymizing a review permanently removes the review and its connection to your Iron Bro account.
                    Signal results remain as anonymous facts for catalog statistics, but you can no longer access,
                    recover, or export that review. Save any data you need beforehand.
                </p>
                <p className={styles.hint}>
                    Personalized signal sampling may become less accurate because we can no longer tell which signals
                    your Iron Bro has already reviewed.
                </p>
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
                onClose={() => submitButton.current?.focus()}
            >
                <h2 id="retention-confirm">Confirm automatic anonymization</h2>
                <p>
                    The selected delay starts when a future review closes. Reviews already closed keep their existing
                    schedules. Anonymization is irreversible, so save your review data before it expires.
                </p>
                <p>Saving this setting requires verification by email.</p>
                <div className={styles.actions}>
                    <Button type="button" variant="secondary" onClick={() => warning.current?.close()}>
                        Cancel
                    </Button>
                    <Button type="button" onClick={proceed}>
                        Continue to email verification
                    </Button>
                </div>
            </dialog>
        </>
    );
}
