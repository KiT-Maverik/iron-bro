import type { Metadata } from 'next';
import { SiteFooter, SiteHeader } from '../_components/SiteChrome';
import { SignalSetsList } from './SignalSetsList';
import siteStyles from '../page.module.css';
import styles from '../signals/signals.module.css';

export const metadata: Metadata = {
    title: 'Signal sets — Iron Bro',
    description: 'Explore curated cross-category collections of code review signals.',
};

export default function SetsPage() {
    return (
        <div className={siteStyles.site}>
            <SiteHeader />
            <main className={styles.main}>
                <div className={siteStyles.container}>
                    <header className={styles.intro}>
                        <span className={styles.eyebrow}>ENGINEERING INTELLIGENCE / SIGNAL SETS</span>
                        <h1>
                            Curated <span style={{ color: '#c2fa89' }}>signal sets.</span>
                        </h1>
                        <p>
                            Browse themed selections from the catalog—books, refactoring techniques, design patterns or
                            industry research. Sets span multiple engineering domains.
                        </p>
                    </header>
                    <SignalSetsList />
                </div>
            </main>
            <SiteFooter />
        </div>
    );
}
