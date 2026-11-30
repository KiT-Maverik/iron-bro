import { POLICY, POLICY_DOMAIN } from '@mcp/constants';
import type { Policy } from '@mcp/schemas';

export const requirementEngineeringNonSubjects: Policy = {
    name: POLICY.REQUIREMENT_ENGINEERING_NON_SUBJECTS,
    domain: POLICY_DOMAIN.REQUIREMENT_ENGINEERING,
    description:
        'Defines changes and files that must not be turned into requirement items during requirement engineering.',
    rules: [
        { r: 'Index files are not objects of requirement engineering by themselves.' },
        {
            r: 'Removed functionality is not an object of requirement engineering unless the absence itself is a new user-visible requirement.',
        },
        {
            r: 'Pure organizational refactors inside a file are not objects of requirement engineering.',
        },
        {
            r: 'Do not create requirement items for variable renames, state renames, helper extraction, code movement, or similar internal organization changes when behavior is unchanged.',
        },
    ],
    scope: {
        path: '*',
    },
};
