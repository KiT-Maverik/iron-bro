'use client';

import { Children, createContext, isValidElement, useContext, useId } from 'react';
import type { CSSProperties, KeyboardEvent, ReactElement, ReactNode } from 'react';

import styles from './TabPanel.module.css';

export type TabProps = {
    value: string;
    children: ReactNode;
    disabled?: boolean;
    className?: string;
};

type TabPanelProps<Value extends string> = {
    value: Value;
    onChange: (value: Value) => void;
    children: ReactNode;
    ariaLabel: string;
    /** Optional ID of the region controlled by these tabs. */
    panelId?: string;
    id?: string;
    className?: string;
};

type TabContextValue = {
    value: string;
    onChange: (value: string) => void;
    options: readonly TabProps[];
    id: string;
    panelId?: string;
};

const TabContext = createContext<TabContextValue | null>(null);

/**
 * A controlled, reusable tab strip. Place direct <Tab> children inside it.
 * The consumer owns the selected value and decides what content to display.
 */
export function TabPanel<Value extends string>({
    value,
    onChange,
    children,
    ariaLabel,
    panelId,
    id,
    className,
}: TabPanelProps<Value>) {
    const generatedId = useId();
    const tabId = id ?? generatedId;
    const tabs = Children.toArray(children).filter(
        (child): child is ReactElement<TabProps> => isValidElement<TabProps>(child) && child.type === Tab,
    );
    const options = tabs.map((tab) => tab.props);
    const activeIndex = options.findIndex((tab) => tab.value === value);

    const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
        if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
        if (!(event.target instanceof HTMLButtonElement) || event.target.getAttribute('role') !== 'tab') return;

        const enabled = Array.from(
            event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="tab"]:not(:disabled)'),
        );
        const focused = enabled.indexOf(event.target);
        if (focused === -1 || enabled.length === 0) return;

        event.preventDefault();
        const nextIndex =
            event.key === 'Home'
                ? 0
                : event.key === 'End'
                  ? enabled.length - 1
                  : (focused + (event.key === 'ArrowRight' ? 1 : -1) + enabled.length) % enabled.length;
        const next = enabled[nextIndex];
        next.focus();
        onChange(next.value as Value);
    };

    return (
        <TabContext.Provider
            value={{
                value,
                onChange: (next) => onChange(next as Value),
                options,
                id: tabId,
                panelId,
            }}
        >
            <div
                id={tabId}
                role="tablist"
                aria-label={ariaLabel}
                className={[styles.tabs, className].filter(Boolean).join(' ')}
                style={
                    {
                        '--tabs-count': options.length,
                        '--active-index': activeIndex,
                    } as CSSProperties
                }
                onKeyDown={handleKeyDown}
            >
                {tabs}
                {activeIndex >= 0 && <span className={styles.indicator} aria-hidden="true" />}
            </div>
        </TabContext.Provider>
    );
}

export function Tab({ value, children, disabled = false, className }: TabProps) {
    const context = useContext(TabContext);
    if (!context) throw new Error('Tab must be used inside TabPanel');

    const index = context.options.findIndex((tab) => tab.value === value);
    const selected = context.value === value;
    return (
        <button
            id={`${context.id}-tab-${index}`}
            type="button"
            role="tab"
            value={value}
            aria-selected={selected}
            aria-controls={context.panelId}
            disabled={disabled}
            tabIndex={selected ? 0 : -1}
            className={[styles.tab, className].filter(Boolean).join(' ')}
            onClick={() => context.onChange(value)}
        >
            {children}
        </button>
    );
}
