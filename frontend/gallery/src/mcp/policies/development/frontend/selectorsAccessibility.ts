import { POLICY, POLICY_DOMAIN } from '@mcp/constants';
import type { Policy } from '@mcp/schemas';
export const frontendSelectorsAccessibility: Policy = {
    name: POLICY.FRONTEND_SELECTORS_ACCESSIBILITY,
    domain: POLICY_DOMAIN.FRONTEND_DEVELOPMENT,
    description:
        'Defines accessibility-first selector strategy and selector constant organization for frontend components.',
    rules: [
        {
            r: 'Prefer aria-label as the primary selector for tests and keep values in component constants under an aria object grouped by functional zones.',
        },
        {
            r: 'Component and tests must use the same aria constants as a single selector source of truth.',
        },
        {
            r: 'Use data-testid only when aria-label is not possible or should not be used for accessibility reasons.',
        },
        { r: 'Keep test ids in a separate testId object grouped by functional zones.' },
    ],
    scope: {
        path: 'src/components/**',
    },
};
