import { POLICY_DOMAIN } from '@mcp/constants';
import { PolicySetSchema, type Policy } from '@mcp/schemas/policy';

export const POLICY_SET_DOMAIN_ORDER: POLICY_DOMAIN[] = [
    POLICY_DOMAIN.ORGANIZATIONAL,
    POLICY_DOMAIN.AI,
    POLICY_DOMAIN.DEVELOPMENT_CONSTITUTION,
    POLICY_DOMAIN.MCP_ENGINEERING,
    POLICY_DOMAIN.API_DEVELOPMENT,
    POLICY_DOMAIN.FRONTEND_DEVELOPMENT,
    POLICY_DOMAIN.QUALITY_CONSTITUTION,
    POLICY_DOMAIN.REQUIREMENT_ENGINEERING,
    POLICY_DOMAIN.FRONTEND_TESTING,
    POLICY_DOMAIN.CONTRACT_TESTING,
    POLICY_DOMAIN.E2E_TESTING,
    POLICY_DOMAIN.UNIT_TESTING,
];

export type PoliciesByDomain = Partial<Record<POLICY_DOMAIN, Policy[]>>;

export const createPolicySet = (policies: readonly Policy[]): PoliciesByDomain => {
    const domainBuckets = new Map<POLICY_DOMAIN, Policy[]>();

    for (const policy of policies) {
        const currentBucket = domainBuckets.get(policy.domain);

        if (currentBucket) {
            currentBucket.push(policy);
            continue;
        }

        domainBuckets.set(policy.domain, [policy]);
    }

    const orderedResult: PoliciesByDomain = {};

    for (const domain of POLICY_SET_DOMAIN_ORDER) {
        const domainPolicies = domainBuckets.get(domain);

        if (domainPolicies && domainPolicies.length > 0) {
            orderedResult[domain] = domainPolicies;
        }
    }

    return PolicySetSchema.parse(orderedResult);
};
