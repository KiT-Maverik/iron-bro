import { POLICY, POLICY_DOMAIN } from '@mcp/constants';
import type { Policy } from '@mcp/schemas';
export const typingEscapeHatches: Policy = {
    name: POLICY.TYPING_ESCAPE_HATCHES,
    domain: POLICY_DOMAIN.DEVELOPMENT_CONSTITUTION,
    description: 'Constrains usage of shared loose typing aliases.',
    rules: [
        {
            r: 'Use shared loose typing aliases only from src/types/common.ts and its re-export in src/types/index.ts.',
        },
        {
            r: 'Use TodoAny only as a temporary fallback and replace it with strict types as soon as possible.',
        },
        {
            r: 'When TodoAny is used in non-test code, add a short comment explaining why strict typing is deferred.',
        },
    ],
    scope: {
        path: 'src/**',
    },
};
