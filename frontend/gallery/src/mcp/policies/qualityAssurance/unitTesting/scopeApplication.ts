import { POLICY, SF_MASK, POLICY_DOMAIN } from '@mcp/constants';
import type { Policy } from '@mcp/schemas';
export const unitTestingScopeApplication: Policy = {
    name: POLICY.UNIT_TESTING_SCOPE_APPLICATION,
    domain: POLICY_DOMAIN.UNIT_TESTING,
    description: 'Defines where unitTesting rules apply in this repository.',
    rules: [{ r: 'Apply unitTesting rules to unit test assets under src/**.' }],
    scope: {
        path: 'src/**',
        sf: [SF_MASK.UNIT_SPEC, SF_MASK.UNIT_FIXTURE, SF_MASK.UNIT_MOCK],
    },
};
