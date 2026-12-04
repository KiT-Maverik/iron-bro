import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ReviewShell } from './_components/ReviewShell';
import { WebMe_Output_Schema, WebReviewHistory_Output_Schema } from '@iron-bro/contracts/api';
import { reviewWebFetch, parseReviewWebResponse } from './_lib/api';
import { ratio } from './_lib/types';
import styles from './reviews.module.css';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Review history — Iron Bro', robots: { index: false, follow: false } };

export default async function ReviewHistoryPage() {
    const me = await reviewWebFetch('/api/web/me');
    if (me.status === 401) redirect('/reviews/login');
    if (!me.ok)
        return (
            <ReviewShell title="Review history">
                <p role="alert" className={styles.error}>
                    Review account information is currently unavailable.
                </p>
            </ReviewShell>
        );
    const { premium } = await parseReviewWebResponse(me, WebMe_Output_Schema);
    if (!premium)
        return (
            <ReviewShell title="Review dashboard">
                <section className={styles.panel}>
                    <h2>Premium history</h2>
                    <p className={styles.hint}>
                        Account-wide review history is available with an active Premium subscription. Private reviews,
                        profiles and collections remain private after your subscription ends. You can still open an
                        individual review by its known ID.
                    </p>
                </section>
            </ReviewShell>
        );
    const response = await reviewWebFetch('/api/web/reviews?limit=50');
    if (!response.ok)
        return (
            <ReviewShell title="Review history">
                <p role="alert" className={styles.error}>
                    Could not load review history.
                </p>
            </ReviewShell>
        );
    const { reviews } = await parseReviewWebResponse(response, WebReviewHistory_Output_Schema);
    return (
        <ReviewShell title="Your reviews" subtitle="Your private history and observed code-review outcomes.">
            <section className={styles.panel}>
                <h2>Recent reviews</h2>
                <p className={styles.hint}>
                    These scores describe only reported checks from each selected scope; they do not certify repository
                    quality.
                </p>
                {reviews.length === 0 ? (
                    <p>
                        No saved logical reviews yet. Start with <code>get_review_signals</code> in Iron Bro MCP.
                    </p>
                ) : (
                    <div className={styles.grid}>
                        {reviews.map((review) => (
                            <Link
                                href={`/reviews/${review.reviewSessionId}`}
                                className={styles.item}
                                key={review.reviewSessionId}
                            >
                                <strong>{review.name ?? `Review ${review.reviewSessionId.slice(0, 8)}`}</strong>
                                <span>
                                    {review.status} · {review.visibility} · {review.createdTier}
                                </span>
                                <p>Observed score: {review.score === null ? 'Unavailable' : `${review.score}%`}</p>
                                <small>
                                    {review.checked}/{review.issuedChecks} inspected · {ratio(review.coverage)} coverage
                                </small>
                            </Link>
                        ))}
                    </div>
                )}
            </section>
        </ReviewShell>
    );
}
