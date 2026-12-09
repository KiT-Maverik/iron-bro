import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import {
    WebAccess_Output_Schema,
    WebCurrentReviewProgress_Output_Schema,
    WebReviewHistory_Output_Schema,
} from '@iron-bro/contracts/api';
import { ReviewShell } from './_components/ReviewShell';
import { AccessStatus } from './_components/AccessStatus';
import { ReviewProgress } from './_components/ReviewProgress';
import { reviewWebFetch, parseReviewWebResponse } from './_lib/api';
import styles from './reviews.module.css';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'My Reviews — Iron Bro', robots: { index: false, follow: false } };

export default async function ReviewHistoryPage() {
    const [accessResponse, historyResponse, currentResponse] = await Promise.all([
        reviewWebFetch('/api/web/access'),
        reviewWebFetch('/api/web/reviews?limit=50'),
        reviewWebFetch('/api/web/reviews/current/progress'),
    ]);
    if ([accessResponse, historyResponse, currentResponse].some((response) => response.status === 401))
        redirect('/reviews/login');

    const access = accessResponse.ok ? await parseReviewWebResponse(accessResponse, WebAccess_Output_Schema) : null;
    const history = historyResponse.ok
        ? await parseReviewWebResponse(historyResponse, WebReviewHistory_Output_Schema)
        : null;
    const current = currentResponse.ok
        ? await parseReviewWebResponse(currentResponse, WebCurrentReviewProgress_Output_Schema)
        : null;

    return (
        <ReviewShell title="My Reviews" subtitle="Your private, owner-scoped review activity and contribution access.">
            {access ? (
                <AccessStatus access={access} />
            ) : (
                <p role="alert" className={styles.error}>
                    Current access could not be verified. Advanced actions are unavailable until it can be refreshed.
                </p>
            )}
            {current?.review ? (
                <ReviewProgress progress={current.review} />
            ) : current ? (
                <section className={styles.panel}>
                    <h2>Current review</h2>
                    <p>No open review. Start a review with an authenticated Iron Bro agent.</p>
                </section>
            ) : (
                <p role="alert" className={styles.error}>
                    Current review progress is temporarily unavailable.
                </p>
            )}
            <section className={styles.panel}>
                <h2>Privacy and retention</h2>
                <p className={styles.hint}>
                    Choose whether closed reviews are automatically anonymized, or keep your
                    review history until you deliberately remove it.
                </p>
                <p><Link href="/reviews/privacy">Manage closed-review retention</Link></p>
            </section>
            <section className={styles.panel}>
                <h2>Review history</h2>
                <p className={styles.hint}>
                    These are observations within the selected review scope, not a quality certification. Issued,
                    reported, pending, and still-unissued selections are different measurements. Your history remains
                    private and accessible in both contribution modes.
                </p>
                {!history ? (
                    <p role="alert" className={styles.error}>
                        Could not load review history.
                    </p>
                ) : history.reviews.length === 0 ? (
                    <p>
                        No saved reviews yet. Start with <code>start_review</code> in authenticated Iron Bro MCP.
                    </p>
                ) : (
                    <div className={styles.grid}>
                        {history.reviews.map((review) => (
                            <Link
                                href={`/reviews/${review.reviewSessionId}`}
                                className={styles.item}
                                key={review.reviewSessionId}
                            >
                                <strong>{review.name ?? `Review ${review.reviewSessionId.slice(0, 8)}`}</strong>
                                <span>
                                    {review.status === 'cancelled'
                                        ? 'Closed early'
                                        : review.status === 'completed'
                                          ? 'Completed'
                                          : 'Open'}
                                    {' · '}
                                    {review.visibility}
                                </span>
                                <p>Observed pass rate: {review.score === null ? 'Unavailable' : `${review.score}%`}</p>
                                <small>
                                    {review.checked} inspected · {review.pending} awaiting reports ·{' '}
                                    {review.issuedChecks} issued
                                </small>
                            </Link>
                        ))}
                    </div>
                )}
            </section>
        </ReviewShell>
    );
}
