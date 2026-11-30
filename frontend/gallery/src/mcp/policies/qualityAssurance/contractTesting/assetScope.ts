import { POLICY, SF_MASK, POLICY_DOMAIN } from '@mcp/constants';
import type { Policy } from '@mcp/schemas';
import { mentionSF } from '@mcp/utils';
export const contractTestingAssetScope: Policy = {
    name: POLICY.CONTRACT_TESTING_SCOPE,
    domain: POLICY_DOMAIN.CONTRACT_TESTING,
    description: 'Defines where executable API contract specs live and what file acts as entity source of truth.',
    rules: [
        {
            r: `Keep executable API contract specs under src/api/endpoints/** as ${mentionSF(SF_MASK.CONTRACTS_SPEC, 'entity')} files.`,
        },
        {
            r: `Keep exactly one ${mentionSF(SF_MASK.CONTRACTS_SPEC, 'entity')} at each endpoint entity folder root.`,
        },
        {
            r: 'Treat that entity-level spec as the source of truth for contract validation of all endpoints in the entity folder.',
        },
    ],
    scope: {
        path: 'src/api/endpoints/**',
        sf: [SF_MASK.CONTRACTS_SPEC],
    },
};
