import { POLICY, SF_MASK, POLICY_DOMAIN } from '@mcp/constants';
import type { Policy } from '@mcp/schemas';
import { mentionSF } from '@mcp/utils';
export const e2eTestingAssetMap: Policy = {
    name: POLICY.E2E_TESTING_ASSET_MAP,
    domain: POLICY_DOMAIN.E2E_TESTING,
    description: 'Defines canonical locations for executable E2E specs and supporting fixtures, mocks, and POM assets.',
    rules: [
        {
            r: `Keep executable E2E specs in the tested component folder as ${mentionSF(SF_MASK.E2E_SPEC, 'component-name')} files.`,
        },
        {
            r: `Keep fixtures and mocks in the tested component folder as ${mentionSF(SF_MASK.E2E_FIXTURE, 'component-name')} and ${mentionSF(SF_MASK.E2E_MOCK, 'component-name')} files.`,
        },
        {
            r: `Keep POM files in the tested component folder as ${mentionSF(SF_MASK.E2E_POM, 'component-name')} files.`,
        },
    ],
    scope: {
        path: 'src/**',
        sf: [SF_MASK.E2E_SPEC, SF_MASK.E2E_FIXTURE, SF_MASK.E2E_MOCK, SF_MASK.E2E_POM],
    },
};
