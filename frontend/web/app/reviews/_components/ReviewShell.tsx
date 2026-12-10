import type { ReactNode } from 'react';
import Link from 'next/link';
import { SiteFooter, SiteHeader } from '../../_components/SiteChrome';
import siteStyles from '../../page.module.css';
import styles from '../reviews.module.css';
import { Button } from '../../_components/Button';

export function ReviewShell({ children, title, subtitle }: { children: ReactNode; title: string; subtitle?: string }) {
    return (
        <div className={siteStyles.site}>
            <SiteHeader />
            <main className={styles.main}>
                <div className={siteStyles.container}>
                    <header className={styles.head}>
                        <div>
                            <span className={siteStyles.kicker}>IRON BRO / CODE REVIEW</span>
                            <h1>{title}</h1>
                            {subtitle && <p>{subtitle}</p>}
                        </div>
                        <form method="POST" action="/api/auth/logout">
                            <Button type="submit" variant="secondary">
                                Sign out
                            </Button>
                        </form>
                    </header>
                    <nav aria-label="Review dashboard" className={styles.nav}>
                        <Link href="/account">My Account</Link>
                        <Link href="/reviews">My Reviews</Link>
                        <Link href="/reviews/profiles">Review Profiles</Link>
                        <Link href="/reviews/sets">Private Sets</Link>
                        <Link href="/reviews/compare">Compare reviews</Link>
                        <Link href="/reviews/viewer">Offline JSON viewer</Link>
                        <Link href="/reviews/privacy">Privacy</Link>
                        <Link href="/reviews/security">Security</Link>
                    </nav>
                    {children}
                </div>
            </main>
            <SiteFooter />
        </div>
    );
}
