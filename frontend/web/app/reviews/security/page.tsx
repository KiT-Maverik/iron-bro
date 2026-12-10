import type { Metadata } from 'next';
import { signalCategoryCodeValues, signalCategoryLabels } from '@iron-bro/db/safe';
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
    searchParams: Promise<{ notice?: string; demoAnonymization?: string; mockSettings?: string }>;
}) {
    const { notice, demoAnonymization, mockSettings } = await searchParams;
    // TEMPORARY (PR #270): use synthetic data on Vercel Preview or explicit local opt-in.
    // Never allow a query parameter to bypass authentication on a production deployment.
    const preview = process.env.VERCEL_ENV === 'preview' ||
        (process.env.NODE_ENV === 'development' && (demoAnonymization === '1' || mockSettings === '1'));

    let ownerAccess;
    let setting = null;
    let policies = null;
    if (preview) {
        // All fixtures are synthetic: this branch must not read or write account data.
        ownerAccess = accountAccessSchema.parse({
            tier: 'the-high-ground',
            restrictionExpiresAt: null,
            superuserExpiresAt: null,
            superuserScopes: [],
        });
        setting = WebAnonymizationPreference_Response_Schema.parse({
            ironbroId: '11111111-1111-4111-8111-111111111111',
            autoAnonymizeAfterHours: null,
            upcomingClosedReviews: [],
        });
        policies = WebSafeguardPolicies_Response_Schema.parse({
            ironbroId: '11111111-1111-4111-8111-111111111111',
            policies: signalCategoryCodeValues.map((category) => ({
                category,
                label: signalCategoryLabels[category],
                defaultRequireHumanApproval: category === 'SEC',
                requireHumanApproval: category === 'SEC',
                override: null,
            })),
        });
    } else {
        await getOwner();
        ownerAccess = await ownerData('access', accountAccessSchema);
        const [anonymizationResponse, safeguardsResponse] = await Promise.all([
            reviewWebSettingsFetch('/api/web/privacy/anonymization'),
            reviewWebSettingsFetch('/api/web/security/safeguards'),
        ]);
        if (anonymizationResponse?.ok) {
            try {
                setting = WebAnonymizationPreference_Response_Schema.parse(await anonymizationResponse.json());
            } catch {
                setting = null;
            }
        }
        if (safeguardsResponse?.ok) {
            try {
                policies = WebSafeguardPolicies_Response_Schema.parse(await safeguardsResponse.json());
            } catch {
                policies = null;
            }
        }
    }

    return (
        <SuperuserProvider initial={ownerAccess} previewMode={preview}>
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
                {setting ? (
                    <AnonymizationPreference setting={setting} demo={preview} />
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
                    <SafeguardSettings policies={policies.policies} demo={preview} />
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
