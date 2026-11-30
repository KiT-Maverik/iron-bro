import { POLICY, POLICY_DOMAIN } from '@mcp/constants';
import type { Policy } from '@mcp/schemas';
export const apiNaming: Policy = {
    name: POLICY.API_NAMING,
    domain: POLICY_DOMAIN.API_DEVELOPMENT,
    description: 'Defines operation-entity-qualifier naming consistency for API files and symbols.',
    rules: [
        {
            r: 'Build API names from operation + entity + optional qualifier using <operation><Entity><Qualifier?> formula.',
        },
        {
            r: 'Apply the same naming formula consistently across files, hooks, schemas, and types.',
            sr: [
                { r: 'Use ByPage qualifier for paginated search responses.' },
                { r: 'Use ByLimit qualifier for limit-based search responses.' },
            ],
        },
    ],
    scope: {
        path: 'src/api/**',
    },
};
