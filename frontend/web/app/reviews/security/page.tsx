import type { Metadata } from 'next';
import {
    WebAnonymizationPreference_Response_Schema,
    WebSafeguardPolicies_Response_Schema,
} from '@iron-bro/contracts/api';
import { ReviewShell } from '../_components/ReviewShell';
import { reviewWebSettingsFetch } from '../_lib/api';
import { AnonymizationPreference } from '../privacy/AnonymizationPreference';
import { SafeguardSettings } from './SafeguardSettings';
import styles from '../reviews.module.css';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
    title: 'Privacy and Security — Iron Bro',
    robots: { index: false, follow: false },
    referrer: 'no-referrer',
};

export default async function PrivacyAndSecurityPage({
    searchParams,
}: {
    searchParams: Promise<{ notice?: string }>;
}) {
    const { notice } = await searchParams;
    // Keep the two independently managed settings available if either API fails.
    const [anonymizationResponse, safeguardsResponse] = await Promise.all([
        reviewWebSettingsFetch('/api/web/privacy/anonymization'),
        reviewWebSettingsFetch('/api/web/security/safeguards'),
    ]);

    let setting = null;
    if (anonymizationResponse?.ok) {
        try {
            setting = WebAnonymizationPreference_Response_Schema.parse(await anonymizationResponse.json());
        } catch {
            setting = null;
        }
    }

    let policies = null;
    if (safeguardsResponse?.ok) {
        try {
            policies = WebSafeguardPolicies_Response_Schema.parse(await safeguardsResponse.json());
        } catch {
            policies = null;
        }
    }

    return (
        <ReviewShell>
            {notice === 'anonymization-updated' && (
                <p role="status" className={styles.success}>
                    Preference saved for future review closings.
                </p>
            )}
            {notice === 'safeguard-updated' && (
                <p role="status" className={styles.success}>
                    Safeguard changed. Refresh this page if other sessions have updated the policy.
                </p>
            )}
            {notice === 'security-unavailable' && (
                <p role="alert" className={styles.error}>
                    The change could not be confirmed. Refresh the settings and request a new owner verification code.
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
                <h2>Finding submission safeguards</h2>
                <p className={styles.hint}>
                    Choose which finding categories require human approval before your Iron Bro submits results.
                    These safeguards do not change local code access or the separate report-consent rules.
                    Every change requires email verification.
                </p>
                {policies ? (
                    <SafeguardSettings policies={policies.policies} />
                ) : (
                    <p role="alert" className={styles.error}>
                        Safeguard settings could not be verified. No changes can be made. Check your sign-in or try
                        again.
                    </p>
                )}
            </section>
        </ReviewShell>
    );
}
