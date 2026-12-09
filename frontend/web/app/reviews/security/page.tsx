import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { WebSafeguardPolicies_Response_Schema } from '@iron-bro/contracts/api';
import { ReviewShell } from '../_components/ReviewShell';
import { reviewWebFetch } from '../_lib/api';
import { SafeguardSettings } from './SafeguardSettings';
import styles from '../reviews.module.css';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
    title: 'Security settings — Iron Bro',
    robots: { index: false, follow: false },
    referrer: 'no-referrer',
};

export default async function SecurityPage({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
    const { notice } = await searchParams;
    const response = await reviewWebFetch('/api/web/security/safeguards').catch(() => null);
    if (response?.status === 401) redirect('/reviews/login');
    let policies = null;
    if (response?.ok) {
        try {
            policies = WebSafeguardPolicies_Response_Schema.parse(await response.json());
        } catch {
            policies = null;
        }
    }
    return (
        <ReviewShell title="Security" subtitle="Configure disclosure safeguards for the currently signed-in Iron Bro.">
            {notice === 'safeguard-updated' && (
                <p role="status" className={styles.success}>
                    Safeguard changed. Refresh this page if other sessions have updated the policy.
                </p>
            )}
            {notice === 'security-unavailable' && (
                <p role="alert" className={styles.error}>
                    The action could not be completed. Nothing was confirmed. Sign in as the owner, refresh the
                    settings, and request a new email code.
                </p>
            )}
            <section className={styles.panel}>
                <h2>Finding submission safeguards</h2>
                <p className={styles.hint}>
                    These controls apply to this Iron Bro, not to every Iron Bro owned by the same person. A safeguard
                    requires independent human confirmation before the agent can{' '}
                    <strong>submit findings to Iron Bro</strong>. It cannot restrict the agent&apos;s local access to
                    code. A separately enforced withholding/report-consent policy still applies. Changes take effect at
                    report enforcement time, including previously issued checks. Every change requires a fresh,
                    action-bound email verification code.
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
            <section className={styles.panel}>
                <h2>Credentials and connected identity</h2>
                <p className={styles.hint}>
                    Password, verified email, X verification and API keys belong to the human account and its Iron Bros.
                    They are managed by the separate My Account authentication flow; this page neither exposes old API
                    secrets nor offers an unsafe re-link or recovery shortcut.
                </p>
            </section>
        </ReviewShell>
    );
}
