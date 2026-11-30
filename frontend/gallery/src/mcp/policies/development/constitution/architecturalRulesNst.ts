import { POLICY, POLICY_DOMAIN } from '@mcp/constants';
import type { Policy } from '@mcp/schemas';

export const architecturalRulesNst: Policy = {
    name: POLICY.ARCHITECTURAL_RULES_NST,
    domain: POLICY_DOMAIN.DEVELOPMENT_CONSTITUTION,
    description:
        'Requires proposing newly discovered reusable architectural rules to source-of-truth instruction files.',
    rules: [
        {
            r: 'When a new reusable architectural rule is discovered, propose adding it to the appropriate source-of-truth instruction file.',
        },
    ],
    scope: {
        path: 'src/**',
    },
};
