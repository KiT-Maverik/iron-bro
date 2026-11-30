import { POLICY, SF_MASK, POLICY_DOMAIN } from '@mcp/constants';
import type { Policy } from '@mcp/schemas';
export const contractTestingSearchEndpointChecks: Policy = {
    name: POLICY.CONTRACT_TESTING_SEARCH_ENDPOINTS,
    domain: POLICY_DOMAIN.CONTRACT_TESTING,
    description: 'Defines focused assertions for search*ByLimit and search*ByPage API contract tests.',
    rules: [
        {
            r: 'For search*ByLimit and search*ByPage, prefer filtering by immutable entity identifier field (*Id) when ID filtering is supported.',
        },
        {
            r: 'For ID-filtered search contract tests, assert schema validity and a non-empty result containing the expected entity ID.',
        },
    ],
    scope: {
        path: 'src/api/endpoints/**',
        sf: [SF_MASK.CONTRACTS_SPEC],
    },
};
