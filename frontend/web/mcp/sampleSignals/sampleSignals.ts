import { getSampledSignals } from '@iron-bro/api/mcp';
import { MCP_TOOL_DEFINITIONS } from '@iron-bro/contracts/mcp';
import type { GetSampledSignals_Input } from '@iron-bro/contracts/mcp';
import type { McpServer } from '@modelcontextprotocol/server';
import { mcpToolFailure, mcpToolSuccess, requireMcpApiContext, type McpInvocationContext } from '../toolTransport';

export async function handleGetSampledSignals(input: GetSampledSignals_Input, ctx?: McpInvocationContext) {
    try {
        return mcpToolSuccess(await getSampledSignals(input, requireMcpApiContext(ctx)));
    } catch (error) {
        return mcpToolFailure(error);
    }
}
export function registerGetSampledSignals(server: McpServer): void {
    const tool = MCP_TOOL_DEFINITIONS.get_sampled_signals;
    server.registerTool(
        tool.name,
        {
            title: tool.title,
            description: tool.description,
            inputSchema: tool.inputSchema,
            outputSchema: tool.outputSchema,
            annotations: tool.annotations,
        },
        (input, ctx) => handleGetSampledSignals(input, ctx),
    );
}
