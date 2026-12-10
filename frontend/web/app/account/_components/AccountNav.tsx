'use client';
import { usePathname } from 'next/navigation';
import { SidebarCard, SidebarCardDivider, SidebarCardHeading, SidebarCardLink } from '../../_components/SidebarCard';
import styles from '../account.module.css';
import { Button } from '../../_components/Button';

const links = [
    ['/account/ironbros', 'My Iron Bro'],
    ['/account/reviews', 'My Reviews'],
    ['/reviews', 'Review workspace'],
    ['/reviews/privacy', 'Review privacy'],
    ['/reviews/security', 'Review safeguards'],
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
                            active={path === href || path.startsWith(href + '/')}
                        >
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
