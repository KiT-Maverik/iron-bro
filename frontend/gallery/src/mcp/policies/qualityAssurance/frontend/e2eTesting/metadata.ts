import { POLICY, SF_MASK, POLICY_DOMAIN } from '@mcp/constants';
import type { Policy } from '@mcp/schemas';
import { mentionSF } from '@mcp/utils';
export const e2eTestingMetadata: Policy = {
    name: POLICY.E2E_TESTING_METADATA,
    domain: POLICY_DOMAIN.E2E_TESTING,
    description:
        'Defines required metadata setup for executable E2E specs and where reporter publication logic belongs.',
    rules: [
        {
            r: `In executable ${mentionSF(SF_MASK.E2E_SPEC)} files, configure scenario metadata via applyE2EMeta(...) from src/testing/utils.`,
        },
        { r: 'Provide at minimum area, impact, and risk in applyE2EMeta(...) metadata.' },
        { r: 'Keep reporter publication inside the E2E metadata adapter (applyE2EMeta(...)).' },
    ],
    scope: {
        path: 'src/**',
        sf: [SF_MASK.E2E_SPEC, SF_MASK.UTILS],
    },
};
