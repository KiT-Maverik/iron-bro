import { POLICY, POLICY_DOMAIN, TOOL } from '@mcp/constants';
import type { Policy } from '@mcp/schemas';
import { mentionTool } from '@mcp/utils';

export const changeLogging: Policy = {
    name: POLICY.CHANGE_LOGGING,
    domain: POLICY_DOMAIN.ORGANIZATIONAL,
    description: 'Requires logging implementation deltas after file changes.',
    rules: [
        {
            r: `After making file changes, log the change summary using ${mentionTool(TOOL.LOG_CHANGES)}.`,
        },
        { r: 'Keep log entries concise and behavior-focused.' },
    ],
    scope: {
        path: 'src/**',
    },
    tools: [TOOL.LOG_CHANGES],
};
