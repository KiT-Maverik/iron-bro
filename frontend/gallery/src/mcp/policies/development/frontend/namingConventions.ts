import { POLICY, POLICY_DOMAIN } from '@mcp/constants';
import type { Policy } from '@mcp/schemas';
export const frontendNamingConventions: Policy = {
    name: POLICY.FRONTEND_NAMING_CONVENTIONS,
    domain: POLICY_DOMAIN.FRONTEND_DEVELOPMENT,
    description: 'Defines frontend component folder naming and file naming conventions.',
    rules: [
        {
            r: 'Each component must live in its own PascalCase folder and keep related files in that same folder.',
        },
        { r: 'Use <ComponentName>.<suffix>.<ext> naming for component-related files.' },
        {
            r: 'Child-only components may live in parent-local subfolders and follow the same naming conventions.',
        },
    ],
    scope: {
        path: 'src/components/**',
    },
};
