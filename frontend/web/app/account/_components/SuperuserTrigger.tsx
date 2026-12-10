'use client';

import type { ReactNode } from 'react';
import type { OwnerSuperuserScope } from '@iron-bro/db/safe';
import { useSuperuser } from './SuperuserProvider';
import { Button, type ButtonProps } from '../../_components/Button';

type SuperuserTriggerProps = {
    /** Checked by the backend at OTP start; these only preselect visible switches. */
    scopes?: readonly OwnerSuperuserScope[];
    children?: ReactNode;
    ariaLabel?: string;
    className?: string;
    variant?: 'primary' | 'secondary' | 'danger';
    size?: ButtonProps['size'];
    disabled?: boolean;
    hideWhenAuthorized?: boolean;
};

/** A reusable trigger that opens the single account-level OTP modal with scoped preselection. */
export function SuperuserTrigger({
    scopes = [],
    children = 'Unlock',
    ariaLabel,
    className,
    variant = 'secondary',
    size = 'md',
    disabled = false,
    hideWhenAuthorized = false,
}: SuperuserTriggerProps) {
    const { openSuperuser, isAllowed, busy } = useSuperuser();
    if (hideWhenAuthorized && scopes.length > 0 && scopes.every((scope) => isAllowed(scope))) return null;
    return (
        <Button
            type="button"
            variant={variant}
            size={size}
            className={className}
            aria-label={ariaLabel}
            disabled={disabled}
            aria-disabled={disabled || busy || undefined}
            onClick={() => openSuperuser(scopes)}
        >
            {children}
        </Button>
    );
}
