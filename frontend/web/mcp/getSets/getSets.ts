import { getSets } from '@iron-bro/api/mcp';
import { MCP_TOOL_DEFINITIONS } from '@iron-bro/contracts/mcp';
import type { McpServer } from '@modelcontextprotocol/server';
import { mcpToolFailure, mcpToolSuccess, requireMcpApiContext, type McpInvocationContext } from '../toolTransport';

export async function handleGetSets(ctx?: McpInvocationContext) {
    try {
        return mcpToolSuccess(await getSets(requireMcpApiContext(ctx)));
    } catch (error) {
        return mcpToolFailure(error);
    }
}

export function registerGetSets(server: McpServer): void {
    const tool = MCP_TOOL_DEFINITIONS.get_sets;
    server.registerTool(
        tool.name,
        {
            title: tool.title,
            description: tool.description,
            inputSchema: tool.inputSchema,
            outputSchema: tool.outputSchema,
            annotations: tool.annotations,
        },
        (_input, ctx) => handleGetSets(ctx),
    );
}
