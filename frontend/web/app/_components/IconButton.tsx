import type { ReactNode } from 'react';
import { Button, type ButtonProps } from './Button';
import styles from './IconButton.module.css';

export type IconButtonProps = Omit<ButtonProps, 'children' | 'aria-label'> & {
    /** An inline SVG or icon component. */
    icon: ReactNode;
    /** Optional icon shown on hover or keyboard focus. */
    hoverIcon?: ReactNode;
    /** Required accessible name for this icon-only control. */
    label: string;
};

/** Icon-only Button: inherits native button, async loading, disabled and focus behavior. */
export function IconButton({
    icon,
    hoverIcon,
    label,
    title,
    size = 'md',
    className,
    ...buttonProps
}: IconButtonProps) {
    return (
        <Button
            {...buttonProps}
            size={size}
            className={[styles.iconButton, styles[size], className].filter(Boolean).join(' ')}
            aria-label={label}
            title={title ?? label}
        >
            <span className={styles.icons} aria-hidden="true">
                <span
                    className={[styles.defaultIcon, hoverIcon && styles.hasHoverIcon].filter(Boolean).join(' ')}
                    data-icon-state="default"
                >
                    {icon}
                </span>
                {hoverIcon && (
                    <span className={styles.hoverIcon} data-icon-state="hover">
                        {hoverIcon}
                    </span>
                )}
            </span>
        </Button>
    );
}
