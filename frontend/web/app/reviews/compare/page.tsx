import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { ReviewShell } from '../_components/ReviewShell';
import { ReviewStats } from '../_components/ReviewStats';
import { reviewWebFetch } from '../_lib/api';
import type { ReviewSummary } from '../_lib/types';
import styles from '../reviews.module.css';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Compare reviews — Iron Bro', robots: { index: false, follow: false } };
export default async function CompareReviewsPage({
    searchParams,
}: {
    searchParams: Promise<{ left?: string; right?: string }>;
}) {
    const { left = '', right = '' } = await searchParams;
    type Comparison = {
        left: ReviewSummary;
        right: ReviewSummary;
        scoreDelta: number | null;
        coverageDelta: number | null;
        checkedDelta: number;
        suspectedDelta: number;
        caveat: string;
    };
    let comparison: Comparison | null = null;
    let failure: string | null = null;
    if (left || right) {
        if (!z.uuid().safeParse(left).success || !z.uuid().safeParse(right).success)
            failure = 'Provide two valid review UUIDs.';
        else {
            const response = await reviewWebFetch(
                `/api/web/reviews/compare?left=${encodeURIComponent(left)}&right=${encodeURIComponent(right)}`,
            );
            if (response.status === 401) redirect('/reviews/login');
            if (response.ok) comparison = (await response.json()) as Comparison;
            else
                failure =
                    response.status === 403
                        ? 'Premium is required to compare review history.'
                        : 'Both reviews must belong to your account.';
        }
    }
    return (
        <ReviewShell title="Compare reviews" subtitle="Compare the same scope and methodology whenever possible.">
            <section className={styles.panel}>
                <h2>Choose two owned reviews</h2>
                <form method="GET" className={styles.form}>
                    <label className={styles.field}>
                        Earlier review UUID
                        <input name="left" required defaultValue={left} />
                    </label>
                    <label className={styles.field}>
                        Later review UUID
                        <input name="right" required defaultValue={right} />
                    </label>
                    <button className={styles.button}>Compare</button>
                </form>
                {failure && (
                    <p role="alert" className={styles.error}>
                        {failure}
                    </p>
                )}
            </section>
            {comparison && (
                <>
                    <section className={styles.panel}>
                        <h2>Comparison of observed results</h2>
                        <p className={styles.warning}>{comparison.caveat}</p>
                        <p>
                            Score change:{' '}
                            {comparison.scoreDelta === null ? 'Unavailable' : `${comparison.scoreDelta.toFixed(1)} pp`}
                        </p>
                        <p>
                            Coverage change:{' '}
                            {comparison.coverageDelta === null
                                ? 'Unavailable'
                                : `${(comparison.coverageDelta * 100).toFixed(1)} pp`}
                        </p>
                        <p>
                            Checked change: {comparison.checkedDelta}, suspected change: {comparison.suspectedDelta}
                        </p>
                    </section>
                    <div className={styles.grid}>
                        <div>
                            <h2>Earlier review</h2>
                            <ReviewStats review={comparison.left} />
                        </div>
                        <div>
                            <h2>Later review</h2>
                            <ReviewStats review={comparison.right} />
                        </div>
                    </div>
                </>
            )}
        </ReviewShell>
    );
}
