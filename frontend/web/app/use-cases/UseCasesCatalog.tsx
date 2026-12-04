'use client';

import { useState } from 'react';

import { useCasesContent } from '../../content/useCases.content';
import { filterUseCasesByAccess, type UseCaseAccess } from '../../content/useCasesFilter';
import shared from '../page.module.css';
import { UseCaseAccessTabs } from './UseCaseAccessTabs';
import { UseCaseItem } from './UseCaseItem';
import styles from './page.module.css';

export function UseCasesCatalog() {
    const [activeTab, setActiveTab] = useState<UseCaseAccess>('all');
    const content = useCasesContent;
    const visibleItems = filterUseCasesByAccess(content.items, activeTab);

    return (
        <section className={styles.collection} aria-label="Ways to use Iron Bro">
            <div className={shared.container}>
                <UseCaseAccessTabs value={activeTab} onChange={setActiveTab} />
                <p className={styles.srOnly} role="status">
                    Showing {visibleItems.length} {activeTab === 'all' ? 'total' : activeTab} recipes.
                </p>
                <div className={styles.cards}>
                    {visibleItems.map((item) => (
                        <UseCaseItem key={item.id} item={item} />
                    ))}
                </div>

                <aside className={styles.finale} aria-label="More ways to use Iron Bro">
                    <span>{content.finale.eyebrow}</span>
                    <h2>{content.finale.title}</h2>
                    <p>{content.finale.description}</p>
                </aside>
                <div className={styles.action}>
                    <a href={content.action.href}>
                        {content.action.label} <span aria-hidden="true">↗</span>
                    </a>
                </div>
            </div>
        </section>
    );
}
