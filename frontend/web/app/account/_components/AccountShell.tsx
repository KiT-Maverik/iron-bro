import type { ReactNode } from 'react';
import { SiteFooter, SiteHeader } from '../../_components/SiteChrome';
import siteStyles from '../../page.module.css';
import { AccountNav } from './AccountNav';
import styles from '../account.module.css';

/** Shared visual shell. The account route enforces human ownership separately. */
export function AccountShell({ children, wide = false }: { children: ReactNode; wide?: boolean }) {
    return (
        <div className={siteStyles.site}>
            <SiteHeader />
            <main className={styles.main}>
                <div className={`${siteStyles.container} ${wide ? styles.wideContainer : ''}`}>>
                    <div className={styles.layout}>
                        <AccountNav />
                        <div className={styles.content}>{children}</div>
                    </div>
                </div>
            </main>
            <SiteFooter />
        </div>
    );
}
