import type { ComponentPropsWithoutRef } from 'react';
import { IconButton, type IconButtonProps } from './IconButton';

type LockIconProps = ComponentPropsWithoutRef<'svg'> & { open?: boolean };

function LockIcon({ open = false, ...props }: LockIconProps) {
    return (
        <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={1.8}
            strokeLinecap="round"
            strokeLinejoin="round"
            focusable="false"
            aria-hidden="true"
            {...props}
        >
            <rect x="5" y="11" width="14" height="10" rx="2" />
            <path d={open ? 'M8 11V7a4 4 0 0 1 7.8-1.2' : 'M8 11V7a4 4 0 0 1 8 0v4'} />
            <path d="M12 15.5v1.5" />
        </svg>
    );
}

export type UnlockButtonProps = Omit<IconButtonProps, 'icon' | 'hoverIcon' | 'label'> & {
    label?: string;
};

/** Cosmetic unlock action: the owner permission checks and click handler live in the caller. */
export function UnlockButton({ label = 'Unlock', ...props }: UnlockButtonProps) {
    return <IconButton {...props} label={label} icon={<LockIcon />} hoverIcon={<LockIcon open />} />;
}
