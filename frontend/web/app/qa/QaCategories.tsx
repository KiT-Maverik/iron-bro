import { qaContent } from '../../content/qa.content';
import {
    SidebarCard,
    SidebarCardDivider,
    SidebarCardFilterOption,
    SidebarCardHeading,
} from '../_components/SidebarCard';
import styles from './qa.module.css';

/** URL-backed category navigation: clicking the current category clears the filter. */
export function QaCategories({ selectedCategoryId }: { selectedCategoryId?: string }) {
    return (
        <aside aria-label="Question categories">
            <SidebarCard>
                <SidebarCardHeading>Categories</SidebarCardHeading>
                <SidebarCardDivider />
                <nav className={styles.categoryLinks} aria-label="Question categories">
                    {qaContent.categories.map((category) => {
                        const active = category.id === selectedCategoryId;
                        return (
                            <SidebarCardFilterOption
                                key={category.id}
                                active={active}
                                href={active ? '/qa' : `/qa?category=${encodeURIComponent(category.id)}`}
                            >
                                {category.label}
                            </SidebarCardFilterOption>
                        );
                    })}
                </nav>
            </SidebarCard>
        </aside>
    );
}
