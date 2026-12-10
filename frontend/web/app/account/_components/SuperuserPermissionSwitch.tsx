'use client';

import { useId } from 'react';
import styles from '../account.module.css';

type SuperuserPermissionSwitchProps = {
    label: string;
    description?: string;
    danger?: boolean;
    checked: boolean;
    disabled?: boolean;
    onChange?: (checked: boolean) => void;
};

/** Shared switch row used by both the editable OTP modal and the read-only account card. */
export function SuperuserPermissionSwitch({
    label,
    description,
    danger = false,
    checked,
    disabled = false,
    onChange,
}: SuperuserPermissionSwitchProps) {
    const descriptionId = useId();
    return (
        <label className={danger ? styles.scopeDanger : styles.scopeOption}>
            <span>
                {danger ? <strong>{label}</strong> : label}
                {description && <span id={descriptionId} className={styles.scopeWarning}>{description}</span>}
            </span>
            <input
                type="checkbox"
                role="switch"
                aria-label={label}
                aria-describedby={description ? descriptionId : undefined}
                checked={checked}
                disabled={disabled}
                onChange={(event) => onChange?.(event.target.checked)}
            />
        </label>
    );
}
