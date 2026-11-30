import { POLICY, POLICY_DOMAIN } from '@mcp/constants';
import type { Policy } from '@mcp/schemas';

export const architectureInvariants: Policy = {
    name: POLICY.ARCHITECTURE_INVARIANTS,
    domain: POLICY_DOMAIN.DEVELOPMENT_CONSTITUTION,
    description: 'Preserves core repository architecture boundaries and layering invariants.',
    rules: [
        { r: 'Do not hardcode route strings in routing logic; use centralized page constants.' },
        { r: 'Preserve provider layering in AppContextsProvider as theme -> auth.' },
    ],
    scope: {
        path: 'src/**',
    },
};
