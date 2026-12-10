import type { ReactNode } from 'react';
import styles from './Chip.module.css';

export type ChipVariant = 'standard' | 'highlighted';
export type ChipTone = 'free' | 'premium' | 'positive' | 'neutral';

/** Reusable, non-interactive status chip. Color conveys tone; text conveys the actual status. */
export function Chip({
    children,
    variant = 'standard',
    tone = 'neutral',
    className,
}: {
    children: ReactNode;
    variant?: ChipVariant;
    tone?: ChipTone;
    className?: string;
}) {
    return (
        <span
            className={[styles.chip, styles[variant], styles[tone], className].filter(Boolean).join(' ')}
            data-variant={variant}
            data-tone={tone}
        >
            {children}
        </span>
    );
}
