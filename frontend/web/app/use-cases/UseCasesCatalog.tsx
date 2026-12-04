'use client';

import { useState } from 'react';

import { useCasesContent } from '../../content/useCases.content';
import shared from '../page.module.css';
import styles from './page.module.css';

type AccessTab = 'all' | 'free' | 'premium';

const tabs: { value: AccessTab; label: string }[] = [
    { value: 'all', label: 'All' },
    { value: 'free', label: 'Free' },
    { value: 'premium', label: 'Premium' },
];

export function UseCasesCatalog() {
    const [activeTab, setActiveTab] = useState<AccessTab>('all');
    const content = useCasesContent;
    const visibleItems = content.items.filter(
        (item) => activeTab === 'all' || item.requiresPremium === (activeTab === 'premium'),
    );

    return (
        <section className={styles.collection} aria-label="Ways to use Iron Bro">
            <div className={styles.tabs} data-active={activeTab} role="group" aria-label="Filter recipes by access">
                {tabs.map((tab) => (
                    <button
                        key={tab.value}
                        type="button"
                        className={styles.tab}
                        aria-pressed={activeTab === tab.value}
                        onClick={() => setActiveTab(tab.value)}
                    >
                        {tab.label}
                    </button>
                ))}
                <span className={styles.tabIndicator} aria-hidden="true" />
            </div>
            <div className={shared.container}>
                <p className={styles.srOnly} role="status">
                    Showing {visibleItems.length} {activeTab === 'all' ? 'total' : activeTab} recipes.
                </p>
                        <div className={styles.cards}>
                            {visibleItems.map((item) =>
                                'steps' in item ? (
                                    <article className={styles.algorithm} id={item.id} key={item.id}>
                                        <div className={styles.algorithmHeader}>
                                            <span className={styles.index}>{item.index}</span>
                                            {activeTab === 'all' && <span className={styles.tierFree}>FREE</span>}
                                            <h2>{item.title}</h2>
                                        </div>
                                        <div className={styles.algorithmSteps}>
                                            {item.steps.map((step) => (
                                                <section className={styles.algorithmStep} key={step.number}>
                                                    <span className={styles.algorithmNumber}>{step.number}</span>
                                                    <h3>{step.title}</h3>
                                                    {step.paragraphs.map((paragraph, index) => (
                                                        <p key={index}>
                                                            {paragraph.split('`withheld`').map((part, partIndex) => (
                                                                <span key={partIndex}>
                                                                    {partIndex > 0 && (
                                                                        <code className={styles.algorithmCode}>
                                                                            withheld
                                                                        </code>
                                                                    )}
                                                                    {part}
                                                                </span>
                                                            ))}
                                                        </p>
                                                    ))}
                                                </section>
                                            ))}
                                        </div>
                                        <div className={styles.algorithmOutro}>
                                            <h3>{item.outro.headline}</h3>
                                            {item.outro.paragraphs.map((paragraph, index) => (
                                                <p key={index}>{paragraph}</p>
                                            ))}
                                        </div>
                                    </article>
                                ) : (
                                    <article className={styles.card} id={item.id} key={item.id}>
                                        <div className={styles.cardHeader}>
                                            <span className={styles.index}>{item.index}</span>
                                            <div>
                                                <div className={styles.cardTitleRow}>
                                                    <h2>{item.title}</h2>
                                                    {activeTab === 'all' && (
                                                        <span
                                                            className={
                                                                item.requiresPremium ? styles.tierPremium : styles.tierFree
                                                            }
                                                        >
                                                            {item.requiresPremium ? 'PREMIUM' : 'FREE'}
                                                        </span>
                                                    )}
                                                    {'availability' in item && item.availability === 'planned' && (
                                                        <span className={styles.tierPlanned}>PLANNED</span>
                                                    )}
                                                </div>
                                                <p className={styles.hook}>{item.hook}</p>
                                            </div>
                                        </div>
                                        <div className={styles.details}>
                                            <div>
                                                <h3>The problem</h3>
                                                <p>{item.challenge}</p>
                                            </div>
                                            <div>
                                                <h3>The Iron Bro move</h3>
                                                <p>{item.approach}</p>
                                            </div>
                                        </div>
                                        <p className={styles.payoff}>{item.value}</p>
                                    </article>
                                ),
                            )}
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
