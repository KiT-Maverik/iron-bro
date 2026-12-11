import { getSignalMcp } from '@iron-bro/api/mcp';
import { MCP_TOOL_DEFINITIONS } from '@iron-bro/contracts/mcp';
import type { GetSignalMcp_Input } from '@iron-bro/contracts/mcp';
import type { McpServer } from '@modelcontextprotocol/server';
import { mcpToolFailure, mcpToolSuccess, requireMcpApiContext, type McpInvocationContext } from '../toolTransport';

export async function handleGetSignal(input: GetSignalMcp_Input, ctx?: McpInvocationContext) {
    try {
        return mcpToolSuccess(await getSignalMcp(input, requireMcpApiContext(ctx)));
    } catch (error) {
        return mcpToolFailure(error);
    }
}

export function registerGetSignal(server: McpServer): void {
    const tool = MCP_TOOL_DEFINITIONS.get_signal;
    server.registerTool(
        tool.name,
        {
            title: tool.title,
            description: tool.description,
            inputSchema: tool.inputSchema,
            outputSchema: tool.outputSchema,
            annotations: tool.annotations,
        },
        (input, ctx) => handleGetSignal(input, ctx),
    );
}
