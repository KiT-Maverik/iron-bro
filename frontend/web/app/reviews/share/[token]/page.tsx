import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { SiteFooter, SiteHeader } from '../../../_components/SiteChrome';
import styles from '../../../page.module.css';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
    title: 'Shared code review — Iron Bro',
    robots: { index: false, follow: false, noarchive: true },
    referrer: 'no-referrer',
};
type Summary = {
    status: string;
    createdAt: string;
    completedAt: string | null;
    issuedDeliveries: number;
    issuedChecks: number;
    uniqueSignals: number;
    checked: number;
    skipped: number;
    withheld: number;
    pending: number;
    notFound: number;
    suspected: number;
    notApplicable: number;
    humanConfirmed: number;
    score: number | null;
    scoreVersion: string;
    coverage: number | null;
    disclosureCompletion: number | null;
};
export default async function SharedReviewPage({ params }: { params: Promise<{ token: string }> }) {
    const { token } = await params;
    if (!/^[a-f0-9]{64}$/.test(token)) notFound();
    const host = process.env.IRON_BRO_BACKEND_URL;
    if (!host) notFound();
    let review: Summary | null = null;
    try {
        const response = await fetch(new URL(`/api/reviews/share/${token}`, host), {
            cache: 'no-store',
            redirect: 'error',
            headers: { accept: 'application/json' },
        });
        if (response.ok) review = (await response.json()) as Summary;
    } catch {
        /* Invalid, revoked and unavailable links are not disclosed. */
    }
    if (!review) notFound();
    const percent = (ratio: number | null) => (ratio == null ? 'Not available' : `${(ratio * 100).toFixed(1)}%`);
    return (
        <div className={styles.site}>
            <SiteHeader />
            <main className={styles.section}>
                <div className={styles.container}>
                    <p className={styles.kicker}>UNLISTED REVIEW REPORT</p>
                    <h1>Iron Bro review observations</h1>
                    <p>
                        Status: {review.status}. This report covers only the signals actually requested and the outcomes
                        voluntarily reported. It does not certify a repository’s quality.
                    </p>
                    <h2>Observed check pass rate</h2>
                    <p>
                        {review.score == null ? 'Not available — no eligible inspected results' : `${review.score}%`}.
                        Version: {review.scoreVersion}; not-found / (not-found + suspected).
                    </p>
                    <h2>Review coverage and disclosure</h2>
                    <p>
                        Inspected coverage: {percent(review.coverage)}. Disclosure completion:{' '}
                        {percent(review.disclosureCompletion)}.
                    </p>
                    <dl>
                        <dt>Issued batches</dt>
                        <dd>{review.issuedDeliveries}</dd>
                        <dt>Checks issued</dt>
                        <dd>{review.issuedChecks}</dd>
                        <dt>Unique signals</dt>
                        <dd>{review.uniqueSignals}</dd>
                        <dt>Actually checked</dt>
                        <dd>{review.checked}</dd>
                        <dt>Skipped</dt>
                        <dd>{review.skipped}</dd>
                        <dt>Withheld</dt>
                        <dd>{review.withheld}</dd>
                        <dt>Pending</dt>
                        <dd>{review.pending}</dd>
                        <dt>No issue observed</dt>
                        <dd>{review.notFound}</dd>
                        <dt>Suspected findings</dt>
                        <dd>{review.suspected}</dd>
                        <dt>Not applicable</dt>
                        <dd>{review.notApplicable}</dd>
                        <dt>Human-confirmed</dt>
                        <dd>{review.humanConfirmed}</dd>
                    </dl>
                    <p>
                        The reviewing agent&apos;s suspicion is not a confirmed human verdict. Withheld, skipped and
                        pending checks are never counted as passing.
                    </p>
                </div>
            </main>
            <SiteFooter />
        </div>
    );
}
