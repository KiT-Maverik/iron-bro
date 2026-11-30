import { POLICY, SF_MASK, POLICY_DOMAIN } from '@mcp/constants';
import type { Policy } from '@mcp/schemas';
export const contractTestingNamingStructure: Policy = {
    name: POLICY.CONTRACT_TESTING_NAMING_STRUCTURE,
    domain: POLICY_DOMAIN.CONTRACT_TESTING,
    description: 'Defines naming and structuring conventions for API contract test suites and test cases.',
    rules: [
        { r: 'Top-level describe name must follow format: <Entity> API Contracts.' },
        {
            r: 'Each it case name must match the endpoint operation naming from the request folder or file.',
        },
        { r: 'Keep one endpoint contract per it test case.' },
    ],
    scope: {
        path: 'src/api/endpoints/**',
        sf: [SF_MASK.CONTRACTS_SPEC],
    },
};
