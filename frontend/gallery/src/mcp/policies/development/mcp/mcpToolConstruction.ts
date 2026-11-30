import { POLICY, POLICY_DOMAIN, TOOL } from '@mcp/constants';
import type { Policy } from '@mcp/schemas';
import { mentionTool } from '@mcp/utils';
export const mcpToolConstruction: Policy = {
    name: POLICY.MCP_TOOL_CONSTRUCTION,
    domain: POLICY_DOMAIN.MCP_ENGINEERING,
    description:
        'Defines MCP tool construction and error-logging rules so tool behavior stays consistent and observable.',
    rules: [
        {
            r: `All MCP tools except ${mentionTool(TOOL.KICKSTART)} must be created via createTool(...).`,
        },
        {
            r: 'createTool(...) already performs payload validation, tool usage telemetry, and validation-error telemetry.',
        },
        {
            r: 'If tool logic is reused by documentation generators or script runners, move that logic to dependency-free utils inside the tool folder and let both createTool(...) handlers and generators call the same utils directly.',
        },
        {
            r: 'Do not add duplicate manual input validation in tool handlers when createTool(...) already validates payloads.',
        },
        {
            r: 'Do not duplicate telemetry for tool-start or payload-validation failures that createTool(...) already logs.',
        },
        {
            r: 'When a tool encounters domain/runtime data errors (for example, missing file path or unreadable file), append an explicit server telemetry entry with the error context and outcome.',
        },
        {
            r: 'After changing MCP tool source code, do not re-run that tool to validate behavior in the same server runtime session.',
            sr: [
                {
                    r: 'A restarted MCP server process is required for the updated implementation to be loaded.',
                },
                {
                    r: 'Ask the user to restart the MCP server and only then verify behavior with a fresh tool call.',
                },
            ],
        },
    ],
    scope: {
        path: 'src/mcp/tools/**',
    },
};
