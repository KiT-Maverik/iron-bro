import { PERSISTENT_FILE, POLICY, POLICY_DOMAIN } from '@mcp/constants';
import type { Policy } from '@mcp/schemas';
export const projectMapActualization: Policy = {
    name: POLICY.PROJECT_MAP_ACTUALIZATION,
    domain: POLICY_DOMAIN.ORGANIZATIONAL,
    description: 'Requires updating project map after creating a new architecture-level folder.',
    rules: [
        {
            r: `When repository changes introduce a new domain-level or architecture-level folder, update ${PERSISTENT_FILE.PROJECT_MAP} to reflect that structure change.`,
        },
        {
            r: 'Do not update project map for purely local organizational folders that do not represent an architecture unit.',
        },
        {
            r: 'Update project map entry in the same change set where the new architecture-level folder is introduced.',
        },
    ],
    rationale: [
        'Project map must stay aligned with architecture-level repository structure so instruction context remains accurate.',
    ],
    scope: {
        path: PERSISTENT_FILE.PROJECT_MAP,
    },
};
