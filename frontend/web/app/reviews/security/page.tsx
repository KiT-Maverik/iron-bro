import type { Metadata } from 'next';
import {
    WebAnonymizationPreference_Response_Schema,
    WebSafeguardPolicies_Response_Schema,
} from '@iron-bro/contracts/api';
import { ReviewShell } from '../_components/ReviewShell';
import { SuperuserProvider } from '../../account/_components/SuperuserProvider';
import { accountAccessSchema, getOwner, ownerData } from '../../account/_lib/server';
import { Toast } from '../../_components/Toast';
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
    searchParams: Promise<{ notice?: string; demoAnonymization?: string }>;
}) {
    const { notice, demoAnonymization } = await searchParams;
    await getOwner();
    const ownerAccess = await ownerData('access', accountAccessSchema);
    // Explicit preview or a missing backend in development exercises the real
    // settings component without ever mutating an account retention preference.
    const previewAllowed = process.env.NODE_ENV === 'development' || process.env.VERCEL_ENV === 'preview';
    const forcePreview = previewAllowed && demoAnonymization === '1';
    const [anonymizationResponse, safeguardsResponse] = await Promise.all([
        forcePreview ? Promise.resolve(null) : reviewWebSettingsFetch('/api/web/privacy/anonymization'),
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

    const demo = previewAllowed && (forcePreview || !setting);
    const demoSetting = WebAnonymizationPreference_Response_Schema.parse({
        ironbroId: '11111111-1111-4111-8111-111111111111',
        autoAnonymizeAfterHours: null,
        upcomingClosedReviews: [],
    });

    return (
        <SuperuserProvider initial={ownerAccess}>
            <ReviewShell>
            {notice === 'anonymization-updated' && (
                <p role="status" className={styles.success}>
                    Preference saved for future review closings.
                </p>
            )}
            {notice === 'safeguard-updated' && <Toast message="Safeguards updated" />}
            {notice === 'security-unavailable' && (
                <p role="alert" className={styles.error}>
                    The change could not be confirmed. Refresh the settings and request a new owner verification code.
                </p>
            )}
            <section className={styles.panel}>
                {setting || demo ? (
                    <AnonymizationPreference setting={setting ?? demoSetting} demo={demo} />
                ) : (
                    <>
                        <h2>Automatic review anonymization</h2>
                        <p role="alert" className={styles.error}>
                            Could not load anonymization settings. Try again later.
                        </p>
                    </>
                )}
            </section>
            <section className={styles.panel}>
                {policies ? (
                    <SafeguardSettings policies={policies.policies} />
                ) : (
                    <>
                        <h2>Finding submission safeguards</h2>
                        <p role="alert" className={styles.error}>
                            Safeguard settings could not be verified. No changes can be made. Check your sign-in or try
                            again.
                        </p>
                    </>
                )}
            </section>
            </ReviewShell>
        </SuperuserProvider>
    );
}
