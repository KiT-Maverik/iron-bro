'use client';
import { usePathname } from 'next/navigation';
import { SidebarCard, SidebarCardDivider, SidebarCardHeading, SidebarCardLink } from '../../_components/SidebarCard';
import styles from '../account.module.css';

const links = [
    ['/account', 'Overview'],
    ['/account/ironbros', 'My Iron Bros'],
    ['/account/reviews', 'My Reviews'],
    ['/account/api-keys', 'API Keys'],
    ['/account/security', 'Security'],
] as const;

export function AccountNav() {
    const path = usePathname();
    return (
        <aside className={styles.sidebar}>
            <SidebarCard>
                <SidebarCardHeading>My Account</SidebarCardHeading>
                <SidebarCardDivider />
                <nav className={styles.links} aria-label="Meatbag account">
                    {links.map(([href, label]) => (
                        <SidebarCardLink
                            key={href}
                            href={href}
                            active={href === '/account' ? path === href : path === href || path.startsWith(href + '/')}
                        >
                            {label}
                        </SidebarCardLink>
                    ))}
                </nav>
                <SidebarCardDivider />
                <form method="post" action="/api/auth/logout">
                    <button type="submit" className={styles.signout}>
                        Sign out
                    </button>
                </form>
            </SidebarCard>
        </aside>
    );
}
