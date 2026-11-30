import { POLICY, POLICY_DOMAIN, TOOL } from '@mcp/constants';
import type { Policy } from '@mcp/schemas';
import { mentionTool } from '@mcp/utils';

export const aiChronicle: Policy = {
    name: POLICY.AI_CHRONICLE,
    domain: POLICY_DOMAIN.AI,
    description:
        'Defines meaningful AI-framework evolution reporting workflow using MCP pending tests and concise history summaries.',
    rules: [
        {
            r: `Before writing chronicle summaries, call ${mentionTool(TOOL.GET_PENDING_TESTS)} with functionalZone set to "mcp" and use the returned pending tests as the source set.`,
        },
        {
            r: 'Interpret pending tests as validated requirement signals and summarize framework evolution meaningfully instead of listing raw test entries.',
        },
        {
            r: 'Group summary items by evolution intent first and by scope when meaningful, merging related pending tests that belong to one initiative.',
            sr: [
                {
                    r: 'Deduplicate similar pending tests and surface only the main evolution signals instead of repeating near-identical items.',
                },
            ],
        },
        {
            r: 'Each history summary item must state what changed and why that change was made.',
        },
        {
            r: 'Prefer short grouped summaries and use as many history items as needed to cover all meaningful changes.',
        },
        {
            r: 'If collected MCP pending tests are empty, state that explicitly in the chat instead of inventing summary items.',
        },
        {
            r: `Record the resulting grouped history summary through the ${mentionTool(TOOL.WRITE_HISTORY)}.`,
        },
    ],
    scope: {
        path: 'src/mcp/**',
    },
    tools: [TOOL.GET_PENDING_TESTS, TOOL.WRITE_HISTORY],
};
