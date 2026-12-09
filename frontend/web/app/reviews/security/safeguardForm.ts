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
