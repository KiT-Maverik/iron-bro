import { submitFeedback } from '@iron-bro/api/mcp';
import { MCP_TOOL_DEFINITIONS } from '@iron-bro/contracts/mcp';
import type { SubmitFeedback_Input } from '@iron-bro/contracts/mcp';
import type { McpServer } from '@modelcontextprotocol/server';
import { mcpToolFailure, mcpToolSuccess, requireMcpApiContext, type McpInvocationContext } from '../toolTransport';

export async function handleSubmitFeedback(input: SubmitFeedback_Input, ctx?: McpInvocationContext) {
    try {
        return mcpToolSuccess(await submitFeedback(input, requireMcpApiContext(ctx)));
    } catch (error) {
        return mcpToolFailure(error);
    }
}

export function registerSubmitFeedback(server: McpServer): void {
    const tool = MCP_TOOL_DEFINITIONS.submit_feedback;
    server.registerTool(
        tool.name,
        {
            title: tool.title,
            description: tool.description,
            inputSchema: tool.inputSchema,
            outputSchema: tool.outputSchema,
            annotations: tool.annotations,
        },
        (input, ctx) => handleSubmitFeedback(input, ctx),
    );
}
