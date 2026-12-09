import type { Metadata } from 'next';
import Link from 'next/link';
import { WebAnonymizationPolicy_Response_Schema } from '@iron-bro/contracts/api';
import { ReviewShell } from '../_components/ReviewShell';
import { reviewWebJson } from '../_lib/api';
import styles from '../reviews.module.css';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
    title: 'Review privacy and retention — Iron Bro',
    robots: { index: false, follow: false },
    referrer: 'no-referrer',
};

const options = [
    ['off', 'Off — keep closed reviews until I anonymize them'],
    ['1h', '1 hour after closing'],
    ['4h', '4 hours after closing'],
    ['6h', '6 hours after closing'],
    ['8h', '8 hours after closing'],
    ['12h', '12 hours after closing'],
    ['24h', '24 hours after closing'],
] as const;

export default async function ReviewPrivacyPage() {
    const policy = await reviewWebJson('/api/web/security/anonymization', WebAnonymizationPolicy_Response_Schema);
    return (
        <ReviewShell
            title="Review privacy"
            subtitle="Only your verified human owner can change when closed reviews are anonymized."
        >
            <section className={styles.panel}>
                <h2>Automatic anonymization of closed reviews</h2>
                <p>
                    This preference is recorded when each review closes (completed or cancelled).
                    Updating it never changes already-closed reviews or their existing deadlines.
                    An open review cannot be anonymized.
                </p>
                <form action="/api/reviews/step-up/start" method="post">
                    <input type="hidden" name="kind" value="anonymization-delay" />
                    <input
                        type="hidden"
                        name="expectedAnonymizationDelay"
                        value={policy.anonymizationDelay}
                    />
                    <label htmlFor="anonymization-delay">Anonymize closed reviews</label>
                    <select
                        id="anonymization-delay"
                        name="anonymizationDelay"
                        defaultValue={policy.anonymizationDelay}
                        required
                    >
                        {options.map(([value, label]) => (
                            <option value={value} key={value}>{label}</option>
                        ))}
                    </select>
                    <p>
                        <button type="submit">Verify by email to save policy</button>
                    </p>
                </form>
                <p className={styles.hint}>
                    Automatic anonymization permanently removes your original review, history,
                    share links and CI access from the live database. Only limited categorical
                    signal statistics remain without owner or session linkage. Backup copies may
                    retain originals until their own retention expiry.
                </p>
                <p><Link href="/reviews">Return to My Reviews</Link></p>
            </section>
        </ReviewShell>
    );
}
