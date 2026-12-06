import type { ReactNode } from 'react';
import { SiteFooter, SiteHeader } from '../_components/SiteChrome';
import siteStyles from '../page.module.css';
import styles from './benchmarks.module.css';

export default function BenchmarksLayout({ children }: { children: ReactNode }) {
    return (
        <div className={siteStyles.site}>
            <SiteHeader />
            <main className={styles.main}>
                <div className={siteStyles.container}>{children}</div>
            </main>
            <SiteFooter />
        </div>
    );
}
