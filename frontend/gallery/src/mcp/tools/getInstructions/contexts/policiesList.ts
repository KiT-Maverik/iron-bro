import { POLICY_SET_DOMAIN_ORDER, createPolicySet } from '@mcp/utils';
import { POLICY_DOMAIN_DESCRIPTION } from '@mcp/constants';
import * as policiesModule from '@mcp/policies';
import { ContextType, type PoliciesListDomainItem, type PoliciesListContext } from '@mcp/schemas/instruction';

const POLICY_SET = createPolicySet(Object.values(policiesModule));

const toPolicyLabel = (rawName: string): string => rawName.split(':')[0].trim();

const POLICIES_BY_DOMAIN: PoliciesListDomainItem[] = POLICY_SET_DOMAIN_ORDER.flatMap((domain) => {
    const domainPolicies = POLICY_SET[domain];

    if (!domainPolicies || domainPolicies.length === 0) {
        return [];
    }

    return [
        {
            domain,
            domainDescription: POLICY_DOMAIN_DESCRIPTION[domain],
            policies: domainPolicies.map((policy) => toPolicyLabel(policy.name)),
        },
    ];
});

export const POLICIES_LIST_CONTEXT = {
    type: ContextType.POLICIES_LIST,
    description: 'List of all policies that can appear in instruction files, grouped by policy domain.',
    content: POLICIES_BY_DOMAIN,
} satisfies PoliciesListContext;
