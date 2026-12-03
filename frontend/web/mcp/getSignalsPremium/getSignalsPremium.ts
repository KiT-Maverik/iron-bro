import { getSignalsPremium } from '@iron-bro/api/mcp';
import { MCP_TOOL_DEFINITIONS } from '@iron-bro/contracts/mcp';
import type { GetSignalsPremium_Input } from '@iron-bro/contracts/mcp';
import type { McpServer } from '@modelcontextprotocol/server';
import { mcpToolFailure, mcpToolSuccess, requireMcpApiContext, type McpInvocationContext } from '../toolTransport';

export async function handleGetSignalsPremium(input: GetSignalsPremium_Input, ctx?: McpInvocationContext) {
    try {
        return mcpToolSuccess(await getSignalsPremium(input, requireMcpApiContext(ctx)));
    } catch (error) {
        return mcpToolFailure(error);
    }
}

export function registerGetSignalsPremium(server: McpServer): void {
    const tool = MCP_TOOL_DEFINITIONS.get_signals_premium;
    server.registerTool(
        tool.name,
        {
            title: tool.title,
            description: tool.description,
            inputSchema: tool.inputSchema,
            outputSchema: tool.outputSchema,
            annotations: tool.annotations,
        },
        (input, ctx) => handleGetSignalsPremium(input, ctx),
    );
}
