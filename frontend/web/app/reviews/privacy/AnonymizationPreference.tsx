'use client';

import { useEffect, useRef, useState } from 'react';
import type { WebAnonymizationPreference_Response } from '@iron-bro/contracts/api';
import { useSuperuser } from '../../account/_components/SuperuserProvider';
import { SuperuserTrigger } from '../../account/_components/SuperuserTrigger';
import { Note } from '../../_components/Note';
import { Toast } from '../../_components/Toast';
import styles from '../reviews.module.css';

export const DELAYS = [
    { value: 'off', label: 'Never' },
    { value: '1', label: '1 hour' },
    { value: '4', label: '4 hours' },
    { value: '12', label: '12 hours' },
    { value: '24', label: '1 day' },
    { value: '168', label: '1 week' },
    { value: '720', label: '1 month (30 days)' },
] as const;

const PREVIEW_STORAGE_KEY = 'ironbro:anonymization-preview:v1';
const allowedDelays = new Set(['off', '1', '4', '6', '8', '12', '24', '168', '720']);
const toHours = (value: string) => value === 'off' ? null : Number(value);

/** Preview and production share the same component; only persistence differs. */
export function AnonymizationPreference({
    setting,
    demo = false,
}: {
    setting: WebAnonymizationPreference_Response;
    demo?: boolean;
}) {
    const initial = setting.autoAnonymizeAfterHours === null ? 'off' : String(setting.autoAnonymizeAfterHours);
    const [saved, setSaved] = useState(initial);
    const [selected, setSelected] = useState(initial);
    const [pending, setPending] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [toastKey, setToastKey] = useState(0);
    const select = useRef<HTMLSelectElement>(null);
    const saving = useRef(false);
    const { isAllowed } = useSuperuser();
    const canEdit = isAllowed('reviews:anonymization');

    useEffect(() => {
        if (!demo) return;
        // Restore preview state after hydration; no state changes during effect execution.
        const frame = window.requestAnimationFrame(() => {
            try {
                const value = window.sessionStorage.getItem(PREVIEW_STORAGE_KEY);
                if (value !== null && allowedDelays.has(value)) {
                    setSaved(value);
                    setSelected(value);
                }
            } catch {
                // The preview remains usable without browser storage.
            }
        });
        return () => window.cancelAnimationFrame(frame);
    }, [demo]);

    async function persist(next: string) {
        if (saving.current || !canEdit || next === saved) return;
        saving.current = true;
        setPending(true);
        setError(null);
        try {
            if (!demo) {
                const response = await fetch('/api/reviews/settings', {
                    method: 'POST',
                    credentials: 'same-origin',
                    cache: 'no-store',
                    headers: { 'content-type': 'application/json' },
                    body: JSON.stringify({
                        action: 'anonymization-update',
                        payload: {
                            autoAnonymizeAfterHours: toHours(next),
                            expectedAutoAnonymizeAfterHours: toHours(saved),
                        },
                    }),
                });
                if (!response.ok) {
                    if (response.status === 409) throw new Error('Settings changed elsewhere. Refresh the page.');
                    throw new Error('Could not update anonymization settings. Try again.');
                }
            } else {
                try {
                    window.sessionStorage.setItem(PREVIEW_STORAGE_KEY, next);
                } catch {
                    // A storage failure cannot affect the production path.
                }
            }
            setSaved(next);
            setSelected(next);
            setToastKey((key) => key + 1);
        } catch (cause) {
            setSelected(saved);
            setError(cause instanceof Error ? cause.message : 'Could not update anonymization settings.');
        } finally {
            saving.current = false;
            setPending(false);
            select.current?.focus();
        }
    }

    function chooseDelay(next: string) {
        if (pending || !canEdit || next === saved) return;
        setSelected(next);
        setError(null);
        void persist(next);
    }

    return (
        <>
            {toastKey > 0 && <Toast key={toastKey} message="Anonymization settings updated" />}
            <div className={styles.retentionHeading}>
                <h2>Automatic review anonymization</h2>
                <div className={styles.retentionControls}>
                    <SuperuserTrigger scopes={['reviews:anonymization']} hideWhenAuthorized>
                        Unlock
                    </SuperuserTrigger>
                    <select
                        ref={select}
                        name="autoAnonymizeAfterHours"
                        aria-label="Anonymize closed reviews after"
                        className={styles.retentionSelect}
                        aria-busy={pending || undefined}
                        disabled={pending || !canEdit}
                        value={selected}
                        onChange={(event) => chooseDelay(event.target.value)}
                    >
                        {DELAYS.map((option) => (
                            <option key={option.value} value={option.value}>
                                {option.label}
                            </option>
                        ))}
                        {(saved === '6' || saved === '8') && (
                            <option value={saved}>{saved} hours (current setting)</option>
                        )}
                    </select>
                </div>
            </div>
            {error && <p role="alert" className={styles.error}>{error}</p>}
            <p className={styles.hint}>
                Anonymizing a closed review permanently deletes the review session and removes its connection to
                your Iron Bro account.
            </p>
            <p className={styles.hint}>
                Signal results remain as anonymous facts for catalog statistics. Learn more in our{' '}
                <a href="/qa?category=privacy">Privacy Q&A</a>.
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
        </>
    );
}
