'use client';
import { usePathname } from 'next/navigation';
import { SidebarCard, SidebarCardDivider, SidebarCardHeading, SidebarCardLink } from '../../_components/SidebarCard';
import styles from '../account.module.css';
import { Button } from '../../_components/Button';
import { GreenDot } from '../../_components/GreenDot';
import { useSuperuser } from './SuperuserProvider';

const links = [
    ['/account', 'Overview'],
    ['/account/my-iron-bro', 'My Iron Bro'],
    ['/account/reviews', 'My Reviews'],
    ['/reviews', 'Review workspace'],
    ['/reviews/privacy', 'Review privacy'],
    ['/reviews/security', 'Review safeguards'],
    ['/account/api-keys', 'API Keys'],
    ['/account/security', 'Security'],
] as const;

export function AccountNav() {
    const path = usePathname();
    const { elevated, previewActive } = useSuperuser();
    return (
        <aside className={styles.sidebar}>
            <SidebarCard>
                <SidebarCardHeading>
                    <span className={styles.accountHeadingRow}>
                        <GreenDot visible={false} />
                        My Account
                        <GreenDot visible={elevated || previewActive} />
                    </span>
                </SidebarCardHeading>
                <SidebarCardDivider />
                <nav className={styles.links} aria-label="Meatbag account">
                    {links.map(([href, label]) => (
                        <SidebarCardLink key={href} href={href} active={path === href || (href !== '/account' && path.startsWith(href + '/'))}>
                            {label}
                        </SidebarCardLink>
                    ))}
                </nav>
                <SidebarCardDivider />
                <form method="post" action="/api/auth/logout">
                    <Button variant="ghost" type="submit" className={styles.signout}>
                        Sign out
                    </Button>
                </form>
            </SidebarCard>
        </aside>
    );
}
