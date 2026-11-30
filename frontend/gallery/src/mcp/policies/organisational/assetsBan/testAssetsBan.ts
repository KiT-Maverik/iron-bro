import { POLICY, POLICY_DOMAIN, SF_MASK } from '@mcp/constants';
import type { Policy } from '@mcp/schemas';
export const testAssetsBan: Policy = {
    name: POLICY.TEST_ASSETS_BAN,
    domain: POLICY_DOMAIN.ORGANIZATIONAL,
    description: 'Forbids interaction with test assets.',
    rules: [{ r: 'Do not read test assets.' }, { r: 'Do not create, edit, rename, or delete test assets.' }],
    exceptions: [
        {
            description:
                'If task progress requires information about what tests run or how tests are structured, use summary-first fallback instead of direct test-asset reads.',
            fallback: {
                policy: POLICY.TERP,
            },
        },
    ],
    scope: {
        sf: [
            SF_MASK.UNIT_SPEC,
            SF_MASK.E2E_SPEC,
            SF_MASK.UNIT_FIXTURE,
            SF_MASK.E2E_FIXTURE,
            SF_MASK.UNIT_MOCK,
            SF_MASK.E2E_MOCK,
            SF_MASK.E2E_POM,
        ],
    },
};
