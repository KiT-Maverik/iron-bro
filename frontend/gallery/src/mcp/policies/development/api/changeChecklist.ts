import { POLICY, POLICY_DOMAIN } from '@mcp/constants';
import type { Policy } from '@mcp/schemas';
export const apiChangeChecklist: Policy = {
    name: POLICY.API_CHANGE_CHECKLIST,
    domain: POLICY_DOMAIN.API_DEVELOPMENT,
    description: 'Defines required API update propagation checklist for field, endpoint, contract, and export changes.',
    rules: [
        {
            r: 'When changing API fields, update schema, inferred type, endpoint .api.ts, and endpoint .hook.ts return contract together.',
            sr: [
                {
                    r: 'Update derived domain aliases exposed by hooks, such as entity, entityList, or operation-specific result aliases, when the response shape changes.',
                },
                {
                    r: 'Update named TanStack query or mutation result exposure when the endpoint hook returns operation-specific query or mutation objects to consumers.',
                },
                {
                    r: 'For search endpoints, update searchable field validators, persisted storage contracts, and mount-fetch gating behavior when request derivation rules change.',
                },
            ],
        },
        {
            r: 'For new endpoint requests, create a dedicated request folder under the entity with both .api.ts and .hook.ts files.',
        },
        {
            r: 'When mock support is needed, add a colocated .msw.ts handler, wire route constants, and register only in runtimes that use it.',
        },
        {
            r: 'When adding a new endpoint hook, export it in src/api/endpoints/index.ts in the proper entity group and re-export via src/api/index.ts.',
        },
        { r: 'Preserve naming consistency across schema, type, hook, and service symbols.' },
    ],
    scope: {
        path: 'src/api/**',
    },
};
