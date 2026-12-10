import { randomUUID } from 'node:crypto';
import type { Metadata } from 'next';
import { notFound, redirect } from 'next/navigation';
import { z } from 'zod';
import {
    WebAccess_Output_Schema,
    WebReviewDetail_Output_Schema,
    WebReviewProgress_Output_Schema,
} from '@iron-bro/contracts/api';
import { reviewWebFetch, parseReviewWebResponse } from '../_lib/api';
import { ReviewShell } from '../_components/ReviewShell';
import { ReviewStats } from '../_components/ReviewStats';
import { ReviewProgress } from '../_components/ReviewProgress';
import { AccessStatus } from '../_components/AccessStatus';
import { SharingForm } from '../_components/SharingForm';
import { renameReview, completeReview, requestEarlyClose } from '../actions';
import styles from '../reviews.module.css';
import { Button } from '../../_components/Button';
import { ButtonLink } from '../../_components/ButtonLink';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Review details — Iron Bro', robots: { index: false, follow: false } };

export default async function ReviewPage({
    params,
    searchParams,
}: {
    params: Promise<{ id: string }>;
    searchParams: Promise<{ error?: string; notice?: string }>;
}) {
    const { id } = await params;
    const { error, notice } = await searchParams;
    if (!z.uuid().safeParse(id).success) notFound();

    const [response, accessResponse, progressResponse] = await Promise.all([
        reviewWebFetch(`/api/web/reviews/${id}`),
        reviewWebFetch('/api/web/access'),
        reviewWebFetch(`/api/web/reviews/${id}/progress`),
    ]);
    if ([response, accessResponse, progressResponse].some((r) => r.status === 401)) redirect('/?openLoginModal=true');
    if (response.status === 404 || progressResponse.status === 404) notFound();
    if (!response.ok)
        return (
            <ReviewShell title="Review details">
                <p role="alert" className={styles.error}>
                    Review unavailable.
                </p>
            </ReviewShell>
        );

    const { review } = await parseReviewWebResponse(response, WebReviewDetail_Output_Schema);
    const access = accessResponse.ok ? await parseReviewWebResponse(accessResponse, WebAccess_Output_Schema) : null;
    const progress = progressResponse.ok
        ? (await parseReviewWebResponse(progressResponse, WebReviewProgress_Output_Schema)).progress
        : null;
    const canComplete =
        review.status === 'open' &&
        Boolean(progress) &&
        progress!.pending === 0 &&
        progress!.pendingDeliveries === 0 &&
        progress!.notIssued === 0;
    const confirmClose = notice === 'close-warning';

    return (
        <ReviewShell
            title={review.name ?? 'Review details'}
            subtitle={`Created ${new Date(review.createdAt).toLocaleDateString('en-GB')} · ${review.status === 'cancelled' ? 'closed early' : review.status} · ${review.visibility}`}
        >
            {error && (
                <p role="alert" className={styles.error}>
                    Could not apply this change; reload and check your permissions.
                </p>
            )}
            {notice === 'close-warning' && (
                <div role="alert" className={styles.warning}>
                    <strong>Early-close warning: nothing was closed yet.</strong> Issued checks are awaiting reports.
                    Ask your agent to report them first. If you knowingly submit a second distinct early-close request
                    without those reports, the review is cancelled and advanced access is restricted for 24 hours.
                    Unissued assignment shares are not missing reports.
                </div>
            )}
            {notice === 'report-required' && (
                <p role="alert" className={styles.warning}>
                    REPORT_REQUIRED: finish the original issued delivery&apos;s report before requesting another batch
                    or completing the review. Withheld or partial reports do not count as inspected checks.
                </p>
            )}
            {notice === 'close-result' && (
                <p role="status" className={styles.success}>
                    Close request processed. The lifecycle state below is authoritative.
                </p>
            )}
            {(notice === 'close-error' || notice === 'complete-error' || notice === 'invalid-close') && (
                <p role="alert" className={styles.error}>
                    Review operation was rejected. Check the current review state and retry intentionally.
                </p>
            )}
            {access ? (
                <AccessStatus access={access} />
            ) : (
                <p role="alert" className={styles.error}>
                    Could not verify current access; advanced actions are unavailable.
                </p>
            )}
            {progress ? (
                <ReviewProgress progress={progress} />
            ) : (
                <p role="alert" className={styles.error}>
                    Frozen review progress is unavailable.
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
                    <Button  type="submit">
                        Save metadata
                    </Button>
                </form>
            </section>
            <section className={styles.panel}>
                <h2>Review lifecycle</h2>
                <p className={styles.hint}>
                    A review completes automatically after all frozen positions are issued and their deliveries are
                    reported. Closing early is not a completed inspection and never converts pending or withheld
                    findings to successes.
                </p>
                {review.status === 'open' ? (
                    <div className={styles.actions}>
                        {canComplete && (
                            <form action={completeReview}>
                                <input type="hidden" name="id" value={id} />
                                <Button type="submit" >Complete fully reported review</Button>
                            </form>
                        )}
                        <form action={requestEarlyClose}>
                            <input type="hidden" name="id" value={id} />
                            <input type="hidden" name="idempotencyKey" value={randomUUID()} />
                            <Button type="submit" variant="secondary">
                                {confirmClose
                                    ? 'Close early despite pending reports (24h consequence)'
                                    : 'Request early close'}
                            </Button>
                        </form>
                    </div>
                ) : (
                    <p>
                        {review.status === 'completed'
                            ? 'Review is complete; its reported outcomes are frozen.'
                            : 'Review was closed early. Only actually reported observations count.'}
                    </p>
                )}
            </section>
            {review.status !== 'open' && (
                <section className={styles.panel}>
                    <h2>Export before anonymization</h2>
                    <p className={styles.hint}>
                        Save a local JSON copy before anonymizing this review. Server records may no longer be available
                        afterward. Keeping and securing offline exports is your responsibility. Partial, pending,
                        skipped and withheld results remain distinct in this file.
                    </p>
                    <div className={styles.actions}>
                        <ButtonLink native href={'/api/reviews/export/' + id}>
                            Export JSON
                        </ButtonLink>
                        <ButtonLink variant="secondary" href="/reviews/viewer">
                            Open offline viewer
                        </ButtonLink>
                    </div>
                </section>
            )}
            <SharingForm id={id} sharing={review.hasShareLink} allowed={true} />
            <section className={styles.panel}>
                <h2>CI integration</h2>
                {access?.capabilities['ci:create-token'] ? (
                    <p className={styles.hint}>
                        Authenticated Iron Bro MCP can issue a scoped read-only CI token for this owned review. Keep
                        that token in CI secrets. Use the machine-readable review results to enforce your own coverage
                        and observation thresholds; Iron Bro does not certify code quality.
                    </p>
                ) : (
                    <p className={styles.warning}>
                        New CI Quality Gate tokens are unavailable during the contribution restriction or while access
                        status is unavailable. Existing read-only tokens are not revoked by it.
                    </p>
                )}
                <p>
                    Review ID: <code>{id}</code>
                </p>
            </section>
        </ReviewShell>
    );
}
