import { getThresholds, setThresholds } from '@iron-bro/api/mcp';
import { MCP_TOOL_DEFINITIONS } from '@iron-bro/contracts/mcp';
import type { GetThresholds_Input, SetThresholds_Input } from '@iron-bro/contracts/mcp';
import type { McpServer } from '@modelcontextprotocol/server';
import { mcpToolFailure, mcpToolSuccess, requireMcpApiContext, type McpInvocationContext } from '../toolTransport';

export async function handleGetThresholds(input: GetThresholds_Input, ctx?: McpInvocationContext) {
    try {
        return mcpToolSuccess(await getThresholds(input, requireMcpApiContext(ctx)));
    } catch (error) {
        return mcpToolFailure(error);
    }
}
export async function handleSetThresholds(input: SetThresholds_Input, ctx?: McpInvocationContext) {
    try {
        return mcpToolSuccess(await setThresholds(input, requireMcpApiContext(ctx)));
    } catch (error) {
        return mcpToolFailure(error);
    }
}
export function registerGetThresholds(server: McpServer): void {
    const tool = MCP_TOOL_DEFINITIONS.get_thresholds;
    server.registerTool(
        tool.name,
        {
            title: tool.title,
            description: tool.description,
            inputSchema: tool.inputSchema,
            outputSchema: tool.outputSchema,
            annotations: tool.annotations,
        },
        (input, ctx) => handleGetThresholds(input, ctx),
    );
}
export function registerSetThresholds(server: McpServer): void {
    const tool = MCP_TOOL_DEFINITIONS.set_thresholds;
    server.registerTool(
        tool.name,
        {
            title: tool.title,
            description: tool.description,
            inputSchema: tool.inputSchema,
            outputSchema: tool.outputSchema,
            annotations: tool.annotations,
        },
        (input, ctx) => handleSetThresholds(input, ctx),
    );
}
