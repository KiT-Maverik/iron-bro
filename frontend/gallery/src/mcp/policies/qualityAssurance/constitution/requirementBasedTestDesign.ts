import { POLICY, POLICY_DOMAIN, SF_MASK } from '@mcp/constants';
import type { Policy } from '@mcp/schemas';
export const requirementBasedTestDesign: Policy = {
    name: POLICY.REQUIREMENT_BASED_TEST_DESIGN,
    domain: POLICY_DOMAIN.QUALITY_CONSTITUTION,
    description:
        'Requires executable tests to be implemented from existing requirements without inventing or renaming.',
    rules: [
        {
            r: 'When asked to write executable tests, implement only existing requirement items in scope.',
        },
        {
            r: 'Do not invent new executable test cases directly from implementation details when no requirement items exist in scope.',
        },
        {
            r: 'If no requirement items exist in scope, stop execution and ask the user whether to create requirements first.',
        },
    ],
    scope: {
        path: 'src/**',
        sf: [SF_MASK.UNIT_SPEC, SF_MASK.E2E_SPEC, SF_MASK.CONTRACTS_SPEC],
    },
};
