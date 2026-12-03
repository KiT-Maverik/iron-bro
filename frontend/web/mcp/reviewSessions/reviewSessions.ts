import { getReviewSignals, getReviewSession, completeReviewSession } from '@iron-bro/api/mcp';
import { MCP_TOOL_DEFINITIONS } from '@iron-bro/contracts/mcp';
import type {
    GetReviewSignals_Input,
    GetReviewSession_Input,
    CompleteReviewSession_Input,
} from '@iron-bro/contracts/mcp';
import type { McpServer } from '@modelcontextprotocol/server';
import { mcpToolFailure, mcpToolSuccess, requireMcpApiContext, type McpInvocationContext } from '../toolTransport';
export async function handleGetReviewSignals(input: GetReviewSignals_Input, ctx?: McpInvocationContext) {
    try {
        return mcpToolSuccess(await getReviewSignals(input, requireMcpApiContext(ctx)));
    } catch (error) {
        return mcpToolFailure(error);
    }
}
export async function handleGetReviewSession(input: GetReviewSession_Input, ctx?: McpInvocationContext) {
    try {
        return mcpToolSuccess(await getReviewSession(input, requireMcpApiContext(ctx)));
    } catch (error) {
        return mcpToolFailure(error);
    }
}
export async function handleCompleteReviewSession(input: CompleteReviewSession_Input, ctx?: McpInvocationContext) {
    try {
        return mcpToolSuccess(await completeReviewSession(input, requireMcpApiContext(ctx)));
    } catch (error) {
        return mcpToolFailure(error);
    }
}
export function registerGetReviewSignals(server: McpServer): void {
    const tool = MCP_TOOL_DEFINITIONS.get_review_signals;
    server.registerTool(
        tool.name,
        {
            title: tool.title,
            description: tool.description,
            inputSchema: tool.inputSchema,
            outputSchema: tool.outputSchema,
            annotations: tool.annotations,
        },
        (input, ctx) => handleGetReviewSignals(input, ctx),
    );
}
export function registerGetReviewSession(server: McpServer): void {
    const tool = MCP_TOOL_DEFINITIONS.get_review_session;
    server.registerTool(
        tool.name,
        {
            title: tool.title,
            description: tool.description,
            inputSchema: tool.inputSchema,
            outputSchema: tool.outputSchema,
            annotations: tool.annotations,
        },
        (input, ctx) => handleGetReviewSession(input, ctx),
    );
}
export function registerCompleteReviewSession(server: McpServer): void {
    const tool = MCP_TOOL_DEFINITIONS.complete_review_session;
    server.registerTool(
        tool.name,
        {
            title: tool.title,
            description: tool.description,
            inputSchema: tool.inputSchema,
            outputSchema: tool.outputSchema,
            annotations: tool.annotations,
        },
        (input, ctx) => handleCompleteReviewSession(input, ctx),
    );
}
