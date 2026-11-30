import { POLICY, POLICY_DOMAIN } from '@mcp/constants';
import type { Policy } from '@mcp/schemas';
export const selfControl: Policy = {
    name: POLICY.SELF_CONTROL,
    domain: POLICY_DOMAIN.ORGANIZATIONAL,
    description:
        'Forbids speculative behavior when repository instructions are incomplete, ambiguous, or contradictory.',
    rules: [
        {
            r: 'Verify against repository source-of-truth files before acting; do not invent missing rules.',
        },
        {
            r: 'If required instructions are missing, unclear, stale, or contradictory, stop and surface the exact gap to the user.',
        },
        {
            r: 'If context is broken, do not proceed with arbitrary instruction selection; escalate for clarification.',
        },
        {
            r: 'Resume implementation only after user clarification or framework correction is available.',
        },
    ],
    rationale: ['Prevents speculative behavior and instruction drift in multi-layer instruction systems.'],
    scope: {
        path: '*',
    },
};
