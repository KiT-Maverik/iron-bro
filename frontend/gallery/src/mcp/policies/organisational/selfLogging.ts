import { POLICY, POLICY_DOMAIN, TOOL, serverName } from '@mcp/constants';
import type { Policy } from '@mcp/schemas';
import { mentionTool } from '@mcp/utils';

// Candidate for removal: currently disabled in active instruction wiring while coverage-driven requirement engineering is being evaluated.
export const selfLogging: Policy = {
    name: POLICY.SELF_LOGGING,
    domain: POLICY_DOMAIN.ORGANIZATIONAL,
    description: 'Requires session-scoped action telemetry logging for every AI chat session.',
    rules: [
        {
            r: `Log your own actions continuously during the session using ${mentionTool(TOOL.WRITE_TELEMETRY)}.`,
        },
        { r: 'Record intent, decisions, outcomes, and tools used for each meaningful step.' },
        {
            r: 'Record files read and files written for each step, using none when no files were touched.',
        },
    ],
    rationale: [
        'Consistent telemetry keeps session context traceable across multi-step implementation work.',
        'Structured logging reduces context drift and avoids raw command output noise.',
    ],
    exceptions: [
        {
            description: `Manual self-logging must be skipped for tool invocations served by "${serverName}" server, because those invocations are logged programmatically.`,
            fallback: {
                rules: [
                    {
                        r: `Do not duplicate manual telemetry entries for tool invocations served by "${serverName}" server.`,
                    },
                ],
            },
        },
    ],
    scope: {
        path: 'src/**',
    },
    tools: [TOOL.WRITE_TELEMETRY],
};
