import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { WebAnonymizationPreference_Response_Schema } from '@iron-bro/contracts/api';
import { ReviewShell } from '../_components/ReviewShell';
import { reviewWebFetch } from '../_lib/api';
import { AnonymizationPreference } from './AnonymizationPreference';
import styles from '../reviews.module.css';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
    title: 'Privacy settings — Iron Bro',
    robots: { index: false, follow: false },
    referrer: 'no-referrer',
};

export default async function PrivacyPage({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
    const { notice } = await searchParams;
    // #241 owns this API and its schedule/worker; never substitute client timers.
    const response = await reviewWebFetch('/api/web/privacy/anonymization').catch(() => null);
    if (response?.status === 401) redirect('/reviews/login');
    let setting = null;
    if (response?.ok) {
        try {
            setting = WebAnonymizationPreference_Response_Schema.parse(await response.json());
        } catch {
            setting = null;
        }
    }
    return (
        <ReviewShell title="Privacy" subtitle="Review retention and disclosure for the signed-in Iron Bro.">
            {notice === 'anonymization-updated' && (
                <p role="status" className={styles.success}>
                    Preference saved for future review closings.
                </p>
            )}
            {notice === 'security-unavailable' && (
                <p role="alert" className={styles.error}>
                    The preference was not confirmed. Refresh the policy and request a new owner verification code.
                </p>
            )}
            <section className={styles.panel}>
                <h2>Automatic review anonymization</h2>
                <p className={styles.hint}>
                    The timer begins <strong>after close</strong> for completed or cancelled reviews; open reviews
                    cannot be automatically anonymized. A change to the delay affects future closings by default,
                    without rescheduling reviews already closed. Anonymization irreversibly detaches live review data
                    from its owner, while only privacy-reviewed aggregate facts remain. Backups may retain earlier
                    copies until their separately configured expiry.
                </p>
                {setting ? (
                    <AnonymizationPreference setting={setting} />
                ) : (
                    <p role="alert" className={styles.error}>
                        Automatic anonymization settings are unavailable until the review-retention service is active.
                        No timer or automatic deletion is being promised by this page.
                    </p>
                )}
            </section>
            <section className={styles.panel}>
                <h2>Review data and irreversible actions</h2>
                <p className={styles.hint}>
                    Open a review to inspect its results, export JSON or open an offline viewer when those features are
                    available. Manual anonymization of an eligible closed review requires its own explicit
                    irreversible-action confirmation. This settings page does not run deletion or silently change an
                    existing review.
                </p>
                <Link className={styles.button} href="/reviews">
                    Open My Reviews
                </Link>
            </section>
        </ReviewShell>
    );
}
