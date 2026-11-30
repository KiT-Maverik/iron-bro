import { POLICY, SF_MASK, POLICY_DOMAIN } from '@mcp/constants';
import type { Policy } from '@mcp/schemas';
export const contractTestingDataLifecycle: Policy = {
    name: POLICY.CONTRACT_TESTING_DATA_LIFECYCLE,
    domain: POLICY_DOMAIN.CONTRACT_TESTING,
    description: 'Defines data creation and cleanup obligations for mutating API contract tests.',
    rules: [
        {
            r: 'Mutating contract tests (create, update, delete) must only target entities created in the same test or test-local setup.',
        },
        { r: 'Delete disposable entities created by a contract test in finally cleanup.' },
        {
            r: 'If deterministic cleanup is not possible for an endpoint in the current environment, skip the mutating test and add TODO(api-owner) explaining the blocker.',
        },
    ],
    scope: {
        path: 'src/api/endpoints/**',
        sf: [SF_MASK.CONTRACTS_SPEC],
    },
};
