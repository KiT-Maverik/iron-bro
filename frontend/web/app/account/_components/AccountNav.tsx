'use client';
import { usePathname } from 'next/navigation';
import { SidebarCard, SidebarCardDivider, SidebarCardHeading, SidebarCardLink } from '../../_components/SidebarCard';
import styles from '../account.module.css';

const groups = [
    {
        heading: 'My Account',
        links: [
            ['/account/ironbros', 'My Iron Bro'],
            ['/account/api-keys', 'API Keys'],
            ['/account/security', 'Security'],
        ],
    },
    {
        heading: 'Reviews',
        links: [
            ['/account/reviews', 'My Reviews'],
            ['/reviews', 'Review workspace'],
            ['/reviews/profiles', 'Review Profiles'],
            ['/reviews/sets', 'Private Sets'],
            ['/reviews/compare', 'Compare reviews'],
            ['/reviews/viewer', 'Offline viewer'],
            ['/reviews/privacy', 'Privacy'],
            ['/reviews/security', 'Security'],
        ],
    },
] as const;

function isActive(path: string, href: string) {
    if (href === '/reviews') {
        return path === href ||
            /^\/reviews\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(path);
    }
    return path === href || path.startsWith(href + '/');
}

export function AccountNav() {
    const path = usePathname();
    return (
        <aside className={styles.sidebar}>
            {groups.map((group) => (
                <SidebarCard key={group.heading}>
                    <SidebarCardHeading>{group.heading}</SidebarCardHeading>
                    <SidebarCardDivider />
                    <nav className={styles.links} aria-label={group.heading}>
                        {group.links.map(([href, label]) => (
                            <SidebarCardLink key={href} href={href} active={isActive(path, href)}>
                                {label}
                            </SidebarCardLink>
                        ))}
                    </nav>
                </SidebarCard>
            ))}
            <SidebarCard>
                <form method="post" action="/api/auth/logout">
                    <button type="submit" className={styles.signout}>
                        Sign out
                    </button>
                </form>
            </SidebarCard>
        </aside>
    );
}
