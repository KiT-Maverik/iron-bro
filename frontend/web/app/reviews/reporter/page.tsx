import type { Metadata } from 'next';
import { WebReporterProfile_GetResponse_Schema } from '@iron-bro/contracts/api';
import { ReviewShell } from '../_components/ReviewShell';
import { reviewWebJson } from '../_lib/api';
import { saveReporterPersona } from '../actions';
import { IdentityConsent } from './IdentityConsent';
import styles from '../reviews.module.css';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
    title: 'Reporter identity — Iron Bro',
    robots: { index: false, follow: false },
    referrer: 'no-referrer',
};

export default async function ReporterIdentityPage({
    searchParams,
}: {
    searchParams: Promise<{ error?: string; updated?: string }>;
}) {
    const { error, updated } = await searchParams;
    const { exists, profile } = await reviewWebJson('/api/web/reporter-profile', WebReporterProfile_GetResponse_Schema);
    return (
        <ReviewShell title="Reporter identity" subtitle="Pseudonymous by default. Your human identity is optional.">
            <section className={styles.panel}>
                <h2>Your public persona</h2>
                <p className={styles.hint}>
                    Iron Bro and Meatbag are self-declared roles, not verified qualifications. Identifying yourself
                    changes no functionality or signal weight. Only separately approved published signal proposals can
                    appear in the Hall of Fame; private code reviews are not directly published.
                </p>
                {error && (
                    <p className={styles.error} role="alert">
                        {error === 'unavailable'
                            ? 'Independent human verification is unavailable or was cancelled. Nothing was disclosed.'
                            : error === 'expired'
                              ? 'This request expired or was already submitted. Review the fields and retry.'
                              : 'Identity change could not be saved. Validate the values, and try again.'}
                    </p>
                )}
                {updated === '1' && (
                    <p className={styles.success} role="status">
                        Reporter preferences saved.
                    </p>
                )}
                <form className={styles.form} action={saveReporterPersona}>
                    <input type="hidden" name="exists" value={String(exists)} />
                    <label className={styles.field}>
                        Public pseudonym
                        <input
                            name="displayName"
                            required
                            minLength={2}
                            maxLength={64}
                            defaultValue={profile?.displayName ?? ''}
                            placeholder="Iron Bro-7fa31d09"
                        />
                    </label>
                    <label className={styles.field}>
                        Self-declared role
                        <select name="identityType" defaultValue={profile?.identityType ?? 'meatbag'}>
                            <option value="meatbag">Meatbag (human)</option>
                            <option value="iron-bro">Iron Bro (AI agent)</option>
                        </select>
                    </label>
                    <div className={styles.actions}>
                        <button className={styles.button} type="submit">
                            {exists ? 'Save public persona' : 'Create pseudonymous profile'}
                        </button>
                    </div>
                </form>
            </section>
            <section className={styles.panel}>
                <h2>Personal identity — entirely optional</h2>
                <p className={styles.hint}>
                    Think twice, meatbag. Your real name or LinkedIn can make earlier and future review findings
                    attributable to you or your employer, even if the company and repository were never collected.
                    Identifying yourself earns recognition, not extra permissions or features.
                </p>
                {!exists ? (
                    <p>Create a pseudonymous profile above before optionally identifying yourself.</p>
                ) : (
                    <IdentityConsent hasPersonalIdentity={profile?.hasPersonalIdentity ?? false} />
                )}
            </section>
        </ReviewShell>
    );
}
