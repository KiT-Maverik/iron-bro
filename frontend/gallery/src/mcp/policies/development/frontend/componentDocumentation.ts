import { POLICY, POLICY_DOMAIN } from '@mcp/constants';
import type { Policy } from '@mcp/schemas';
export const frontendComponentDocumentation: Policy = {
    name: POLICY.FRONTEND_COMPONENT_DOCUMENTATION,
    domain: POLICY_DOMAIN.FRONTEND_DEVELOPMENT,
    description: 'Requires component-level and props-level JSDoc for frontend components.',
    rules: [
        {
            r: 'Every React component declaration must include component-level JSDoc describing behavior and role.',
        },
        {
            r: 'Every component props interface/type must include documentation, including short docs for non-obvious props.',
        },
        {
            r: 'Nested page parts must document parent page context and where the nested component is rendered.',
        },
        { r: 'Documentation requirements apply to both new and modified components.' },
    ],
    scope: {
        path: 'src/components/**',
    },
};
