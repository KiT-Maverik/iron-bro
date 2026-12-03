import type { Metadata } from 'next';
import { SiteFooter, SiteHeader } from '../../_components/SiteChrome';
import siteStyles from '../../page.module.css';
import styles from '../reviews.module.css';

export const metadata: Metadata = {
    title: 'Sign in — Iron Bro reviews',
    robots: { index: false, follow: false },
};

export default async function ReviewLoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
    const { error } = await searchParams;
    return (
        <div className={siteStyles.site}>
            <SiteHeader />
            <main className={styles.main}>
                <div className={siteStyles.container}>
                    <header className={styles.head}>
                        <div>
                            <span className={siteStyles.kicker}>REVIEW DASHBOARD</span>
                            <h1>Sign in to reviews</h1>
                            <p>Sign in using the Iron Bro MCP connection already associated with your account.</p>
                        </div>
                    </header>
                    <section className={styles.panel}>
                        <h2>One-time MCP sign-in code</h2>
                        <p className={styles.hint}>
                            In your connected Iron Bro MCP client, call <code>create_web_login_code</code>. Enter the
                            returned code below within ten minutes. It can be used once. Never send it in a URL or
                            publish it in a repository.
                        </p>
                        <form method="POST" action="/api/reviews/login" className={styles.form}>
                            <label className={styles.field}>
                                One-time login code
                                <input
                                    name="code"
                                    type="password"
                                    required
                                    autoComplete="off"
                                    spellCheck={false}
                                    placeholder="iblogin_..."
                                    minLength={72}
                                    maxLength={72}
                                />
                            </label>
                            {error && (
                                <p role="alert" className={styles.error}>
                                    {error === 'unavailable'
                                        ? 'Sign-in service unavailable.'
                                        : 'Invalid, reused or expired code.'}
                                </p>
                            )}
                            <button type="submit" className={styles.button}>
                                Sign in securely
                            </button>
                        </form>
                    </section>
                </div>
            </main>
            <SiteFooter />
        </div>
    );
}
