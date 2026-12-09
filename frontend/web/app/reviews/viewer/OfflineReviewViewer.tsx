'use client';

import { useRef, useState, type ChangeEvent } from 'react';
import { readPortableReview, REVIEW_EXPORT_MAX_BYTES, type PortableReviewExport } from '@iron-bro/contracts/api';
import { ReviewStats } from '../_components/ReviewStats';
import styles from '../reviews.module.css';

const PAGE_SIZE = 50;

/**
 * No fetch, telemetry, persistent storage, server action or form submission.
 * Untrusted JSON is parsed and scored exclusively in this browser component.
 */
export function OfflineReviewViewer() {
    const [reviewFile, setReviewFile] = useState<PortableReviewExport | null>(null);
    const [message, setMessage] = useState<string | null>(null);
    const pasteRef = useRef<HTMLTextAreaElement>(null);
    const [page, setPage] = useState(1);

    function load(text: string) {
        setReviewFile(null);
        setPage(1);
        if (new Blob([text]).size > REVIEW_EXPORT_MAX_BYTES) {
            setMessage('File is too large. Maximum supported size is 8 MiB.');
            return;
        }
        try {
            const parsed: unknown = JSON.parse(text);
            setReviewFile(readPortableReview(parsed));
            setMessage(null);
            if (pasteRef.current) pasteRef.current.value = '';
        } catch (error) {
            // Do not echo rejected JSON or Zod issues; they may include sensitive values.
            const safe =
                error instanceof Error &&
                [
                    'Not an Iron Bro review file',
                    'Unsupported review file version. Use a viewer that supports this version.',
                    'Unsupported score policy',
                    'Review totals do not match individual checks',
                    'Closed review lifecycle is inconsistent',
                    'Delivery sequence is incomplete',
                ].includes(error.message)
                    ? error.message
                    : 'Invalid or incompatible review JSON. Check the file and schema version.';
            setMessage(safe);
        }
    }

    async function selectFile(event: ChangeEvent<HTMLInputElement>) {
        const file = event.currentTarget.files?.[0];
        if (!file) return;
        if (file.size > REVIEW_EXPORT_MAX_BYTES) {
            setReviewFile(null);
            setMessage('File is too large. Maximum supported size is 8 MiB.');
            return;
        }
        try {
            load(await file.text());
        } catch {
            setReviewFile(null);
            setMessage('The selected file could not be read.');
        }
    }

    const checks = reviewFile?.checks ?? [];
    const pages = Math.max(1, Math.ceil(checks.length / PAGE_SIZE));
    const visible = checks.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
    const feedbackTotals = checks.reduce<Record<string, number>>((totals, check) => {
        if (check.signalFeedback !== null) totals[check.signalFeedback] = (totals[check.signalFeedback] ?? 0) + 1;
        return totals;
    }, {});

    return (
        <>
            <section
                className={styles.panel}
                data-offline-viewer-ready="false"
                ref={(node) => {
                    // Callback refs run only when React commits the client component.
                    // SSR HTML remains false; the browser acceptance test waits for true.
                    if (node) node.dataset.offlineViewerReady = 'true';
                }}
            >
                <h2>Open a local review export</h2>
                <p className={styles.hint}>
                    JSON stays in your browser. Nothing is uploaded, logged or saved to browser storage by this viewer.
                    You can continue inspecting an already loaded file with the backend disconnected. Treat exports as
                    sensitive: you are responsible for keeping and deleting your offline copies.
                </p>
                <div className={styles.form}>
                    <label className={styles.field}>
                        Select Iron Bro review JSON (up to 8 MiB)
                        <input type="file" accept=".json,application/json" onChange={selectFile} />
                    </label>
                    <label className={styles.field}>
                        Or paste review JSON
                        <textarea
                            ref={pasteRef}
                            rows={5}
                            placeholder="Paste a versioned ironbro.review JSON document"
                        />
                    </label>
                    <button
                        type="button"
                        className={styles.button}
                        onClick={() => {
                            const value = pasteRef.current?.value ?? '';
                            if (value.trim()) load(value);
                            else setMessage('Paste review JSON before opening the file.');
                        }}
                    >
                        View pasted JSON
                    </button>
                </div>
                {message && (
                    <p role="alert" className={styles.error}>
                        {message}
                    </p>
                )}
            </section>
            {reviewFile && (
                <>
                    <section className={styles.panel}>
                        <h2>Offline review summary</h2>
                        <p className={styles.hint}>
                            {reviewFile.review.status} · exported {new Date(reviewFile.generatedAt).toUTCString()} ·
                            format {reviewFile.format} v{reviewFile.version}. Metrics below were recomputed and verified
                            against every check. No universal code-quality certification is implied.
                        </p>
                        <ReviewStats review={reviewFile.review} />
                    </section>
                    <section className={styles.panel}>
                        <h2>Signal feedback totals</h2>
                        {Object.keys(feedbackTotals).length === 0 ? (
                            <p>No feedback reported.</p>
                        ) : (
                            <table className={styles.table}>
                                <tbody>
                                    {Object.entries(feedbackTotals)
                                        .sort(([a], [b]) => a.localeCompare(b))
                                        .map(([key, count]) => (
                                            <tr key={key}>
                                                <th scope="row">{key}</th>
                                                <td>{count}</td>
                                            </tr>
                                        ))}
                                </tbody>
                            </table>
                        )}
                    </section>
                    <section className={styles.panel}>
                        <h2>Individual checks</h2>
                        {checks.length === 0 ? (
                            <p>No signal checks were issued.</p>
                        ) : (
                            <>
                                <p className={styles.hint}>
                                    Showing {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, checks.length)} of{' '}
                                    {checks.length} checks. Each row is an issued check, including repeated signal IDs
                                    across deliveries.
                                </p>
                                <div style={{ overflowX: 'auto' }}>
                                    <table className={styles.table}>
                                        <thead>
                                            <tr>
                                                <th scope="col">Delivery</th>
                                                <th scope="col">Signal</th>
                                                <th scope="col">Issued revision</th>
                                                <th scope="col">Status</th>
                                                <th scope="col">Finding</th>
                                                <th scope="col">Human verdict</th>
                                                <th scope="col">Agent proposal</th>
                                                <th scope="col">Feedback</th>
                                                <th scope="col">UTC report day</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {visible.map((check, index) => (
                                                <tr key={String(page) + '-' + String(index)}>
                                                    <td>{check.deliveryOrdinal + 1}</td>
                                                    <td>
                                                        <code>{check.signalId}</code>
                                                    </td>
                                                    <td>
                                                        {check.signalRevisionNumber === null
                                                            ? 'Unknown (legacy)'
                                                            : 'Revision ' + check.signalRevisionNumber}
                                                    </td>
                                                    <td>{check.checkStatus}</td>
                                                    <td>{check.finding ?? '—'}</td>
                                                    <td>{check.userVerdict ?? '—'}</td>
                                                    <td>{check.agentSuggestedVerdict ?? '—'}</td>
                                                    <td>{check.signalFeedback ?? '—'}</td>
                                                    <td>
                                                        {'reportedOn' in check
                                                            ? (check.reportedOn ?? '—')
                                                            : (check.analyticsDate ?? '—')}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                                <nav className={styles.actions} aria-label="Offline check pages">
                                    <button
                                        type="button"
                                        className={styles.button}
                                        disabled={page === 1}
                                        onClick={() => setPage((previous) => Math.max(1, previous - 1))}
                                    >
                                        Previous
                                    </button>
                                    <span aria-live="polite">
                                        Page {page} of {pages}
                                    </span>
                                    <button
                                        type="button"
                                        className={styles.button}
                                        disabled={page >= pages}
                                        onClick={() => setPage((previous) => Math.min(pages, previous + 1))}
                                    >
                                        Next
                                    </button>
                                </nav>
                            </>
                        )}
                    </section>
                </>
            )}
        </>
    );
}
