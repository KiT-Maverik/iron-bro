import { proposeSignalPublication } from '@iron-bro/api/mcp';
import { MCP_TOOL_DEFINITIONS } from '@iron-bro/contracts/mcp';
import type { ProposeSignalPublication_Input } from '@iron-bro/contracts/mcp';
import type { McpServer } from '@modelcontextprotocol/server';
import { mcpToolFailure, mcpToolSuccess, requireMcpApiContext, type McpInvocationContext } from '../toolTransport';

export async function handleProposeSignalPublication(
    input: ProposeSignalPublication_Input,
    ctx?: McpInvocationContext,
) {
    try {
        return mcpToolSuccess(await proposeSignalPublication(input, requireMcpApiContext(ctx)));
    } catch (error) {
        return mcpToolFailure(error);
    }
}

export function registerProposeSignalPublication(server: McpServer): void {
    const tool = MCP_TOOL_DEFINITIONS.propose_signal_publication;
    server.registerTool(
        tool.name,
        {
            title: tool.title,
            description: tool.description,
            inputSchema: tool.inputSchema,
            outputSchema: tool.outputSchema,
            annotations: tool.annotations,
        },
        (input, ctx) => handleProposeSignalPublication(input, ctx),
    );
}
