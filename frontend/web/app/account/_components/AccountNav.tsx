'use client';
import { usePathname } from 'next/navigation';
import { useQuery } from '@tanstack/react-query';
import { NewsStatus_Schema } from '@iron-bro/contracts/api';
import { newsStatusQueryKey } from '../_lib/newsStatusQueryKey';
import { SidebarCard, SidebarCardDivider, SidebarCardHeading, SidebarCardLink } from '../../_components/SidebarCard';
import { Button } from '../../_components/Button';
import { GreenDot } from '../../_components/GreenDot';
import { useSuperuserAccess } from './useSuperuserAccess';
import styles from '../account.module.css';

const groups = [
    {
        heading: 'My Account',
        links: [
            ['/account', 'Overview'],
            ['/account/my-iron-bro', 'My Iron Bro'],
            ['/reviews/sets', 'Signal Sets'],
            ['/account/security', 'Security'],
            ['/account/news', 'News'],
        ],
    },
    {
        heading: 'Reviews',
        links: [
            ['/account/reviews', 'My Reviews'],
            ['/reviews/profiles', 'Review Profiles'],
            ['/reviews/compare', 'Compare reviews'],
            ['/reviews/viewer', 'Offline viewer'],
            ['/reviews/security', 'Privacy and Security'],
        ],
    },
] as const;

function isActive(path: string, href: string) {
    if (href === '/account') return path === href;
    if (href === '/account/reviews' && /^\/reviews\/[0-9a-f-]{36}$/i.test(path)) return true;
    return path === href || path.startsWith(href + '/');
}

export function AccountNav() {
    const path = usePathname();
    const { elevated } = useSuperuserAccess();
    const { data: newsStatus } = useQuery({
        queryKey: newsStatusQueryKey,
        queryFn: async () => {
            const response = await fetch('/api/account/news-status', { cache: 'no-store' });
            if (!response.ok) throw new Error('News status unavailable');
            return NewsStatus_Schema.parse(await response.json());
        },
        staleTime: 30_000,
        retry: 1,
        refetchOnWindowFocus: true,
    });
    return (
        <aside className={styles.sidebar}>
            {groups.map((group) => (
                <SidebarCard key={group.heading}>
                    <SidebarCardHeading>
                        {group.heading === 'My Account' ? (
                            <span className={styles.accountHeadingRow}>
                                <GreenDot visible={false} />
                                My Account
                                <GreenDot visible={elevated} />
                            </span>
                        ) : (
                            group.heading
                        )}
                    </SidebarCardHeading>
                    <SidebarCardDivider />
                    <nav className={styles.links} aria-label={group.heading}>
                        {group.links.map(([href, label]) => (
                            <SidebarCardLink
                                key={href}
                                href={href}
                                active={isActive(path, href)}
                                notification={href === '/account/news' && Boolean(newsStatus?.hasUnread)}
                            >
                                {label}
                            </SidebarCardLink>
                        ))}
                    </nav>
                </SidebarCard>
            ))}
            <SidebarCard>
                <form method="post" action="/api/auth/logout">
                    <Button type="submit" variant="ghost" className={styles.signout}>
                        Sign out
                    </Button>
                </form>
            </SidebarCard>
        </aside>
    );
}
