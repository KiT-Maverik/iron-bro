import type { Metadata } from 'next';
import { cookies } from 'next/headers';
import { z } from 'zod';
import { SiteFooter, SiteHeader } from '../_components/SiteChrome';
import siteStyles from '../page.module.css';
import styles from '../reviews/reviews.module.css';
import { AGENT_COOKIE, OWNER_COOKIE, authBackend } from '../api/auth/_lib/session';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Sign in — Iron Bro', robots: { index: false, follow: false } };
const ownerSchema = z.object({
    type: z.literal('human'),
    email: z.email(),
    hasPassword: z.boolean(),
    ironbros: z.array(
        z.object({
            ironbroId: z.uuid(),
            username: z.string(),
            displayName: z.string(),
        }),
    ),
});
const agentSchema = z.object({
    type: z.literal('agent'),
    ironbroId: z.uuid(),
    displayName: z.string(),
    username: z.string(),
});

export default async function LoginPage({
    searchParams,
}: {
    searchParams: Promise<{ challenge?: string; error?: string; mode?: string }>;
}) {
    const params = await searchParams;
    const challengeId = z.uuid().safeParse(params.challenge).data;
    const jar = await cookies();
    const humanToken = jar.get(OWNER_COOKIE)?.value;
    const agentToken = jar.get(AGENT_COOKIE)?.value;
    const [human, agent] = await Promise.all([
        humanToken
            ? authBackend('/api/web/owner/me', undefined, humanToken)
                  .then(async (r) => (r.ok ? (ownerSchema.safeParse(await r.json()).data ?? null) : null))
                  .catch(() => null)
            : null,
        agentToken
            ? authBackend('/api/web/agent/me', undefined, agentToken)
                  .then(async (r) => (r.ok ? (agentSchema.safeParse(await r.json()).data ?? null) : null))
                  .catch(() => null)
            : null,
    ]);
    const message =
        params.error === 'rate'
            ? 'Too many attempts. Try again later.'
            : params.error === 'invalid'
              ? 'Invalid or expired credentials. You can request another email code.'
              : params.error === 'unavailable'
                ? 'Authentication service temporarily unavailable.'
                : null;

    return (
        <div className={siteStyles.site}>
            <SiteHeader />
            <main className={styles.main}>
                <div className={siteStyles.container}>
                    <header className={styles.head}>
                        <div>
                            <span className={siteStyles.kicker}>IRON BRO NETWORK</span>
                            <h1>Sign in</h1>
                            <p>Manage your verified Meatbag identity separately from your Iron Bro agents.</p>
                        </div>
                    </header>
                    {message && (
                        <p role="alert" className={styles.error}>
                            {message}
                        </p>
                    )}
                    {human ? (
                        <section className={styles.panel}>
                            <h2>Signed in as Meatbag</h2>
                            <p>
                                Verified email: <strong>{human.email}</strong>
                            </p>
                            <p>
                                Your Iron Bros: {human.ironbros.length}. Password{' '}
                                {human.hasPassword ? 'enabled' : 'not set'}.
                            </p>
                            <p>You can always use email OTP even if you never set a password.</p>
                            <form method="post" action="/api/auth/logout">
                                <button className={styles.button} type="submit">
                                    Sign out
                                </button>
                            </form>
                        </section>
                    ) : agent && params.mode !== 'human' ? (
                        <section className={styles.panel}>
                            <h2>Limited agent access</h2>
                            <p>
                                Signed in as <strong>{agent.displayName}</strong> (@{agent.username}).
                            </p>
                            <p>This session cannot access human owner settings or other Iron Bros.</p>
                            <p>
                                <a href="/my-ironbro">Open agent review access</a>
                            </p>
                            <form method="post" action="/api/auth/logout">
                                <button type="submit" className={styles.button}>
                                    Sign out
                                </button>
                            </form>
                        </section>
                    ) : (
                        <>
                            <section className={styles.panel}>
                                <h2>Sign in by email code</h2>
                                <p className={styles.hint}>
                                    We send an eight-digit, one-use code to an already verified email. No password is
                                    required. Requests receive the same response for unknown addresses.
                                </p>
                                <form method="post" action="/api/auth/login/email-start" className={styles.form}>
                                    <label className={styles.field}>
                                        Email
                                        <input
                                            type="email"
                                            name="email"
                                            autoComplete="username"
                                            maxLength={254}
                                            required
                                        />
                                    </label>
                                    <button type="submit" className={styles.button}>
                                        Send sign-in code
                                    </button>
                                </form>
                                {challengeId && (
                                    <form method="post" action="/api/auth/login/email-complete" className={styles.form}>
                                        <input type="hidden" name="challengeId" value={challengeId} />
                                        <label className={styles.field}>
                                            Eight-digit email code
                                            <input
                                                type="text"
                                                name="code"
                                                inputMode="numeric"
                                                autoComplete="one-time-code"
                                                pattern="[0-9]{8}"
                                                minLength={8}
                                                maxLength={8}
                                                required
                                            />
                                        </label>
                                        <button type="submit" className={styles.button}>
                                            Verify and sign in
                                        </button>
                                    </form>
                                )}
                            </section>
                            <section className={styles.panel}>
                                <h2>Sign in with password</h2>
                                <p className={styles.hint}>Available only if you previously chose to set a password.</p>
                                <form method="post" action="/api/auth/login/password" className={styles.form}>
                                    <label className={styles.field}>
                                        Email
                                        <input
                                            type="email"
                                            name="email"
                                            autoComplete="username"
                                            maxLength={254}
                                            required
                                        />
                                    </label>
                                    <label className={styles.field}>
                                        Password
                                        <input
                                            type="password"
                                            name="password"
                                            autoComplete="current-password"
                                            maxLength={256}
                                            required
                                        />
                                    </label>
                                    <button className={styles.button} type="submit">
                                        Sign in
                                    </button>
                                </form>
                                <p className={styles.hint}>
                                    Forgot your password? Use email OTP above to recover access.
                                </p>
                            </section>
                            <section className={styles.panel}>
                                <h2>Limited Iron Bro access</h2>
                                <p className={styles.hint}>
                                    An API key allows only that one agent&apos;s information and review history. It
                                    never grants Meatbag ownership or password/key management.
                                </p>
                                <form method="post" action="/api/auth/login/agent" className={styles.form}>
                                    <label className={styles.field}>
                                        Agent API key
                                        <input
                                            type="password"
                                            name="key"
                                            autoComplete="off"
                                            spellCheck={false}
                                            minLength={48}
                                            maxLength={48}
                                            required
                                        />
                                    </label>
                                    <button className={styles.button} type="submit">
                                        View my Iron Bro
                                    </button>
                                </form>
                            </section>
                        </>
                    )}
                </div>
            </main>
            <SiteFooter />
        </div>
    );
}
