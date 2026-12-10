import type { ReactNode } from 'react';
import { AccountShell } from '../../account/_components/AccountShell';
import siteStyles from '../../page.module.css';
import styles from '../reviews.module.css';

export function ReviewShell({ children, title, subtitle }: { children: ReactNode; title: string; subtitle?: string }) {
    return (
        <AccountShell>
            <header className={styles.head}>
                <div>
                    <span className={siteStyles.kicker}>IRON BRO / CODE REVIEW</span>
                    <h1>{title}</h1>
                    {subtitle && <p>{subtitle}</p>}
                </div>
            </header>
            {children}
        </AccountShell>
    );
}
