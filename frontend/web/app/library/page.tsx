import type { Metadata } from 'next';
import { SiteFooter, SiteHeader } from '../_components/SiteChrome';
import { getSiteOrigin } from '../../seo/siteOrigin';
import { BookLibrary } from './BookLibrary';
import siteStyles from '../page.module.css';
import styles from './library.module.css';

export const metadata: Metadata = {
    title: 'Engineering Library — Iron Bro',
    description: 'Books behind Iron Bro engineering review signals and their curated sets.',
    ...(getSiteOrigin() ? { alternates: { canonical: '/library' } } : {}),
};

export default function LibraryPage() {
    return (
        <div className={siteStyles.site}>
            <SiteHeader />
            <main className={styles.main}>
                <div className={siteStyles.container}>
                    <header className={styles.intro}>
                        <span className={styles.eyebrow}>ENGINEERING INTELLIGENCE / LIBRARY</span>
                        <h1>
                            Engineering <span>Library.</span>
                        </h1>
                        <p>
                            Explore the books that inform the signal catalog, with their own curated code-review sets.
                        </p>
                    </header>
                    <BookLibrary />
                </div>
            </main>
            <SiteFooter />
        </div>
    );
}
