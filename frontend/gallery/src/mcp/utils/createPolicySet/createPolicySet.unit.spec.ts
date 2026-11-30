import { describe, expect, it } from '@jest/globals';
import { POLICY, POLICY_DOMAIN } from '@mcp/constants';
import type { Policy } from '@mcp/schemas';
import { createPolicySet } from './createPolicySet.utils';
const createPolicy = (name: Policy['name'], domain: POLICY_DOMAIN): Policy => ({
    name,
    domain,
    description: `${name} description`,
    rules: [{ r: `${name} rule` }],
    scope: {
        path: 'src/**',
    },
});
describe('createPolicySet', () => {
    it('groups policies by domain and keeps domain keys in required rendering order', () => {
        const input: Policy[] = [
            createPolicy(POLICY.FRONTEND_TESTING_SELECTOR_RULES, POLICY_DOMAIN.FRONTEND_TESTING),
            createPolicy(POLICY.SELF_LOGGING, POLICY_DOMAIN.ORGANIZATIONAL),
            createPolicy(POLICY.MCP_GENERATORS, POLICY_DOMAIN.MCP_ENGINEERING),
            createPolicy(POLICY.API_NAMING, POLICY_DOMAIN.API_DEVELOPMENT),
            createPolicy(POLICY.CONTRACT_TESTING_GOAL, POLICY_DOMAIN.CONTRACT_TESTING),
            createPolicy(POLICY.SELF_CONTROL, POLICY_DOMAIN.ORGANIZATIONAL),
        ];
        const grouped = createPolicySet(input);
        expect(Object.keys(grouped)).toEqual([
            POLICY_DOMAIN.ORGANIZATIONAL,
            POLICY_DOMAIN.MCP_ENGINEERING,
            POLICY_DOMAIN.API_DEVELOPMENT,
            POLICY_DOMAIN.FRONTEND_TESTING,
            POLICY_DOMAIN.CONTRACT_TESTING,
        ]);
        expect(grouped[POLICY_DOMAIN.MCP_ENGINEERING]?.map((policy) => policy.name)).toEqual([POLICY.MCP_GENERATORS]);
        expect(grouped[POLICY_DOMAIN.ORGANIZATIONAL]?.map((policy) => policy.name)).toEqual([
            POLICY.SELF_LOGGING,
            POLICY.SELF_CONTROL,
        ]);
        expect(grouped[POLICY_DOMAIN.API_DEVELOPMENT]?.map((policy) => policy.name)).toEqual([POLICY.API_NAMING]);
        expect(grouped[POLICY_DOMAIN.CONTRACT_TESTING]?.map((policy) => policy.name)).toEqual([
            POLICY.CONTRACT_TESTING_GOAL,
        ]);
        expect(grouped[POLICY_DOMAIN.FRONTEND_TESTING]?.map((policy) => policy.name)).toEqual([
            POLICY.FRONTEND_TESTING_SELECTOR_RULES,
        ]);
    });
    it('returns empty object for empty input', () => {
        expect(createPolicySet([])).toEqual({});
    });
});
