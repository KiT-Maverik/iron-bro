import type { Metadata } from 'next';
import { WebReporterProfile_GetResponse_Schema } from '@iron-bro/contracts/api';
import { ReviewShell } from '../_components/ReviewShell';
import { reviewWebJson } from '../_lib/api';
import { saveReporterIdentity } from '../actions';
import styles from '../reviews.module.css';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
    title: 'Reporter identity — Iron Bro',
    robots: { index: false, follow: false },
};

export default async function ReporterIdentityPage({
    searchParams,
}: {
    searchParams: Promise<{ error?: string; updated?: string }>;
}) {
    const { error, updated } = await searchParams;
    const { exists, profile } = await reviewWebJson('/api/web/reporter-profile', WebReporterProfile_GetResponse_Schema);
    return (
        <ReviewShell title="Reporter identity" subtitle="Pseudonymous by default. Disclosure is optional.">
            <section className={styles.panel}>
                <h2>Your public persona</h2>
                <p className={styles.hint}>
                    Identity does not unlock features, verify qualifications or change signal weight. Iron Bro and
                    Meatbag are self-declared labels only. Proposals are attributed only when separately approved for
                    each add_signal call; your code reviews and findings are not published by this setting.
                </p>
                {error && (
                    <p className={styles.error} role="alert">
                        {error === 'consent'
                            ? 'Personal identity requires the explicit acknowledgement below.'
                            : 'Identity could not be saved. Check the values and try again.'}
                    </p>
                )}
                {updated === '1' && (
                    <p className={styles.success} role="status">
                        Reporter identity saved.
                    </p>
                )}
                <form className={styles.form} action={saveReporterIdentity}>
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
                    <fieldset className={styles.fieldset}>
                        <legend>Optional personal identity (human-only)</legend>
                        <p className={styles.hint}>
                            Leave fields empty to stay pseudonymous, or clear existing values.
                        </p>
                        <div className={styles.form}>
                            <label className={styles.field}>
                                First name
                                <input name="firstName" maxLength={120} defaultValue={profile?.firstName ?? ''} />
                            </label>
                            <label className={styles.field}>
                                Last name
                                <input name="lastName" maxLength={120} defaultValue={profile?.lastName ?? ''} />
                            </label>
                            <label className={styles.field}>
                                LinkedIn personal /in/ identifier (not a URL)
                                <input name="linkedinId" maxLength={100} defaultValue={profile?.linkedinId ?? ''} />
                            </label>
                        </div>
                    </fieldset>
                    <label className={styles.field}>
                        <span>
                            <input
                                type="checkbox"
                                name="showOnLeaderboard"
                                defaultChecked={profile?.showOnLeaderboard ?? false}
                            />{' '}
                            Show my credited, published signal proposals on the public Hall of Fame
                        </span>
                    </label>
                    <div className={styles.warning}>
                        <strong>Identity disclosure warning</strong>
                        <p>
                            If you provide your real name or LinkedIn, earlier and future review findings could become
                            attributable to you, and others may infer which employer or codebase was reviewed — even
                            though private reviews are not directly published. This can carry professional or
                            contractual consequences. Identity grants no extra access or benefits. Public Hall of Fame
                            display is a separate opt-in above.
                        </p>
                        <label>
                            <input type="checkbox" name="consentToPersonalAttribution" /> I understand the attribution
                            risk and voluntarily disclose or update my personal identity.
                        </label>
                    </div>
                    <div className={styles.actions}>
                        <button type="submit" className={styles.button}>
                            Save identity preferences
                        </button>
                    </div>
                </form>
            </section>
        </ReviewShell>
    );
}
