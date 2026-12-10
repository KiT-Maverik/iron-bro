import type { WebSafeguardPolicies_Response } from '@iron-bro/contracts/api';

type Policy = WebSafeguardPolicies_Response['policies'][number];

/** A browser confirmation is mandatory before disabling the default-safe SEC guard. */
export function needsSecDisableConfirmation(policy: Pick<Policy, 'category' | 'requireHumanApproval'>): boolean {
    return policy.category === 'SEC' && policy.requireHumanApproval;
}

/** The original effective state is carried as CAS expected-value, never inferred by the server. */
export function safeguardFormValues(policy: Pick<Policy, 'category' | 'requireHumanApproval'>) {
    return {
        kind: 'safeguard-update' as const,
        category: policy.category,
        expectedRequireHumanApproval: String(policy.requireHumanApproval),
        requireHumanApproval: String(!policy.requireHumanApproval),
    };
}

/** Only modified categories are submitted; every update includes the originally displayed value. */
export function safeguardChanges(
    policies: readonly Pick<Policy, 'category' | 'requireHumanApproval'>[],
    draft: Readonly<Record<string, boolean>>,
) {
    return policies.flatMap((policy) => {
        const next = draft[policy.category];
        return typeof next === 'boolean' && next !== policy.requireHumanApproval
            ? [{
                category: policy.category,
                requireHumanApproval: next,
                expectedRequireHumanApproval: policy.requireHumanApproval,
            }]
            : [];
    });
}

/** SEC disable requires independent browser consent before requesting the owner OTP. */
export function batchDisablesSec(updates: ReturnType<typeof safeguardChanges>) {
    return updates.some((item) => needsSecDisableConfirmation({
        category: item.category,
        requireHumanApproval: item.expectedRequireHumanApproval,
    }) && !item.requireHumanApproval);
}

/** Put the security safeguard first without changing canonical category taxonomy or API order. */
export function prioritizeSecuritySafeguard<T extends { category: string }>(policies: readonly T[]): T[] {
    return [...policies].sort((a, b) => Number(b.category === 'SEC') - Number(a.category === 'SEC'));
}
