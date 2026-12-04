import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { z } from 'zod';
import { WebMe_Output_Schema, WebReviewDetail_Output_Schema } from '@iron-bro/contracts/api';
import { reviewWebFetch, parseReviewWebResponse } from '../_lib/api';
import { ReviewShell } from '../_components/ReviewShell';
import { ReviewStats } from '../_components/ReviewStats';
import { SharingForm } from '../_components/SharingForm';
import { renameReview, completeReview, cancelReview } from '../actions';
import styles from '../reviews.module.css';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Review details — Iron Bro', robots: { index: false, follow: false } };

export default async function ReviewPage({
    params,
    searchParams,
}: {
    params: Promise<{ id: string }>;
    searchParams: Promise<{ error?: string }>;
}) {
    const { id } = await params;
    const { error } = await searchParams;
    if (!z.uuid().safeParse(id).success) notFound();
    const [result, account] = await Promise.all([
        reviewWebFetch(`/api/web/reviews/${id}`),
        reviewWebFetch('/api/web/me'),
    ]);
    if (result.status === 401) redirect('/reviews/login');
    if (result.status === 404) notFound();
    if (!result.ok)
        return (
            <ReviewShell title="Review details">
                <p role="alert" className={styles.error}>
                    Review unavailable.
                </p>
            </ReviewShell>
        );
    const { review } = await parseReviewWebResponse(result, WebReviewDetail_Output_Schema);
    const me = account.ok ? (await parseReviewWebResponse(account, WebMe_Output_Schema)) : { premium: false };
    return (
        <ReviewShell
            title={review.name ?? 'Review details'}
            subtitle={`Created ${new Date(review.createdAt).toLocaleDateString('en-GB')} · ${review.status} · ${review.visibility}`}
        >
            {error && (
                <p role="alert" className={styles.error}>
                    Could not apply this change; reload and check your permissions.
                </p>
            )}
            <ReviewStats review={review} />
            <section className={styles.panel}>
                <h2>Review metadata</h2>
                <form action={renameReview} className={styles.form}>
                    <input type="hidden" name="id" value={id} />
                    <label className={styles.field}>
                        Name
                        <input name="name" maxLength={120} defaultValue={review.name ?? ''} />
                    </label>
                    <label className={styles.field}>
                        Description
                        <textarea name="description" maxLength={500} defaultValue={review.description ?? ''} />
                    </label>
                    <button className={styles.button} type="submit">
                        Save metadata
                    </button>
                </form>
            </section>
            <section className={styles.panel}>
                <h2>Lifecycle</h2>
                <p className={styles.hint}>
                    Completion snapshots reported results and freezes further deliveries and reports. Pending and
                    withheld checks are not converted to successes.
                </p>
                {review.status === 'open' ? (
                    <div className={styles.actions}>
                        <form action={completeReview}>
                            <input type="hidden" name="id" value={id} />
                            <button className={styles.button}>Complete review</button>
                        </form>
                        <form action={cancelReview}>
                            <input type="hidden" name="id" value={id} />
                            <button className={`${styles.button} ${styles.secondary}`}>Cancel review</button>
                        </form>
                    </div>
                ) : (
                    <p>Review is {review.status}; no more deliveries can be added.</p>
                )}
            </section>
            <SharingForm
                id={id}
                sharing={review.visibility === 'unlisted'}
                allowed={review.createdTier === 'free' || me.premium}
            />
            <section className={styles.panel}>
                <h2>CI integration</h2>
                <p className={styles.hint}>
                    From authenticated MCP use <code>create_review_ci_token</code> with this review ID. Store the
                    one-time token in CI secrets. Read
                    <code>GET /api/reviews/{id}/results</code> with a bearer token. Set your own threshold for observed
                    score, coverage and incomplete results.
                </p>
                <p>
                    Review ID: <code>{id}</code>
                </p>
            </section>
        </ReviewShell>
    );
}
