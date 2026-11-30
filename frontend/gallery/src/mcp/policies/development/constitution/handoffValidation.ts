import { POLICY, POLICY_DOMAIN } from '@mcp/constants';
import type { Policy } from '@mcp/schemas';
export const handoffValidation: Policy = {
    name: POLICY.HANDOFF_VALIDATION,
    domain: POLICY_DOMAIN.DEVELOPMENT_CONSTITUTION,
    description: 'Requires running the repository handoff validation command before delivery.',
    rules: [
        { r: 'Run npm run `ai:handoff:validate` before handoff.' },
        {
            r: 'Do not treat passing targeted tests, green regressions, or other successful validation steps as a replacement for npm run `ai:handoff:validate`.',
        },
    ],
    scope: {
        path: 'src/**',
    },
};
