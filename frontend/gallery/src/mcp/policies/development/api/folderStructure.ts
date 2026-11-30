import { POLICY, POLICY_DOMAIN, SF_MASK } from '@mcp/constants';
import type { Policy } from '@mcp/schemas';
import { mentionSF } from '@mcp/utils';
export const apiFolderStructure: Policy = {
    name: POLICY.API_FOLDER_STRUCTURE,
    domain: POLICY_DOMAIN.API_DEVELOPMENT,
    description:
        'Defines required API folder organization across endpoints, schemas, services, factories, and endpoint barrels.',
    rules: [
        {
            r: 'Organize src/api/endpoints by top-level backend entity and keep one request subfolder per API request.',
        },
        {
            r: `Keep one entity-level contract spec file in each entity root folder (for example: ${mentionSF(SF_MASK.CONTRACTS_SPEC, 'entity')}).`,
        },
        {
            r: 'Store shared API test-data builders in src/api/factories as entity-focused factory files.',
        },
        {
            r: 'Keep schema source files in src/api/schemas, service controllers in src/api/services, and endpoint hook barrel exports in src/api/endpoints/index.ts.',
        },
    ],
    scope: {
        path: 'src/api/**',
    },
};
