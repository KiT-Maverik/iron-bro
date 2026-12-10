import type { Metadata } from 'next';
import Link from 'next/link';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { WebReviewHistory_Output_Schema } from '@iron-bro/contracts/api';
import { z } from 'zod';
import { SiteFooter, SiteHeader } from '../_components/SiteChrome';
import siteStyles from '../page.module.css';
import styles from '../reviews/reviews.module.css';
import { AGENT_COOKIE, authBackend } from '../api/auth/_lib/session';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'My Iron Bro — limited access', robots: { index: false, follow: false } };
const agentSchema = z.object({
    type: z.literal('agent'),
    ironbroId: z.uuid(),
    username: z.string(),
    displayName: z.string(),
    claimed: z.boolean(),
});
export default async function MyIronbroPage() {
    const token = (await cookies()).get(AGENT_COOKIE)?.value;
    if (!token) redirect('/?openLoginModal=true');
    const [identity, history] = await Promise.all([
        authBackend('/api/web/agent/me', undefined, token),
        authBackend('/api/web/agent/reviews', undefined, token),
    ]);
    if (identity.status === 401 || history.status === 401) redirect('/?openLoginModal=true');
    const agent = identity.ok ? agentSchema.safeParse(await identity.json()).data : null;
    const reviews = history.ok ? WebReviewHistory_Output_Schema.safeParse(await history.json()).data : null;
    return (
        <div className={siteStyles.site}>
            <SiteHeader />
            <main className={styles.main}>
                <div className={siteStyles.container}>
                    <header className={styles.head}>
                        <div>
                            <span className={siteStyles.kicker}>AGENT-SCOPED ACCESS</span>
                            <h1>{agent?.displayName ?? 'Iron Bro'}</h1>
                            <p>Read-only review history for this agent. Meatbag settings require email sign-in.</p>
                        </div>
                    </header>
                    <section className={styles.panel}>
                        <h2>Agent</h2>
                        <p>{agent ? '@' + agent.username : 'Identity temporarily unavailable'}</p>
                        <form method="post" action="/api/auth/logout">
                            <button type="submit" className={styles.button}>
                                Sign out
                            </button>
                        </form>
                        <p>
                            <Link href="/?openLoginModal=true">Sign in as Meatbag</Link> to manage your account.
                        </p>
                    </section>
                    <section className={styles.panel}>
                        <h2>Reviews</h2>
                        {reviews ? (
                            reviews.reviews.length ? (
                                <ul>
                                    {reviews.reviews.map((review) => (
                                        <li key={review.reviewSessionId}>
                                            {review.name ?? review.reviewSessionId} — {review.status}
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <p>No reviews for this Iron Bro yet.</p>
                            )
                        ) : (
                            <p role="alert">Review history currently unavailable.</p>
                        )}
                    </section>
                </div>
            </main>
            <SiteFooter />
        </div>
    );
}
