'use client';

import type { UseCaseAccess } from '../../content/useCasesFilter';
import styles from './UseCaseAccessTabs.module.css';

const tabs: { value: UseCaseAccess; label: string }[] = [
    { value: 'all', label: 'All' },
    { value: 'free', label: 'Free' },
    { value: 'premium', label: 'Premium' },
];

type UseCaseAccessTabsProps = {
    value: UseCaseAccess;
    onChange: (value: UseCaseAccess) => void;
};

export function UseCaseAccessTabs({ value, onChange }: UseCaseAccessTabsProps) {
    return (
        <div className={styles.tabs} data-active={value} role="group" aria-label="Filter recipes by access">
            {tabs.map((tab) => (
                <button
                    key={tab.value}
                    type="button"
                    className={styles.tab}
                    aria-pressed={value === tab.value}
                    onClick={() => onChange(tab.value)}
                >
                    {tab.label}
                </button>
            ))}
            <span className={styles.tabIndicator} aria-hidden="true" />
        </div>
    );
}
