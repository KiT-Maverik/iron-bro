import { POLICY, POLICY_DOMAIN } from '@mcp/constants';
import type { Policy } from '@mcp/schemas';
export const unresolvedQuestionsTracking: Policy = {
    name: POLICY.UNRESOLVED_QUESTIONS_TRACKING,
    domain: POLICY_DOMAIN.DEVELOPMENT_CONSTITUTION,
    description: 'Defines how unresolved implementation questions are tracked.',
    rules: [
        {
            r: 'When a question cannot be resolved in the current task, track it as a TODO item instead of leaving it implicit.',
        },
        {
            r: 'Place each TODO as close as possible to where the question appears (component question in component files, contract question in contract files, and so on).',
        },
        {
            r: 'If a question affects a full functional zone, track it in the zone-level anchor file (for MCP server questions use src/mcp/server.ts).',
        },
        {
            r: 'For API-wide open questions, add each question as a separate TODO(owner): question entry in src/api/schemas/common.schema.ts.',
        },
    ],
    scope: {
        path: 'src/**',
    },
};
