import { Button } from '../../_components/Button';
import type { Metadata } from 'next';
import { z } from 'zod';

export const metadata: Metadata = {
    title: 'Permanently anonymize a closed Iron Bro review',
    robots: { index: false, follow: false },
    referrer: 'no-referrer',
};

export default async function AnonymizeReviewPage({
    searchParams,
}: {
    searchParams: Promise<{ reviewSessionId?: string }>;
}) {
    const { reviewSessionId } = await searchParams;
    const valid = z.uuid().safeParse(reviewSessionId);
    return (
        <main style={{ maxWidth: 680, margin: '70px auto', padding: 24 }}>
            <h1>Irreversibly anonymize a closed review</h1>
            <p>
                This removes your session, original check history, share links and CI access from the live service. Only
                limited categorical signal analytics remain, with no session or account link. It cannot be undone.
                Protected backups may retain originals until their separate expiry.
            </p>
            {!valid.success ? (
                <p>Open the page with your reviewSessionId in the URL.</p>
            ) : (
                <form method="post" action="/api/reviews/step-up/start">
                    <input type="hidden" name="kind" value="review-anonymize" />
                    <input type="hidden" name="reviewSessionId" value={valid.data} />
                    <Button type="submit">Send one-time email confirmation to the verified owner</Button>
                </form>
            )}
        </main>
    );
}
