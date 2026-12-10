import type { Metadata } from 'next';
import {
    WebAnonymizationPreference_Response_Schema,
    WebSafeguardPolicies_Response_Schema,
} from '@iron-bro/contracts/api';
import { ReviewShell } from '../_components/ReviewShell';
import { dehydrate, HydrationBoundary, QueryClient } from '@tanstack/react-query';
import { accessQueryKey } from '../../account/_lib/accessQueryKey';
import { accountAccessSchema, getOwner, ownerData } from '../../account/_lib/server';
import { Toast } from '../../_components/Toast';
import { Note } from '../../_components/Note';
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
    await getOwner();
    const [ownerAccess, anonymizationResponse, safeguardsResponse] = await Promise.all([
        ownerData('access', accountAccessSchema),
        reviewWebSettingsFetch('/api/web/privacy/anonymization'),
        reviewWebSettingsFetch('/api/web/security/safeguards'),
    ]);
    let setting = null;
    let policies = null;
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
    const queryClient = new QueryClient();
    queryClient.setQueryData(accessQueryKey, ownerAccess);

    return (
        <HydrationBoundary state={dehydrate(queryClient)}>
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
                    <AnonymizationPreference setting={setting} />
                ) : (
                    <>
                        <h2>Automatic review anonymization</h2>
                        <Note
                            variant="error"
                            title="Error"
                            text="Could not load anonymization settings. Try again later."
                        />
                    </>
                )}
            </section>
            <section className={styles.panel}>
                {policies ? (
                    <SafeguardSettings policies={policies.policies} />
                ) : (
                    <>
                        <h2>Finding submission safeguards</h2>
                        <Note
                            variant="error"
                            title="Error"
                            text="Safeguard settings could not be verified. No changes can be made. Check your sign-in or try again."
                        />
                    </>
                )}
            </section>
            </ReviewShell>
        </HydrationBoundary>
    );
}
