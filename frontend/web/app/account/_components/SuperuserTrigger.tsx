'use client';

import type { ReactNode } from 'react';
import type { OwnerSuperuserScope } from '@iron-bro/db/safe';
import { useSuperuserAccess } from './useSuperuserAccess';
import { useIsMutating } from '@tanstack/react-query';
import { openSuperuserModal } from './SuperuserModal';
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

/** A reusable UI trigger. Server-side access remains authoritative through TanStack Query. */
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
    const { isAllowed } = useSuperuserAccess();
    const busy = useIsMutating({ mutationKey: ['account', 'superuser-stepup'] }) > 0;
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
            onClick={() => { if (!busy) openSuperuserModal(scopes); }}
        >
            {children}
        </Button>
    );
}
