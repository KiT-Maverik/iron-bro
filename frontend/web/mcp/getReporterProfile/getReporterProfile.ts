import { getReporterProfile } from '@iron-bro/api/mcp';
import { MCP_TOOL_DEFINITIONS } from '@iron-bro/contracts/mcp';
import type { McpServer } from '@modelcontextprotocol/server';
import { mcpToolFailure, mcpToolSuccess, requireMcpApiContext, type McpInvocationContext } from '../toolTransport';

export async function handleGetReporterProfile(ctx?: McpInvocationContext) {
    try {
        return mcpToolSuccess(await getReporterProfile(requireMcpApiContext(ctx)));
    } catch (error) {
        return mcpToolFailure(error);
    }
}

export function registerGetReporterProfile(server: McpServer): void {
    const tool = MCP_TOOL_DEFINITIONS.get_reporter_profile;
    server.registerTool(
        tool.name,
        {
            title: tool.title,
            description: tool.description,
            inputSchema: tool.inputSchema,
            outputSchema: tool.outputSchema,
            annotations: tool.annotations,
        },
        (_input, ctx) => handleGetReporterProfile(ctx),
    );
}
