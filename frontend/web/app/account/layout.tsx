import type { ReactNode } from 'react';
import type { Metadata } from 'next';
import { SiteFooter, SiteHeader } from '../_components/SiteChrome';
import siteStyles from '../page.module.css';
import { AccountNav } from './_components/AccountNav';
import { SuperuserProvider } from './_components/SuperuserProvider';
import { getOwner, ownerData, accountAccessSchema } from './_lib/server';
import styles from './account.module.css';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'My Account — Iron Bro', robots: { index: false, follow: false } };
export default async function AccountLayout({ children }: { children: ReactNode }) {
    // Enforce the human-only boundary at the route shell, not only inside fetches.
    // A limited ibagent_ cookie does not pass this check.
    await getOwner();
    const access = await ownerData('access', accountAccessSchema);
    return (
        <SuperuserProvider initial={access}>
            <div className={siteStyles.site}>
            <SiteHeader />
            <main className={styles.main}>
                <div className={siteStyles.container}>
                    <div className={styles.layout}>
                        <AccountNav />
                        <div className={styles.content}>{children}</div>
                    </div>
                </div>
            </main>
            <SiteFooter />
            </div>
        </SuperuserProvider>
    );
}
