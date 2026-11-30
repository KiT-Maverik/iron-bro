import { POLICY, POLICY_DOMAIN, TOOL } from '@mcp/constants';
import type { Policy } from '@mcp/schemas';
import { mentionTool } from '@mcp/utils';
export const analyzingTelemetryLogs: Policy = {
    name: POLICY.ANALYZING_TELEMETRY_LOGS,
    domain: POLICY_DOMAIN.AI,
    description:
        'Defines self-reflection workflow where telemetry logs are analyzed for framework efficiency, compliance quality, and corrective actions.',
    rules: [
        {
            r: 'The instruction context must provide telemetry logs as an array of path-content entries, and those entries are the source set for self-reflection.',
        },
        {
            r: `During self-reflection, use only telemetry logs from instruction context and do not call ${mentionTool(TOOL.GET_LOGS)}.`,
        },
        { r: 'During self-reflection, do not process change logs such as changes.log.ai.md.' },
        {
            r: 'Analyze telemetry logs for framework-usage quality, including process efficiency, context-inheritance compliance, scope discipline, and repeated protocol drift patterns.',
        },
        {
            r: 'Perform a broad self-analysis from telemetry evidence and do not limit findings only to a fixed checklist when additional meaningful issues are visible.',
        },
        {
            r: 'Produce concise findings grouped by analysis theme and include impact plus one corrective action for each finding.',
        },
        {
            r: 'If telemetry logs are missing in the instruction context, state that explicitly in chat instead of inventing findings.',
        },
        {
            r: `After completing the report, write as many short self-reflection summary entries to history as needed through the ${mentionTool(TOOL.WRITE_HISTORY)}, keeping entries meaningful and non-spammy, and using the canonical history format.`,
        },
    ],
    scope: {
        path: '*',
    },
    tools: [TOOL.WRITE_HISTORY],
};
