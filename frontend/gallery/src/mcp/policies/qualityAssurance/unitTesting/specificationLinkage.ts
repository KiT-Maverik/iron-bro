import { POLICY, SF_MASK, POLICY_DOMAIN } from '@mcp/constants';
import type { Policy } from '@mcp/schemas';
import { mentionSF } from '@mcp/utils';
export const unitTestingSpecificationLinkage: Policy = {
    name: POLICY.UNIT_TESTING_SPECIFICATION_LINKAGE,
    domain: POLICY_DOMAIN.UNIT_TESTING,
    description: 'Defines where unit-level specification linkage is maintained in unit spec files.',
    rules: [
        {
            r: `Keep unit-level specification linkage in ${mentionSF(SF_MASK.UNIT_SPEC, 'ModuleName')} as it.todo(...) items.`,
        },
    ],
    scope: {
        path: 'src/**',
        sf: [SF_MASK.UNIT_SPEC],
    },
};
