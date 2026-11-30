import { POLICY, POLICY_DOMAIN } from '@mcp/constants';
import type { Policy } from '@mcp/schemas';
export const frontendStructure: Policy = {
    name: POLICY.FRONTEND_STRUCTURE,
    domain: POLICY_DOMAIN.FRONTEND_DEVELOPMENT,
    description: 'Defines required frontend component folder intent and route-level page structure.',
    rules: [
        {
            r: 'Use layout/ for structural reusable composition components, pages/ for route-level components, and widgets/ for reusable UI building blocks.',
        },
        {
            r: 'Keep local index exports in src/components/layout/index.ts and src/components/widgets/index.ts.',
            sr: [{ r: 'Export helper files only when there is a real reuse need.' }],
        },
        {
            r: 'Use default export for route-level components in pages/ to match router lazy-loading patterns.',
        },
        {
            r: 'Route-level pages must render title and page actions using PageHeader instead of ad hoc header markup.',
        },
    ],
    scope: {
        path: 'src/components/**',
    },
};
