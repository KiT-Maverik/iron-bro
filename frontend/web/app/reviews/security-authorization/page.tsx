import type { Metadata } from 'next';
import { z } from 'zod';
import { ReviewShell } from '../_components/ReviewShell';
import { reviewWebFetch } from '../_lib/api';
import { SecurityAuthorization } from './SecurityAuthorization';
import styles from '../reviews.module.css';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
    title: 'Safeguarded report authorization — Iron Bro',
    robots: { index: false, follow: false },
    referrer: 'no-referrer',
};

const uuid = z.uuid();
const eligibleSchema = z.object({
    requestId: z.uuid(),
    signals: z.array(
        z.object({
            signalId: z.uuid(),
            name: z.string(),
            category: z.string().regex(/^(?:[A-Z]{3}|UNKNOWN)$/),
            summary: z.string().optional(),
        }),
    ),
});

export default async function SecurityAuthorizationPage({
    searchParams,
}: {
    searchParams: Promise<{ requestId?: string; error?: string }>;
}) {
    const { requestId: raw, error } = await searchParams;
    const requestId = uuid.safeParse(raw).data;
    if (!requestId) {
        return (
            <ReviewShell title="Ah, little one. We meet again">
                <p role="alert" className={styles.error}>
                    This authorization link is invalid.
                </p>
            </ReviewShell>
        );
    }
    let state: 'ready' | 'unavailable' | 'empty' = 'unavailable';
    let signals: { signalId: string; name: string; category: string }[] = [];
    const response = await reviewWebFetch('/api/web/security/authorizations/' + requestId);
    try {
        if (response.ok) {
            const parsed = eligibleSchema.parse(await response.json());
            if (parsed.requestId !== requestId) throw new Error('Unexpected authorization scope');
            // Only the public names and immutable issued IDs are shown, never
            // source code, finding text, review notes or blocked payloads.
            signals = parsed.signals.map(({ signalId, name, category }) => ({ signalId, name, category }));
            state = signals.length ? 'ready' : 'empty';
        }
    } catch {
        state = 'unavailable';
    }
    return (
        <ReviewShell
            title="Ah, little one. We meet again"
            subtitle="Your Iron Bro is asking permission to submit findings in categories protected by your safeguard settings."
        >
            <section className={styles.panel}>
                <h2>What you are authorizing</h2>
                <p className={styles.hint}>
                    A safeguard controls whether a particular finding may be submitted to Iron Bro; it does not prevent
                    the agent from seeing your code locally. Choose which pending signal IDs in this issuance may be
                    reported. Approval expires in one hour and never applies to a different issuance or to every signal
                    in a category. Withholding an SEC result is exempt from the ordinary withheld-result restriction,
                    but withholding results in other categories can trigger the ordinary warning and 24-hour
                    restriction.
                </p>
                {error && (
                    <p role="alert" className={styles.error}>
                        The earlier authorization could not be completed. Your existing selection has not been
                        authorized. Please review the pending signals again.
                    </p>
                )}
                {state === 'unavailable' && (
                    <p role="alert" className={styles.error}>
                        This link is expired, belongs to another account, or cannot be verified. No authorization was
                        issued. Check the signed-in account or request a new link from the agent.
                    </p>
                )}
                {state === 'empty' && (
                    <p role="status">
                        There are no pending safeguarded checks for this issuance. They may already have been submitted,
                        or the review has expired. No authorization is necessary.
                    </p>
                )}
                {state === 'ready' && <SecurityAuthorization requestId={requestId} signals={signals} />}
            </section>
        </ReviewShell>
    );
}
