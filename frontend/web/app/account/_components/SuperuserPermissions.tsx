'use client';

import type { OwnerSuperuserScope } from '@iron-bro/db/safe';
import { ownerSuperuserScopes } from '@iron-bro/db/safe';
import { SuperuserPermissionSwitch } from './SuperuserPermissionSwitch';
import styles from '../account.module.css';

export const superuserScopeLabels: Record<OwnerSuperuserScope, string> = {
    'password:change': 'Change password',
    'email:change': 'Change account email',
    'api-key:generate': 'Generate API keys',
    'api-key:rotate': 'Rotate API keys',
    'api-key:revoke': 'Revoke API keys',
    'reviews:anonymization': 'Change review anonymization settings',
    'reviews:delete': 'Delete reviews',
    'reviews:safeguards': 'Change submission safeguards',
    'rewards:manage': 'Review tasks and manage coupons',
};

export function SuperuserPermissions({
    scopes,
    disabled = false,
    readOnly = false,
    onChange,
}: {
    scopes: readonly OwnerSuperuserScope[];
    disabled?: boolean;
    readOnly?: boolean;
    onChange?: (scopes: OwnerSuperuserScope[]) => void;
}) {
    const locked = disabled || readOnly;
    const allSelected = scopes.length === ownerSuperuserScopes.length;
    const visibleScopes = readOnly
        ? ownerSuperuserScopes.filter((scope) => scopes.includes(scope) && !allSelected)
        : ownerSuperuserScopes;
    return (
        <div
            className={styles.scopeSelection + (readOnly ? ' ' + styles.scopeSelectionReadOnly : '')}
            role="group"
            aria-label={readOnly ? 'Permissions' : 'Allowed operations'}
        >
            {(!readOnly || allSelected) && (
                <SuperuserPermissionSwitch
                    label="All operations"
                    description={
                        readOnly
                            ? 'Dangerous · act fast and hit "Revoke"'
                            : 'Dangerous · grants every available sensitive operation'
                    }
                    danger
                    checked={allSelected}
                    disabled={locked}
                    onChange={(checked) => {
                        if (!locked) onChange?.(checked ? [...ownerSuperuserScopes] : []);
                    }}
                />
            )}
            {visibleScopes.map((scope) => (
                <SuperuserPermissionSwitch
                    key={scope}
                    label={superuserScopeLabels[scope]}
                    checked={scopes.includes(scope)}
                    disabled={locked}
                    onChange={(checked) => {
                        if (!locked)
                            onChange?.(
                                checked
                                    ? [...scopes.filter((item) => item !== scope), scope]
                                    : scopes.filter((item) => item !== scope),
                            );
                    }}
                />
            ))}
        </div>
    );
}
